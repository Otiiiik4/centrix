"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronRight, Target, Activity, ShieldCheck, Zap, BarChart3, Crosshair, PlayCircle } from "lucide-react";
import { HUDOverlay } from "@/components/ui/HUDOverlay";
import { LiveDemo } from "@/components/sections/LiveDemo";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#09090b] px-4 md:px-12 py-32 text-center app-grid">
      <HUDOverlay />

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "circOut" }}
        className="relative z-10 w-full max-w-full space-y-12"
      >
        <div className="flex flex-col items-center space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.4em] text-accent ring-1 ring-accent/20 animate-pulse">
            <Target className="w-3 h-3" />
            System Status: Optimal / Active Tracking
          </div>

          <h1 className="text-5xl md:text-[10rem] font-black tracking-tighter text-white leading-[0.85] drop-shadow-[0_0_80px_rgba(255,255,255,0.05)]">
            KONEC STAVEBNÍCH <br />
            <span className="text-accent underline decoration-accent/20 underline-offset-32">KOLIZÍ.</span>
          </h1>

          <p className="mx-auto max-w-3xl text-sm md:text-xl font-mono text-zinc-500 uppercase tracking-[0.1em] leading-relaxed">
            [ COORDINATION PROTOCOL v4.2 ] <br />
            Inteligentní systém pro dispečery, který eliminuje prostoje v reálném čase.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-8">
            <Button 
              size="xl" 
              className="rounded-lg font-black transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(6,182,212,0.5)] px-12 uppercase tracking-widest text-sm"
            >
              Vidět Centrix v akci
              <ChevronRight className="ml-2 h-5 w-5 stroke-[4]" />
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              className="border-zinc-800 bg-black/40 text-zinc-400 hover:bg-zinc-800 rounded-lg backdrop-blur-xl transition-all px-12 font-black uppercase tracking-widest text-sm"
            >
              Sjednat Konzultaci
            </Button>
          </div>
        </div>

        {/* Global Metrics HUD */}
        <div className="pt-24 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-12 max-w-7xl mx-auto w-full">
          {[ 
            { label: "Active Project ROI", val: "+14.8%", color: "text-accent" },
            { label: "Sync Latency", val: "2.4ms", color: "text-zinc-500" },
            { label: "Coordination Errors", val: "0.00%", color: "text-ready" },
            { label: "Fleet Capacity", val: "98.2%", color: "text-zinc-500" }
          ].map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 + index * 0.1 }}
              className="flex flex-col items-center md:items-start gap-1 font-mono group cursor-default"
            >
              <div className="text-[9px] font-black text-zinc-600 uppercase tracking-widest group-hover:text-zinc-400 transition-colors">{item.label}</div>
              <div className={`text-2xl md:text-4xl font-black tabular-nums transition-all ${item.color}`}>
                {item.val}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Live Mission Control Interactivity */}
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 1.2, ease: "circOut" }}
        className="mt-32 relative z-10 w-full max-w-[95%] mx-auto"
      >
        <div className="flex flex-col items-center mb-10 space-y-4">
           <div className="flex items-center gap-2 px-4 py-1.5 bg-accent/20 border border-accent/40 rounded-full text-accent text-[9px] font-black uppercase tracking-[0.4em]">
              <PlayCircle className="w-3 h-3" />
              Live_Product_Module: Active
           </div>
           <h3 className="text-xl md:text-3xl font-black text-white uppercase tracking-tighter">Zažijte <span className="text-accent underline decoration-accent/20 underline-offset-8 italic">absolutní kontrolu.</span></h3>
        </div>

        <LiveDemo />

        {/* Global HUD Badge Overlays */}
        <div className="absolute top-12 left-12 space-y-1 hidden md:block z-30 pointer-events-none">
           <motion.div 
             animate={{ y: [0, -10, 0] }}
             transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
             className="p-3 bg-black/80 border border-white/5 rounded-lg shadow-2xl"
           >
             <div className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Sector_Coordination</div>
             <div className="text-lg font-black text-white">100% Synced</div>
           </motion.div>
        </div>

        <div className="absolute bottom-24 right-12 space-y-1 hidden md:block z-30 pointer-events-none">
           <motion.div 
             animate={{ y: [0, 10, 0] }}
             transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
             className="p-3 bg-black/80 border border-accent/20 rounded-lg shadow-2xl"
           >
             <div className="text-[8px] font-black text-accent uppercase tracking-widest">Direct_Link</div>
             <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 text-accent animate-pulse" />
                <span className="text-lg font-black text-white uppercase italic">Realtime</span>
             </div>
           </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
