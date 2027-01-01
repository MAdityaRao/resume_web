"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Room,
  RoomEvent,
  Track,
  createAudioAnalyser,
  RemoteTrack,
  RemoteAudioTrack,
  RemoteTrackPublication,
  RemoteParticipant,
  LocalAudioTrack,
  DefaultReconnectPolicy,
} from "livekit-client";
import { AgentSession, DisconnectReason } from "@livekit/protocol";

export type SessionStatus =
  | "idle"
  | "connecting"
  | "live"
  | "reconnecting"
  | "ended"
  | "error";

export type TranscriptLine = {
  id: string;
  from: "you" | "agent";
  text: string;
  ts: number;
};

// Session averages in milliseconds.
export type PipelineLatency = {
  stt: number | null;
  llm: number | null;
  tts: number | null;
};

const EMPTY_PIPELINE: PipelineLatency = { stt: null, llm: null, tts: null };

// samples are in seconds
function averageMs(samples: number[]): number | null {
  if (!samples.length) return null;
  return Math.round((samples.reduce((sum, v) => sum + v, 0) / samples.length) * 1000);
}

// livekit-client's default range (-100 to -80 dB) pins speech at full scale,
// so set one that leaves room for quiet and loud voices to look different.
const ANALYSER_OPTS = {
  fftSize: 1024,
  smoothingTimeConstant: 0.5,
  minDecibels: -85,
  maxDecibels: -25,
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

type LatencyStats = RTCStats & {
  currentRoundTripTime?: number;
  roundTripTime?: number;
  nominated?: boolean;
  state?: string;
};

function latencyFromStats(report: RTCStatsReport | undefined): number | null {
  if (!report) return null;

  let candidatePairRtt: number | null = null;
  let outboundRtt: number | null = null;
  let inboundRtt: number | null = null;

  report.forEach((raw) => {
    const stats = raw as LatencyStats;

    if (
      stats.type === "candidate-pair" &&
      stats.state === "succeeded" &&
      typeof stats.currentRoundTripTime === "number"
    ) {
      if (stats.nominated || candidatePairRtt === null) {
        candidatePairRtt = stats.currentRoundTripTime * 1000;
      }
    } else if (
      stats.type === "outbound-rtp" &&
      typeof stats.roundTripTime === "number"
    ) {
      outboundRtt = stats.roundTripTime * 1000;
    } else if (
      stats.type === "inbound-rtp" &&
      typeof stats.roundTripTime === "number"
    ) {
      inboundRtt = stats.roundTripTime * 1000;
    }
  });

  const rtt = candidatePairRtt ?? outboundRtt ?? inboundRtt;
  return rtt === null ? null : Math.max(0, Math.round(rtt));
}

// College / campus wifi is frequently locked down to TCP 443 only —
// UDP media ports (50000-60000) and even UDP STUN (3478) are commonly
// blocked by the network's firewall or captive portal proxy. LiveKit
// Cloud runs a TURN server reachable over TLS on 443, so as long as
// outbound HTTPS works at all, a relayed connection can still succeed.
// We don't force iceTransportPolicy: "relay" upfront (that would add
// unnecessary latency on open networks) — instead we give ICE/WS more
// time to try every candidate type before giving up, and retry with a
// relay-only attempt if the first connect fails outright.
const CONNECT_OPTS = {
  autoSubscribe: true,
  peerConnectionTimeout: 30_000, // default 15s is too tight on slow/proxied campus networks
  websocketTimeout: 30_000,
  maxRetries: 4,
};

export function useAgentSession() {
  const [status, setStatus] = useState<SessionStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [agentSpeaking, setAgentSpeaking] = useState(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const [pipelineLatency, setPipelineLatency] = useState<PipelineLatency>(EMPTY_PIPELINE);

  const latencySamplesRef = useRef({ stt: [] as number[], llm: [] as number[], tts: [] as number[] });
  const roomRef = useRef<Room | null>(null);
  const connectingRef = useRef(false);
  const localAnalyserRef = useRef<{ analyser: AnalyserNode; cleanup: () => void } | null>(null);
  const remoteAnalyserRef = useRef<{ analyser: AnalyserNode; cleanup: () => void } | null>(null);
  const remoteAudioElementsRef = useRef<Set<HTMLMediaElement>>(new Set());
  const remoteAudioTrackRef = useRef<RemoteAudioTrack | null>(null);

  const pushLine = useCallback((from: "you" | "agent", text: string) => {
    if (!text || !text.trim()) return;
    const trimmed = text.trim();
    setTranscript((prev) => {
      // On flaky wifi, LiveKit sometimes does a "full reconnect" (participant
      // effectively rejoins) rather than a quick resume. If the backend agent's
      // greeting is tied to a join event rather than "first join for this room",
      // that can re-fire the opening line mid-conversation, silently swallowing
      // whatever the visitor said in between. Guard against showing it twice:
      // if this new agent line exactly matches the transcript's first agent
      // line, and the conversation has already moved past that point, drop it.
      const greeting = prev.find((l) => l.from === "agent");
      if (from === "agent" && greeting && greeting.text === trimmed && prev.length > 1) {
        return prev;
      }
      return [...prev, { id: uid(), from, text: trimmed, ts: Date.now() }];
    });
  }, []);

  const cleanupMedia = useCallback(() => {
    for (const element of remoteAudioElementsRef.current) element.remove();
    remoteAudioElementsRef.current.clear();
    localAnalyserRef.current?.cleanup();
    remoteAnalyserRef.current?.cleanup();
    localAnalyserRef.current = null;
    remoteAnalyserRef.current = null;
    remoteAudioTrackRef.current = null;
    setLatencyMs(null);
  }, []);

  const attachRoomListeners = useCallback(
    (room: Room) => {
      room.on(
        RoomEvent.TrackSubscribed,
        (track: RemoteTrack, _pub: RemoteTrackPublication, _participant: RemoteParticipant) => {
          if (track.kind === Track.Kind.Audio) {
            const el = track.attach();
            el.autoplay = true;
            remoteAudioElementsRef.current.add(el);
            document.body.appendChild(el);
            remoteAudioTrackRef.current = track as RemoteAudioTrack;

            try {
              remoteAnalyserRef.current = createAudioAnalyser(track as RemoteAudioTrack, ANALYSER_OPTS);
            } catch {
              // analyser is a visual nicety only — call still works without it
            }
          }
        }
      );

      room.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        for (const element of track.detach()) {
          element.remove();
          remoteAudioElementsRef.current.delete(element);
        }
        if (track.kind === Track.Kind.Audio) {
          remoteAnalyserRef.current?.cleanup();
          remoteAnalyserRef.current = null;
          remoteAudioTrackRef.current = null;
        }
      });

      room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        setAgentSpeaking(speakers.some((s) => !s.isLocal));
      });

      // Fires when the network drops a candidate and LiveKit is retrying
      // (very common on flaky campus wifi mid-call). Surface this instead
      // of letting the UI look frozen/dead.
      room.on(RoomEvent.Reconnecting, () => {
        setStatus("reconnecting");
      });

      room.on(RoomEvent.Reconnected, () => {
        setStatus("live");
      });

      room.on(RoomEvent.Disconnected, (reason) => {
        if (roomRef.current !== room) return;
        cleanupMedia();
        roomRef.current = null;
        setAgentSpeaking(false);
        if (reason !== undefined && reason !== DisconnectReason.CLIENT_INITIATED) {
          setErrorMessage("Connection dropped — your network may be blocking part of the call.");
          setStatus("error");
        } else {
          setStatus("ended");
        }
      });

      // The agent SDK publishes each finished chat message, with its timing
      // metrics, on this topic. Average them here.
      room.registerByteStreamHandler("lk.agent.session", async (reader) => {
        try {
          const chunks = await reader.readAll();
          const bytes = new Uint8Array(await new Blob(chunks as BlobPart[]).arrayBuffer());
          const { message } = AgentSession.AgentSessionMessage.fromBinary(bytes);
          if (message.case !== "event" || message.value.event.case !== "conversationItemAdded") return;
          const item = message.value.event.value.item?.item;
          if (item?.case !== "message") return;
          const metrics = item.value.metrics;

          const samples = latencySamplesRef.current;
          if (metrics?.transcriptionDelay !== undefined) samples.stt.push(metrics.transcriptionDelay);
          if (metrics?.llmNodeTtft !== undefined) samples.llm.push(metrics.llmNodeTtft);
          if (metrics?.ttsNodeTtfb !== undefined) samples.tts.push(metrics.ttsNodeTtfb);

          setPipelineLatency({
            stt: averageMs(samples.stt),
            llm: averageMs(samples.llm),
            tts: averageMs(samples.tts),
          });
        } catch {
          // a missed update only leaves one turn out of the average
        }
      });

      room.registerTextStreamHandler("lk.transcription", async (reader, participantInfo) => {
        try {
          const text = await reader.readAll();
          const isLocal = participantInfo.identity === room.localParticipant.identity;
          pushLine(isLocal ? "you" : "agent", text);
        } catch {
          // best-effort live captioning; a missed segment doesn't break the call
        }
      });
    },
    [cleanupMedia, pushLine]
  );

  const attachMicAnalyser = useCallback(async (room: Room) => {
    const micPub = room.localParticipant.getTrackPublication(Track.Source.Microphone);
    if (micPub?.track) {
      try {
        localAnalyserRef.current = createAudioAnalyser(micPub.track as LocalAudioTrack, ANALYSER_OPTS);
      } catch {
        // analyser is a visual nicety only
      }
    }
  }, []);

  // Attempts a normal connect first (fastest on open networks). If that
  // fails, retries once forcing TURN-over-TLS relay only — this is the
  // path that gets through firewalls which block direct UDP/STUN but
  // allow standard HTTPS (443), which is the common case on college wifi.
  const connectWithFallback = useCallback(
    async (serverUrl: string, token: string) => {
      const primary = new Room({
        adaptiveStream: true,
        dynacast: true,
        reconnectPolicy: new DefaultReconnectPolicy(),
      });

      try {
        attachRoomListeners(primary);
        await primary.connect(serverUrl, token, CONNECT_OPTS);
        return primary;
      } catch (err) {
        console.warn("Direct connect failed, retrying via TURN/TLS relay…", err);
        try {
          primary.disconnect();
        } catch {
          // ignore
        }
        cleanupMedia();

        const relayRoom = new Room({
          adaptiveStream: true,
          dynacast: true,
          reconnectPolicy: new DefaultReconnectPolicy(),
        });

        attachRoomListeners(relayRoom);
        await relayRoom.connect(serverUrl, token, {
          ...CONNECT_OPTS,
          rtcConfig: {
            iceTransportPolicy: "relay" as RTCIceTransportPolicy,
          },
        });
        return relayRoom;
      }
    },
    [attachRoomListeners, cleanupMedia]
  );

  const connect = useCallback(async () => {
    // roomRef stays empty while connecting, so also block a second click here
    if (roomRef.current || connectingRef.current) return;
    connectingRef.current = true;
    // a new call starts with an empty transcript
    setTranscript([]);
    setErrorMessage(null);
    setStatus("connecting");
    setPipelineLatency(EMPTY_PIPELINE);
    latencySamplesRef.current = { stt: [], llm: [], tts: [] };

    try {
      const res = await fetch("/api/token", { method: "POST" });
      if (!res.ok) throw new Error("Could not reach the agent right now.");
      const { serverUrl, token } = await res.json();

      const room = await connectWithFallback(serverUrl, token);
      roomRef.current = room;

      await room.localParticipant.setMicrophoneEnabled(true);
      await attachMicAnalyser(room);

      // the call may have dropped while waiting for the microphone
      if (roomRef.current !== room) return;
      setStatus("live");
    } catch (err) {
      console.error(err);
      const message =
        err instanceof Error
          ? /timeout|timed out/i.test(err.message)
            ? "Connection timed out — this network may be blocking the call. Try switching to mobile data or a different wifi."
            : err.message
          : "Could not start the call. Check mic permissions and try again.";
      setErrorMessage(message);
      setStatus("error");
      const room = roomRef.current;
      roomRef.current = null;
      room?.disconnect();
      cleanupMedia();
      setAgentSpeaking(false);
    } finally {
      connectingRef.current = false;
    }
  }, [attachMicAnalyser, cleanupMedia, connectWithFallback]);

  const disconnect = useCallback(() => {
    const room = roomRef.current;
    roomRef.current = null;
    room?.disconnect();
    cleanupMedia();
    setAgentSpeaking(false);
    setStatus("ended");
  }, [cleanupMedia]);

  const sendChatMessage = useCallback(
    async (text: string) => {
      const room = roomRef.current;
      if (!room || status !== "live" || !text.trim()) return false;
      await room.localParticipant.sendText(text.trim(), { topic: "lk.chat" });
      pushLine("you", text.trim());
      return true;
    },
    [status, pushLine]
  );

  // Returns levels (0-1) for 24 frequency bands of the voice range, low to
  // high, taking whichever side (visitor or agent) is louder in each band.
  const getLevels = useCallback((): number[] => {
    const BANDS = 24;
    const out = new Array<number>(BANDS).fill(0);

    for (const wrapper of [localAnalyserRef.current, remoteAnalyserRef.current]) {
      if (!wrapper) continue;
      const { analyser } = wrapper;
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);

      const hzPerBin = analyser.context.sampleRate / analyser.fftSize;
      const first = Math.max(1, Math.round(80 / hzPerBin));
      const last = Math.min(data.length, Math.round(4000 / hzPerBin));
      const width = (last - first) / BANDS;

      for (let i = 0; i < BANDS; i++) {
        const from = Math.floor(first + i * width);
        const to = Math.max(from + 1, Math.floor(first + (i + 1) * width));
        let sum = 0;
        for (let j = from; j < to; j++) sum += data[j] ?? 0;
        out[i] = Math.max(out[i], sum / (to - from) / 255);
      }
    }

    return out;
  }, []);

  useEffect(() => {
    if (status !== "live") return;

    let cancelled = false;

    const updateLatency = async () => {
      const room = roomRef.current;
      if (!room) return;

      const micPub = room.localParticipant.getTrackPublication(Track.Source.Microphone);
      const tracks = [
        micPub?.track as LocalAudioTrack | undefined,
        remoteAudioTrackRef.current,
      ].filter((track): track is LocalAudioTrack | RemoteAudioTrack => Boolean(track));

      let measured: number | null = null;
      for (const track of tracks) {
        try {
          const report = await track.getRTCStatsReport();
          measured = latencyFromStats(report) ?? measured;
          if (measured !== null) break;
        } catch {
          // Stats can be temporarily unavailable while a track is reconnecting.
        }
      }

      if (!cancelled) setLatencyMs(measured);
    };

    void updateLatency();
    const interval = window.setInterval(() => void updateLatency(), 2000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [status]);

  return {
    status,
    errorMessage,
    transcript,
    agentSpeaking,
    latencyMs,
    pipelineLatency,
    connect,
    disconnect,
    sendChatMessage,
    getLevels,
  };
}