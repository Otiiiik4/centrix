"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { Calculator, Zap, Cpu, MousePointer2 } from "lucide-react";

export function ROICalculator() {
  const [companiesPerDay, setCompaniesPerDay] = useState([12]);
  
  const calculateSavings = useMemo(() => {
    const val = companiesPerDay[0];
    const hrsPerCompany = 1.25; // Coordination savings per day
    const workingDays = 22; // Month
    const hourlyRate = 1450; // Enterprise CZK rate

    const hours = Math.round(val * hrsPerCompany * workingDays);
    const money = hours * hourlyRate;

    return {
      hours,
      money: money.toLocaleString("cs-CZ"),
      efficiencyBoost: Math.min(Math.round((val / 60) * 15) + 5, 20),
    };
  }, [companiesPerDay]);

  return (
    <section id="roi" className="py-48 bg-[#09090b] px-6 relative overflow-hidden border-t border-white/5">
      <div className="absolute inset-0 app-grid opacity-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-96 bg-accent/5 blur-[150px] opacity-10" />

      <div className="max-w-[85%] mx-auto space-y-24 relative z-10">
        <div className="text-center space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 text-accent bg-accent/10 w-fit mx-auto px-6 py-2 rounded-lg border border-accent/20"
          >
             <Cpu className="h-4 w-4" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">ROI-PROTOCOL-CALC v2.0</span>
          </motion.div>
          <h2 className="text-4xl md:text-[8rem] font-black text-white uppercase tracking-tighter leading-[0.8] drop-shadow-[0_0_80px_rgba(6,182,212,0.1)]">
            KOLIK <span className="text-accent italic">UŠETŘÍTE</span> <br />
            KAŽDÝ MĚSÍC?
          </h2>
          <p className="text-2xl text-zinc-500 font-medium max-w-2xl mx-auto uppercase tracking-tighter opacity-80 italic">
             [ Simulation Mode ] Zadejte průměrný počet firem v denním cyklu staveniště.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
           {/* Controls Card */}
           <Card className="lg:col-span-4 bg-zinc-950 border-white/5 shadow-2xl p-10 flex flex-col justify-center space-y-12 relative overflow-hidden group hover:border-accent/20 transition-all">
              <div className="absolute inset-0 app-grid opacity-5 pointer-events-none" />
              
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">Resource_Density</label>
                    <MousePointer2 className="h-4 w-4 text-accent/50 animate-bounce" />
                 </div>
                 <div className="flex items-baseline gap-4">
                    <span className="text-7xl font-black text-accent tabular-nums tracking-tighter">{companiesPerDay[0]}</span>
                    <span className="text-xs font-black text-zinc-700 uppercase tracking-widest leading-none">Units / Day</span>
                 </div>
              </div>

              <div className="space-y-6">
                 <Slider
                   value={companiesPerDay}
                   onValueChange={setCompaniesPerDay}
                   max={80}
                   min={2}
                   step={1}
                   className="cursor-pointer py-4"
                 />
                 <div className="flex justify-between text-[9px] font-mono text-zinc-700 uppercase tracking-widest">
                    <span>Min: 02</span>
                    <span>Max: 80</span>
                 </div>
              </div>
           </Card>

           {/* Results Cards */}
           <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <motion.div 
                key={calculateSavings.hours}
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-12 rounded-2xl bg-black border border-white/5 flex flex-col justify-between hover:border-zinc-800 transition-all"
              >
                <div className="space-y-4">
                   <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 w-fit text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Cycle_Hours_Release</div>
                   <div className="flex items-baseline gap-3">
                      <span className="text-8xl font-black text-white">{calculateSavings.hours}</span>
                      <span className="text-2xl text-zinc-700 font-black uppercase tracking-tight">HRS</span>
                   </div>
                </div>
                <p className="text-zinc-600 text-sm font-medium border-l border-zinc-800 pl-4">Uvolněná kapacita pro klíčové zaměstnance.</p>
              </motion.div>

              <motion.div 
                key={calculateSavings.money}
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-12 rounded-2xl bg-accent border border-cyan-400 relative overflow-hidden group shadow-[0_30px_100px_-20px_rgba(6,182,212,0.3)] hover:scale-[1.01] transition-transform"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 translate-x-1/4 -translate-y-1/4 group-hover:scale-120 transition-transform">
                   <Calculator className="h-48 w-48 text-white fill-current" />
                </div>
                
                <div className="space-y-8 relative z-10 flex flex-col h-full justify-between">
                   <div className="space-y-4">
                      <div className="px-3 py-1 bg-white/20 border border-white/20 w-fit text-[9px] font-black text-cyan-950 uppercase tracking-widest">Monthly_Direct_Profit</div>
                      <div className="flex items-baseline gap-3">
                         <span className="text-7xl font-black text-white">{calculateSavings.money}</span>
                         <span className="text-xl text-cyan-950 font-black uppercase tracking-tighter">Kč</span>
                      </div>
                   </div>

                   <div className="flex items-center gap-3 text-cyan-950 font-black text-[11px] uppercase tracking-widest bg-white/30 w-fit px-5 py-2 rounded-lg backdrop-blur-xl border border-white/20">
                      <Zap className="w-4 h-4" />
                      +{calculateSavings.efficiencyBoost}% Precision Boost
                   </div>
                </div>
              </motion.div>
           </div>
        </div>
        
        <div className="text-[10px] text-zinc-700 text-center font-mono uppercase tracking-[0.3em] opacity-40 py-12 border-t border-zinc-900">
          [!] Odhady vycházejí z průmyslového standardu eliminace neplánovaných prostojů a optimalizace multi-site termínů.
        </div>
      </div>
    </section>
  );
}
