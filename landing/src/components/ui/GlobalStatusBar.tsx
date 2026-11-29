"use client";

import React from "react";
import { motion } from "framer-motion";
import { useCentrixEngine } from "@/lib/useCentrixEngine";
import { Activity, Users, ShieldCheck, Cpu, Globe } from "lucide-react";

export function GlobalStatusBar() {
  const { efficiency, onlineUsers, lastLog } = useCentrixEngine();

  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 w-full h-12 bg-black/80 backdrop-blur-2xl border-t border-white/5 z-[100] flex items-center px-6 justify-between overflow-hidden"
    >
      {/* Decorative Scanline */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-accent/30 shadow-[0_0_10px_rgba(6,182,212,0.5)] animate-pulse" />
      
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3 border-r border-white/10 pr-8">
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-ready animate-pulse" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">System_Live</span>
           </div>
           <span className="hidden md:inline text-[9px] font-mono text-zinc-600 uppercase">Protocol: Centrix_v4.2.1</span>
        </div>

        <div className="flex items-center gap-10">
           <div className="flex items-center gap-3">
              <Activity className="w-3.5 h-3.5 text-accent" />
              <div className="flex flex-col">
                 <span className="text-[8px] font-black text-zinc-500 uppercase leading-none mb-0.5">Efficiency</span>
                 <span className="text-[11px] font-black text-white tabular-nums tracking-tighter leading-none">{efficiency}%</span>
              </div>
           </div>

           <div className="hidden sm:flex items-center gap-3">
              <Users className="w-3.5 h-3.5 text-zinc-500" />
              <div className="flex flex-col">
                 <span className="text-[8px] font-black text-zinc-500 uppercase leading-none mb-0.5">Live_Sessions</span>
                 <span className="text-[11px] font-black text-white tabular-nums tracking-tighter leading-none">{onlineUsers}</span>
              </div>
           </div>

           <div className="hidden lg:flex items-center gap-3 border-l border-white/10 pl-10">
              <span className="text-[8px] font-black text-accent uppercase tracking-widest">Latest_Log:</span>
              <motion.span 
                key={lastLog}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[10px] font-mono text-zinc-400 truncate max-w-md italic"
              >
                {lastLog}
              </motion.span>
           </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
         <div className="hidden xl:flex items-center gap-4 text-zinc-600">
            <div className="flex items-center gap-1.5">
               <Globe className="w-3 h-3" />
               <span className="text-[9px] font-mono uppercase tracking-[0.2em]">EU_CENTRAL_SYNC</span>
            </div>
            <div className="flex items-center gap-1.5">
               <ShieldCheck className="w-3 h-3" />
               <span className="text-[9px] font-mono uppercase tracking-[0.2em]">SECURE_NODE</span>
            </div>
         </div>
         <div className="w-6 h-6 rounded flex items-center justify-center bg-accent/10 border border-accent/20">
            <Cpu className="w-3 h-3 text-accent" />
         </div>
      </div>
    </motion.div>
  );
}
