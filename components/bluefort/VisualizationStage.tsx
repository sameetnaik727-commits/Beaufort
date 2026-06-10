"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { BluefortStage } from "@/lib/bluefort";
import { StageNode } from "./StageNode";
import { cn } from "@/lib/utils";

interface VisualizationStageProps {
  stages: BluefortStage[] | null;
  mode: "encrypt" | "decrypt";
}

export function VisualizationStage({ stages, mode }: VisualizationStageProps) {
  if (!stages || stages.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-8 bg-surface/50 border border-border/50 rounded-lg border-dashed">
        <div className="w-16 h-16 rounded-full border-2 border-border flex items-center justify-center mb-4">
          <div className="w-2 h-2 rounded-full bg-text-muted animate-ping"></div>
        </div>
        <p className="text-text-muted font-display uppercase tracking-widest text-sm">Awaiting Input Pipeline</p>
      </div>
    );
  }

  // To simulate the arrows "flowing", we just use an animated gradient or simple framer motion.
  return (
    <div className="flex-grow p-8 bg-surface border border-border rounded-xl shadow-lg relative overflow-hidden flex flex-col justify-center">
      <h2 className="absolute top-8 left-8 text-xl font-display text-text-primary tracking-wider uppercase">
        Execution Pipeline
      </h2>
      
      <div className="w-full overflow-x-auto pb-6 mt-16 pt-12">
        <div className="flex items-center min-w-max justify-between px-8">
          {stages.map((stage, index) => {
            const isLast = index === stages.length - 1;
            
            return (
              <div key={`${stage.name}-${index}`} className="flex items-center">
                <StageNode
                  stage={stage}
                  index={index}
                  isActive={true}
                  mode={mode}
                />
                
                {!isLast && (
                  <div className="mx-4 flex flex-col items-center justify-center w-16 relative">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: index * 0.2 + 0.3, duration: 0.3 }}
                      className={cn(
                        "h-[2px] w-full origin-left",
                        mode === "encrypt" ? "bg-encrypt" : "bg-decrypt"
                      )}
                    />
                    {mode === "encrypt" ? (
                      <ArrowRight size={16} className="absolute text-encrypt right-0 animate-pulse" />
                    ) : (
                      <ArrowLeft size={16} className="absolute text-decrypt left-0 animate-pulse" />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
