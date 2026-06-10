"use client";

import { motion } from "framer-motion";
import { Lock, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModeToggleProps {
  mode: "encrypt" | "decrypt";
  onChange: (mode: "encrypt" | "decrypt") => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="relative flex w-64 items-center rounded-full bg-surface border border-border p-1">
      <button
        onClick={() => onChange("encrypt")}
        className={cn(
          "relative z-10 flex w-1/2 items-center justify-center gap-2 py-2 text-sm font-semibold transition-colors duration-300",
          mode === "encrypt" ? "text-bg" : "text-text-muted hover:text-text-primary"
        )}
      >
        <Lock className="h-4 w-4" />
        ENCRYPT
      </button>
      <button
        onClick={() => onChange("decrypt")}
        className={cn(
          "relative z-10 flex w-1/2 items-center justify-center gap-2 py-2 text-sm font-semibold transition-colors duration-300",
          mode === "decrypt" ? "text-bg" : "text-text-muted hover:text-text-primary"
        )}
      >
        <Unlock className="h-4 w-4" />
        DECRYPT
      </button>
      
      {/* Animated Pill Background */}
      <motion.div
        layout
        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        className={cn(
          "absolute h-[calc(100%-8px)] w-[calc(50%-4px)] rounded-full",
          mode === "encrypt" ? "bg-encrypt left-1" : "bg-decrypt right-1"
        )}
      />
    </div>
  );
}
