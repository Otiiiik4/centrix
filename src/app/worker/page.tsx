'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  getZoneDetails, 
  getTasksByZone, 
  toggleCheckItem, 
  updateTaskStatus 
} from "@/lib/actions";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Camera, 
  ChevronRight, 
  ArrowLeft,
  MapPin,
  ClipboardList,
  CheckSquare,
  Square
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/PageTransition";

function WorkerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const zoneId = searchParams.get('zoneId');
  
  const [zone, setZone] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<any>(null);

  useEffect(() => {
    if (!zoneId) return;
    
    async function init() {
      try {
        const zd = await getZoneDetails(zoneId as string);
        const tks = await getTasksByZone(zoneId as string);
        setZone(zd);
        setTasks(tks);
      } catch (err) {
        console.error("Failed to load worker data:", err);
      } finally {
        setLoading(false);
      }
    }
    
    init();
  }, [zoneId]);

  const handleToggleCheck = async (taskId: string, itemId: string, current: boolean) => {
    // Optimistic UI update
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      return {
        ...t,
        checkItems: t.checkItems.map((ci: any) => 
          ci.id === itemId ? { ...ci, isDone: !current } : ci
        )
      };
    }));

    await toggleCheckItem(itemId, !current);
  };

  const handleUpdateStatus = async (taskId: string, newStatus: any) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    await updateTaskStatus(taskId, newStatus);
    
    // If we are in detail view, update that too
    if (selectedTask?.id === taskId) {
      setSelectedTask((prev: any) => ({ ...prev, status: newStatus }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin mb-6" />
        <p className="text-accent font-black uppercase tracking-[0.2em] text-sm">Načítání Sektoru...</p>
      </div>
    );
  }

  if (!zone) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle className="w-16 h-16 text-rose-500 mb-6" />
        <h2 className="text-xl font-black text-white uppercase tracking-widest mb-2">Zóna nenalezena</h2>
        <p className="text-muted-foreground text-sm mb-8">Naskenujte platný QR kód sektorové zóny.</p>
        <Button onClick={() => router.push('/login')} className="bg-white text-black font-bold h-12 rounded-2xl px-8">Zpět na Přihlášení</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-foreground font-sans flex flex-col pb-10">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white uppercase tracking-wider">{zone.name}</h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono truncate max-w-[150px]">
              {zone.project?.name || 'Projekt'}
            </p>
          </div>
        </div>
        <Badge variant="outline" className={`uppercase text-[9px] font-mono ${
          zone.status === 'READY' ? 'border-green-500/30 text-green-500' : 
          zone.status === 'BLOCKED' ? 'border-rose-500/30 text-rose-500' : 
          'border-amber-500/30 text-amber-500'
        }`}>
          {zone.status}
        </Badge>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 space-y-4">
        
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
            <ClipboardList className="w-3.5 h-3.5 text-accent" /> Moje Úkoly ({tasks.length})
          </h2>
        </div>

        <div className="grid gap-3">
          {tasks.map(task => (
            <Card key={task.id} 
              onClick={() => setSelectedTask(task)}
              className={`bg-white/[0.03] border-white/5 active:scale-[0.98] transition-all overflow-hidden ${
                task.status === 'DONE' ? 'opacity-60' : ''
              }`}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      task.status === 'DONE' ? 'bg-green-500' :
                      task.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-accent/40'
                    }`} />
                    <h3 className="font-bold text-sm text-white truncate">{task.title || 'Bez názvu'}</h3>
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">
                    {task.checkItems?.filter((i:any) => i.isDone).length || 0}/{task.checkItems?.length || 0} Položek Hotovo
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-white/20" />
              </CardContent>
            </Card>
          ))}

          {tasks.length === 0 && (
            <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
              <p className="text-xs text-muted-foreground/40 uppercase tracking-[0.2em] font-black">Žádné úkoly k řešení</p>
            </div>
          )}
        </div>
      </main>

      {/* Task Detail Modal */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black flex flex-col"
          >
            <header className="p-4 border-b border-white/5 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setSelectedTask(null)} className="p-2 h-auto hover:bg-white/5">
                <ArrowLeft className="w-6 h-6" />
              </Button>
              <h2 className="text-sm font-black uppercase tracking-widest text-center truncate px-4">Detail Úkolu</h2>
              <div className="w-10" /> {/* Spacer */}
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tight leading-none mb-3">
                  {selectedTask.title}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-accent/10 text-accent border-accent/20 uppercase text-[9px]">{selectedTask.status}</Badge>
                  <Badge variant="outline" className="text-muted-foreground uppercase text-[9px]">{zone.name}</Badge>
                </div>
              </div>

              {/* Status Actions */}
              <div className="grid grid-cols-2 gap-3">
                 <Button 
                   onClick={() => handleUpdateStatus(selectedTask.id, 'IN_PROGRESS')}
                   className={`h-14 rounded-2xl gap-2 uppercase text-[10px] font-black border transition-all ${
                    selectedTask.status === 'IN_PROGRESS' 
                      ? 'bg-amber-500 text-black border-amber-600' 
                      : 'bg-white/5 border-white/5 text-white'
                   }`}
                 >
                   <Clock className="w-4 h-4" /> Probíhá
                 </Button>
                 <Button 
                   onClick={() => handleUpdateStatus(selectedTask.id, 'DONE')}
                   className={`h-14 rounded-2xl gap-2 uppercase text-[10px] font-black border transition-all ${
                    selectedTask.status === 'DONE' 
                      ? 'bg-green-500 text-black border-green-600' 
                      : 'bg-white/5 border-white/5 text-white'
                   }`}
                 >
                   <CheckCircle2 className="w-4 h-4" /> Hotovo
                 </Button>
              </div>

              {/* Checklist */}
              <div className="space-y-4">
                <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <CheckSquare className="w-3.5 h-3.5" /> Kontrolní List
                </label>
                <div className="bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
                  {selectedTask.checkItems?.map((item: any) => (
                    <div 
                      key={item.id} 
                      onClick={() => handleToggleCheck(selectedTask.id, item.id, item.isDone)}
                      className="p-5 flex items-center gap-4 active:bg-white/5 transition-colors"
                    >
                      {item.isDone ? (
                        <div className="w-6 h-6 rounded-lg bg-green-500 flex items-center justify-center text-black">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-lg border-2 border-white/20" />
                      )}
                      <span className={`text-sm font-bold ${item.isDone ? 'text-white/40 line-through' : 'text-white/90'}`}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                  {(!selectedTask.checkItems || selectedTask.checkItems.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground/40 text-xs italic uppercase tracking-widest">
                      Žádné položky k ověření
                    </div>
                  )}
                </div>
              </div>

              {/* Photos */}
              <div className="space-y-4">
                 <label className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                  <Camera className="w-3.5 h-3.5" /> Fotodokumentace
                </label>
                <div className="flex gap-3 overflow-x-auto pb-2">
                   <button className="w-24 h-24 flex-none border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-accent hover:text-accent transition-all">
                      <Camera className="w-6 h-6" />
                      <span className="text-[8px] font-black uppercase">Přidat</span>
                   </button>
                   {selectedTask.photoUrls?.map((url: string, i: number) => (
                      <div key={i} className="w-24 h-24 flex-none bg-white/5 rounded-2xl overflow-hidden border border-white/10">
                         <img src={url} alt="Task doc" className="w-full h-full object-cover" />
                      </div>
                   ))}
                </div>
              </div>
            </div>

            <footer className="p-6 border-t border-white/5">
               <Button onClick={() => setSelectedTask(null)} className="w-full bg-white text-black h-14 rounded-2xl font-black uppercase text-xs tracking-widest">
                  Uložit a Zavřít
               </Button>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function WorkerPage() {
  return (
    <PageTransition>
      <Suspense fallback={
        <div className="min-h-screen bg-[#0a0a0b] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin mb-6" />
          <p className="text-accent font-black uppercase tracking-[0.2em] text-sm">Synchronizace...</p>
        </div>
      }>
        <WorkerContent />
      </Suspense>
    </PageTransition>
  );
}
