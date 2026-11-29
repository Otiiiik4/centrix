'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCentrix } from "@/lib/CentrixContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, Users, LayoutGrid, CheckCircle2, 
  AlertTriangle, Plus, QrCode, ArrowRight,
  ChevronRight, HardHat, Hammer, MapPin
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTransition } from "@/components/PageTransition";

function CoordinatorDashboardContent() {
  const searchParams = useSearchParams();
  const companyId = searchParams.get('companyId');
  const { zones, teams, addTeam, projects } = useCentrix();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'teams' | 'zones'>('overview');
  const [showAddTeam, setShowAddTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamSpec, setNewTeamSpec] = useState('');

  // Filter data for this company
  const companyZones = zones.filter(z => z.companyId === companyId || z.company === companyId);
  const companyTeams = teams.filter(t => t.companyId === companyId);
  
  // Find related projects (projects that contain these zones)
  const projectIds = Array.from(new Set(companyZones.map(z => z.projectId)));
  const companyProjects = projects.filter(p => projectIds.includes(p.id));

  const handleAddTeam = () => {
    if (!newTeamName || !companyId) return;
    addTeam({
      id: `team-${Date.now()}`,
      name: newTeamName,
      specialization: newTeamSpec || 'Obecné',
      status: 'available',
      companyId: companyId,
      members: 0
    });
    setNewTeamName('');
    setNewTeamSpec('');
    setShowAddTeam(false);
  };

  if (!companyId) return <div className="p-20 text-center uppercase tracking-widest text-muted-foreground">Chybí autorizace firmy...</div>;

  return (
    <div className="w-full min-h-screen bg-background text-foreground font-sans flex flex-col overflow-hidden relative">
      {/* HUD Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />
      
      {/* Top Navigation / Status */}
      <header className="h-20 border-b border-border/30 bg-background/80 backdrop-blur-md flex items-center px-8 justify-between z-20">
        <div className="flex items-center gap-6">
          <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/40 flex items-center justify-center text-accent font-black shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            CX
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-widest">Portal Koordinátora</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Aktivní Relace: {companyId}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="text-right">
             <p className="text-[11px] font-bold text-white uppercase tracking-wider">Mistr Odpovědný</p>
             <p className="text-[9px] text-accent font-mono uppercase tracking-widest">Subdodavatel</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-background border border-border/50 flex items-center justify-center">
            <Users className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </header>

      <main className="flex-1 flex p-8 gap-8 z-10 overflow-hidden">
        
        {/* Left Sidebar Navigation */}
        <aside className="w-64 flex-none flex flex-col gap-2">
            {[
              { id: 'overview', label: 'Přehled', icon: LayoutGrid },
              { id: 'zones',    label: 'Moje Sektory', icon: MapPin },
              { id: 'teams',    label: 'Správa Týmů', icon: Users },
            ].map(nav => (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id as any)}
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                  activeTab === nav.id 
                    ? 'bg-accent/10 border border-accent/30 text-accent shadow-[0_0_15px_rgba(34,211,238,0.1)]' 
                    : 'text-muted-foreground/60 border border-transparent hover:bg-white/5'
                }`}
              >
                <nav.icon className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-widest">{nav.label}</span>
              </button>
            ))}

            <div className="mt-auto p-6 bg-accent/5 border border-accent/10 rounded-3xl">
              <p className="text-[10px] font-mono text-accent/60 uppercase tracking-widest mb-3">Rychlé QR</p>
              <Button className="w-full bg-accent/20 hover:bg-accent/30 border border-accent/30 text-accent rounded-xl h-12 gap-2 uppercase text-xs font-bold">
                <QrCode className="w-4 h-4" /> Generovat Vstup
              </Button>
            </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 min-w-0 flex flex-col gap-6">
           <AnimatePresence mode="wait">
             
             {/* OVERVIEW TAB */}
             {activeTab === 'overview' && (
               <motion.div key="overview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                  {/* Top Stats */}
                  <div className="grid grid-cols-3 gap-6">
                    <Card className="bg-card/40 border-border/30">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <MapPin className="w-8 h-8 text-accent/40" />
                          <Badge variant="outline" className="bg-accent/10 border-accent/20 text-accent uppercase text-[9px]">{companyZones.length}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono">Přiřazené Zóny</p>
                        <h4 className="text-3xl font-black mt-1">SEKTORY</h4>
                      </CardContent>
                    </Card>
                    <Card className="bg-card/40 border-border/30">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <HardHat className="w-8 h-8 text-amber-500/40" />
                          <Badge variant="outline" className="bg-amber-500/10 border-amber-500/20 text-amber-500 uppercase text-[9px]">{companyTeams.length}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono">Aktivní Týmy</p>
                        <h4 className="text-3xl font-black mt-1">KAPACITY</h4>
                      </CardContent>
                    </Card>
                    <Card className="bg-card/40 border-border/30">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <CheckCircle2 className="w-8 h-8 text-green-500/40" />
                          <Badge variant="outline" className="bg-green-500/10 border-green-500/20 text-green-500 uppercase text-[9px]">4</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono">Dnešní Reporty</p>
                        <h4 className="text-3xl font-black mt-1">HOTOVO</h4>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Active Projects Scroll */}
                  <div className="space-y-4">
                    <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                       <Building2 className="w-4 h-4 text-accent" /> Moje Projekty
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {companyProjects.map(project => (
                        <Card key={project.id} className="bg-card/40 border-border/20 hover:border-accent/40 transition-all group">
                          <CardContent className="p-5 flex items-center justify-between">
                            <div>
                               <h5 className="font-black text-white uppercase tracking-wider">{project.name}</h5>
                               <p className="text-xs text-muted-foreground uppercase font-mono">{project.location}</p>
                            </div>
                            <Button variant="ghost" className="w-10 h-10 rounded-full p-0 hover:bg-accent/10 hover:text-accent">
                               <ArrowRight className="w-5 h-5" />
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
               </motion.div>
             )}

             {/* TEAMS TAB */}
             {activeTab === 'teams' && (
                <motion.div key="teams" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                    <div className="flex justify-between items-center">
                       <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                          <Users className="w-4 h-4 text-accent" /> Správa Týmů
                       </h2>
                       <Button onClick={() => setShowAddTeam(true)} className="bg-accent/20 hover:bg-accent/30 border border-accent/40 text-accent uppercase text-[9px] font-black h-8 gap-2">
                          <Plus className="w-3.5 h-3.5" /> Nový Tým
                       </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {companyTeams.map(team => (
                         <Card key={team.id} className="bg-card/20 border-border/30 relative overflow-hidden group">
                           <div className="absolute top-0 left-0 w-1 h-full bg-accent opacity-40" />
                           <CardContent className="p-6">
                             <div className="flex justify-between items-start mb-4">
                               <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                                 <Hammer className="w-6 h-6 text-accent/60" />
                               </div>
                               <Badge className="bg-green-500/10 text-green-500 border-green-500/20 uppercase text-[8px]">{team.status}</Badge>
                             </div>
                             <h4 className="text-lg font-black text-white uppercase tracking-wider">{team.name}</h4>
                             <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono mb-4">{team.specialization}</p>
                             <div className="flex items-center gap-2 pt-4 border-t border-white/5">
                                <Users className="w-3.5 h-3.5 text-muted-foreground/40" />
                                <span className="text-[10px] font-mono text-muted-foreground/60 uppercase">{team.members} Pracovníků</span>
                             </div>
                           </CardContent>
                         </Card>
                       ))}
                    </div>

                    {/* Add Team Modal */}
                    <AnimatePresence>
                      {showAddTeam && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
                           <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="w-full max-w-md bg-card border border-accent/30 rounded-3xl p-8">
                              <h3 className="text-xl font-black uppercase tracking-widest text-accent mb-6">Aktivovat Nový Tým</h3>
                              <div className="space-y-4 mb-8">
                                 <div>
                                    <label className="text-[10px] font-mono text-muted-foreground uppercase mb-2 block">Název Týmu</label>
                                    <Input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} placeholder="Např. Tým Malíři A" className="bg-background/50 border-border/30 h-12 rounded-xl" />
                                 </div>
                                 <div>
                                    <label className="text-[10px] font-mono text-muted-foreground uppercase mb-2 block">Specializace</label>
                                    <Input value={newTeamSpec} onChange={e => setNewTeamSpec(e.target.value)} placeholder="Např. Malířské práce" className="bg-background/50 border-border/30 h-12 rounded-xl" />
                                 </div>
                              </div>
                              <div className="flex gap-3">
                                 <Button variant="ghost" onClick={() => setShowAddTeam(false)} className="flex-1 uppercase text-xs font-black h-12 rounded-2xl">Zrušit</Button>
                                 <Button onClick={handleAddTeam} className="flex-1 bg-accent hover:bg-accent/90 text-background uppercase text-xs font-black h-12 rounded-2xl">Vytvořit</Button>
                              </div>
                           </motion.div>
                        </div>
                      )}
                    </AnimatePresence>
                </motion.div>
             )}

             {/* ZONES TAB */}
             {activeTab === 'zones' && (
                <motion.div key="zones" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
                   <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-accent" /> Moje Sektory Staveniště
                   </h2>
                   <div className="grid grid-cols-1 gap-4">
                      {companyZones.map(zone => (
                        <Card key={zone.id} className="bg-card/40 border-border/30 hover:border-accent/40 transition-all overflow-hidden group">
                           <CardContent className="p-0 flex">
                              <div className="w-32 bg-accent/5 flex flex-col items-center justify-center border-r border-border/30 p-4">
                                 <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-2">
                                    <MapPin className="w-6 h-6 text-accent" />
                                 </div>
                                 <span className="text-[10px] font-mono text-accent font-bold uppercase">{zone.status}</span>
                              </div>
                              <div className="flex-1 p-6 flex items-center justify-between">
                                 <div>
                                    <div className="flex items-center gap-3 mb-2">
                                       <h4 className="text-xl font-black text-white uppercase tracking-wider">{zone.name}</h4>
                                       <Badge variant="outline" className="text-[9px] border-accent/30 text-accent/60 font-mono">ID: {zone.id}</Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground uppercase font-mono flex items-center gap-2">
                                       <Building2 className="w-3.5 h-3.5" /> {companyProjects.find(p => p.id === zone.projectId)?.name || 'Projekt'}
                                    </p>
                                 </div>
                                 <div className="flex items-center gap-3">
                                    <Button variant="outline" className="border-border/30 text-[10px] font-black uppercase h-10 px-6 rounded-xl hover:bg-accent/10 hover:text-accent">
                                       Detaily Zóny
                                    </Button>
                                    <Button className="bg-white text-black hover:bg-white/90 text-[10px] font-black uppercase h-10 px-6 rounded-xl gap-2">
                                       <Plus className="w-3.5 h-3.5" /> Přiřadit Tým
                                    </Button>
                                 </div>
                              </div>
                           </CardContent>
                        </Card>
                      ))}
                      {companyZones.length === 0 && (
                        <div className="p-20 border-2 border-dashed border-border/20 rounded-3xl text-center">
                           <AlertTriangle className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                           <p className="text-sm font-bold text-muted-foreground/40 uppercase tracking-widest">Zatím vám nebyly přiděleny žádné sektory</p>
                        </div>
                      )}
                   </div>
                </motion.div>
             )}

           </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function CoordinatorDashboard() {
  return (
    <PageTransition>
      <Suspense fallback={<div className="h-screen flex items-center justify-center uppercase tracking-widest font-black animate-pulse">Načítání Systému...</div>}>
        <CoordinatorDashboardContent />
      </Suspense>
    </PageTransition>
  );
}
