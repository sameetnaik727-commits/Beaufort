"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Lock, Unlock, Clock } from "lucide-react";
import { db, HistoryEntry } from "@/lib/firebase";
import { cn } from "@/lib/utils";

export function HistoryPanel() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = db.onHistorySnapshot((entries) => {
      setHistory(entries);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleClear = () => {
    if (confirm("Are you sure you want to clear the operation history?")) {
      db.clearHistory();
    }
  };

  return (
    <div className="flex flex-col gap-6 p-8 bg-surface border border-border rounded-xl shadow-lg relative h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-display text-text-primary tracking-wider uppercase">
          Operation Log
        </h2>
        <button
          onClick={handleClear}
          disabled={history.length === 0}
          className="flex items-center gap-1 px-3 py-1 text-xs font-display bg-bg border border-border rounded text-text-muted hover:text-decrypt hover:border-decrypt transition-colors disabled:opacity-50 disabled:hover:text-text-muted disabled:hover:border-border"
        >
          <Trash2 size={14} />
          Clear
        </button>
      </div>

      <div className="flex-grow overflow-x-auto">
        <div className="flex gap-6 min-w-max pb-4 h-full items-center">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="w-80 h-36 bg-bg/50 border border-border/30 rounded-lg animate-pulse"></div>
            ))
          ) : history.length === 0 ? (
            <div className="w-full flex items-center justify-center text-text-muted font-display text-sm py-8 border border-dashed border-border/50 rounded">
              No operations logged yet.
            </div>
          ) : (
            <AnimatePresence>
              {history.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", bounce: 0.3, duration: 0.5, delay: i * 0.05 }}
                  className="w-80 flex flex-col gap-3 p-5 bg-bg border border-border rounded-lg group hover:border-text-muted transition-colors relative h-full"
                  title={`Output: ${entry.outputPreview}`}
                >
                  <div className="flex justify-between items-start">
                    <div className={cn(
                      "flex items-center gap-1 text-[10px] font-display uppercase tracking-wider px-2 py-0.5 rounded",
                      entry.mode === "encrypt" ? "bg-encrypt/10 text-encrypt border border-encrypt/20" : "bg-decrypt/10 text-decrypt border border-decrypt/20"
                    )}>
                      {entry.mode === "encrypt" ? <Lock size={10} /> : <Unlock size={10} />}
                      {entry.mode}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-text-muted font-display">
                      <Clock size={10} />
                      {entry.timestamp.toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-col gap-1">
                    <div className="text-xs font-display text-text-muted truncate">
                      <span className="opacity-50">IN:</span> {entry.inputPreview || "(empty)"}
                    </div>
                    <div className="text-xs font-display text-text-primary truncate">
                      <span className="opacity-50">OUT:</span> {entry.outputPreview}
                    </div>
                  </div>

                  <div className="mt-auto pt-2 border-t border-border/50 flex justify-between text-[10px] text-text-muted font-display">
                    <span>{entry.inputBytes}B → {entry.outputBytes}B</span>
                    <span>{entry.durationMs}ms</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
