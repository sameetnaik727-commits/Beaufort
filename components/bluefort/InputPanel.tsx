"use client";

import { useState } from "react";
import { ModeToggle } from "./ModeToggle";
import { Eye, EyeOff, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface InputPanelProps {
  mode: "encrypt" | "decrypt";
  onModeChange: (mode: "encrypt" | "decrypt") => void;
  onRun: (input: string, passphrase: string) => void;
  input: string;
  setInput: (val: string) => void;
  passphrase: string;
  setPassphrase: (val: string) => void;
}

export function InputPanel({
  mode,
  onModeChange,
  onRun,
  input,
  setInput,
  passphrase,
  setPassphrase,
}: InputPanelProps) {
  const [showPassphrase, setShowPassphrase] = useState(false);

  const bytes = new Blob([input]).size;
  const isOverLimit = bytes > 4096;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === "Enter") {
      if (!isOverLimit && input && passphrase) {
        onRun(input, passphrase);
      }
    }
  };

  const handleRun = () => {
    if (!isOverLimit && input && passphrase) {
      onRun(input, passphrase);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-8 bg-surface border border-border rounded-xl shadow-lg relative overflow-hidden h-full">
      <div className="flex justify-between items-center">
        <ModeToggle mode={mode} onChange={onModeChange} />
        <div className="flex gap-4 items-center">
          <div className={cn("text-xs font-display", isOverLimit ? "text-decrypt" : "text-text-muted")}>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 flex-grow">
        <label className="text-sm font-display text-text-muted uppercase tracking-wider">
          {mode === "encrypt" ? "Plaintext Input" : "Hex Ciphertext Input"}
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={mode === "encrypt" ? "Enter plaintext here..." : "Enter hex ciphertext here..."}
          className="w-full h-64 bg-bg border border-border rounded p-5 text-text-primary font-display resize-none focus:outline-none focus:border-encrypt focus:ring-1 focus:ring-encrypt transition-all"
        />
      </div>

      <div className="flex flex-col gap-3 mt-auto">
        <label className="text-sm font-display text-text-muted uppercase tracking-wider">Passphrase</label>
        <div className="relative">
          <input
            type={showPassphrase ? "text" : "password"}
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter passphrase to expand key..."
            className="w-full bg-bg border border-border rounded p-4 pr-12 text-text-primary font-display focus:outline-none focus:border-encrypt focus:ring-1 focus:ring-encrypt transition-all"
          />
          <button
            onClick={() => setShowPassphrase(!showPassphrase)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
          >
            {showPassphrase ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button
        onClick={handleRun}
        disabled={!input || !passphrase || isOverLimit}
        className={cn(
          "mt-6 flex items-center justify-center gap-3 w-full py-5 rounded-lg font-display font-bold text-lg uppercase tracking-widest transition-all duration-300",
          !input || !passphrase || isOverLimit
            ? "bg-border text-text-muted cursor-not-allowed opacity-50"
            : mode === "encrypt"
              ? "bg-encrypt text-bg hover:bg-[#00FFD1] hover:shadow-[0_0_20px_rgba(0,255,209,0.4)] hover:scale-[1.02]"
              : "bg-decrypt text-bg hover:bg-[#FF4D6D] hover:shadow-[0_0_20px_rgba(255,77,109,0.4)] hover:scale-[1.02]"
        )}
      >
        <Play size={20} fill="currentColor" />
        Run Bluefort
        <span className="text-xs font-body normal-case opacity-70 absolute right-6 hidden sm:inline"></span>
      </button>
    </div>
  );
}
