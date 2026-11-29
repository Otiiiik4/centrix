'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, 
  AlertTriangle, 
  Map as MapIcon, 
  TrendingUp, 
  Users, 
  CloudRain, 
  ShieldAlert,
  Radio,
  Clock,
  Maximize2,
  Minimize2,
  Tv
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExtendedProject } from "@/lib/CentrixContext";

interface WarRoomDashboardProps {
  project: ExtendedProject;
}

export function WarRoomDashboard({ project }: WarRoomDashboardProps) {
  const [time, setTime ] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab ] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    // Cycle through dashboard views every 15 seconds
    const cycle = setInterval(() => setActiveTab(prev => (prev + 1) % 3), 15000);
    return () => {
      clearInterval(timer);
      clearInterval(cycle);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col font-mono text-foreground overflow-hidden">
      {/* HUD Background Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
         <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]" />
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,255,0.1),transparent_70%)]" />
      </div>

      {/* Top Status Bar */}
      <header className="h-20 border-b border-cyan-500/30 flex items-center px-10 justify-between bg-black/80 backdrop-blur-xl relative z-10">
        <div className="flex items-center gap-8">
           <div className="w-12 h-12 rounded bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-2xl border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.5)]">
             CX
           </div>
           <div className="space-y-1">
              <h1 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-4">
                 <span className="text-muted-foreground opacity-30">#PRJ-0{project.id}</span>
                 {project.name}
              </h1>
              <div className="flex items-center gap-6 text-[11px] font-bold text-cyan-500/60 uppercase tracking-[0.3em]">
                 <span className="flex items-center gap-2">● WAR ROOM ACTIVE</span>
                 <span className="flex items-center gap-2"><Radio className="w-3 h-3 animate-pulse" /> LIVE TELEMETRY REDUNDANT</span>
              </div>
           </div>
        </div>

        <div className="flex items-center gap-12">
            <div className="text-right">
               <div className="text-3xl font-bold flex items-center gap-3 tabular-nums">
                  <Clock className="w-6 h-6 text-cyan-500" />
                  {time.toLocaleTimeString('cs-CZ', { hour12: false })}
               </div>
               <div className="text-[10px] text-muted-foreground font-bold tracking-[0.4em] uppercase">SYSTEM TIME // UTC+2</div>
            </div>
            <button 
              onClick={toggleFullscreen}
              className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors group"
            >
               {isFullscreen ? <Minimize2 className="w-5 h-5 text-muted-foreground group-hover:text-white" /> : <Maximize2 className="w-5 h-5 text-muted-foreground group-hover:text-white" />}
            </button>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 p-10 grid grid-cols-12 gap-8 relative z-10 overflow-hidden">
        
        {/* Left Column: Alerts & Activity */}
        <div className="col-span-3 flex flex-col gap-6">
           <Card className="bg-black/50 border-cyan-500/20 rounded-none h-1/2 flex flex-col p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-sm font-black uppercase tracking-widest text-cyan-500 flex items-center gap-3">
                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                    Bezpečnostní Výstrahy
                 </h2>
                 <Badge className="bg-red-500/20 text-red-500 border-red-500/30 text-[10px] tabular-nums">4 ACTIVE</Badge>
              </div>
              <div className="flex-1 space-y-4 overflow-hidden">
                 {[
                   { t: '19:42', m: 'Detekována kolize v Zóně B: Elektro vs Vodáci', l: 'CRITICAL' },
                   { t: '19:35', m: 'Vítr přesahuje 15m/s - zastavte jeřábové práce', l: 'WARNING' },
                   { t: '19:28', m: 'Omezení vstupu: Sektor 4 / Budova A', l: 'INFO' },
                   { t: '19:15', m: 'Firma Stavba s.r.o. zahájila betonáž', l: 'LOG' }
                 ].map((al, i) => (
                   <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex gap-4 items-start pb-4 border-b border-white/5 group"
                   >
                      <span className="text-[10px] tabular-nums text-muted-foreground pt-1">{al.t}</span>
                      <p className="text-xs leading-relaxed group-hover:text-cyan-400 transition-colors uppercase font-bold">{al.m}</p>
                   </motion.div>
                 ))}
              </div>
           </Card>

           <Card className="bg-black/50 border-cyan-500/20 rounded-none h-1/2 flex flex-col p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-sm font-black uppercase tracking-widest text-cyan-500 flex items-center gap-3">
                    <Activity className="w-4 h-4" />
                    Logistika Staveniště
                 </h2>
              </div>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                       <span>Využití Zón</span>
                       <span>78%</span>
                    </div>
                    <div className="h-1.5 bg-cyan-900/30 rounded-full overflow-hidden">
                       <motion.div initial={{ width: 0 }} animate={{ width: '78%' }} className="h-full bg-cyan-500 shadow-[0_0_10px_cyan]" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider">
                       <span>Lidské Zdroje (Dělníci)</span>
                       <span>42/60</span>
                    </div>
                    <div className="h-1.5 bg-orange-900/30 rounded-full overflow-hidden">
                       <motion.div initial={{ width: 0 }} animate={{ width: '70%' }} className="h-full bg-orange-500 shadow-[0_0_10px_orange]" />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="p-3 border border-white/5 bg-white/2">
                       <p className="text-[9px] text-muted-foreground uppercase mb-1">Dnes Odpracováno</p>
                       <p className="text-xl font-bold tabular-nums">384 h</p>
                    </div>
                    <div className="p-3 border border-white/5 bg-white/2">
                       <p className="text-[9px] text-muted-foreground uppercase mb-1">Materiál Status</p>
                       <p className="text-xl font-bold text-green-500">OPTIMAL</p>
                    </div>
                 </div>
              </div>
           </Card>
        </div>

        {/* Center Canvas: Swappable Views */}
        <div className="col-span-6 flex flex-col gap-6">
           <AnimatePresence mode="wait">
              {activeTab === 0 && (
                <motion.div 
                  key="map" 
                  initial={{ opacity: 0, scale: 0.98 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 1.02 }}
                  className="flex-1 bg-cyan-500/5 border border-cyan-500/20 flex flex-col relative overflow-hidden group"
                >
                   <div className="absolute top-4 left-6 z-20 flex items-center gap-4">
                      <div className="w-10 h-10 rounded bg-cyan-500 text-black flex items-center justify-center font-bold">MAP</div>
                      <h3 className="text-lg font-black uppercase tracking-widest drop-shadow-[0_0_10px_cyan]">INTERAKTIVNÍ TELEMETRIE ZÓN</h3>
                   </div>
                   {/* Dummy Map Visualizer */}
                   <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                       <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]" />
                       <div className="grid grid-cols-3 grid-rows-3 gap-4 w-[80%] h-[80%] opacity-20">
                          {[...Array(9)].map((_, i) => (
                            <div key={i} className="border border-cyan-500/40 bg-cyan-500/5 relative overflow-hidden">
                               <div className="absolute top-2 left-2 text-[8px] font-mono opacity-50 px-1 border border-cyan-500/20">SECTOR_0{i+1}</div>
                               <motion.div 
                                animate={{ opacity: [0.1, 0.3, 0.1] }}
                                transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
                                className="absolute inset-0 bg-cyan-500/10" 
                               />
                            </div>
                          ))}
                       </div>
                       {/* Floating Scanline */}
                       <motion.div 
                        animate={{ top: ['0%', '100%'] }} 
                        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                        className="absolute w-full h-0.5 bg-cyan-500/30 shadow-[0_0_15px_cyan] z-10" 
                       />
                       
                       <div className="relative z-20 flex flex-col items-center">
                          <div className="w-[500px] h-[300px] border-2 border-cyan-500 bg-cyan-900/20 backdrop-blur-md relative shadow-[0_0_50px_cyan]/20">
                             <div className="absolute inset-0 flex items-center justify-center">
                                <Activity className="w-24 h-24 text-cyan-500/30 animate-pulse" />
                             </div>
                             <div className="absolute top-4 right-4 text-right">
                                <p className="text-[10px] font-bold text-cyan-500">CX-GRID ALPHA-7</p>
                                <p className="text-4xl font-black text-white">48.2N / 14.5E</p>
                             </div>
                          </div>
                       </div>
                   </div>
                   <div className="h-12 bg-black/80 border-t border-cyan-500/20 flex items-center px-6 gap-6 overflow-hidden">
                      <div className="flex items-center gap-2 whitespace-nowrap">
                         <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
                         <span className="text-[9px] font-bold tracking-widest text-cyan-500/60 font-mono">DOPRAVNÍ DOPRAVA: SMĚR SEVER AKTIVNÍ // </span>
                      </div>
                      <div className="text-[9px] font-mono text-white/30 truncate flex-1">
                         SCANNING TOPOLOGY... RT-SCAN v3.4 [OK] // COLLISION ENGINE [READY] // WEATHER FEED [CONNECTED] // SECTOR_LOCKS [NONE]
                      </div>
                   </div>
                </motion.div>
              )}
           </AnimatePresence>
        </div>

        {/* Right Column: Key Metrics & Weather */}
        <div className="col-span-3 flex flex-col gap-6">
           <div className="grid grid-cols-2 gap-6 h-1/4">
               <div className="bg-black/50 border border-cyan-500/20 p-5 flex flex-col justify-between">
                  <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Celkový Progres</p>
                  <h4 className="text-4xl font-black tabular-nums text-cyan-500 drop-shadow-[0_0_10px_cyan]">{project.progress}%</h4>
                  <div className="flex items-center gap-1 text-[10px] text-green-500 font-bold uppercase">
                     <TrendingUp className="w-3 h-3" />
                     +2.4% / Week
                  </div>
               </div>
               <div className="bg-black/50 border border-orange-500/20 p-5 flex flex-col justify-between">
                  <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Počasí Alert</p>
                  <h4 className="text-4xl font-black tabular-nums text-orange-500">18°C</h4>
                  <div className="flex items-center gap-2 text-[10px] text-orange-500/60 font-bold uppercase">
                     <CloudRain className="w-3 h-3" />
                     Srážky 40%
                  </div>
               </div>
           </div>

           <Card className="bg-black/80 border-cyan-500/20 rounded-none h-3/4 flex flex-col p-6 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <ShieldAlert className="w-64 h-64" />
              </div>
              <div className="relative z-10 h-full flex flex-col">
                 <div className="flex items-center gap-3 mb-8">
                    <Users className="w-5 h-5 text-cyan-500" />
                    <h2 className="text-sm font-black uppercase tracking-widest">Aktivní Týmy na Místě</h2>
                 </div>
                 <div className="flex-1 space-y-6">
                    {[
                      { n: 'Elektro Novák', p: 85, s: 'ON-SITE' },
                      { n: 'Voda & Top.', p: 40, s: 'ON-SITE' },
                      { n: 'Stavba s.r.o.', p: 92, s: 'STANDBY' },
                      { n: 'Jeřáby CZ', p: 10, s: 'WAR ROOM' }
                    ].map((t, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between items-end">
                           <p className="text-xs font-black uppercase">{t.n}</p>
                           <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${t.s === 'ON-SITE' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-muted-foreground'}`}>{t.s}</span>
                        </div>
                        <div className="h-1 bg-white/5 overflow-hidden">
                           <motion.div initial={{ width: 0 }} animate={{ width: `${t.p}%` }} className="h-full bg-cyan-700/50" />
                        </div>
                      </div>
                    ))}
                 </div>
                 <div className="mt-auto pt-6 border-t border-white/5 flex flex-col gap-4">
                    <div className="flex justify-between items-center bg-cyan-500/5 p-3 border border-cyan-500/20 group-hover:bg-cyan-500/10 transition-colors">
                       <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400">Security Index</span>
                       <span className="text-sm font-black uppercase text-green-500">9.81 [SAFE]</span>
                    </div>
                    <p className="text-[8px] text-center text-muted-foreground uppercase tracking-[0.4em] font-mono opacity-50">
                       Real-time telemetry analysis v2.4.9
                    </p>
                 </div>
              </div>
           </Card>
        </div>
      </main>

      {/* Footer Navigation Overlay */}
      <footer className="h-16 bg-black border-t border-white/5 flex items-center px-10 gap-12 z-10">
         <div className="flex items-center gap-2">
            {[0, 1, 2].map((i) => (
               <button 
                key={i} 
                onClick={() => setActiveTab(i)}
                className={`w-3 h-3 rounded-full transition-all ${activeTab === i ? 'bg-cyan-500 shadow-[0_0_8px_cyan]' : 'bg-white/10 hover:bg-white/30'}`} 
               />
            ))}
         </div>
         <div className="text-[10px] font-bold uppercase tracking-[0.5em] text-muted-foreground flex gap-12 flex-1">
            <span className={activeTab === 0 ? 'text-cyan-400' : ''}>TELEMETRY_MAP</span>
            <span className={activeTab === 1 ? 'text-cyan-400' : ''}>ANALYTICS_LOG</span>
            <span className={activeTab === 2 ? 'text-cyan-400' : ''}>COMMUNICATION_HUB</span>
         </div>
         <div className="flex items-center gap-6">
            <Badge variant="outline" className="border-cyan-500/30 text-cyan-500 gap-2 h-7 px-3">
               <Tv className="w-3.5 h-3.5" />
               OPTIMIZED FOR TV
            </Badge>
            <div className="h-4 w-px bg-white/10 mx-2" />
            <div className="text-[9px] font-mono text-muted-foreground uppercase flex gap-4">
               <span>LATENCY: 12ms</span>
               <span>RT-FEED: ACTIVE</span>
            </div>
         </div>
      </footer>
    </div>
  );
}
