"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import BackButton from "@/components/BackButton";

type AdminLog = {
  id: string;
  visitor_name: string | null;
  created_at: string | Date;
  conversation: unknown;
};

type ConversationLine = {
  from: "agent" | "you";
  text: string;
};

function formatSessionDate(value: string | Date) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.getUTCDate()}/${date.getUTCMonth() + 1}`;
}

function getConversation(log: AdminLog): ConversationLine[] {
  let data: unknown = log.conversation;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];

  return data.flatMap((message: unknown) => {
    if (typeof message !== "object" || message === null) return [];
    const item = message as Record<string, unknown>;
    const text = typeof item.content === "string" ? item.content : typeof item.text === "string" ? item.text : "";
    if (!text.trim()) return [];
    return [{ from: item.role === "assistant" ? "agent" as const : "you" as const, text }];
  });
}

export default function AdminDashboard({ logs }: { logs: AdminLog[] }) {
  const [currentLogs, setCurrentLogs] = useState<AdminLog[]>(logs);
  const [selectedLog, setSelectedLog] = useState<AdminLog | null>(currentLogs[0] || null);

  const handleDelete = async () => {
    if (!selectedLog) return;
    if (!confirm("Are you sure you want to delete this session?")) return;

    try {
      const res = await fetch("/api/admin/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest"
        },
        body: JSON.stringify({ id: selectedLog.id }),
      });

      if (!res.ok) {
        alert("Could not delete the session. Please try again.");
        return;
      }

      const updatedLogs = currentLogs.filter((log) => log.id !== selectedLog.id);
      setCurrentLogs(updatedLogs);
      setSelectedLog(updatedLogs[0] || null);
      if (updatedLogs.length === 0) setMobileView('list');
    } catch {
      alert("Could not reach the server. Please try again.");
    }
  };

  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');
  if (!currentLogs || currentLogs.length === 0) {
    return (
      <div className="min-h-screen bg-bg text-primary p-8 flex items-center justify-center">
        <h1 className="text-xl text-secondary">No logs found in the database.</h1>
      </div>
    );
  }

  const conversation = selectedLog ? getConversation(selectedLog) : [];

  return (
    <div className="min-h-screen bg-bg text-primary flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar - Log List */}
      <aside className={`w-full md:w-96 border-r border-border flex flex-col h-full bg-bg ${mobileView === 'detail' ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-border shrink-0">
          <div className="mb-6">
            <BackButton />
          </div>
          <h1 className="text-xl font-bold flex items-center gap-2 text-primary">
            <span className="w-2 h-2 rounded-full bg-yellow-500 shadow-[0_0_10px_rgba(250,204,21,0.6)]" />
            Agent Logs
          </h1>
          <p className="text-xs text-secondary mt-4">{currentLogs.length} total sessions</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {currentLogs.map((log) => (
            <button
              key={log.id}
              onClick={() => {
                setSelectedLog(log);
                setMobileView('detail');
              }}
              className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                selectedLog?.id === log.id
                  ? "bg-card border-yellow-500/30"
                  : "bg-transparent border-transparent hover:bg-card"
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <p className={`font-semibold text-sm truncate ${selectedLog?.id === log.id ? 'text-yellow-500' : 'text-primary'}`}>
                  {log.visitor_name || "Anonymous"}
                </p>
                <span className="text-[10px] text-secondary">
                  {formatSessionDate(log.created_at)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content - Detailed View */}
      <main className={`flex-1 h-screen flex flex-col bg-bg ${mobileView === 'list' ? 'hidden md:flex' : 'flex'}`}>
        {selectedLog ? (
          <>
            <header className="p-4 md:p-6 border-b border-border bg-bg/50 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileView('list')}
                  className="md:hidden p-2 -ml-2 text-secondary hover:text-primary"
                >
                  ← Back
                </button>
                <div>
                  <h2 className="text-lg md:text-2xl font-bold text-primary truncate max-w-[150px] md:max-w-none">{selectedLog.visitor_name || "Anonymous"}</h2>
                  <p className="text-[10px] md:text-xs text-secondary font-mono mt-0.5">ID: {selectedLog.id.slice(0, 8)}...</p>
                </div>
              </div>
              <button
                onClick={handleDelete}
                className="px-3 py-1.5 md:px-4 md:py-2 bg-red-100 text-red-600 border border-red-200 rounded-lg text-xs md:text-sm hover:bg-red-200 transition-colors"
              >
                Delete
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 md:p-10 space-y-6 bg-gradient-to-b from-card to-bg">
              {conversation.length > 0 ? (
                <div className="max-w-3xl mx-auto space-y-4 md:space-y-6 pb-20">
                  {conversation.map((msg, i) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={i}
                      className={`flex flex-col ${msg.from === 'you' ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[9px] uppercase tracking-widest text-secondary mb-1 px-1 font-bold">
                        {msg.from === 'you' ? 'Visitor' : 'Agent'}
                      </span>
                      <div className={`max-w-[95%] md:max-w-[80%] px-4 py-3 md:px-6 md:py-4 rounded-2xl md:rounded-3xl text-xs md:text-sm leading-relaxed shadow-sm ${
                        msg.from === 'you'
                          ? 'bg-yellow-500/10 text-primary rounded-br-none border border-yellow-500/30'
                          : 'bg-card text-primary rounded-bl-none border border-border'
                      }`}>
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-secondary italic text-sm">
                  No conversation data found.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500 italic p-6 text-center">
            Select a session from the sidebar to view conversation details
          </div>
        )}
      </main>
    </div>
  );
}
