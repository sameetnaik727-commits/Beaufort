"use client";

import { useState } from "react";
import { Copy, Check, ArrowUpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface OutputPanelProps {
  output: string;
  durationMs: number | null;
  inputBytes: number;
  outputBytes: number;
  mode: "encrypt" | "decrypt";
  onUseAsInput: (output: string) => void;
}

export function OutputPanel({
  output,
  durationMs,
  inputBytes,
  outputBytes,
  mode,
  onUseAsInput,
}: OutputPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Hex formatting for display
  const formatHex = (hex: string) => {
    if (!hex) return "";
    let formatted = "";
    for (let i = 0; i < hex.length; i += 32) {
      const line = hex.substring(i, i + 32);
      const pairs = line.match(/.{1,2}/g)?.join(" ") || "";
      
      // Attempt ASCII representation for right column if possible
      let ascii = "";
      for (let j = 0; j < line.length; j += 2) {
        const byte = parseInt(line.substring(j, j + 2), 16);
        ascii += byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ".";
      }
      
      formatted += `${pairs.padEnd(48, " ")} | ${ascii}\n`;
    }
    return formatted;
  };

  const calculateEntropy = (text: string) => {
    if (!text) return 0;
    const freq: Record<string, number> = {};
    for (let i = 0; i < text.length; i++) {
      freq[text[i]] = (freq[text[i]] || 0) + 1;
    }
    let entropy = 0;
    const len = text.length;
    for (const char in freq) {
      const p = freq[char] / len;
      entropy -= p * Math.log2(p);
    }
    return Math.min(100, (entropy / 8) * 100); // Rough percentage
  };

  const entropy = calculateEntropy(output);

  return (
    <div className="flex flex-col gap-6 p-8 bg-surface border border-border rounded-xl shadow-lg relative h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-display text-text-primary tracking-wider uppercase">
          {mode === "encrypt" ? "Ciphertext Output" : "Plaintext Output"}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => onUseAsInput(output)}
            disabled={!output}
            className="flex items-center gap-1 px-3 py-1 text-xs font-display bg-bg border border-border rounded text-text-muted hover:text-text-primary hover:border-text-muted transition-colors disabled:opacity-50"
          >
            <ArrowUpCircle size={14} />
            Use as Input
          </button>
          <button
            onClick={handleCopy}
            disabled={!output}
            className="flex items-center gap-1 px-3 py-1 text-xs font-display bg-bg border border-border rounded text-text-muted hover:text-text-primary hover:border-text-muted transition-colors disabled:opacity-50"
          >
            {copied ? <Check size={14} className="text-encrypt" /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      <div className="flex-grow bg-bg border border-border rounded-lg overflow-hidden relative">
        <div className="absolute top-0 left-0 bottom-0 w-10 bg-surface/50 border-r border-border/50 hidden md:block"></div>
        <textarea
          readOnly
          value={mode === "encrypt" ? formatHex(output) : output}
          placeholder="Output will appear here..."
          className="w-full h-full min-h-[250px] bg-transparent text-text-primary font-display p-5 md:pl-16 resize-none focus:outline-none whitespace-pre overflow-auto text-sm leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6 border-t border-border pt-6">
        <div className="flex flex-col">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-display">Time Taken</span>
          <span className="text-sm font-display text-text-primary">{durationMs !== null ? `${durationMs} ms` : "-"}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-display">Input Size</span>
          <span className="text-sm font-display text-text-primary">{inputBytes || "-"} bytes</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-display">Output Size</span>
          <span className="text-sm font-display text-text-primary">{outputBytes || "-"} bytes</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-display">Est. Entropy</span>
          <div className="flex items-center gap-2 mt-1">
            <div className="h-1 flex-grow bg-bg rounded-full overflow-hidden">
              <div 
                className={cn("h-full transition-all duration-1000", mode === "encrypt" ? "bg-encrypt" : "bg-decrypt")}
                style={{ width: `${output ? entropy : 0}%` }}
              />
            </div>
            <span className="text-xs font-display w-8 text-right">{output ? Math.round(entropy) : 0}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
