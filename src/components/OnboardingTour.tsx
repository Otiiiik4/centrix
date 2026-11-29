'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, usePathname } from 'next/navigation';
import { X, ChevronRight, ArrowRight } from 'lucide-react';

interface TourStep {
  id: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  targetSelector?: string;
  page?: string;
  tip?: string;
}

const OWNER_TOUR: TourStep[] = [
  {
    id: 'welcome',
    title: '👋 Vítejte v Centrix!',
    description: 'Tento rychlý průvodce vás seznámí s klíčovými funkcemi platformy. Trvá méně než 2 minuty.',
    position: 'center',
    tip: 'Průvodce lze kdykoli přeskočit nebo restartovat z Help Center.',
  },
  {
    id: 'metrics',
    title: '📊 Monitoring Zakázek',
    description: 'Horní řada zobrazuje klíčové metriky — aktivní stavby, subdodavatele, celkový postup (průměr projektů) a generální ohrožení.',
    position: 'bottom',
    tip: 'Celkový Index Postupu se automaticky přepočítává z progress hodnot všech projektů.',
  },
  {
    id: 'projects',
    title: '🏗️ Přehled Projektů',
    description: 'Každá karta představuje jednu zakázku. Kliknete na ni pro detail — mapu zón, stav týmů a kolize.',
    position: 'center',
    tip: 'Status badge (NORMAL/WARNING/CRITICAL) se mění automaticky při detekci konfliktu.',
  },
  {
    id: 'activity',
    title: '⚡ Live Activity Feed',
    description: 'Pravý panel zobrazuje real-time aktivitu — nová hlášení incidentů, přiřazení týmů, dokončené práce.',
    position: 'left',
    tip: 'Klikněte na ikonu zvonečku 🔔 v headeru pro plný přehled oznámení.',
  },
  {
    id: 'shortcuts',
    title: '⌨️ Klávesové Zkratky',
    description: 'Centrix má plnou podporu klávesnice. Stiskněte **Ctrl+K** pro Command Palette nebo **?** pro nápovědu zkratek.',
    position: 'center',
    tip: 'Klávesové zkratky výrazně zrychlují práci při správě více projektů.',
  },
  {
    id: 'done',
    title: '🎉 Jste připraveni!',
    description: 'Průvodce dokončen. Centrix je nyní plně k dispozici. Pro detailní nápovědu navštivte Help Center.',
    position: 'center',
    tip: null,
  },
];

const STORAGE_KEY = 'centrix_tour_done_v1';

export function OnboardingTour() {
  const [active, setActive] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const pathname = usePathname();

  // Only show on owner dashboard, only once
  useEffect(() => {
    if (pathname !== '/owner') return;
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) {
      // Delayed start — let the page load
      const t = setTimeout(() => setActive(true), 1800);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  const finish = () => {
    setActive(false);
    localStorage.setItem(STORAGE_KEY, '1');
  };

  const step = OWNER_TOUR[stepIdx];
  const isLast = stepIdx === OWNER_TOUR.length - 1;

  if (!active) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="tour-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[400] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.75) 100%)' }}
      />

      <motion.div
        key={`tour-step-${stepIdx}`}
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: -12 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="fixed z-[401] pointer-events-auto"
        style={{
          ...(step.position === 'center'
            ? { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
            : step.position === 'bottom'
            ? { top: '180px', left: '50%', transform: 'translateX(-50%)' }
            : step.position === 'left'
            ? { top: '50%', right: '20px', transform: 'translateY(-50%)' }
            : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }
          ),
        }}
      >
        <div className="w-96 bg-card/98 backdrop-blur-2xl border border-border/60 rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.8),0_0_40px_rgba(34,211,238,0.1)] overflow-hidden">
          {/* Progress bar */}
          <div className="h-1 bg-secondary">
            <motion.div
              className="h-full bg-gradient-to-r from-accent to-cyan-400"
              animate={{ width: `${((stepIdx + 1) / OWNER_TOUR.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          <div className="p-6">
            {/* Step counter */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-[9px] font-mono text-accent/60 uppercase tracking-widest">
                Krok {stepIdx + 1} / {OWNER_TOUR.length}
              </span>
              <button onClick={finish} className="text-[9px] font-mono text-muted-foreground/40 hover:text-muted-foreground/60 transition-colors uppercase tracking-widest flex items-center gap-1">
                Přeskočit <X className="w-3 h-3" />
              </button>
            </div>

            {/* Content */}
            <h3 className="text-lg font-black text-white mb-2 leading-tight"
              dangerouslySetInnerHTML={{ __html: step.title }} />
            <p className="text-sm text-muted-foreground/80 leading-relaxed mb-4"
              dangerouslySetInnerHTML={{ __html: step.description.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>') }} />

            {/* Tip */}
            {step.tip && (
              <div className="flex items-start gap-2.5 p-3 bg-accent/5 border border-accent/20 rounded-xl mb-4">
                <span className="text-base shrink-0">💡</span>
                <p className="text-[11px] text-accent/80 leading-relaxed">{step.tip}</p>
              </div>
            )}

            {/* Step dots */}
            <div className="flex items-center gap-1.5 mb-5">
              {OWNER_TOUR.map((_, i) => (
                <button key={i} onClick={() => setStepIdx(i)}
                  className={`transition-all rounded-full ${
                    i === stepIdx ? 'w-5 h-2 bg-accent' : i < stepIdx ? 'w-2 h-2 bg-accent/40' : 'w-2 h-2 bg-border/50'
                  }`}
                />
              ))}
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-3">
              {stepIdx > 0 && (
                <button onClick={() => setStepIdx(i => i - 1)}
                  className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-white border border-border/40 rounded-xl transition-colors uppercase tracking-wider"
                >Zpět</button>
              )}
              <button
                onClick={isLast ? finish : () => setStepIdx(i => i + 1)}
                className="flex-1 py-2.5 text-xs font-black uppercase tracking-wider rounded-xl bg-gradient-to-r from-accent/30 to-accent/20 border border-accent/40 text-accent hover:from-accent/40 hover:to-accent/30 transition-all flex items-center justify-center gap-2"
              >
                {isLast ? 'Dokončit průvodce' : 'Další krok'}
                {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Export function to restart tour (call from Help Center)
export function restartTour() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.href = '/owner';
}
