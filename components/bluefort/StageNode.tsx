"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { BluefortStage } from "@/lib/bluefort";
import { StageModal } from "./StageModal";

interface StageNodeProps {
  stage: BluefortStage;
  index: number;
  isActive: boolean;
  mode: "encrypt" | "decrypt";
}

export function StageNode({ stage, index, isActive, mode }: StageNodeProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Render a mini 4x4 grid of bytes (max 16)
  const displayBytes = stage.outputBytes.slice(0, 16);
  const prevBytes = stage.inputBytes.slice(0, 16);

  // Calculate how many bytes actually changed in this stage
  let changedCount = 0;
  for (let i = 0; i < stage.outputBytes.length; i++) {
    if (stage.outputBytes[i] !== stage.inputBytes[i]) {
      changedCount++;
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.2, duration: 0.5 }}
        onClick={() => setIsModalOpen(true)}
        className={cn(
          "relative flex flex-col items-center gap-3 p-4 rounded-lg border bg-surface cursor-pointer group transition-all duration-300",
          isActive 
            ? mode === "encrypt" ? "border-encrypt shadow-[0_0_15px_rgba(0,255,209,0.2)]" : "border-decrypt shadow-[0_0_15px_rgba(255,77,109,0.2)]"
            : "border-border hover:border-text-muted"
        )}
      >
        <div className="absolute -top-3 bg-bg px-2 text-[10px] font-display text-text-muted tracking-widest uppercase border border-border rounded">
          Step {index + 1}
        </div>

        <h3 className={cn(
          "text-sm font-bold font-display text-center mt-2 tracking-wide",
          isActive ? (mode === "encrypt" ? "text-encrypt" : "text-decrypt") : "text-text-primary group-hover:text-white"
        )}>
          {stage.name}
        </h3>

        {/* Mini Grid */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-bg rounded border border-border/50">
          {displayBytes.length > 0 ? (
            Array.from({ length: 16 }).map((_, i) => {
              const val = displayBytes[i];
              const prevVal = prevBytes[i];
              const changed = val !== prevVal;
              return (
                <div
                  key={i}
                  className={cn(
                    "w-6 h-6 flex items-center justify-center text-[9px] font-display rounded transition-colors duration-300",
                    val === undefined ? "bg-transparent" :
                    changed && isActive
                      ? mode === "encrypt" ? "bg-encrypt/20 text-encrypt font-bold" : "bg-decrypt/20 text-decrypt font-bold"
                      : "bg-surface text-text-muted"
                  )}
                >
                  {val !== undefined ? val.toString(16).padStart(2, '0').toUpperCase() : ""}
                </div>
              );
            })
          ) : (
            <div className="col-span-4 h-[60px] flex items-center justify-center text-xs text-text-muted font-display">
              NO DATA
            </div>
          )}
        </div>

        <div className="text-[10px] text-text-muted font-display">
          ↓ {changedCount} bytes changed
        </div>
      </motion.div>

      {isModalOpen && (
        <StageModal
          stage={stage}
          mode={mode}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
