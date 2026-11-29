"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Globe, Cpu, Database, LayoutGrid } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#09090b] px-6 py-48 border-t border-white/5 overflow-hidden relative app-grid">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      
      <div className="max-w-[95%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-24 relative z-10">
        {/* Technical Brand & CTA */}
        <div className="lg:col-span-7 space-y-16">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center transform rotate-45">
                <LayoutGrid className="text-white w-7 h-7 -rotate-45" />
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-black tracking-tight text-white uppercase leading-none">GetCentrix</span>
                <span className="text-[10px] font-black text-accent tracking-[0.4em] uppercase opacity-80 mt-1 whitespace-nowrap">Powered by Centrix</span>
              </div>
            </div>
            <h2 className="text-5xl md:text-[8rem] font-black text-white uppercase tracking-tighter leading-[0.8] max-w-5xl">
              OVLÁDNĚTE <br />
              <span className="text-zinc-700 italic">VAŠE STAVENIŠTĚ.</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-8">
            <Button size="xl" className="rounded-lg font-black px-16 group transition-all hover:scale-105 active:scale-95 shadow-[0_0_50px_rgba(6,182,212,0.4)] uppercase tracking-[0.1em]">
              Sjednat Demo_v2
            </Button>
            <Button variant="outline" size="xl" className="rounded-lg font-bold px-16 bg-black/40 backdrop-blur-2xl transition-all hover:bg-zinc-900 border-zinc-800 text-zinc-400 uppercase tracking-[0.1em]">
               Technická Konzultace
            </Button>
          </div>

          <div className="flex items-center gap-8 text-xs font-mono text-zinc-500 uppercase tracking-widest pl-4 border-l-2 border-zinc-900">
             <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-accent" />
                <span>Multi-Site Hub</span>
             </div>
             <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-accent" />
                <span>Secure_Sync_v4.2</span>
             </div>
          </div>
        </div>

        {/* Diagnostic Links */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-16">
           <div className="space-y-12">
              <h3 className="text-sm font-black text-white uppercase tracking-[0.3em] border-b border-zinc-900 pb-5">Access_Points</h3>
              <ul className="space-y-6 text-zinc-500 font-medium text-sm">
                 <li className="flex items-center gap-4 group cursor-pointer hover:text-white transition-colors">
                    <Mail className="h-4 w-4 text-accent/60 group-hover:text-accent" />
                    <span className="font-mono">COMMS@CENTRIX.CZ</span>
                 </li>
                 <li className="flex items-center gap-4 group cursor-pointer hover:text-white transition-colors">
                    <Phone className="h-4 w-4 text-accent/60 group-hover:text-accent" />
                    <span className="font-mono">+420 800 PROTOCOL</span>
                 </li>
                 <li className="flex items-center gap-4">
                    <MapPin className="h-4 w-4 text-zinc-800" />
                    <span className="font-mono">PRAHA_CENTRUM_CZ</span>
                 </li>
              </ul>
           </div>

           <div className="space-y-12">
              <h3 className="text-sm font-black text-white uppercase tracking-[0.3em] border-b border-zinc-900 pb-5">Resources</h3>
              <ul className="space-y-6 text-zinc-500 font-mono text-xs tracking-widest">
                 <li className="hover:text-accent transition-colors cursor-pointer uppercase">API_Documentation</li>
                 <li className="hover:text-accent transition-colors cursor-pointer uppercase">Site_Integration</li>
                 <li className="hover:text-accent transition-colors cursor-pointer uppercase">Enterprise_Pricing</li>
                 <li className="hover:text-accent transition-colors cursor-pointer uppercase">Status_Dashboard</li>
              </ul>
           </div>
        </div>
      </div>

      {/* Extreme Bottom System Metadata */}
      <div className="max-w-[95%] mx-auto pt-48 mt-48 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-12 text-zinc-700">
         <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 group cursor-pointer">
              <Globe className="h-4 w-4 group-hover:text-accent transition-colors" />
              <span className="text-[9px] font-black uppercase tracking-[0.4em]">Region: GLOBAL-ACTIVE</span>
            </div>
            <div className="h-3 w-px bg-zinc-900" />
            <span className="text-[9px] font-mono uppercase tracking-[0.2em] animate-pulse">Sync_Check: OK // latency: 12ms</span>
         </div>
         <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">
            © 2026 CENTRIX INDUSTRIAL OS. [ ALL_RIGHTS_RESERVED ]
         </p>
         <div className="flex items-center gap-10 text-[9px] font-black uppercase tracking-[0.4em]">
            <span className="hover:text-accent cursor-pointer transition-colors">GDPR_COMPLIANCE</span>
            <span className="hover:text-accent cursor-pointer transition-colors">TERMS_v4</span>
         </div>
      </div>

      {/* Decorative Cyan Scanner */}
      <div className="absolute -bottom-48 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-accent/20 blur-[150px] opacity-10 pointer-events-none" />
    </footer>
  );
}
