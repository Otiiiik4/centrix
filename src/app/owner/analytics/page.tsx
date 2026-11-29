'use client';

import { useCentrix } from "@/lib/CentrixContext";
import { motion } from "framer-motion";
import { 
  TrendingUp, Activity, BarChart3, Clock, 
  ChevronLeft, PieChart, Zap, ShieldCheck, 
  ArrowUpRight, ArrowDownRight, Target
} from "lucide-react";
import Link from "next/link";
import { PageTransition } from "@/components/PageTransition";
import { useMemo } from "react";

// ─────────────────────────────────────────────────
//  REVOLUTIONARY SVG CHARTS (NO DEPENDENCIES)
// ─────────────────────────────────────────────────

function RadialProgress({ value, label, sublabel, color }: { value: number, label: string, sublabel: string, color: string }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-card/40 border border-border/50 rounded-2xl relative overflow-hidden group">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--accent-glow)_0%,transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity" />
      <svg width="180" height="180" className="transform -rotate-90">
        <circle
          cx="90" cy="90" r={radius}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="12"
          fill="transparent"
        />
        <motion.circle
          cx="90" cy="90" r={radius}
          stroke={color}
          strokeWidth="12"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 2, ease: "easeOut" }}
          strokeLinecap="round"
          fill="transparent"
          filter="url(#glow-radial)"
        />
        <defs>
          <filter id="glow-radial">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white font-mono">{value}%</span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{label}</span>
      </div>
      <p className="mt-4 text-[11px] text-muted-foreground/60 text-center uppercase tracking-wider">{sublabel}</p>
    </div>
  );
}

function WaveChart({ data, height = 150, color = "var(--accent)" }: { data: number[], height?: number, color?: string }) {
  const points = data.map((d, i) => `${(i / (data.length - 1)) * 400},${height - (d / 100) * height}`).join(' L ');
  const areaPoints = `M 0,${height} L ${points} L 400,${height} Z`;

  return (
    <div className="w-full h-[200px] bg-card/40 border border-border/50 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between group">
      <div className="flex items-center justify-between mb-2">
         <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Postup Výstavby (7 dní)</span>
         <span className="text-xs font-mono text-accent">+12.4% vs min. týden</span>
      </div>
      <svg viewBox={`0 0 400 ${height}`} className="w-full h-[120px] overflow-visible">
        <defs>
          <linearGradient id="wave-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={areaPoints}
          fill="url(#wave-gradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        />
        <motion.path
          d={`M 0,${height} L ${points}`}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}

export default function AnalyticsNexus() {
  const { projects, teams } = useCentrix();

  const totalProgress = useMemo(() => {
    if (!projects.length) return 0;
    return Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length);
  }, [projects]);

  const siteEfficiency = 84; // Simulated dynamic metric
  const safetyIndex = 98; // Simulated dynamic metric

  return (
    <PageTransition>
      <div className="w-full h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden relative">
        {/* Ambient background effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,var(--accent-glow)_0%,transparent_50%)]" />
        
        {/* Header */}
        <header className="h-16 flex-none border-b border-border/50 bg-background/95 backdrop-blur-md flex items-center px-6 justify-between z-20">
          <div className="flex items-center gap-4">
            <Link href="/owner" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </Link>
            <div className="w-8 h-8 rounded-sm bg-accent/20 text-accent flex items-center justify-center font-bold text-sm shadow-[0_0_15px_var(--accent-glow)]">
              AN
            </div>
            <h1 className="text-xl font-bold tracking-widest uppercase">Predictive Analytics <span className="opacity-30">| Nexus Hub</span></h1>
          </div>
          <div className="flex items-center gap-6">
             <div className="text-right">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-none">Last Sync</p>
                <p className="text-xs font-mono font-bold">19:54:02 // REAL_TIME</p>
             </div>
             <div className="w-px h-8 bg-border/50" />
             <div className="bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-red-500" />
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Live Engine</span>
             </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8 z-10 custom-scrollbar">
          <div className="max-w-[1400px] mx-auto space-y-8">
            
            {/* Top Insight Sentence */}
            <motion.div 
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               className="p-8 bg-card/20 rounded-3xl border border-border/30 relative overflow-hidden"
            >
               <div className="absolute right-[-50px] top-[-50px] w-64 h-64 bg-accent/10 rounded-full blur-[100px]" />
               <div className="relative z-10">
                  <h2 className="text-2xl font-light text-muted-foreground leading-relaxed">
                     Na základě aktuálního postupu (<span className="text-white font-bold">{totalProgress}%</span>) a vytížení týmů, 
                     systém Centrix předpovídá dokončení projektu <span className="text-accent underline font-medium">o 4 dny dříve</span> než byl původní plán.
                  </h2>
               </div>
            </motion.div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <RadialProgress 
                 value={totalProgress} 
                 label="Postup" 
                 sublabel="Průměr všech aktivních zakázek" 
                 color="var(--accent)" 
               />
               <RadialProgress 
                 value={siteEfficiency} 
                 label="Effektivita" 
                 sublabel="Využití pracovní síly a materiálu" 
                 color="#10b981" 
               />
               <RadialProgress 
                 value={safetyIndex} 
                 label="Bezpečnost" 
                 sublabel="Index shody s BOZP standardy" 
                 color="#fbbf24" 
               />
            </div>

            {/* Large Chart Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <WaveChart data={[15, 22, 28, 45, 52, 68, 74]} />
               <div className="p-8 bg-card/40 border border-border/50 rounded-2xl flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                     <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                        <Target className="w-4 h-4 text-accent" />
                        Predikce Dokončení
                     </h3>
                     <ShieldCheck className="w-5 h-5 text-green-500" />
                  </div>
                  <div className="space-y-4">
                     {[
                        { label: 'Logistický Park D1', delay: -4, color: 'text-green-400' },
                        { label: 'Apartmány Riverside', delay: +2, color: 'text-orange-400' },
                        { label: 'Datové Centrum Alpha', delay: 0, color: 'text-white' },
                     ].map(p => (
                        <div key={p.label} className="flex flex-col gap-2 p-4 bg-secondary/30 rounded-xl border border-border/30">
                           <div className="flex justify-between items-center">
                              <span className="text-xs font-bold uppercase">{p.label}</span>
                              <span className={`text-[10px] font-mono p-1 rounded ${p.delay < 0 ? 'bg-green-500/10' : p.delay > 0 ? 'bg-orange-500/10' : 'bg-white/5'}`}>
                                 {p.delay === 0 ? 'ON_TIME' : `${Math.abs(p.delay)} DNY ${p.delay < 0 ? 'NÁSKOK' : 'ZPOŽDĚNÍ'}`}
                              </span>
                           </div>
                           <div className="h-1.5 bg-background rounded-full overflow-hidden">
                              <motion.div 
                                 className={`h-full ${p.delay <= 0 ? 'bg-accent' : 'bg-orange-500'}`}
                                 initial={{ width: 0 }}
                                 animate={{ width: `${60 + (p.delay * -5)}%` }}
                                 transition={{ duration: 1.5 }}
                              />
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

            {/* Bottom Insight Feed */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               {[
                  { icon: Activity, label: 'Trend Aktivity', value: '+18%', desc: 'Tento týden' },
                  { icon: PieChart, label: 'Rozdělení Práce', value: '72/28', desc: 'Sektory vs Terén' },
                  { icon: BarChart3, label: 'Plnění Cílů', value: '42/50', desc: 'Milníky splněny' },
                  { icon: TrendingUp, label: 'Předpověď ROI', value: '+6.2%', desc: 'Optimalizace nákladů' },
               ].map((item, i) => (
                  <motion.div 
                    key={item.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-5 bg-card/20 border border-border/30 rounded-2xl hover:bg-card/40 transition-colors"
                  >
                     <item.icon className="w-5 h-5 text-accent/60 mb-3" />
                     <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{item.label}</p>
                     <h4 className="text-xl font-bold text-white mb-1">{item.value}</h4>
                     <p className="text-[10px] text-muted-foreground/40">{item.desc}</p>
                  </motion.div>
               ))}
            </div>

          </div>
        </main>

        {/* Ambient visual overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
           <motion.div 
             className="absolute -top-20 -left-20 w-96 h-96 bg-accent opacity-[0.03] blur-[100px] rounded-full"
             animate={{ x: [0, 100, 0], y: [0, 50, 0] }}
             transition={{ duration: 20, repeat: Infinity }}
           />
        </div>
      </div>
    </PageTransition>
  );
}
