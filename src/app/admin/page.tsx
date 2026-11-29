'use client';

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldAlert, Database, Users, QrCode, Server, Factory, 
  ArrowRight, Settings, Activity, Cpu, Wifi, HardDrive,
  AlertTriangle, CheckCircle2, Clock, Zap, Globe, Lock,
  TrendingUp, BarChart3, Eye, TerminalSquare
} from "lucide-react";
import Link from "next/link";
import { useCentrix } from "@/lib/CentrixContext";
import { RegisterOwnerForm } from "@/components/admin/RegisterOwnerForm";
import { getOwners } from "@/lib/actions";

// ── LIVE METRIC HOOK ──────────────────────────────────────────────────────────
function useLiveMetric(base: number, variance: number, interval = 1500) {
  const [value, setValue] = useState(base);
  useEffect(() => {
    const t = setInterval(() => {
      setValue(base + (Math.random() * 2 - 1) * variance);
    }, interval);
    return () => clearInterval(t);
  }, [base, variance, interval]);
  return Math.round(value * 10) / 10;
}

// ── TERMINAL LOG ──────────────────────────────────────────────────────────────
const LOG_LINES = [
  { time: '23:52:01', type: 'info',    msg: 'CENTRIX CORE v4.2.0 — všechny moduly inicializovány' },
  { time: '23:52:03', type: 'success', msg: 'Databázové připojení navázáno (latence: 4ms)' },
  { time: '23:52:05', type: 'info',    msg: 'Session cache warm-up dokončen' },
  { time: '23:52:11', type: 'warn',    msg: 'Kolize detekována: Sektor C — vyžaduje zásah' },
  { time: '23:52:15', type: 'success', msg: 'QR sken: zóna z2 — tým ElektroNovák přihlášen' },
  { time: '23:52:22', type: 'info',    msg: 'Snapshot záloha systémových dat (auto)' },
  { time: '23:52:30', type: 'error',   msg: 'Incident nahlášen: Sektor B — chybí materiál' },
  { time: '23:52:38', type: 'success', msg: 'Zóna z3 označena dokončena operativou' },
];

function SystemLog() {
  const [visible, setVisible] = useState<typeof LOG_LINES>([]);
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      if (i < LOG_LINES.length) { setVisible(prev => [...prev, LOG_LINES[i]]); i++; }
    }, 400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="bg-black/60 border border-purple-900/30 rounded-xl p-4 h-52 overflow-y-auto font-mono text-xs space-y-1.5 custom-scrollbar">
      <AnimatePresence>
        {visible.map((line, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-3"
          >
            <span className="text-purple-400/40 shrink-0">{line.time}</span>
            <span className={`shrink-0 uppercase text-[8px] px-1.5 py-0.5 rounded font-bold ${
              line.type === 'success' ? 'bg-green-500/20 text-green-400' :
              line.type === 'warn'    ? 'bg-orange-500/20 text-orange-400' :
              line.type === 'error'   ? 'bg-red-500/20 text-red-400' :
                                       'bg-purple-500/10 text-purple-400'
            }`}>{line.type}</span>
            <span className="text-purple-100/60 leading-relaxed">{line.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="flex items-center gap-2 text-purple-500/40">
        <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }}>▋</motion.span>
        <span className="text-[10px]">ready</span>
      </div>
    </div>
  );
}

// ── GAUGE ─────────────────────────────────────────────────────────────────────
function Gauge({ value, max, label, color, unit }: { value: number; max: number; label: string; color: string; unit: string }) {
  const pct = Math.min((value / max) * 100, 100);
  const r = 28;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75; // 270 degrees
  const dash = arc * (pct / 100);
  const critical = pct > 80;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-20 h-20">
        <svg width="80" height="80" viewBox="0 0 80 80" className="rotate-[135deg]">
          <circle cx="40" cy="40" r={r} stroke="rgba(255,255,255,0.05)" strokeWidth={6} fill="none"
            strokeDasharray={`${arc} ${circ - arc}`} strokeLinecap="round" />
          <motion.circle cx="40" cy="40" r={r}
            stroke={critical ? '#ef4444' : color}
            strokeWidth={6} fill="none"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circ}` }}
            animate={{ strokeDasharray: `${dash} ${circ - dash}` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-sm font-black font-mono ${critical ? 'text-red-400' : 'text-white'}`}>
            {value}{unit}
          </span>
        </div>
      </div>
      <p className="text-[9px] font-mono text-purple-400/50 uppercase tracking-widest">{label}</p>
    </div>
  );
}

// ── SPARKLINE ─────────────────────────────────────────────────────────────────
function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const w = 120, h = 32;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { projects, teams, zones, conflicts } = useCentrix();

  // Live system metrics
  const cpu = useLiveMetric(42, 12, 1200);
  const ram = useLiveMetric(68, 8, 1800);
  const net = useLiveMetric(12.4, 4, 900);
  const latency = useLiveMetric(4, 2, 2000);

  // Sparkline history
  const [cpuHistory, setCpuHistory] = useState<number[]>(Array.from({ length: 12 }, () => 30 + Math.random() * 30));
  useEffect(() => {
    const t = setInterval(() => {
      setCpuHistory(prev => [...prev.slice(-11), cpu]);
    }, 2000);
    return () => clearInterval(t);
  }, [cpu]);

  // Uptime
  const [uptime, setUptime] = useState(283740);
  useEffect(() => {
    const t = setInterval(() => setUptime(p => p + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const formatUptime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(3,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  const systemStatus = cpu < 80 && ram < 90 ? 'Operační' : 'Degradovaný';
  const criticalConflicts = conflicts.filter(c => c.severity === 'critical').length;

  const MODULE_LINKS = [
    { href: '/admin/companies', icon: Settings,       label: 'Subdodavatelé',     desc: 'Správa firem a PINů (globální)', color: 'text-purple-400', glow: 'rgba(168,85,247,0.2)' },
    { href: '/admin/qrcodes',   icon: QrCode,         label: 'QR Code Station',    desc: 'Tiskárna QR kódů pro sektory', color: 'text-cyan-400', glow: 'rgba(34,211,238,0.15)' },
  ];

  const [owners, setOwners] = useState<any[]>([]);
  useEffect(() => {
    getOwners().then(setOwners);
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#050508] text-foreground flex flex-col font-mono selection:bg-purple-500/40 relative overflow-x-hidden">
      
      {/* Ambient purple glow */}
      <div className="fixed top-0 left-1/3 w-[600px] h-[300px] opacity-10 blur-[120px] bg-purple-600 pointer-events-none" />
      
      {/* Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(168,85,247,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

      {/* ── HEADER ───────────────────────────────────────────────── */}
      <header className="h-16 flex-none border-b border-purple-900/20 bg-black/70 backdrop-blur-xl flex items-center px-6 justify-between z-20 relative">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center font-black text-[10px] shadow-[0_0_20px_rgba(168,85,247,0.3)]">SYS</div>
          <div>
            <h1 className="text-sm font-black tracking-[0.2em] uppercase text-white">Centrix <span className="text-purple-500/50 font-normal">| Master Admin</span></h1>
            <p className="text-[9px] text-purple-400/40 uppercase tracking-widest">System Control Panel v4.2</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Live uptime */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-purple-900/40 rounded-lg">
            <motion.span className="w-1.5 h-1.5 rounded-full bg-green-500"
              animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
            <span className="text-[10px] text-green-400/80 font-mono">UPTIME {formatUptime(uptime)}</span>
          </div>
          <Link href="/login" className="flex items-center gap-1.5 text-[10px] text-purple-400/60 hover:text-purple-400 transition-colors uppercase tracking-widest">
            Odejít <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </header>

      <main className="flex-1 z-10 px-6 py-8 max-w-[1600px] w-full mx-auto flex flex-col gap-6">

        {/* ── TOP KPI ROW ─────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Database, label: 'Aktivní Projekty', value: projects.length, unit: '', color: 'text-purple-400', sub: `${zones.length} zón celkem` },
            { icon: Users,    label: 'Registrované Týmy', value: teams.length, unit: '', color: 'text-cyan-400', sub: 'Aktuálně online' },
            { icon: AlertTriangle, label: 'Kritické Konflikty', value: criticalConflicts, unit: '', color: criticalConflicts > 0 ? 'text-red-400' : 'text-green-400', sub: criticalConflicts > 0 ? 'Vyžadují zásah' : 'Vše v pořádku' },
            { icon: Server,   label: 'Stav Systému', value: systemStatus, unit: '', color: 'text-green-400', sub: `Latence: ${latency}ms` },
          ].map(({ icon: Icon, label, value, color, sub }) => (
            <motion.div key={label} whileHover={{ scale: 1.02 }}
              className="bg-black/50 border border-purple-900/30 rounded-2xl p-5 hover:border-purple-500/30 transition-all group"
            >
              <Icon className="w-5 h-5 text-purple-500/40 mb-3 group-hover:text-purple-500/70 transition-colors" />
              <p className="text-[9px] text-purple-400/50 uppercase tracking-widest mb-1">{label}</p>
              <h3 className={`text-3xl font-black ${color} leading-none`}>{value}</h3>
              <p className="text-[10px] text-purple-400/30 mt-1">{sub}</p>
            </motion.div>
          ))}
        </div>

        {/* ── MAIN GRID ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Left: system health */}
          <div className="lg:col-span-1 flex flex-col gap-5">

            {/* CPU / RAM / NET gauges */}
            <div className="bg-black/50 border border-purple-900/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-5">
                <Cpu className="w-4 h-4 text-purple-500/60" />
                <h3 className="text-[10px] uppercase tracking-widest text-purple-400/60 font-bold">System Health</h3>
              </div>
              <div className="flex items-center justify-around">
                <Gauge value={cpu} max={100} label="CPU" color="#a855f7" unit="%" />
                <Gauge value={ram} max={100} label="RAM" color="#22d3ee" unit="%" />
                <Gauge value={net} max={50}  label="NET" color="#4ade80" unit="Mb" />
              </div>
              <div className="mt-4 pt-4 border-t border-purple-900/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] text-purple-400/40 uppercase">CPU history</span>
                  <span className="text-[9px] text-purple-400/40">{cpu}%</span>
                </div>
                <Sparkline values={cpuHistory} color="#a855f7" />
              </div>
            </div>

            {/* Quick status pills */}
            <div className="bg-black/50 border border-purple-900/30 rounded-2xl p-5 space-y-3">
              <h3 className="text-[10px] uppercase tracking-widest text-purple-400/60 font-bold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-500/60" /> Subsystémy
              </h3>
              {[
                { icon: Database, label: 'PostgreSQL',      status: 'ONLINE', color: 'text-green-400', latency: `${latency}ms` },
                { icon: Wifi,     label: 'WebSocket Relay', status: 'ONLINE', color: 'text-green-400', latency: '12ms' },
                { icon: HardDrive,label: 'File Storage',    status: 'ONLINE', color: 'text-green-400', latency: '2ms' },
                { icon: Lock,     label: 'Auth Service',    status: 'ONLINE', color: 'text-green-400', latency: '8ms' },
                { icon: Zap,      label: 'Push Notify',     status: 'ONLINE', color: 'text-green-400', latency: '31ms' },
              ].map(({ icon: Icon, label, status, color, latency: lat }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon className="w-3.5 h-3.5 text-purple-500/40 shrink-0" />
                  <span className="text-[11px] text-purple-100/60 flex-1">{label}</span>
                  <span className="text-[9px] text-purple-400/30">{lat}</span>
                  <span className={`text-[9px] font-bold uppercase ${color}`}>{status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: terminal log + modules */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            
            {/* Terminal */}
            <div className="bg-black/50 border border-purple-900/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <TerminalSquare className="w-4 h-4 text-purple-500/60" />
                <h3 className="text-[10px] uppercase tracking-widest text-purple-400/60 font-bold">System Log</h3>
                <div className="flex-1" />
                <motion.div className="w-2 h-2 rounded-full bg-green-500"
                  animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
                <span className="text-[9px] text-green-400/60 uppercase">Live</span>
              </div>
              <SystemLog />
            </div>

            {/* Owner Management Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <RegisterOwnerForm />
              
              <div className="bg-black/50 border border-purple-900/30 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <ShieldAlert className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest">Aktivní Zadavatelé</h3>
                    <p className="text-[10px] text-green-400/40 uppercase font-mono">Registrovaní majitelé projektů</p>
                  </div>
                </div>
                
                <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
                  {owners.length === 0 ? (
                    <div className="text-center py-10 opacity-20 italic text-xs">Žádní zadavatelé nenalezeni...</div>
                  ) : (
                    owners.map((o) => (
                      <div key={o.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-purple-500/20 transition-all">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-white tracking-wide">{o.email}</span>
                          <span className="text-[9px] text-purple-400/40 font-mono uppercase">ID: {o.id.slice(0,8)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded font-bold uppercase">Aktivní</span>
                          <button className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white">
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Module cards (Secondary) */}
            <div className="grid grid-cols-2 gap-4">
              {MODULE_LINKS.map(({ href, icon: Icon, label, desc, color, glow }) => (
                <Link href={href} key={label}>
                  <motion.div whileHover={{ scale: 1.02, boxShadow: `0 0 30px ${glow}` }} whileTap={{ scale: 0.98 }}
                    className="group bg-black/50 border border-purple-900/30 hover:border-purple-500/40 rounded-2xl p-5 transition-all cursor-pointer h-full"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4 group-hover:bg-purple-500/20 transition-colors">
                      <Icon className={`w-5 h-5 ${color}`} />
                    </div>
                    <h4 className="text-sm font-bold text-white tracking-widest mb-1">{label}</h4>
                    <p className="text-[10px] text-purple-100/40 leading-relaxed">{desc}</p>
                  </motion.div>
                </Link>
              ))}
            </div>

            {/* Security row */}
            <div className="bg-black/50 border border-purple-900/30 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="w-4 h-4 text-purple-500/60" />
                  <h3 className="text-[10px] uppercase tracking-widest text-purple-400/60 font-bold">Bezpečnostní přehled</h3>
                </div>
                <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${criticalConflicts > 0 ? 'bg-red-500/15 text-red-400' : 'bg-green-500/15 text-green-400'}`}>
                  {criticalConflicts > 0 ? `${criticalConflicts} kritických` : 'Žádné hrozby'}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { label: 'Neautorizované přístupy', value: '0', color: 'text-green-400' },
                  { label: 'Detekované kolize',        value: String(conflicts.length), color: conflicts.length > 0 ? 'text-orange-400' : 'text-green-400' },
                  { label: 'Aktivní sessions',          value: String(teams.length + 2), color: 'text-cyan-400' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-black/40 border border-purple-900/20 rounded-xl p-3 text-center">
                    <p className={`text-xl font-black ${color}`}>{value}</p>
                    <p className="text-[8px] text-purple-400/30 mt-1 leading-tight">{label}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
