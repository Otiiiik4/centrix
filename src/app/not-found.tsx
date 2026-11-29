'use client';

import { motion } from "framer-motion";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { useSoundFX } from "@/lib/useSoundFX";

export default function NotFound() {
  const [glitchText, setGlitchText] = useState("404");
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; delay: number }>>([]);
  const { play } = useSoundFX();
  const [soundPlayed, setSoundPlayed] = useState(false);

  // Play error sound on first interaction (AudioContext requires user gesture)
  const handleInteraction = useCallback(() => {
    if (!soundPlayed) {
      play('incident');
      setSoundPlayed(true);
    }
  }, [soundPlayed, play]);

  useEffect(() => {
    // Auto-play on mount if AudioContext is already unlocked
    try { play('incident'); setSoundPlayed(true); } catch {}

    // Generate floating particles
    const p = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      delay: Math.random() * 5,
    }));
    setParticles(p);

    // Glitch effect
    const chars = "ⲀⲂⲄⲆⲈⲊⲌⲎⲐⲒⲔⲖⲘⲚⲜⲞⲠⲢⲤⲦⲨⲪⲬⲮⲰ0123456789";
    const interval = setInterval(() => {
      const shouldGlitch = Math.random() > 0.7;
      if (shouldGlitch) {
        const glitched = "404".split("").map(c => 
          Math.random() > 0.5 ? chars[Math.floor(Math.random() * chars.length)] : c
        ).join("");
        setGlitchText(glitched);
        setTimeout(() => setGlitchText("404"), 150);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [play]);

  return (
    <div onClick={handleInteraction} className="w-full h-screen bg-background text-foreground flex flex-col items-center justify-center font-sans relative overflow-hidden">
      {/* Animated background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none" />

      {/* Red danger glow */}
      <motion.div 
        animate={{ opacity: [0.05, 0.15, 0.05] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[700px] h-[700px] bg-red-600/20 rounded-full blur-[200px] pointer-events-none"
      />

      {/* Floating particles */}
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-red-500/20"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: 4 + Math.random() * 3,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 text-center flex flex-col items-center"
      >
        {/* Glitching 404 */}
        <motion.h1
          className="text-[12rem] md:text-[16rem] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-red-400/90 via-red-500/40 to-transparent select-none relative"
          style={{ fontFamily: "var(--font-geist-mono)" }}
          animate={{ 
            textShadow: [
              "0 0 20px rgba(239,68,68,0.3)",
              "0 0 60px rgba(239,68,68,0.5)",
              "0 0 20px rgba(239,68,68,0.3)"
            ]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {glitchText}
          
          {/* Scanline overlay on the text */}
          <motion.div 
            className="absolute inset-0 bg-gradient-to-b from-transparent via-red-500/5 to-transparent pointer-events-none"
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
        </motion.h1>

        {/* Subtitle */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-2 mb-12 space-y-3"
        >
          <p className="text-lg font-mono uppercase tracking-[0.4em] text-red-400/80">
            Sektor Nenalezen
          </p>
          <p className="text-sm text-muted-foreground/60 max-w-md mx-auto leading-relaxed">
            Tato zóna není registrována v systému Centrix. 
            Zkontrolujte souřadnice nebo kontaktujte koordinátora.
          </p>
        </motion.div>

        {/* Decorative line */}
        <motion.div 
          className="w-32 h-[1px] bg-gradient-to-r from-transparent via-red-500/50 to-transparent mb-12"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        />

        {/* Navigation buttons */}
        <div className="flex gap-4">
          <Link 
            href="/login"
            className="group relative px-8 py-4 bg-card/95 border border-border/50 rounded-lg hover:border-accent/50 hover:shadow-[0_0_30px_rgba(34,211,238,0.1)] transition-all duration-500 overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <span className="text-sm font-bold uppercase tracking-[0.3em] text-muted-foreground group-hover:text-white transition-colors">
              ← Vstupní Brána
            </span>
          </Link>
          
          <Link 
            href="/owner"
            className="group relative px-8 py-4 bg-accent/20 border border-accent/30 rounded-lg hover:bg-accent/30 hover:shadow-[0_0_30px_rgba(34,211,238,0.15)] transition-all duration-500 overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <span className="text-sm font-bold uppercase tracking-[0.3em] text-accent group-hover:text-white transition-colors">
              Velín Zadavatele →
            </span>
          </Link>
        </div>

        {/* Fake terminal log at the bottom */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 text-left font-mono text-[10px] text-red-400/30 space-y-1 max-w-sm"
        >
          <p>[CENTRIX] <span className="text-red-500/50">ERR</span> Route resolution failed...</p>
          <p>[CENTRIX] <span className="text-red-500/50">ERR</span> Scanning available sectors... <span className="text-red-400/40">0 matches</span></p>
          <motion.p 
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            [CENTRIX] Awaiting operator input_
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
}
