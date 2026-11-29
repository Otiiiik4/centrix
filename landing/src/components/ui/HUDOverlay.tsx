"use client";

import React from "react";
import { motion } from "framer-motion";
import { Crosshair } from "lucide-react";

export function HUDOverlay() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Target Corners */}
      <div className="absolute top-8 left-8 text-white/10 flex flex-col items-center">
        <Crosshair className="w-10 h-10 mb-2 animate-pulse" />
        <span className="font-mono text-[10px] tracking-[0.5em] uppercase opacity-50">Targeting</span>
      </div>
      
      <div className="absolute bottom-8 right-8 text-white/10 flex flex-col items-end">
        <span className="font-mono text-[10px] tracking-[0.5em] uppercase opacity-50 mb-2">Sync:Active</span>
        <div className="w-24 h-px bg-white/10" />
      </div>

      {/* Decorative lines */}
      <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-white/5 to-transparent" />
      <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-white/5 to-transparent" />
      
      {/* Scanning bar */}
      <motion.div 
        animate={{ top: ["-10%", "110%"] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 right-0 h-[2px] bg-accent/20 blur-sm shadow-[0_0_15px_rgba(6,182,212,0.5)] opacity-30"
      />
    </div>
  );
}
