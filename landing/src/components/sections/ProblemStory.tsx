"use client";

import React from "react";
import { motion } from "framer-motion";
import { AlertCircle, Clock, TrendingDown, Target, ShieldAlert } from "lucide-react";

export function ProblemStory() {
  const painPoints = [
    {
      icon: Clock,
      title: "Mrtvý čas subdodavatelů",
      description: "Elektrikáři přijedou, když je beton ještě mokrý. Hodiny, které platíte vy, jsou vyhozené do koše.",
      color: "text-blocked",
      code: "ERR_SYNC_04"
    },
    {
      icon: TrendingDown,
      title: "Finanční krvácení",
      description: "Každý den zpoždění na velkém projektu stojí statisíce. Bez kontroly jen sledujete, jak mizí marže.",
      color: "text-waiting",
      code: "LOSS_DAILY_MAX"
    },
    {
      icon: AlertCircle,
      title: "Absence koordinace",
      description: "Telefonáty a Excel nestačí. Informace se ztrácejí v šumu a chyby se kupí na sebe.",
      color: "text-accent",
      code: "NULL_DATA_SYST"
    }
  ];

  return (
    <section id="problem" className="relative py-48 bg-[#09090b] overflow-hidden border-y border-white/5">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:100px_100px] pointer-events-none" />

      <div className="max-w-[95%] mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 space-y-12"
          >
            <div className="space-y-4">
              <div className="text-[10px] font-black text-blocked bg-blocked/10 w-fit px-3 py-1 border border-blocked/20 uppercase tracking-widest">Incident_Report [CRITICAL_LOSS]</div>
              <h2 className="text-4xl md:text-8xl font-black text-white uppercase tracking-tighter leading-[0.9]">
                Drahá noční můra <br />
                <span className="text-zinc-600">developerů</span>
              </h2>
            </div>
            
            <p className="text-xl md:text-3xl text-zinc-400 leading-relaxed font-medium max-w-2xl italic border-l-2 border-zinc-800 pl-8">
              "Stropní deska není hotová, ale tesaři už stojí na bráně. Znáte to? Tato neefektivita zabíjí vaše zisky."
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 pt-4">
              {painPoints.map((point, index) => (
                <div key={index} className="flex flex-col gap-4 group">
                  <div className="flex items-center gap-4">
                    <div className={`p-4 rounded-lg bg-zinc-900 border border-zinc-800 transition-all ${point.color} group-hover:scale-105 shadow-xl`}>
                      <point.icon className="h-6 w-6" />
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 opacity-50 tracking-widest">{point.code}</div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-white uppercase tracking-tighter">{point.title}</h3>
                    <p className="text-zinc-500 font-medium leading-relaxed text-sm">{point.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Visual Technical Loss Representation */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="lg:col-span-5 relative"
          >
             <div className="aspect-square bg-zinc-950 border border-white/5 p-12 flex flex-col justify-between relative overflow-hidden group shadow-[0_0_50px_rgba(0,0,0,1)]">
                {/* HUD scan overlay */}
                <div className="absolute inset-x-0 h-px bg-blocked/40 animate-scan top-1/2 z-20" />
                
                <div className="flex justify-between items-start">
                   <div className="space-y-2">
                       <div className="text-[10px] font-black text-blocked uppercase tracking-[0.3em]">Collision_Alert // Sector_04</div>
                       <div className="h-px w-32 bg-blocked/20" />
                   </div>
                   <ShieldAlert className="text-blocked w-10 h-10 animate-[pulse_2s_ease-in-out_infinite]" />
                </div>

                <div className="relative flex-1 flex flex-col items-center justify-center space-y-4">
                   <div className="absolute inset-0 app-grid opacity-20" />
                   <Target className="text-blocked/20 w-48 h-48 absolute animate-spin-slow" />
                   <div className="text-8xl font-black text-white tabular-nums drop-shadow-[0_0_40px_rgba(239,68,68,0.3)]">
                      -140<span className="text-2xl ml-2">$</span>
                   </div>
                   <div className="text-xs font-black text-zinc-500 uppercase tracking-widest">Hourly_Bleed_Rate</div>
                </div>

                <div className="space-y-4 border-t border-zinc-800 pt-8">
                   <div className="flex justify-between items-baseline">
                      <div className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Status:Coordination_Failure</div>
                      <div className="text-[10px] text-blocked font-black uppercase tracking-widest animate-pulse">Critical_Violation</div>
                   </div>
                   <div className="h-1.5 w-full bg-zinc-900 overflow-hidden">
                      <motion.div 
                        initial={{ width: "0%" }}
                        whileInView={{ width: "85%" }}
                        className="h-full bg-blocked shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
                      />
                   </div>
                </div>
             </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
