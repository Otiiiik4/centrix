"use client";

import React from "react";
import { motion } from "framer-motion";
import { RequestDemoForm } from "@/components/sections/RequestDemoForm";
import { HUDOverlay } from "@/components/ui/HUDOverlay";
import { ShieldCheck, Database, Globe, Cpu } from "lucide-react";

export function CTASection() {
  return (
    <section id="cta" className="relative py-48 bg-[#09090b] overflow-hidden border-t border-white/5 app-grid">
      <HUDOverlay />
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 blur-[200px] rounded-full pointer-events-none opacity-20" />
      
      <div className="max-w-[95%] mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
           <div className="space-y-12">
              <div className="space-y-6">
                 <div className="flex items-center gap-3">
                    <div className="h-4 w-1 bg-accent rounded-full animate-pulse" />
                    <span className="text-[10px] font-black tracking-widest text-accent uppercase">Onboarding_Gateway</span>
                 </div>
                 <h2 className="text-4xl md:text-8xl font-black text-white uppercase tracking-tighter leading-[0.85]">
                    PŘIPOJTE <br />
                    VAŠI <span className="text-accent underline decoration-accent/20 underline-offset-16 italic">STAVBU.</span>
                 </h2>
                 <p className="text-2xl text-zinc-500 font-medium leading-[1.4] border-l-2 border-zinc-800 pl-8 max-w-xl">
                    Průměrná doba implementace u standardního projektu je 48 hodin. Začněte šetřit miliony ještě tento týden.
                 </p>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-4">
                 {[
                   { label: "Data Security", val: "Tier IV", icon: Database },
                   { label: "Deployment", val: "Cloud/Local", icon: Cpu }
                 ].map((item, i) => (
                   <div key={i} className="space-y-3">
                      <div className="flex items-center gap-3 text-zinc-600 group">
                         <item.icon className="h-4 w-4 group-hover:text-accent transition-colors" />
                         <span className="text-[9px] font-black uppercase tracking-widest">{item.label}</span>
                      </div>
                      <div className="text-xl font-black text-white uppercase tracking-tighter">{item.val}</div>
                   </div>
                 ))}
              </div>
           </div>

           <motion.div
             initial={{ opacity: 0, scale: 0.98 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 1 }}
           >
              <RequestDemoForm />
           </motion.div>
        </div>
      </div>
    </section>
  );
}
