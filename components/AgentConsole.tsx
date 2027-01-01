"use client";

import { Send, Phone, PhoneOff } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAgentSession } from "@/lib/useAgentSession";
import Waveform from "@/components/Waveform";

const SUGGESTED_QUESTIONS = [
  "What work are you most proud of?",
  "Tell me about your voice AI experience.",
  "Which tools do you use in production?",
];

export default function AgentConsole() {
  const { status, transcript, connect, disconnect, sendChatMessage, getLevels, errorMessage, pipelineLatency } =
    useAgentSession();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const live = status === "live";
  const connecting = status === "connecting";
  const reconnecting = status === "reconnecting";
  // Call works only when there is no session; End only when there is one.
  const canCall = !live && !connecting && !reconnecting;
  const canEnd = live || reconnecting;
  // One figure: the mean of whichever of STT, LLM and TTS have been measured.
  const measured = Object.values(pipelineLatency).filter((value): value is number => value !== null);
  const averageLatency = measured.length
    ? Math.round(measured.reduce((sum, value) => sum + value, 0) / measured.length)
    : null;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [transcript]);

  async function submitMessage(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    const sent = await sendChatMessage(draft.trim());
    if (sent) setDraft("");
  }

  return (
    <section id="agent" className="scroll-mt-24 px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-coral">Portfolio Q&amp;A</span>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-6xl">Ask about my work</h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel grid min-w-0 overflow-hidden rounded-2xl lg:grid-cols-[22rem_1fr]"
        >
          <div className="relative flex min-h-64 flex-col items-center justify-center border-b border-primary/10 p-6 sm:p-8 lg:border-b-0 lg:border-r">
            <div className="absolute left-8 top-8 flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-secondary">
              <span className={`h-2 w-2 rounded-full ${live ? "bg-mint animate-pulse" : "bg-coral"}`} />
              {live ? "Connected" : reconnecting ? "Reconnecting" : connecting ? "Connecting" : "Standby"}
            </div>
            <div className="absolute right-8 top-8 text-right font-mono">
              <div className="text-[10px] uppercase tracking-[0.16em] text-secondary">Avg latency</div>
              <div
                className={`mt-1 flex items-center justify-end gap-1.5 text-sm font-bold ${
                  averageLatency === null
                    ? "text-secondary"
                    : averageLatency < 700
                      ? "text-[#15803d]" // green
                      : averageLatency <= 1200
                        ? "text-[#a16207]" // yellow
                        : "text-[#dc2626]" // red
                }`}
              >
                {averageLatency !== null ? `${averageLatency} ms` : "--"}
              </div>
            </div>

            <div className="mt-14 w-full" aria-hidden="true">
              <Waveform getLevels={getLevels} active={live} height={120} />
            </div>

            <div className="mt-6 flex items-start justify-center gap-10">
              <div className="flex flex-col items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={canCall ? { scale: 1.06 } : undefined}
                  whileTap={canCall ? { scale: 0.94 } : undefined}
                  onClick={connect}
                  disabled={!canCall}
                  aria-label="Start call"
                  className="grid h-16 w-16 place-items-center rounded-full bg-[#15803d] text-white shadow-lg transition disabled:cursor-not-allowed disabled:bg-secondary/20 disabled:text-secondary/60 disabled:shadow-none"
                >
                  <Phone size={24} className={connecting ? "animate-pulse" : ""} />
                </motion.button>
                <span className="text-xs font-semibold text-secondary">
                  {connecting ? "Calling…" : "Call"}
                </span>
              </div>

              <div className="flex flex-col items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={canEnd ? { scale: 1.06 } : undefined}
                  whileTap={canEnd ? { scale: 0.94 } : undefined}
                  onClick={disconnect}
                  disabled={!canEnd}
                  aria-label="End call"
                  className="grid h-16 w-16 place-items-center rounded-full bg-[#dc2626] text-white shadow-lg transition disabled:cursor-not-allowed disabled:bg-secondary/20 disabled:text-secondary/60 disabled:shadow-none"
                >
                  <PhoneOff size={24} />
                </motion.button>
                <span className="text-xs font-semibold text-secondary">End</span>
              </div>
            </div>
            {errorMessage && (
              <p className="mt-5 max-w-xs text-center text-xs leading-5 text-coral">{errorMessage}</p>
            )}
          </div>

          <div className="flex min-h-[24rem] flex-col lg:min-h-[27rem]">
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              {transcript.length === 0 ? (
                <div className="flex h-full min-h-56 flex-col justify-between">
                  <p className="max-w-md text-balance text-lg leading-7 text-secondary">
                    Start a voice session or use chat once the agent is connected.
                  </p>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {SUGGESTED_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        disabled={!live}
                        onClick={() => sendChatMessage(question)}
                        className="shrink-0 rounded-full border border-primary/10 bg-white/70 px-4 py-2 text-xs text-primary disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {transcript.map((line) => (
                      <motion.div
                        key={line.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                          line.from === "you"
                            ? "ml-auto bg-primary text-white"
                            : "bg-white/75 text-primary"
                        }`}
                      >
                        {line.text}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <form onSubmit={submitMessage} className="border-t border-primary/10 p-4 sm:p-5">
              <div className="flex items-center gap-2 rounded-2xl border border-primary/10 bg-white/65 p-2 pl-4">
                <input
                  value={draft}
                  disabled={!live}
                  onChange={(event) => setDraft(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-secondary/70 disabled:cursor-not-allowed"
                  placeholder={live ? "Write a question…" : "Connect to chat"}
                />
                <button
                  type="submit"
                  disabled={!live || !draft.trim()}
                  aria-label="Send message"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-white disabled:opacity-30"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}