"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, Send, ShieldCheck, Database, Globe, User, Building2, Phone } from "lucide-react";

export function RequestDemoForm() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.name) return;
    
    setStatus('submitting');
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    setStatus('success');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <AnimatePresence mode="wait">
        {status !== 'success' ? (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onSubmit={handleSubmit}
            className="space-y-6 bg-zinc-900/50 backdrop-blur-xl p-8 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
            
            <div className="space-y-2">
               <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Žádost o Demo</h3>
               <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">Connect_Terminal // Centrix_Auth</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative group">
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="JMÉNO A PŘÍJMENÍ"
                    className="w-full bg-black border border-zinc-800 rounded-lg px-5 py-4 text-[10px] font-mono text-white tracking-widest focus:outline-none focus:border-accent/60 transition-all placeholder:text-zinc-700"
                  />
                  <User className="absolute right-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-800 group-focus-within:text-accent transition-colors" />
                </div>
                <div className="relative group">
                  <input
                    type="text"
                    name="company"
                    required
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="NÁZEV SPOLEČNOSTI"
                    className="w-full bg-black border border-zinc-800 rounded-lg px-5 py-4 text-[10px] font-mono text-white tracking-widest focus:outline-none focus:border-accent/60 transition-all placeholder:text-zinc-700"
                  />
                  <Building2 className="absolute right-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-800 group-focus-within:text-accent transition-colors" />
                </div>
              </div>

              <div className="relative group">
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="FIREMNÍ EMAIL"
                  className="w-full bg-black border border-zinc-800 rounded-lg px-5 py-4 text-[10px] font-mono text-white tracking-widest focus:outline-none focus:border-accent/60 transition-all placeholder:text-zinc-700"
                />
                <Globe className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-800 group-focus-within:text-accent transition-colors" />
              </div>

              <div className="relative group">
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="TELEFONNÍ ČÍSLO"
                  className="w-full bg-black border border-zinc-800 rounded-lg px-5 py-4 text-[10px] font-mono text-white tracking-widest focus:outline-none focus:border-accent/60 transition-all placeholder:text-zinc-700"
                />
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-800 group-focus-within:text-accent transition-colors" />
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 border border-zinc-900 rounded-lg bg-black/40">
                 <div className="space-y-1">
                    <div className="text-[7px] font-black text-zinc-600 uppercase tracking-widest">Protocol_Verify</div>
                    <div className="text-[10px] font-mono text-zinc-400">TLS_1.3_SYNC</div>
                 </div>
                 <div className="space-y-1 text-right">
                    <div className="text-[7px] font-black text-zinc-600 uppercase tracking-widest">Auth_Status</div>
                    <div className="text-[10px] font-mono text-ready uppercase">Ready_To_Link</div>
                 </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={status === 'submitting'}
              className="w-full py-8 rounded-xl font-black uppercase tracking-[0.3em] shadow-[0_0_40px_rgba(6,182,212,0.25)] group relative overflow-hidden"
            >
              {status === 'submitting' ? (
                <div className="flex items-center gap-3">
                   <Loader2 className="w-5 h-5 animate-spin" />
                   <span>Prověřuji Uzel...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                   <span>Vyžádat Přístup</span>
                   <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>

            <div className="flex items-center justify-between pt-4 opacity-30 group">
               <div className="flex items-center gap-2 text-[8px] font-black text-zinc-500 uppercase tracking-[0.3em]">
                  <ShieldCheck className="w-3 h-3" />
                  CENTR_AUTH: ENABLED
               </div>
               <Database className="w-3 h-3 text-zinc-500" />
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-ready/10 border border-ready/20 p-12 rounded-2xl text-center space-y-6 backdrop-blur-xl shadow-[0_0_80px_rgba(34,197,94,0.1)] py-24"
          >
            <div className="w-20 h-20 bg-ready/20 rounded-full flex items-center justify-center mx-auto border border-ready/40 shadow-[0_0_40px_rgba(34,197,94,0.3)]">
               <CheckCircle2 className="w-10 h-10 text-ready" />
            </div>
            <div className="space-y-3">
               <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Žádost Přijata</h3>
               <p className="text-zinc-400 font-medium text-sm max-w-sm mx-auto leading-relaxed uppercase tracking-wider text-[10px]">
                  [ TERMINAL_SYNC: SUCCESS ] <br />
                  Vaše data byla zašifrována a odeslána do centrály Centrix. Náš tým vás bude kontaktovat pro nastavení dispečinku.
               </p>
            </div>
            <Button 
              onClick={() => setStatus('idle')}
              variant="outline" 
              className="border-zinc-800 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg uppercase tracking-widest text-[10px] font-black"
            >
              Nová_Relace
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
