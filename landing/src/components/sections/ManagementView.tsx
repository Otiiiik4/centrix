"use client";

import React from "react";
import { motion } from "framer-motion";
import { BarChart3, PieChart, TrendingUp, CheckCircle2, Layout, Database } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function ManagementView() {
  return (
    <section className="py-48 bg-[#09090b] relative overflow-hidden app-grid">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-[95%] mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row gap-32 items-center">
           <div className="lg:w-5/12 space-y-12 order-2 lg:order-1">
              <div className="space-y-6">
                 <div className="flex items-center gap-3">
                    <div className="h-4 w-1 bg-ready rounded-full" />
                    <span className="text-[10px] font-black tracking-widest text-ready uppercase">Executive Dashboard</span>
                 </div>
                 <h2 className="text-4xl md:text-8xl font-black text-white uppercase tracking-tighter leading-[0.85]">
                    Pohled z <br />
                    <span className="text-ready">vrtulníku</span>
                 </h2>
                 <p className="text-2xl text-zinc-400 font-medium leading-[1.4] border-l-2 border-zinc-800 pl-8">
                    Už nemusíte být na stavbě 24/7. GetCentrix poskytuje surová i agregovaná data pro strategická rozhodnutí.
                 </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                 {[ 
                   { title: "Reporty v reálném čase", desc: "Okamžitý přehled o postupu subdodavatelů na jeden klik.", code: "RT_REP_v4" },
                   { title: "Nulové riziko kolizí", desc: "Systém automaticky blokuje nebezpečné souběhy prací.", code: "SHIELD_PR" },
                   { title: "Digitální deník", desc: "Kompletní historie a záznamy na jednom místě.", code: "DB_HIST_LOG" },
                   { title: "Optimalizace nákladů", desc: "Data odhalují, kde pálíte peníze a jak proces zrychlit.", code: "ROI_OPT_M" }
                 ].map((item, i) => (
                   <div key={i} className="space-y-4 group">
                      <div className="flex items-center gap-4">
                         <div className="p-2 rounded bg-ready/10 border border-ready/20">
                            <CheckCircle2 className="h-4 w-4 text-ready" />
                         </div>
                         <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest leading-none">{item.code}</div>
                      </div>
                      <div className="space-y-2">
                         <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none">{item.title}</h3>
                         <p className="text-zinc-500 text-sm font-medium leading-relaxed group-hover:text-zinc-400 transition-colors">
                           {item.desc}
                         </p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <motion.div 
             initial={{ opacity: 0, scale: 0.98 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             className="lg:w-7/12 relative order-1 lg:order-2 w-full"
           >
              {/* Higher fidelity Management Dashboard Mockup */}
              <Card className="p-10 border-white/5 bg-zinc-950/80 backdrop-blur-3xl shadow-[0_40px_120px_-20px_rgba(0,0,0,1)] relative z-10 overflow-hidden group">
                 <div className="absolute inset-0 app-grid opacity-10 pointer-events-none" />
                 
                 <div className="flex items-center justify-between mb-12 border-b border-zinc-800/50 pb-8">
                    <div className="flex items-center gap-6">
                       <div className="p-4 bg-ready/10 rounded-xl border border-ready/20">
                          <BarChart3 className="h-6 w-6 text-ready" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em]">ADMIN-PORTAL-SYNC</p>
                          <p className="text-3xl font-black text-white tracking-tighter uppercase">Enterprise Analytics</p>
                       </div>
                    </div>
                    <div className="flex gap-4">
                       <Database className="text-zinc-800 w-6 h-6" />
                       <Layout className="text-zinc-800 w-6 h-6" />
                    </div>
                 </div>

                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
                    {[
                      { label: "Efficiency", val: "98.2%", detail: "+12.4% vs LY", color: "text-white" },
                      { label: "Active Nodes", val: "142", detail: "All Operational", color: "text-white" },
                      { label: "Safe Sync", val: "100%", detail: "Zero Conflict", color: "text-ready" }
                    ].map((m, i) => (
                      <div key={i} className="p-8 bg-black/40 rounded-2xl border border-zinc-800/40 space-y-4 hover:border-ready/30 transition-all">
                        <div className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em]">{m.label}</div>
                        <div className={`text-5xl font-black tabular-nums tracking-tighter ${m.color}`}>{m.val}</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{m.detail}</div>
                      </div>
                    ))}
                 </div>

                 <div className="h-64 w-full bg-black/60 rounded-2xl border border-zinc-800/40 p-10 flex items-center justify-between relative overflow-hidden">
                    <div className="space-y-6 flex-1">
                       <div className="space-y-4">
                          <div className="flex justify-between text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                             <span>Phase_01 Alignment</span>
                             <span className="text-white">94.2%</span>
                          </div>
                          <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                             <motion.div 
                               initial={{ width: 0 }}
                               whileInView={{ width: "94.2%" }}
                               className="h-full bg-ready shadow-[0_0_15px_rgba(34,197,94,0.3)]" 
                             />
                          </div>
                       </div>
                       <div className="space-y-4">
                          <div className="flex justify-between text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                             <span>Sector_B Integration</span>
                             <span className="text-ready animate-pulse">Scanning...</span>
                          </div>
                          <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50">
                             <motion.div 
                               initial={{ width: 0 }}
                               whileInView={{ width: "42%" }}
                               className="h-full bg-accent/40" 
                             />
                          </div>
                       </div>
                    </div>
                    <div className="hidden sm:flex items-center justify-center p-8">
                       <PieChart className="h-32 w-32 text-zinc-800 stroke-[1]" />
                    </div>
                 </div>
              </Card>

              {/* Decorative glows */}
              <div className="absolute -inset-4 bg-ready/10 blur-[100px] rounded-[3rem] opacity-30 -z-10 animate-pulse" />
           </motion.div>
        </div>
      </div>
    </section>
  );
}
