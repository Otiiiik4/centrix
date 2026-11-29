'use client';

import { useState, useRef, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCentrix, ExtendedProject } from '@/lib/CentrixContext';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, Map, Users, Settings, Plus, X, MousePointer2, 
  Square, Save, CheckCircle2, ArrowRight, Building2, Zap, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { createProject, createZone, createCompany } from '@/lib/actions';

type Step = 'details' | 'map' | 'invites';
type Rect = { id: string; x: number; y: number; width: number; height: number; name: string };

const STEPS: { key: Step; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'details', label: 'Parametry',  icon: Settings, desc: 'Název a lokace projektu' },
  { key: 'map',     label: 'Editor mapy', icon: Map,      desc: 'Nakreslete zóny staveniště' },
  { key: 'invites', label: 'Dodavatelé', icon: Users,     desc: 'Přiřaďte subdodavatele' },
];

const ZONE_COLORS = ['#22d3ee', '#4ade80', '#f97316', '#a855f7', '#ec4899', '#eab308'];

// We will allow adding custom subcontractors now
type NewCompany = { name: string; specialization: string; id: string };

export default function NewProjectWizard() {
  const router = useRouter();
  const { addProject, addZone } = useCentrix();

  const [step, setStep] = useState<Step>('details');
  const [projectName, setProjectName] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [projectType, setProjectType] = useState('');

  // Map Drawing State
  const [zones, setZones] = useState<Rect[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeRect, setActiveRect] = useState<Partial<Rect> | null>(null);
  const [drawMode, setDrawMode] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  // Invites State (Custom subcontractors)
  const [newSubcons, setNewSubcons] = useState<NewCompany[]>([]);
  const [subName, setSubName] = useState('');
  const [subSpec, setSubSpec] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [assignedPins, setAssignedPins] = useState<{name: string, pin: string}[]>([]);

  const currentStepIdx = STEPS.findIndex(s => s.key === step);

  // SVG Drawing logic
  const getSVGPos = (e: MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const CTM = svg.getScreenCTM();
    if (!CTM) return null;
    return { x: (e.clientX - CTM.e) / CTM.a, y: (e.clientY - CTM.f) / CTM.d };
  };

  const handlePointerDown = (e: MouseEvent<SVGSVGElement>) => {
    if (!drawMode) return;
    const pos = getSVGPos(e);
    if (!pos) return;
    setIsDrawing(true);
    setActiveRect({ x: pos.x, y: pos.y, width: 0, height: 0 });
  };

  const handlePointerMove = (e: MouseEvent<SVGSVGElement>) => {
    if (!isDrawing || !activeRect || !drawMode) return;
    const pos = getSVGPos(e);
    if (!pos) return;
    setActiveRect(prev => prev ? { ...prev, width: Math.abs(pos.x - prev.x!), height: Math.abs(pos.y - prev.y!) } : prev);
  };

  const handlePointerUp = () => {
    if (isDrawing && activeRect && activeRect.width! > 20 && activeRect.height! > 20) {
      const idx = zones.length;
      setZones(prev => [...prev, {
        id: `zone-${Date.now()}`,
        x: activeRect.x!, y: activeRect.y!,
        width: activeRect.width!, height: activeRect.height!,
        name: `Zóna ${prev.length + 1}`,
      }]);
    }
    setIsDrawing(false);
    setActiveRect(null);
  };

  const addSubcon = () => {
    if (!subName || !subSpec) return;
    setNewSubcons(prev => [...prev, { name: subName, specialization: subSpec, id: `temp-${Date.now()}` }]);
    setSubName('');
    setSubSpec('');
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      // 1. Create Project
      const project = await createProject({
        name: projectName || 'Nový Projekt',
        location: projectLocation || 'Neznámá lokace',
        ownerId: 'owner_admin', // In real app, get from session
      });

      const pins: {name: string, pin: string}[] = [];

      // 2. Create Companies and get PINs
      const companyMap: Record<string, string> = {};
      for (const sub of newSubcons) {
        const res = await createCompany({ name: sub.name, specialization: sub.specialization });
        if (res.success && res.company) {
          companyMap[sub.id] = res.company.id;
          pins.push({ name: res.company.name, pin: res.company.pin });
        }
      }

      // 3. Create Zones
      for (const z of zones) {
        await createZone({
          name: z.name,
          projectId: project.id,
          x: z.x,
          y: z.y,
          // Assign first company as default if none selected in editor logic
          companyId: Object.values(companyMap)[0], 
        });
      }

      setAssignedPins(pins);
      setDone(true);
    } catch (error) {
      console.error('Failed to create project:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── SUCCESS SCREEN ────────────────────────────────────────────
  if (done) {
    return (
      <div className="w-full h-screen bg-[#070709] flex flex-col items-center justify-center gap-8 p-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 180 }}
          className="w-24 h-24 rounded-full bg-green-500/10 border-2 border-green-500/40 flex items-center justify-center shadow-[0_0_80px_rgba(74,222,128,0.3)]"
        >
          <CheckCircle2 className="w-12 h-12 text-green-400" />
        </motion.div>
        
        <div className="text-center max-w-lg">
          <h2 className="text-3xl font-black uppercase tracking-widest text-green-400 mb-4">Projekt Připraven!</h2>
          <p className="text-sm text-muted-foreground mb-8">Níže jsou přístupové PINy pro subdodavatele. Předejte je koordinátorům.</p>
          
          <div className="space-y-3 mb-10">
            {assignedPins.map(p => (
              <div key={p.pin} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between group hover:border-green-500/30 transition-all">
                <span className="text-sm font-bold text-white uppercase tracking-wider">{p.name}</span>
                <span className="text-2xl font-black text-green-400 font-mono tracking-[0.2em]">{p.pin}</span>
              </div>
            ))}
          </div>

          <Button onClick={() => router.push('/owner')} className="bg-white text-black hover:bg-white/90 px-10 h-14 font-black uppercase tracking-widest rounded-2xl">
            Vstoupit do Dashboardu
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-foreground font-sans flex flex-col relative overflow-hidden">
      {/* Ambient glow */}
      <div className="fixed top-0 right-1/3 w-[500px] h-[300px] opacity-10 blur-[120px] bg-green-600 pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

      {/* Header */}
      <header className="h-16 flex-none border-b border-border/30 bg-black/30 backdrop-blur-xl flex items-center px-6 gap-5 z-20">
        <Link href="/owner" className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
          <ChevronLeft className="w-4 h-4 text-white/60" />
        </Link>
        <div className="w-8 h-8 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 flex items-center justify-center font-black text-[10px]">CX</div>
        <h1 className="text-sm font-black uppercase tracking-widest">Centrix <span className="opacity-40 font-normal">| Nová Zakázka</span></h1>
      </header>

      <div className="flex-1 flex z-10">
        {/* ── SIDEBAR ──────────────────────────────────────────── */}
        <aside className="w-72 flex-none border-r border-border/20 bg-black/20 p-8 flex flex-col gap-2">
          <p className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest mb-4">Kroky průvodce</p>
          {STEPS.map((s, i) => {
            const isActive = s.key === step;
            const isDone = i < currentStepIdx;
            const Icon = s.icon;
            return (
              <motion.div key={s.key} layout
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all cursor-default ${
                  isActive ? 'bg-green-500/10 border border-green-500/20' : isDone ? 'opacity-60' : 'opacity-30'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                  isDone ? 'bg-green-500/20 border border-green-500/30' :
                  isActive ? 'bg-green-500/15 border border-green-500/30' :
                  'bg-white/5 border border-white/10'
                }`}>
                  {isDone
                    ? <CheckCircle2 className="w-5 h-5 text-green-400" />
                    : <Icon className={`w-5 h-5 ${isActive ? 'text-green-400' : 'text-muted-foreground/50'}`} />
                  }
                </div>
                <div>
                  <p className={`text-sm font-bold tracking-wider ${isActive ? 'text-white' : ''}`}>{s.label}</p>
                  <p className="text-[10px] text-muted-foreground/40">{s.desc}</p>
                </div>
              </motion.div>
            );
          })}

          {/* Progress bar */}
          <div className="mt-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">Postup</span>
              <span className="text-[9px] font-mono text-green-400/60">{currentStepIdx + 1}/3</span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full"
                animate={{ width: `${((currentStepIdx + 1) / 3) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
        </aside>

        {/* ── WORKSPACE ────────────────────────────────────────── */}
        <div className="flex-1 relative">
          <AnimatePresence mode="wait">

            {/* STEP 1: DETAILS */}
            {step === 'details' && (
              <motion.div key="details" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="absolute inset-0 flex items-center justify-center p-12"
              >
                <div className="w-full max-w-xl">
                  <div className="mb-8">
                    <p className="text-[10px] font-mono text-green-400/60 uppercase tracking-widest mb-2">Krok 1 / 3</p>
                    <h2 className="text-3xl font-black uppercase tracking-widest mb-2">Základní Parametry</h2>
                    <p className="text-sm text-muted-foreground/60">Zadejte název a lokalitu nové zakázky</p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest mb-2 block">Název Projektu *</label>
                      <Input
                        value={projectName}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProjectName(e.target.value)}
                        className="h-14 text-xl bg-black/30 border-border/30 focus-visible:ring-green-500/50 focus-visible:border-green-500/50 rounded-xl"
                        placeholder="Např. O2 Arena Rekonstrukce"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest mb-2 block">Lokace</label>
                      <Input
                        value={projectLocation}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProjectLocation(e.target.value)}
                        className="h-12 bg-black/30 border-border/30 focus-visible:ring-green-500/50 focus-visible:border-green-500/50 rounded-xl"
                        placeholder="Např. Praha 9 — Libeň"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest mb-2 block">Typ zakázky</label>
                      <div className="grid grid-cols-3 gap-3">
                        {['Komerční', 'Residenční', 'Průmyslový', 'Infrastruktura', 'Datové centrum', 'Rekonstrukce'].map(type => (
                          <button key={type} onClick={() => setProjectType(type)}
                            className={`py-2.5 px-3 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all ${
                              projectType === type
                                ? 'bg-green-500/20 border-green-500/50 text-green-400'
                                : 'bg-black/20 border-border/30 text-muted-foreground/50 hover:border-border'
                            }`}
                          >{type}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => setStep('map')}
                    disabled={!projectName}
                    className="mt-8 bg-green-700 hover:bg-green-600 h-12 px-8 font-bold uppercase tracking-wider rounded-xl gap-3"
                  >
                    Pokračovat <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: MAP EDITOR */}
            {step === 'map' && (
              <motion.div key="map" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="absolute inset-0 flex flex-col"
              >
                {/* Map toolbar */}
                <div className="h-14 border-b border-border/20 flex items-center gap-3 px-6 bg-black/20 backdrop-blur">
                  <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest mr-2">Nástroje:</p>
                  <button onClick={() => setDrawMode(true)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${drawMode ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <Square className="w-3.5 h-3.5" /> Kreslit zónu
                  </button>
                  <button onClick={() => setDrawMode(false)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${!drawMode ? 'bg-white/10 text-white border border-border' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <MousePointer2 className="w-3.5 h-3.5" /> Vybrat
                  </button>
                  <button onClick={() => setZones([])}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase text-red-400/60 hover:text-red-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Reset
                  </button>
                  <div className="flex-1" />
                  <span className="text-[10px] font-mono text-muted-foreground/30">{zones.length} zón nakresleno</span>
                  <Button onClick={() => setStep('invites')} disabled={zones.length === 0}
                    className="bg-green-700 hover:bg-green-600 h-8 px-5 text-xs font-bold uppercase tracking-wider rounded-lg gap-2"
                  >
                    Potvrdit <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>

                {/* Canvas */}
                <div className="flex-1 flex items-center justify-center p-8 cursor-crosshair relative">
                  <p className="absolute top-4 left-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground/25 uppercase tracking-widest">
                    Klikněte a táhněte pro nakreslení zóny
                  </p>
                  <div className="w-full max-w-4xl h-full max-h-[580px] border border-dashed border-border/30 rounded-2xl bg-black/40 relative overflow-hidden"
                    style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
                  >
                    <svg ref={svgRef} className="w-full h-full"
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerLeave={handlePointerUp}
                    >
                      {/* Building hint shadow */}
                      <rect x="5%" y="5%" width="90%" height="90%" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" rx="4" />

                      {/* Drawn zones */}
                      {zones.map((z, i) => {
                        const color = ZONE_COLORS[i % ZONE_COLORS.length];
                        const isHovered = hoveredZone === z.id;
                        return (
                          <g key={z.id}>
                            <rect
                              x={z.x} y={z.y} width={z.width} height={z.height}
                              fill={`${color}25`}
                              stroke={color}
                              strokeWidth={isHovered ? 2.5 : 1.5}
                              rx={4}
                              onMouseEnter={() => setHoveredZone(z.id)}
                              onMouseLeave={() => setHoveredZone(null)}
                              className="cursor-pointer transition-all"
                              style={{ filter: isHovered ? `drop-shadow(0 0 8px ${color})` : undefined }}
                            />
                            {/* Zone label */}
                            <text
                              x={z.x + z.width / 2} y={z.y + z.height / 2 - 6}
                              fill="white" textAnchor="middle" fontSize="11" fontWeight="bold"
                              className="pointer-events-none select-none"
                            >{z.name}</text>
                            <text
                              x={z.x + z.width / 2} y={z.y + z.height / 2 + 10}
                              fill="rgba(255,255,255,0.3)" textAnchor="middle" fontSize="9"
                              className="pointer-events-none select-none font-mono"
                            >{Math.round(z.width)}×{Math.round(z.height)}</text>
                            {/* Delete button */}
                            {isHovered && (
                              <g className="cursor-pointer" onClick={() => setZones(prev => prev.filter(zz => zz.id !== z.id))}>
                                <circle cx={z.x + z.width - 10} cy={z.y + 10} r={8} fill="rgba(239,68,68,0.8)" />
                                <text x={z.x + z.width - 10} y={z.y + 14} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">×</text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                      {/* Active drawing rect */}
                      {isDrawing && activeRect && (
                        <rect x={activeRect.x} y={activeRect.y} width={activeRect.width} height={activeRect.height}
                          fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeDasharray="6 4" rx={4} />
                      )}
                    </svg>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: INVITES */}
            {step === 'invites' && (
              <motion.div key="invites" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="absolute inset-0 flex items-center justify-center p-12"
              >
                <div className="w-full max-w-2xl">
                  <div className="mb-8">
                    <p className="text-[10px] font-mono text-green-400/60 uppercase tracking-widest mb-2">Krok 3 / 3</p>
                    <h2 className="text-3xl font-black uppercase tracking-widest mb-2">Přiřazení Dodavatelů</h2>
                    <p className="text-sm text-muted-foreground/60">Vyberte subdodavatele, kteří dostanou přístup k projektu</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 mb-8">
                  <div className="space-y-6">
                    <div className="flex gap-3">
                      <div className="flex-1 space-y-2">
                        <label className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest ml-1">Název Firmy</label>
                        <Input value={subName} onChange={e => setSubName(e.target.value)} placeholder="Např. ElektroInstal s.r.o." className="h-12 bg-black/30 border-border/20 rounded-xl" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <label className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest ml-1">Specializace</label>
                        <Input value={subSpec} onChange={e => setSubSpec(e.target.value)} placeholder="Např. Elektrika" className="h-12 bg-black/30 border-border/20 rounded-xl" />
                      </div>
                      <div className="flex items-end pb-0.5">
                        <Button onClick={addSubcon} disabled={!subName || !subSpec} variant="outline" className="h-12 w-12 p-0 rounded-xl border-green-500/30 text-green-400">
                          <Plus className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                      {newSubcons.map(sub => (
                        <div key={sub.id} className="flex items-center gap-4 p-3 bg-white/5 border border-white/5 rounded-xl">
                          <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-white uppercase tracking-wider">{sub.name}</p>
                            <p className="text-[10px] text-muted-foreground/50 font-mono">{sub.specialization}</p>
                          </div>
                          <button onClick={() => setNewSubcons(prev => prev.filter(s => s.id !== sub.id))} className="text-red-400/40 hover:text-red-400 p-2">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-black/30 border border-border/20 rounded-2xl p-5 mb-6 flex items-center justify-between text-sm">
                    <div className="flex gap-8">
                      <div className="flex items-center gap-2">
                        <Map className="w-4 h-4 text-green-400/60" />
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground/30 uppercase font-mono">Zóny</span>
                          <span className="font-bold text-white">{zones.length}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-400/60" />
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground/30 uppercase font-mono">Firmy</span>
                          <span className="font-bold text-white">{newSubcons.length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 rounded-lg">
                      <Zap className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">Připraveno</span>
                    </div>
                  </div>

                  <Button onClick={handleFinish} disabled={isSubmitting || zones.length === 0 || newSubcons.length === 0}
                    className="h-16 px-10 text-base font-black uppercase tracking-widest rounded-2xl bg-green-600 hover:bg-green-500 gap-3 shadow-[0_0_40px_rgba(74,222,128,0.2)] transition-all group"
                  >
                    {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                    Vytvořit Projekt a PINy
                  </Button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
