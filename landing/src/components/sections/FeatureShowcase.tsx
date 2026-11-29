"use client";

import React from "react";
import { motion } from "framer-motion";
import { Map, TrafficCone, BellRing, Smartphone, Navigation, Users, Zap, ShieldCheck, Cpu } from "lucide-react";

export function FeatureShowcase() {
  const features = [
    {
      title: "Živá Mapa Areálu",
      subtitle: "Full-Site Awareness",
      description: "Interaktivní přehled všech zón v reálném čase. Jeden pohled stačí k identifikaci úzkých míst.",
      icon: Map,
      detail: "Live 2D/3D Tracking",
      accent: "text-accent border-accent/20 bg-accent/5",
      code: "SITE_MAP_v2.4"
    },
    {
      title: "Semafor připravenosti",
      subtitle: "Smart Gatekeeping",
      description: "Automatický systém, který vpustí firmu do zóny až ve chvíli, kdy je předchozí úkon 100% hotov.",
      icon: TrafficCone,
      detail: "Ready_to_Work Sync",
      accent: "text-ready border-ready/20 bg-ready/5",
      code: "GATE_SYNC_01"
    },
    {
      title: "Okamžité Notifikace",
      subtitle: "Direct Sub-Comms",
      description: "Změna v harmonogramu? Všichni subdodavatelé dostanou upozornění do mobilu během sekundy.",
      icon: BellRing,
      detail: "Sector_Push Active",
      accent: "text-waiting border-waiting/20 bg-waiting/5",
      code: "COMMS_PUSH_33"
    }
  ];

  return (
    <section id="features" className="py-48 bg-[#09090b] relative overflow-hidden">
      <div className="absolute inset-0 app-grid opacity-10 pointer-events-none" />
      
      <div className="max-w-[95%] mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
           <div className="space-y-4">
              <div className="flex items-center gap-3">
                 <div className="h-4 w-1 bg-accent rounded-full" />
                 <span className="text-[10px] font-black tracking-widest text-accent uppercase">Technologie & Efektivita</span>
              </div>
              <h2 className="text-4xl md:text-8xl font-black text-white uppercase tracking-tighter leading-none">
                 3 Pilíře Kontroly
              </h2>
           </div>
           <p className="text-zinc-500 font-mono text-xs max-w-sm uppercase tracking-widest leading-relaxed">
              [ ACCESS_LOGS: GRANTED ] <br />
              Nasazením Centrixu získáte absolutní přehled o každém pohybu na vašem staveništi.
           </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {features.map((feature, i) => (
             <motion.div
               key={i}
               initial={{ opacity: 0, scale: 0.95 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true }}
               transition={{ delay: i * 0.15 }}
               className="group relative p-10 bg-zinc-950 border border-white/5 rounded-2xl hover:border-accent/30 transition-all cursor-default"
             >
                <div className="absolute top-4 right-4 flex flex-col items-end gap-1 opacity-20">
                   <div className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest leading-none">{feature.code}</div>
                   <div className="h-px w-8 bg-zinc-800" />
                </div>

                <div className={`w-16 h-16 rounded-lg flex items-center justify-center border mb-10 transform group-hover:-rotate-3 transition-transform ${feature.accent}`}>
                   <feature.icon className="h-8 w-8" />
                </div>
                
                <div className="space-y-6">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest leading-none">{feature.subtitle}</p>
                      <h3 className="text-3xl font-black text-white uppercase tracking-tighter">{feature.title}</h3>
                   </div>
                   <p className="text-zinc-500 font-medium leading-relaxed text-sm">
                      {feature.description}
                   </p>
                </div>

                <div className="mt-12 flex items-center gap-2">
                   <div className="px-3 py-1 rounded bg-zinc-900 text-[10px] font-black uppercase text-zinc-400 border border-zinc-800">
                      {feature.detail}
                   </div>
                   <div className="h-px flex-1 bg-zinc-900" />
                </div>
             </motion.div>
           ))}
        </div>

        {/* Technical Central Visual */}
        <div className="mt-40 relative rounded-3xl border border-white/5 bg-zinc-950/50 p-12 md:p-32 flex flex-col items-center justify-center text-center space-y-12 overflow-hidden group">
           <div className="absolute inset-0 app-grid opacity-5 pointer-events-none" />
           <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-transparent pointer-events-none z-10" />

           <motion.div 
             animate={{ rotate: 360 }}
             transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
             className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-accent/10 rounded-full flex items-center justify-center -z-10 group-hover:border-accent/20 transition-colors"
           >
              <div className="w-[400px] h-[400px] border border-accent/5 rounded-full" />
              <div className="w-[580px] h-[580px] border border-white/5 rounded-full" />
           </motion.div>

           <div className="space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-accent text-[9px] font-black uppercase tracking-[0.3em]">Module_Sync:Active</div>
              <h3 className="text-4xl md:text-8xl font-black text-white uppercase tracking-tighter max-w-4xl leading-[0.85]">
                VŠICHNI POJPOJENI. <br />
                <span className="text-accent underline underline-offset-16 decoration-accent/20 italic">V REÁLNÉM ČASE.</span>
              </h3>
           </div>

           <div className="flex flex-col items-center gap-6 relative z-10">
              <p className="text-zinc-500 max-w-xl font-medium text-lg leading-relaxed">
                 Eliminuje zbytečnou komunikaci a chyby. Váš dispečink se mění z hašení požárů na precizní řízení skrze jeden technický portál.
              </p>
              <div className="flex gap-4">
                 <Cpu className="text-accent/30 w-8 h-8" />
                 <ShieldCheck className="text-accent/30 w-8 h-8" />
                 <Zap className="text-accent/30 w-8 h-8" />
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}
