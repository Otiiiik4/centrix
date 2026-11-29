"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";

export function Navbar() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center p-6"
    >
      <nav className="flex items-center justify-between w-full max-w-[95%] px-8 py-4 rounded-xl border border-white/5 bg-black/40 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center transform rotate-45 group hover:rotate-90 transition-transform">
            <LayoutGrid className="text-white w-6 h-6 -rotate-45 group-hover:-rotate-90 transition-transform" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white uppercase leading-none">GetCentrix</span>
            <span className="text-[9px] font-black text-accent tracking-[0.2em] uppercase opacity-80 leading-none mt-1 whitespace-nowrap">Powered by Centrix</span>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-12 text-xs font-black text-zinc-500 uppercase tracking-widest">
          <Link href="#problem" className="hover:text-accent transition-colors">Problém</Link>
          <Link href="#features" className="hover:text-accent transition-colors">Funkce</Link>
          <Link href="#roi" className="hover:text-accent transition-colors">ROI Výpočet</Link>
          <div className="h-4 w-px bg-zinc-800" />
          <Link href="/login" className="hover:text-white transition-colors">Portál</Link>
        </div>

        <div className="flex items-center gap-6">
          <Button variant="outline" size="sm" className="hidden sm:flex border-zinc-800 bg-transparent text-zinc-400 font-bold px-6 hover:bg-zinc-800 rounded-lg">
            Dokumentace
          </Button>
          <Button size="sm" className="rounded-lg font-black px-6 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            Vyžádat Demo
          </Button>
        </div>
      </nav>
    </motion.header>
  );
}
