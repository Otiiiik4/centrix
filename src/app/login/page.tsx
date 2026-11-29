'use client';

import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Crosshair, HardHat, Fingerprint, Lock, QrCode, ArrowRight, ArrowLeft, AlertCircle, Cpu, Wifi, Database, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/PageTransition";
import { useSoundFX } from "@/lib/useSoundFX";
import { useCentrix } from "@/lib/CentrixContext";

// ─────────────────────────────────────────────────────────
//  LIVE CLOCK HOOK
// ─────────────────────────────────────────────────────────
function useLiveClock() {
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDate(now.toLocaleDateString('cs-CZ'));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);
  return { time, date };
}

type AuthMode = "select" | "owner" | "company" | "worker";

// ─────────────────────────────────────────────────────────
//  BOOT SEQUENCE
// ─────────────────────────────────────────────────────────
const BOOT_LINES = [
  { text: "[CENTRIX] Inicializace jádra systému...", delay: 0 },
  { text: "[CENTRIX] Načítání modulů: AUTH, RBAC, GPS, CAM...", delay: 400 },
  { text: "[CENTRIX] Připojení k databázovému serveru...", delay: 300, status: "ok" },
  { text: "[CENTRIX] Ověřování certifikátů (TLS 1.3)...", delay: 350, status: "ok" },
  { text: "[CENTRIX] Synchronizace stavebních projektů...", delay: 500, status: "ok" },
  { text: "[CENTRIX] Kalibrace senzorových feedů...", delay: 300 },
  { text: "[CENTRIX] Real-time kanály online (WebSocket)...", delay: 400, status: "ok" },
  { text: "[CENTRIX] Načtení uživatelských rolí...", delay: 250, status: "ok" },
  { text: "[CENTRIX] Verifikace oprávnění: ADMIN / OWNER / COORDINATOR / WORKER", delay: 400 },
  { text: "[CENTRIX] Systém připraven.", delay: 500, status: "ready" },
];

function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [progress, setProgress] = useState(0);
  const [cpuLoad, setCpuLoad] = useState(12);
  const [netKbps, setNetKbps] = useState(0);
  const { play } = useSoundFX();
  const hasPlayedBoot = useRef(false);
  const { time, date } = useLiveClock();

  // Animate fake CPU/NET metrics during boot
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuLoad(prev => Math.min(99, prev + Math.floor(Math.random() * 8)));
      setNetKbps(Math.floor(Math.random() * 9800 + 200));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!hasPlayedBoot.current) {
      hasPlayedBoot.current = true;
      try { play('boot'); } catch {}
    }

    let totalDelay = 300;
    const timeouts: NodeJS.Timeout[] = [];

    BOOT_LINES.forEach((line, i) => {
      totalDelay += line.delay;
      const t = setTimeout(() => {
        setVisibleLines(i + 1);
        setProgress(Math.round(((i + 1) / BOOT_LINES.length) * 100));
        try { play('click'); } catch {}
      }, totalDelay);
      timeouts.push(t);
    });

    const finalT = setTimeout(() => {
      try { play('success'); } catch {}
      setTimeout(onComplete, 600);
    }, totalDelay + 800);
    timeouts.push(finalT);

    return () => timeouts.forEach(clearTimeout);
  }, [onComplete, play]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6 }}
      className="w-full h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <motion.div
        animate={{ opacity: [0.05, 0.15, 0.05] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(34,211,238,0.08)_0%,transparent_60%)] pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-2xl px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <motion.div
            className="w-16 h-16 mx-auto mb-6 rounded-xl bg-gradient-to-br from-background to-secondary/50 border border-accent/30 flex items-center justify-center font-bold text-white text-xl shadow-[0_0_30px_rgba(34,211,238,0.15)]"
            animate={{ boxShadow: [
              "0 0 20px rgba(34,211,238,0.1)",
              "0 0 40px rgba(34,211,238,0.3)",
              "0 0 20px rgba(34,211,238,0.1)",
            ]}}
            transition={{ duration: 2, repeat: Infinity }}
          >
            CX
          </motion.div>
          <h1 className="text-3xl font-black tracking-[0.4em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-accent via-white to-accent/50">
            CENTRIX
          </h1>
          <p className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground/50 mt-2 font-mono">
            Integrovaná Stavební Platforma v4.2.1
          </p>
        </motion.div>

        <div className="bg-black/90 border border-border/50 rounded-lg overflow-hidden shadow-2xl">
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/30 bg-black/40">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
            </div>
            <span className="text-[9px] font-mono text-muted-foreground/40 ml-2 uppercase tracking-widest">
              centrix://boot-sequence
            </span>
          </div>

          <div className="p-4 font-mono text-xs space-y-1.5 min-h-[280px] max-h-[320px] overflow-hidden">
            <AnimatePresence>
              {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2"
                >
                  <span className="text-accent/40 text-[9px] shrink-0 w-14 text-right">
                    {String(i + 1).padStart(2, '0')}:{String(Math.floor(Math.random() * 60)).padStart(2, '0')}
                  </span>
                  <span className={`${
                    line.status === 'ready' ? 'text-green-400 font-bold' :
                    line.status === 'ok' ? 'text-green-400/70' :
                    'text-muted-foreground/70'
                  }`}>
                    {line.text}
                  </span>
                  {line.status === 'ok' && (
                    <motion.span 
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-green-500 text-[9px] font-bold bg-green-500/10 px-1.5 py-0.5 rounded ml-auto"
                    >
                      OK
                    </motion.span>
                  )}
                  {line.status === 'ready' && (
                    <motion.span 
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-green-400 text-[9px] font-bold bg-green-500/15 px-2 py-0.5 rounded ml-auto uppercase"
                    >
                      ✓ Online
                    </motion.span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {visibleLines < BOOT_LINES.length && (
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="text-accent inline-block"
              >
                ▊
              </motion.span>
            )}
          </div>

          <div className="h-1 bg-black/40 relative overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-accent/50 via-accent to-accent/50"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </div>

        {/* System metrics strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-3 grid grid-cols-3 gap-2"
        >
          {[
            { icon: Cpu, label: 'CPU', value: `${cpuLoad}%`, color: cpuLoad > 80 ? 'text-red-400' : cpuLoad > 50 ? 'text-yellow-400' : 'text-green-400' },
            { icon: Wifi, label: 'NET', value: `${(netKbps / 1000).toFixed(1)} MB/s`, color: 'text-accent' },
            { icon: Database, label: 'DB', value: progress >= 40 ? 'ONLINE' : 'INIT', color: progress >= 40 ? 'text-green-400' : 'text-muted-foreground/50' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-2 px-2 py-1.5 bg-black/40 border border-border/20 rounded text-[9px] font-mono">
              <Icon className={`w-3 h-3 shrink-0 ${color}`} />
              <span className="text-muted-foreground/40 uppercase">{label}</span>
              <span className={`ml-auto ${color} font-bold`}>{value}</span>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-2 flex items-center justify-between text-[9px] font-mono text-muted-foreground/30 px-1"
        >
          <span>NODE: CZ-MAIN-01</span>
          <span>PROTOCOL: CENTRIX/4.2</span>
          <span className="flex items-center gap-1.5 tabular-nums">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-accent/50"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            {date} {time}
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
//  WELCOME SCREEN
// ─────────────────────────────────────────────────────────
function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  const { play } = useSoundFX();
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const { time, date } = useLiveClock();

  useEffect(() => {
    const t1 = setTimeout(() => setShowSubtitle(true), 800);
    const t2 = setTimeout(() => setShowButton(true), 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <motion.div
        animate={{ opacity: [0.1, 0.25, 0.1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[900px] h-[900px] bg-[radial-gradient(circle,rgba(34,211,238,0.08)_0%,transparent_60%)] pointer-events-none"
      />
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-1/2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/20 to-transparent"
      />

      <div className="relative z-10 text-center flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-24 h-24 mx-auto mb-10 rounded-2xl bg-gradient-to-br from-background to-secondary/50 backdrop-blur-md border border-accent/30 flex items-center justify-center font-bold text-white text-4xl shadow-[0_0_60px_rgba(34,211,238,0.2)] relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/10 to-transparent"
              animate={{ y: ["-100%", "200%"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
            CX
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-7xl font-black tracking-[0.4em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-white via-white/90 to-white/40 mb-6 select-none"
        >
          CENTRIX
        </motion.h1>

        <AnimatePresence>
          {showSubtitle && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4 mb-16"
            >
              <p className="text-muted-foreground tracking-[0.3em] uppercase text-sm font-medium">
                Integrovaná Stavební Platforma
              </p>
              <div className="flex items-center gap-3 justify-center text-[10px] font-mono text-muted-foreground/40">
                <span className="flex items-center gap-1.5">
                  <motion.span 
                    className="w-1.5 h-1.5 rounded-full bg-green-500"
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  Všechny systémy online
                </span>
                <span className="text-border">|</span>
                <span>v4.2.1</span>
                <span className="text-border">|</span>
                <span>{date}</span>
              </div>
              {/* Live clock */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-3 text-3xl font-black font-mono tracking-[0.3em] text-accent/30 tabular-nums select-none"
              >
                {time}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showButton && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <button
                onClick={() => { play('navigate'); onContinue(); }}
                className="group relative px-16 py-5 bg-card/90 border border-accent/30 rounded-xl hover:border-accent/60 hover:bg-accent/10 hover:shadow-[0_0_50px_rgba(34,211,238,0.15)] transition-all duration-700 overflow-hidden cursor-pointer"
              >
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <span className="relative z-10 text-sm font-bold uppercase tracking-[0.5em] text-accent/80 group-hover:text-accent transition-colors duration-500 flex items-center gap-4">
                  Vstoupit do systému
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </motion.span>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-0 right-0 flex justify-center gap-12 text-[9px] font-mono text-muted-foreground/20 uppercase tracking-widest"
      >
        <span>Secure Gateway</span>
        <span>Node: CZ-MAIN-01</span>
        <span>Šifrování: AES-256</span>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────
//  SHAKE ANIMATION HOOK
// ─────────────────────────────────────────────────────────
const shakeVariants = {
  idle: { x: 0 },
  shake: {
    x: [-8, 8, -8, 8, -4, 4, 0],
    transition: { duration: 0.5 },
  },
};

// ─────────────────────────────────────────────────────────
//  LOCKDOWN OVERLAY (ACCESS DENIED)
// ─────────────────────────────────────────────────────────
function LockdownOverlay({ onReset }: { onReset: () => void }) {
  const { play } = useSoundFX();
  const [glitchText, setGlitchText] = useState("PŘÍSTUP ODMIETNUT");
  const [showLogs, setShowLogs] = useState(false);

  useEffect(() => {
    play('incident');
    const t1 = setTimeout(() => setShowLogs(true), 600);
    const interval = setInterval(() => {
      const texts = ["ACCESS DENIED", "PŘÍSTUP ODMIETNUT", "UNAUTHORIZED", "SECURITY BREACH", "!!! ERROR !!!"];
      setGlitchText(texts[Math.floor(Math.random() * texts.length)]);
    }, 150);

    const t2 = setTimeout(onReset, 3800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearInterval(interval);
    };
  }, [play, onReset]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-red-950/80 backdrop-blur-xl flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Glitchy background elements */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,0,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,0,0.05)_1px,transparent_1px)] bg-[size:30px_30px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <motion.div
          animate={{ 
            scale: [1, 1.05, 0.98, 1],
            rotate: [0, 0.5, -0.5, 0],
          }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="mb-8"
        >
          <ShieldAlert className="w-24 h-24 text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.6)]" />
        </motion.div>

        <motion.h2
          className="text-5xl md:text-7xl font-black tracking-tight text-red-500 uppercase mb-4 drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]"
          animate={{ opacity: [1, 0.9, 1] }}
          transition={{ duration: 0.3, repeat: Infinity }}
        >
          {glitchText}
        </motion.h2>

        <p className="text-lg font-mono text-white/40 tracking-[0.2em] uppercase mb-10">
          Zabezpečení stanice aktivováno
        </p>

        {showLogs && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md bg-black/40 border border-red-500/20 rounded-xl p-5 font-mono text-left space-y-2"
          >
            <p className="text-[9px] text-red-500/30 uppercase mb-3 tracking-widest border-b border-red-500/10 pb-2">
              Security Protocol Log
            </p>
            <p className="text-[11px] text-red-400/60 leading-relaxed">• Neplatná autorizace 3x opakována.</p>
            <p className="text-[11px] text-red-400/60 leading-relaxed">• Dočasný lockdown přístupového bodu.</p>
            <p className="text-[11px] text-red-600 font-bold mt-3 animate-pulse uppercase">Systém se restartuje automaticky</p>
          </motion.div>
        )}

        <div className="mt-12 w-48 h-1 bg-red-950/50 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 3.8, ease: "linear" }}
            className="h-full bg-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
          />
        </div>
      </div>
    </motion.div>
  );
}

function SecurityRetryStatus({ attempts }: { attempts: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute bottom-4 right-4 flex items-center gap-3 px-3 py-1.5 bg-black/40 border border-border/20 rounded-lg backdrop-blur-md z-20"
    >
      <div className="flex gap-1.5">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ 
              backgroundColor: i < (3 - attempts) ? "rgb(239, 68, 68)" : "rgb(34, 211, 238)",
              opacity: i < (3 - attempts) ? 1 : 0.3,
              scale: i < (3 - attempts) ? [1, 1.2, 1] : 1
            }}
            transition={{ duration: 0.3 }}
            className="w-1.5 h-1.5 rounded-full"
          />
        ))}
      </div>
      <span className={`text-[9px] font-mono uppercase tracking-widest tabular-nums ${attempts === 1 ? 'text-red-500 animate-pulse font-bold' : 'text-muted-foreground/40'}`}>
        {attempts === 1 ? 'Poslední Pokus' : `Pokusy: ${attempts}/3`}
      </span>
    </motion.div>
  );
}


// ─────────────────────────────────────────────────────────
//  MAIN LOGIN GATEWAY
// ─────────────────────────────────────────────────────────
export default function LoginGateway() {
  const [phase, setPhase] = useState<"boot" | "welcome" | "auth">("boot");
  const [mode, setMode] = useState<AuthMode>("select");
  const [isLockdown, setIsLockdown] = useState(false);
  const [attempts, setAttempts] = useState(3);
  const { time } = useLiveClock();
  const [pin, setPin] = useState("");
  const [zonePin, setZonePin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [zonePinError, setZonePinError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const router = useRouter();
  const { play } = useSoundFX();
  const { verifyCompanyPin, zones } = useCentrix();

  const handleBootComplete = useCallback(() => setPhase("welcome"), []);
  const handleWelcomeContinue = useCallback(() => setPhase("auth"), []);

  const switchMode = (newMode: AuthMode) => {
    play('click');
    setPin("");
    setZonePin("");
    setPinError(false);
    setZonePinError(false);
    setMode(newMode);
  };

  // Owner: direct login (biometric simulation)
  const handleOwnerLogin = () => {
    play('navigate');
    router.push('/owner');
  };

  // Admin: hidden — enter "ADMIN" as PIN
  const handleCompanyLogin = async () => {
    // Admin backdoor
    if (pin === 'ADMIN') {
      play('navigate');
      router.push('/admin');
      return;
    }
    const company = await verifyCompanyPin(pin);
    if (company) {
      play('navigate');
      router.push(`/coordinator?companyId=${company.id}`);
    } else {
      setPinError(true);
      setShakeKey(k => k + 1);
      const newAttempts = attempts - 1;
      setAttempts(newAttempts);
      if (newAttempts <= 0) {
        setTimeout(() => setIsLockdown(true), 300);
      }
      setTimeout(() => setPinError(false), 2000);
    }
  };

  // Worker: verify zone PIN and redirect
  const handleWorkerLogin = () => {
    // Zone PIN is the zone id (z1, z2...) or a short code — we match by zone id for demo
    const matchedZone = zones.find(
      z => z.id === zonePin || z.id === `z${zonePin}`  || zonePin === z.id.replace('z', '')
    );
    if (matchedZone) {
      play('navigate');
      router.push(`/worker?zoneId=${matchedZone.id}`);
    } else {
      setZonePinError(true);
      setShakeKey(k => k + 1);
      const newAttempts = attempts - 1;
      setAttempts(newAttempts);
      if (newAttempts <= 0) {
        setTimeout(() => setIsLockdown(true), 300);
      }
      setTimeout(() => setZonePinError(false), 2000);
    }
  };

  return (
    <PageTransition>
      <AnimatePresence mode="wait">
        
        {phase === "boot" && (
          <BootSequence key="boot" onComplete={handleBootComplete} />
        )}

        {phase === "welcome" && (
          <WelcomeScreen key="welcome" onContinue={handleWelcomeContinue} />
        )}

        {phase === "auth" && (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full h-screen bg-background text-foreground flex flex-col items-center justify-center font-sans relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
            <motion.div 
              animate={{ opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/4 left-1/4 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(34,211,238,0.1)_0%,transparent_60%)] pointer-events-none z-0"
            />
            <motion.div 
              animate={{ opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-1/4 right-1/4 w-[900px] h-[900px] bg-[radial-gradient(circle,rgba(74,222,128,0.08)_0%,transparent_60%)] pointer-events-none z-0"
            />

            <div className="z-10 relative flex flex-col items-center justify-center w-full max-w-5xl px-6">
              
              <motion.div 
                className="text-center mb-16"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="relative">
                  <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-background to-secondary/50 border border-border flex items-center justify-center font-bold text-white text-3xl shadow-[0_0_50px_rgba(255,255,255,0.05)]">
                    CX
                  </div>
                  {/* Live clock top-right */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="absolute top-0 right-0 text-right"
                  >
                    <div className="font-mono text-2xl font-black text-accent/40 tabular-nums tracking-widest">{time}</div>
                    <div className="text-[9px] font-mono text-muted-foreground/30 uppercase tracking-widest">NODE CZ-MAIN-01</div>
                  </motion.div>
                </div>
                <h1 className="text-5xl md:text-6xl font-black tracking-[0.3em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50 drop-shadow-2xl mb-4">
                  Centrix
                </h1>
                <p className="text-muted-foreground tracking-[0.2em] uppercase text-sm font-medium">
                  Integrovaná Stavební Platforma
                </p>
                <div className="w-12 h-[1px] bg-white/20 mx-auto mt-8"></div>
              </motion.div>

              <AnimatePresence mode="wait">
                
                {/* ── ROLE SELECTION ── */}
                {mode === "select" && (
                  <motion.div 
                    key="select"
                    className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Owner */}
                    <div onClick={() => switchMode("owner")} className="w-full cursor-pointer">
                      <Card className="h-72 bg-card/90 border-border/50 hover:border-green-500/50 hover:bg-green-500/10 hover:shadow-[0_0_40px_rgba(74,222,128,0.15)] transition-all duration-500 group overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-green-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <CardContent className="flex flex-col items-center justify-center h-full p-8 text-center relative z-10">
                          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <ShieldCheck className="w-10 h-10 text-green-500/70 group-hover:text-green-400 transition-colors" />
                          </div>
                          <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-widest leading-tight">Zadavatel <br/><span className="text-muted-foreground text-sm font-normal">Majitel</span></h3>
                          <p className="text-xs text-muted-foreground font-medium leading-relaxed">Kompletní finanční a projektový dozor zabezpečený biometrií.</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Coordinator */}
                    <div onClick={() => switchMode("company")} className="w-full cursor-pointer">
                      <Card className="h-72 bg-card/90 border-border/50 hover:border-accent/50 hover:bg-accent/10 hover:shadow-[0_0_40px_rgba(34,211,238,0.15)] transition-all duration-500 group overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <CardContent className="flex flex-col items-center justify-center h-full p-8 text-center relative z-10">
                          <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <Crosshair className="w-10 h-10 text-accent/70 group-hover:text-accent transition-colors" />
                          </div>
                          <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-widest leading-tight">Koordinátor <br/><span className="text-muted-foreground text-sm font-normal">Firmy</span></h3>
                          <p className="text-xs text-muted-foreground font-medium leading-relaxed">Vstup pomocí firemního Access PINu pro řízení týmů.</p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Worker */}
                    <div onClick={() => switchMode("worker")} className="w-full cursor-pointer">
                      <Card className="h-72 bg-card/90 border-border/50 hover:border-orange-500/50 hover:bg-orange-500/10 hover:shadow-[0_0_40px_rgba(251,146,60,0.15)] transition-all duration-500 group overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-orange-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <CardContent className="flex flex-col items-center justify-center h-full p-8 text-center relative z-10">
                          <div className="w-20 h-20 rounded-full bg-orange-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <HardHat className="w-10 h-10 text-orange-500/70 group-hover:text-orange-400 transition-colors" />
                          </div>
                          <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-widest leading-tight">Operativa <br/><span className="text-muted-foreground text-sm font-normal">Dělník</span></h3>
                          <p className="text-xs text-muted-foreground font-medium leading-relaxed">Rychlé přihlášení kódem zóny pro okamžitý zápis.</p>
                        </CardContent>
                      </Card>
                    </div>
                  </motion.div>
                )}

                {/* ── OWNER AUTH ── */}
                {mode === "owner" && (
                  <motion.div
                    key="owner"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-md"
                  >
                    <Card className="bg-card/95 border border-green-500/30 shadow-[0_0_50px_rgba(74,222,128,0.1)]">
                      <CardContent className="p-8 text-center flex flex-col items-center">
                        <div className="w-24 h-24 rounded-full bg-green-500/10 mb-6 flex items-center justify-center relative shadow-[0_0_30px_rgba(74,222,128,0.2)]">
                          <div className="absolute inset-0 rounded-full border border-green-500/50 animate-[spin_4s_linear_infinite]" />
                          <Fingerprint className="w-12 h-12 text-green-500" />
                        </div>
                        <h3 className="text-2xl font-bold uppercase tracking-widest text-green-500 mb-2">Trezor Zadavatele</h3>
                        <p className="text-muted-foreground text-sm mb-8">Rozpoznávání biometrie / Ověření ID</p>
                        <Button id="owner-login-btn" onClick={handleOwnerLogin} className="w-full mb-4 bg-green-600 hover:bg-green-500 text-white gap-2 font-bold tracking-widest h-12">
                          Přihlásit jako Zadavatel <ArrowRight className="w-4 h-4" />
                        </Button>
                        <button onClick={() => switchMode("select")} className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 mt-4 transition-colors">
                          <ArrowLeft className="w-4 h-4" /> Zpět na výběr
                        </button>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* ── COMPANY COORDINATOR AUTH ── */}
                {mode === "company" && (
                  <motion.div
                    key="company"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-md"
                  >
                    <motion.div
                      key={shakeKey}
                      variants={shakeVariants}
                      animate={pinError ? "shake" : "idle"}
                    >
                      <Card className={`bg-card/95 border shadow-[0_0_50px_rgba(34,211,238,0.1)] transition-colors ${pinError ? 'border-red-500/60' : 'border-accent/30'}`}>
                        <CardContent className="p-8 flex flex-col items-center">
                          <div className={`w-20 h-20 rounded-2xl mb-6 flex items-center justify-center transition-colors ${pinError ? 'bg-red-500/10' : 'bg-accent/10'}`}>
                            {pinError ? <AlertCircle className="w-10 h-10 text-red-400" /> : <Lock className="w-10 h-10 text-accent" />}
                          </div>
                          <SecurityRetryStatus attempts={attempts} />
                          <h3 className={`text-2xl font-bold uppercase tracking-widest mb-2 transition-colors ${pinError ? 'text-red-400' : 'text-accent'}`}>
                            {pinError ? 'Neplatný PIN' : 'Firemní Access'}
                          </h3>
                          <p className="text-muted-foreground text-sm mb-6 text-center">
                            {pinError 
                              ? 'Zadaný PIN neodpovídá žádné registrované firmě.'
                              : 'Zadejte 6-místný přidělený kód nebo manažerský klíč.'}
                          </p>
                          
                          <Input 
                            id="company-pin-input"
                            type="password" 
                            placeholder="••••••" 
                            value={pin}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setPin(e.target.value); setPinError(false); }}
                            onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && pin.length >= 4 && handleCompanyLogin()}
                            className={`text-center text-3xl tracking-[1em] mb-6 h-14 bg-background/50 transition-colors ${pinError ? 'border-red-500/50 focus-visible:ring-red-500' : 'border-accent/30 focus-visible:ring-accent'}`}
                            maxLength={6}
                            autoFocus
                          />

                          {/* PIN hints for demo */}
                          <div className="w-full mb-4 p-3 bg-black/30 rounded-lg border border-border/30 text-[10px] font-mono text-muted-foreground/40 space-y-1">
                            <p className="text-muted-foreground/60 uppercase tracking-widest mb-2">Demo přístupy:</p>
                            <p>Elektro Novák → <span className="text-accent/60">123456</span></p>
                            <p>Stavbař s.r.o. → <span className="text-accent/60">885522</span></p>
                            <p>Vodáci a.s. → <span className="text-accent/60">776611</span></p>
                            <p>Admin systém → <span className="text-purple-400/60">ADMIN</span></p>
                          </div>

                          <Button id="company-login-btn" onClick={handleCompanyLogin} className="w-full mb-4 bg-accent text-accent-foreground hover:bg-accent/80 gap-2 font-bold tracking-widest h-12" disabled={pin.length < 4}>
                            Ověřit a vstoupit <ArrowRight className="w-4 h-4" />
                          </Button>
                          <button onClick={() => switchMode("select")} className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 mt-4 transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Zpět na výběr
                          </button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </motion.div>
                )}

                {/* ── WORKER QR CODE ── */}
                {mode === "worker" && (
                  <motion.div
                    key="worker"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="w-full max-w-md"
                  >
                    <motion.div
                      key={shakeKey}
                      variants={shakeVariants}
                      animate={zonePinError ? "shake" : "idle"}
                    >
                      <Card className={`bg-card/95 border shadow-[0_0_50px_rgba(251,146,60,0.1)] relative overflow-hidden transition-colors ${zonePinError ? 'border-red-500/60' : 'border-orange-500/30'}`}>
                        {!zonePinError && (
                          <motion.div 
                            initial={{ top: "-10%" }} 
                            animate={{ top: "110%" }} 
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="absolute left-0 right-0 h-[2px] bg-orange-500 shadow-[0_0_15px_rgba(251,146,60,0.8)] z-20 pointer-events-none" 
                          />
                        )}
                        <CardContent className="p-8 flex flex-col items-center relative z-10">
                          <div className={`w-40 h-40 border-2 border-dashed mb-6 flex flex-col items-center justify-center p-4 transition-colors ${zonePinError ? 'border-red-500/50' : 'border-orange-500/50'}`}>
                            {zonePinError 
                              ? <AlertCircle className="w-16 h-16 text-red-400/50" />
                              : <QrCode className="w-20 h-20 text-orange-500/30" />
                            }
                            <p className={`text-[10px] font-mono mt-2 uppercase transition-colors ${zonePinError ? 'text-red-400/60' : 'text-orange-500/50'}`}>
                              {zonePinError ? 'Zóna nenalezena' : 'Zaměřte kód staveniště'}
                            </p>
                          </div>
                          <SecurityRetryStatus attempts={attempts} />
                          <h3 className={`text-2xl font-bold uppercase tracking-widest mb-2 transition-colors ${zonePinError ? 'text-red-400' : 'text-orange-500'}`}>
                            {zonePinError ? 'Chybný kód' : 'Skenování'}
                          </h3>
                          <p className="text-muted-foreground text-sm mb-6 text-center">
                            Mobilní telefony pracovníků se připojí okamžitě po naskenování QR kódu zóny.
                          </p>
                          
                          <div className="w-full relative py-3">
                            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border/50"></span></div>
                            <div className="relative flex justify-center text-xs text-muted-foreground font-mono uppercase"><span className="bg-card/60 px-2">Manuální vstup (kód zóny)</span></div>
                          </div>

                          {/* Zone code hints */}
                          <div className="w-full mb-4 p-3 bg-black/30 rounded-lg border border-border/30 text-[10px] font-mono text-muted-foreground/40 space-y-1">
                            <p className="text-muted-foreground/60 uppercase tracking-widest mb-2">Demo zóny:</p>
                            <p>Sektor A (Základovka) → <span className="text-orange-400/60">z1</span></p>
                            <p>Sektor B (Suterén) → <span className="text-orange-400/60">z2</span></p>
                            <p>Sektor C (Přízemí) → <span className="text-orange-400/60">z3</span></p>
                            <p>Sektor D (Střecha) → <span className="text-orange-400/60">z4</span></p>
                          </div>

                          <Input 
                            id="zone-pin-input"
                            type="text" 
                            placeholder="Kód zóny (např. z1)" 
                            value={zonePin}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setZonePin(e.target.value); setZonePinError(false); }}
                            onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && zonePin && handleWorkerLogin()}
                            className={`text-center font-mono text-xl mb-4 h-12 bg-background/50 transition-colors ${zonePinError ? 'border-red-500/50 focus-visible:ring-red-500' : 'border-orange-500/30 focus-visible:ring-orange-500'}`}
                            autoFocus
                          />

                          <Button id="worker-login-btn" onClick={handleWorkerLogin} disabled={!zonePin} className="w-full mb-4 bg-orange-600 hover:bg-orange-500 text-white gap-2 font-bold tracking-widest h-12">
                            Vstoupit do Zóny <ArrowRight className="w-4 h-4" />
                          </Button>
                          <button onClick={() => switchMode("select")} className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 mt-4 transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Zpět na výběr
                          </button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {isLockdown && (
            <LockdownOverlay onReset={() => { setIsLockdown(false); setAttempts(3); }} />
          )}
        </AnimatePresence>
      </AnimatePresence>

    </PageTransition>
  );
}
