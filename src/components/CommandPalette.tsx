'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { 
  Search, ArrowRight, Building2, MapPin, Users, 
  Settings, LayoutGrid, ShieldCheck, HardHat, Crosshair,
  Activity, X, Command, ChevronRight, Zap, Sparkles,
  BarChart3, Brain, Terminal
} from 'lucide-react';
import { useCentrix } from '@/lib/CentrixContext';

interface CommandItem {
  id: string;
  label: string;
  sublabel?: string;
  icon: React.ElementType;
  color: string;
  action: () => void;
  category: string;
  keywords?: string[];
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { theme } = useCentrix();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const navigate = useCallback((path: string) => {
    onClose();
    router.push(path);
  }, [onClose, router]);

  const COMMANDS: CommandItem[] = [
    { id: 'owner', label: 'Dashboard Zadavatele', sublabel: 'Přehled všech projektů', icon: ShieldCheck, color: 'text-green-400', action: () => navigate('/owner'), category: 'Navigace', keywords: ['owner', 'zadavatel', 'projekty'] },
    { id: 'analytics', label: 'Prediktivní Analytika', sublabel: 'Nexus Hub & AI Předpovědi', icon: BarChart3, color: 'text-accent', action: () => navigate('/owner/analytics'), category: 'Navigace', keywords: ['analytics', 'grafy', 'nexus'] },
    { id: 'company', label: 'Koordinátor Firem', sublabel: 'Správa týmů a zón', icon: Crosshair, color: 'text-orange-400', action: () => navigate('/company'), category: 'Navigace', keywords: ['company', 'koordinator', 'firmy'] },
    { id: 'war-room', label: 'Project War Room', sublabel: 'Immerzivní monitorovací centrum', icon: Activity, color: 'text-red-500', action: () => navigate('/owner/projects/p1/war-room'), category: 'Navigace', keywords: ['war room', 'monitoring', 'pohled'] },
    { id: 'settings', label: 'Nastavení Systému', sublabel: 'Personalizace & Profil', icon: Settings, color: 'text-blue-400', action: () => navigate('/settings'), category: 'Navigace', keywords: ['settings', 'nastaveni', 'vzhled'] },
    { id: 'new-project', label: 'Vytvořit Nový Projekt', sublabel: 'Spustit průvodce zakázkou', icon: MapPin, color: 'text-green-400', action: () => navigate('/owner/new-project'), category: 'Akce', keywords: ['novy', 'projekt', 'zakazka', 'vytvorit'] },
    { id: 'worker-z1', label: 'Zóna: Sektor A', sublabel: 'Detail zóny — dělník', icon: HardHat, color: 'text-muted-foreground', action: () => navigate('/worker?zoneId=z1'), category: 'Zóny', keywords: ['worker', 'zona', 'sektor a'] },
  ];

  const filtered = query.trim() === ''
    ? COMMANDS
    : COMMANDS.filter(c => {
        const q = query.toLowerCase();
        return c.label.toLowerCase().includes(q) ||
          c.sublabel?.toLowerCase().includes(q) ||
          c.keywords?.some(k => k.includes(q)) ||
          c.category.toLowerCase().includes(q);
      });

  // AI Suggestion when no direct results
  const showAISuggestion = query.length > 2 && filtered.length === 0;

  useEffect(() => {
    if (showAISuggestion) {
      setIsThinking(true);
      const timer = setTimeout(() => setIsThinking(false), 800);
      return () => clearTimeout(timer);
    }
  }, [showAISuggestion]);

  // Group by category
  const groups = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter') { 
      e.preventDefault(); 
      if (filtered[selectedIdx]) filtered[selectedIdx].action();
      else if (showAISuggestion) navigate('/owner/analytics'); // AI default
    }
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  };

  let flatIdx = 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] px-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: -20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 450, damping: 30 }}
            className="w-full max-w-xl bg-[#09090b]/90 border border-white/10 rounded-2xl shadow-[0_0_80px_rgba(0,0,0,0.8)] overflow-hidden relative"
            onClick={e => e.stopPropagation()}
          >
            {/* Holographic Border Effect */}
            <div className="absolute inset-0 border border-accent/20 rounded-2xl pointer-events-none opacity-50" />
            
            {/* Header / Search */}
            <div className="relative flex items-center gap-4 px-5 py-4 border-b border-white/5 bg-white/[0.02]">
              <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-accent/20">
                <Sparkles className="w-3.5 h-3.5 text-accent" />
              </div>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Co chcete najít nebo provést?"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/20 outline-none font-medium"
              />
              <div className="flex items-center gap-2">
                <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-white/40 uppercase">Esc</kbd>
              </div>
            </div>

            {/* Content Area */}
            <div className="max-h-[420px] overflow-y-auto custom-scrollbar p-2">
              {showAISuggestion ? (
                <div className="py-8 px-6">
                  {isThinking ? (
                    <div className="flex flex-col items-center gap-4 text-center">
                       <motion.div 
                         animate={{ rotate: 360 }}
                         transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                         className="w-10 h-10 rounded-full border-2 border-t-accent border-r-transparent border-b-transparent border-l-transparent" 
                       />
                       <div className="space-y-1">
                          <p className="text-xs font-mono text-white/40 uppercase tracking-widest animate-pulse">Consulting Synapse AI...</p>
                          <p className="text-[10px] text-white/20 uppercase tracking-[0.2em]">Analyzing project state & user patterns</p>
                       </div>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 text-accent">
                         <Brain className="w-4 h-4" />
                         <span className="text-xs font-bold uppercase tracking-wider">AI Doporučení</span>
                      </div>
                      <button 
                        onClick={() => navigate('/owner/analytics')}
                        className="w-full p-4 bg-accent/5 border border-accent/20 rounded-xl text-left hover:bg-accent/10 transition-all group"
                      >
                         <p className="text-sm font-bold text-white mb-1 group-hover:text-accent transition-colors">Zobrazit Prediktivní Analytiku</p>
                         <p className="text-xs text-white/40 leading-relaxed">Nenašel jsem přesnou shodu, ale na základě vašeho dotazu "{query}" doporučuji nahlédnout do analytického centra, které sleduje tyto trendy.</p>
                      </button>
                    </motion.div>
                  )}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center opacity-40">
                  <Terminal className="w-10 h-10 mb-4" />
                  <p className="text-sm font-bold uppercase tracking-widest">Unknown Command</p>
                  <p className="text-xs mt-1">Try searching for 'Analytics' or 'Zóny'</p>
                </div>
              ) : (
                Object.entries(groups).map(([category, items]) => (
                  <div key={category} className="mb-2">
                    <p className="px-3 py-2 text-[9px] font-mono uppercase tracking-[0.2em] text-white/20">
                      {category}
                    </p>
                    {items.map(item => {
                      const currentIdx = flatIdx++;
                      const isSelected = selectedIdx === currentIdx;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIdx(currentIdx)}
                          className={`w-full flex items-center gap-4 px-3 py-2.5 text-left transition-all rounded-xl relative group ${
                            isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          {isSelected && (
                            <motion.div 
                              layoutId="active-bg" 
                              className="absolute inset-0 bg-accent/5 rounded-xl border border-accent/20" 
                            />
                          )}
                          <div className={`relative w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors ${
                            isSelected ? 'bg-accent/10' : 'bg-white/5'
                          }`}>
                            <Icon className={`w-4 h-4 ${isSelected ? item.color : 'text-white/30'}`} />
                          </div>
                          <div className="relative flex-1 min-w-0">
                            <p className={`text-sm font-bold transition-colors ${isSelected ? 'text-white' : 'text-white/60'}`}>
                              {item.label}
                            </p>
                            {item.sublabel && (
                              <p className="text-[11px] text-white/30 truncate mt-0.5">{item.sublabel}</p>
                            )}
                          </div>
                          {isSelected && <ChevronRight className="relative w-3.5 h-3.5 text-accent/60 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-white/5 bg-white/[0.01]">
              <div className="flex items-center gap-4 text-[9px] font-mono text-white/20 uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><kbd className="px-1 py-0.5 bg-white/5 rounded">↑↓</kbd> Nav</span>
                <span className="flex items-center gap-1.5"><kbd className="px-1 py-0.5 bg-white/5 rounded">↵</kbd> Spustit</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-accent px-2 py-0.5 bg-accent/10 border border-accent/20 rounded uppercase tracking-tighter">
                 <Zap className="w-3 h-3" />
                 Synapse Mode
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
