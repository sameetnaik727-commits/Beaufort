"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { InputPanel } from "@/components/bluefort/InputPanel";
import { VisualizationStage } from "@/components/bluefort/VisualizationStage";
import { OutputPanel } from "@/components/bluefort/OutputPanel";
import { HistoryPanel } from "@/components/bluefort/HistoryPanel";
import { encrypt, decrypt, BluefortResult } from "@/lib/bluefort";
import { db, hashPassphrase } from "@/lib/firebase";

export default function BluefortPlayground() {
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [input, setInput] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [result, setResult] = useState<BluefortResult | null>(null);

  const handleModeChange = (newMode: "encrypt" | "decrypt") => {
    setMode(newMode);
    setResult(null);
    setInput("");
  };

  const handleRun = async (currentInput: string, currentPassphrase: string) => {
    try {
      let res: BluefortResult;
      
      if (mode === "encrypt") {
        res = encrypt(currentInput, currentPassphrase);
      } else {
        res = decrypt(currentInput, currentPassphrase);
      }
      
      setResult(res);

      // Async log to Firebase
      const passHash = await hashPassphrase(currentPassphrase);
      db.addHistoryEntry({
        mode,
        inputPreview: currentInput.substring(0, 40),
        outputPreview: res.output.substring(0, 40),
        passphraseHash: passHash,
        inputBytes: new Blob([currentInput]).size,
        outputBytes: new Blob([res.output]).size,
        durationMs: res.durationMs,
      });

    } catch (err) {
      console.error("Algorithm Error:", err);
      alert("Error processing data. Check if input is valid hex for decryption.");
    }
  };

  const handleUseAsInput = (output: string) => {
    setInput(output);
    setMode(mode === "encrypt" ? "decrypt" : "encrypt");
    setResult(null);
  };

  return (
    <div className="min-h-screen p-6 md:p-12 flex flex-col gap-10 max-w-[1800px] mx-auto">
      
      {/* HEADER */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-12 border-b border-border relative overflow-hidden rounded-xl bg-surface/30"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-surface to-bg opacity-50"></div>
        <h1 className="text-4xl md:text-5xl font-display font-black tracking-tighter uppercase relative z-10 glitch-text">
          <span className="text-encrypt">BEAUFORT</span> CIPHER
        </h1>
        <p className="text-text-muted font-display tracking-widest mt-2 relative z-10 text-sm">
          Symmetric Block Cipher Playground
        </p>
      </motion.header>

      {/* MAIN CONTENT PANELS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 flex-grow">
        
        {/* LEFT: INPUT */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 flex flex-col"
        >
          <InputPanel
            mode={mode}
            onModeChange={handleModeChange}
            onRun={handleRun}
            input={input}
            setInput={setInput}
            passphrase={passphrase}
            setPassphrase={setPassphrase}
          />
        </motion.div>

        {/* CENTER: VISUALIZATION */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-6 flex flex-col"
        >
          <VisualizationStage
            stages={result?.stages || null}
            mode={mode}
          />
        </motion.div>

        {/* RIGHT: OUTPUT */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-3 flex flex-col"
        >
          <OutputPanel
            output={result?.output || ""}
            durationMs={result?.durationMs ?? null}
            inputBytes={result ? new Blob([input]).size : 0}
            outputBytes={result ? new Blob([result.output]).size : 0}
            mode={mode}
            onUseAsInput={handleUseAsInput}
          />
        </motion.div>

      </div>

      {/* BOTTOM: HISTORY */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="h-80"
      >
        <HistoryPanel />
      </motion.div>

    </div>
  );
}
