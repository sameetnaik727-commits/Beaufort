"use client";

import { X } from "lucide-react";
import { BluefortStage } from "@/lib/bluefort";
import { cn } from "@/lib/utils";

interface StageModalProps {
  stage: BluefortStage;
  mode: "encrypt" | "decrypt";
  onClose: () => void;
}

export function StageModal({ stage, mode, onClose }: StageModalProps) {
  // Max bytes to show to prevent massive lag
  const maxBytes = 256;
  const showInput = stage.inputBytes.slice(0, maxBytes);
  const showOutput = stage.outputBytes.slice(0, maxBytes);
  const hasMore = stage.outputBytes.length > maxBytes;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4">
      <div className="bg-surface border border-border rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-bg/50">
          <div>
            <h2 className={cn("text-xl font-display font-bold uppercase", mode === "encrypt" ? "text-encrypt" : "text-decrypt")}>
              {stage.name}
            </h2>
            <p className="text-sm text-text-muted mt-1">{stage.description}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-text-muted hover:text-text-primary rounded-full hover:bg-surface transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-auto p-6 flex flex-col md:flex-row gap-6">
          
          {/* Input Grid */}
          <div className="flex-1 flex flex-col gap-2">
            <h3 className="text-xs font-display text-text-muted uppercase tracking-wider text-center">Input State (Before)</h3>
            <div className="bg-bg border border-border rounded p-4 overflow-auto max-h-[50vh]">
              <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
                {Array.from(showInput).map((val, i) => (
                  <div key={`in-${i}`} className="w-6 h-6 flex items-center justify-center text-[10px] font-display text-text-muted bg-surface rounded">
                    {val.toString(16).padStart(2, '0').toUpperCase()}
                  </div>
                ))}
              </div>
              {hasMore && <div className="text-center text-xs text-text-muted mt-4 font-display">... and {stage.inputBytes.length - maxBytes} more bytes</div>}
            </div>
          </div>

          {/* Diff Grid */}
          <div className="flex-1 flex flex-col gap-2">
            <h3 className="text-xs font-display text-text-muted uppercase tracking-wider text-center">Output State (After)</h3>
            <div className="bg-bg border border-border rounded p-4 overflow-auto max-h-[50vh]">
              <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
                {Array.from(showOutput).map((val, i) => {
                  const changed = val !== showInput[i];
                  return (
                    <div 
                      key={`out-${i}`} 
                      className={cn(
                        "w-6 h-6 flex items-center justify-center text-[10px] font-display rounded",
                        changed 
                          ? mode === "encrypt" 
                            ? "bg-encrypt/20 text-encrypt font-bold ring-1 ring-encrypt/50" 
                            : "bg-decrypt/20 text-decrypt font-bold ring-1 ring-decrypt/50"
                          : "bg-surface text-text-muted"
                      )}
                      title={changed ? `Changed from ${showInput[i].toString(16).padStart(2,'0').toUpperCase()}` : "Unchanged"}
                    >
                      {val.toString(16).padStart(2, '0').toUpperCase()}
                    </div>
                  );
                })}
              </div>
              {hasMore && <div className="text-center text-xs text-text-muted mt-4 font-display">... and {stage.outputBytes.length - maxBytes} more bytes</div>}
            </div>
          </div>
          
        </div>
        
        {stage.keyBytes && (
          <div className="p-4 border-t border-border bg-bg/50">
            <h3 className="text-xs font-display text-text-muted uppercase tracking-wider mb-2">Round Key (16 bytes)</h3>
            <div className="flex gap-1 flex-wrap">
              {Array.from(stage.keyBytes).map((b, i) => (
                <div key={i} className="px-2 py-1 text-xs font-display bg-surface border border-border rounded text-text-primary">
                  {b.toString(16).padStart(2, '0').toUpperCase()}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
