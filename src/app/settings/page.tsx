'use client';

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, 
  Palette, 
  Bell, 
  Globe, 
  Fingerprint, 
  Shield, 
  LogOut, 
  Check, 
  ChevronRight, 
  Camera,
  Layers,
  Zap,
  ChevronLeft
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageTransition } from "@/components/PageTransition";
import { useCentrix } from "@/lib/CentrixContext";
import { useToast } from "@/lib/ToastContext";
import { useSoundFX } from "@/lib/useSoundFX";

type SettingsTab = 'profile' | 'appearance' | 'notifications' | 'security';

export default function SettingsPage() {
  const { theme, updateTheme } = useCentrix();
  const [activeTab, setActiveTab ] = useState<SettingsTab>('profile');
  const [language, setLanguage] = useState<'cz' | 'en'>('cz');
  const { toast } = useToast();
  const { play } = useSoundFX();

  const handleSave = () => {
    play('success');
    toast("success", "Nastavení uloženo", "Vaše preference byly aktualizovány v celém systému.");
  };

  const tabs: { id: SettingsTab; label: string; icon: any }[] = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'appearance', label: 'Vzhled', icon: Palette },
    { id: 'notifications', label: 'Notifikace', icon: Bell },
    { id: 'security', label: 'Zabezpečení', icon: Shield },
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-accent/40 relative">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
        
        {/* Header */}
        <header className="h-16 flex-none border-b border-border/50 bg-background/95 flex items-center px-6 justify-between z-20 relative">
          <div className="flex items-center gap-4">
            <Link href="/owner" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </Link>
            <h1 className="text-xl font-bold tracking-widest uppercase">
              Centrix <span className="opacity-50 font-normal">| Nastavení systému</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground hover:text-red-400 gap-2"
                onClick={() => play('click')}
              >
               <LogOut className="w-4 h-4" />
               Odhlásit se
             </Button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 max-w-6xl w-full mx-auto p-8 flex gap-8 z-10 overflow-auto">
          
          {/* Sidebar Tabs */}
          <aside className="w-64 flex flex-col gap-2 shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); play('navigate'); }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium border ${
                  activeTab === tab.id 
                  ? 'bg-accent/10 border-accent text-accent shadow-[0_0_15px_rgba(34,211,238,0.15)]' 
                  : 'border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="active-tab" className="ml-auto w-1 h-4 bg-accent rounded-full" />
                )}
              </button>
            ))}
            
            <div className="mt-auto p-4 bg-accent/5 rounded-xl border border-accent/10">
              <div className="flex items-center gap-2 mb-2 text-accent">
                <Shield className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Compliance Status</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Vaše připojení je šifrováno pomocí protokolu CX-Secure v2.1.
              </p>
            </div>
          </aside>

          {/* Settings Canvas */}
          <main className="flex-1 space-y-6">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <Card className="bg-card/40 border-border/50 backdrop-blur-md overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                      <User className="w-48 h-48" />
                    </div>
                    <CardHeader>
                      <CardTitle className="text-xl uppercase tracking-wider font-bold">Osobní Údaje</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center gap-6">
                        <div className="relative group">
                          <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center border-2 border-accent shadow-[0_0_20px_rgba(34,211,238,0.2)] overflow-hidden">
                             <img src="/api/avatar/user" className="w-full h-full object-cover hidden" />
                             <User className="w-10 h-10 text-muted-foreground" />
                          </div>
                          <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-accent text-black flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                             <Camera className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex-1 space-y-1">
                          <h3 className="text-lg font-bold">Ing. Tomáš Novotný</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                             <Badge variant="secondary" className="bg-accent/20 text-accent border-accent/30 tracking-tight">OWNER / SUPERVIZOR</Badge>
                             <span>ID: CX-08422-ADMIN</span>
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Jméno</label>
                          <Input defaultValue="Tomáš Novotný" className="bg-secondary/50 border-border/50 focus:border-accent/50" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">E-mail</label>
                          <Input defaultValue="tomas.novotny@cx.construction" className="bg-secondary/50 border-border/50 focus:border-accent/50" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Biografie / Role</label>
                        <textarea className="w-full min-h-[100px] bg-secondary/50 border border-border/50 rounded-md p-3 text-sm focus:outline-none focus:border-accent/50" defaultValue="Chief Operations Officer a hlavní supervisor pro projekty Pražský Okruh a Centrum Chodov 2. Generální dozor všech probíhajících prací." />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'appearance' && (
                <motion.div
                  key="appearance"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <Card className="bg-card/40 border-border/50 backdrop-blur-md">
                      <CardHeader>
                        <CardTitle className="text-lg uppercase tracking-wider font-bold">Vizuální Efekty</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-8">
                         <div className="space-y-4">
                            <div className="flex justify-between items-center">
                               <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                                  <Zap className="w-4 h-4 text-accent" />
                                  Intenzita digitální záře (Glow)
                               </label>
                               <span className="text-accent font-mono text-xs">{theme.glowIntensity}%</span>
                            </div>
                            <input 
                              type="range" 
                              className="w-full accent-accent" 
                              value={theme.glowIntensity}
                              onChange={(e) => updateTheme({ glowIntensity: parseInt(e.target.value) })}
                            />
                            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">Upravuje sílu ambientního neonového efektu v UI</p>
                         </div>

                         <div className="space-y-4 pt-4 border-t border-border/30">
                            <label className="text-sm font-bold text-muted-foreground flex items-center gap-2 mb-4">
                               <Layers className="w-4 h-4 text-accent" />
                               Hlavní Akcentní Barva
                            </label>
                            <div className="flex flex-wrap gap-4">
                               {[
                                 { id: 'cyan', color: 'bg-cyan-500' },
                                 { id: 'amber', color: 'bg-amber-500' },
                                 { id: 'emerald', color: 'bg-emerald-500' },
                                 { id: 'rose', color: 'bg-rose-500' },
                                 { id: 'indigo', color: 'bg-indigo-500' },
                                 { id: 'orange', color: 'bg-orange-500' },
                               ].map((c) => (
                                 <button
                                   key={c.id}
                                   onClick={() => updateTheme({ accent: c.id as any })}
                                   className={`w-10 h-10 rounded-full ${c.color} border-4 transition-all ${
                                     theme.accent === c.id ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-50 hover:opacity-100'
                                   }`}
                                 />
                               ))}
                            </div>
                         </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-card/40 border-border/50 backdrop-blur-md">
                      <CardHeader>
                        <CardTitle className="text-lg uppercase tracking-wider font-bold">Lokalizace</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="space-y-4">
                          <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                            <Globe className="w-4 h-4 text-accent" />
                            Preferovaný Jazyk
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                             <button 
                               onClick={() => setLanguage('cz')}
                               className={`px-4 py-3 rounded-lg border text-sm font-bold transition-all flex items-center justify-center gap-3 ${
                                 language === 'cz' ? 'border-accent bg-accent/10 text-accent' : 'border-border/50 text-muted-foreground hover:bg-secondary'
                               }`}
                             >
                               <span className="text-xl">🇨🇿</span> Čeština
                               {language === 'cz' && <Check className="w-4 h-4" />}
                             </button>
                             <button
                               onClick={() => setLanguage('en')}
                               className={`px-4 py-3 rounded-lg border text-sm font-bold transition-all flex items-center justify-center gap-3 ${
                                 language === 'en' ? 'border-accent bg-accent/10 text-accent' : 'border-border/50 text-muted-foreground hover:bg-secondary'
                               }`}
                             >
                               <span className="text-xl">🇬🇧</span> English
                               {language === 'en' && <Check className="w-4 h-4" />}
                             </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <Card className="bg-card/40 border-border/50 backdrop-blur-md">
                    <CardHeader>
                       <CardTitle className="text-xl uppercase tracking-wider font-bold">Upozornění & Alerting</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                       {[
                         { id: 'collisions', title: 'Detekce Kolizí', desc: 'Okamžitý alert při překryvu logistiky firem.' },
                         { id: 'progress', title: 'Milníky Projektu', desc: 'Hlášení o posunu do další fáze (Ready status).' },
                         { id: 'chat', title: 'Týmový Chat', desc: 'Nové zprávy v rámci zónových komunikačních kanálů.' },
                         { id: 'security', title: 'Bezpečnostní Incidanty', desc: 'Chybná přihlášení a pokusy o přístup.' },
                         { id: 'weather', title: 'Meteo Varování', desc: 'Extrémní vlivy počasí ohrožující stavbu.' }
                       ].map((item) => (
                         <div key={item.id} className="flex items-center justify-between p-4 rounded-lg hover:bg-secondary/40 transition-colors group">
                           <div className="space-y-0.5">
                             <h4 className="text-sm font-bold group-hover:text-accent transition-colors">{item.title}</h4>
                             <p className="text-xs text-muted-foreground">{item.desc}</p>
                           </div>
                           <div className="w-12 h-6 rounded-full bg-secondary border border-border/50 p-1 relative cursor-pointer" onClick={() => play('click')}>
                              <div className="w-4 h-4 rounded-full bg-accent shadow-[0_0_8px_rgba(34,211,238,0.5)] translate-x-6" />
                           </div>
                         </div>
                       ))}
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <Card className="bg-card/40 border-border/50 backdrop-blur-md">
                       <CardHeader>
                         <CardTitle className="text-lg uppercase tracking-wider font-bold">Dvoufázové Ověření</CardTitle>
                       </CardHeader>
                       <CardContent className="space-y-6">
                         <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg flex gap-4 items-start">
                            <Fingerprint className="w-6 h-6 text-orange-500 shrink-0 mt-1" />
                            <div className="space-y-1">
                               <h5 className="text-sm font-bold text-orange-400">Biometrická Autentizace</h5>
                               <p className="text-xs text-orange-300/60 leading-relaxed">Vyžadováno pro přístup k mobilnímu rozhraní koordinátora.</p>
                               <Button variant="outline" size="sm" className="mt-2 text-xs font-bold border-orange-500/40 text-orange-400">AKTIVOVAT TEĎ</Button>
                            </div>
                         </div>
                       </CardContent>
                    </Card>

                    <Card className="bg-card/40 border-border/50 backdrop-blur-md">
                       <CardHeader>
                         <CardTitle className="text-lg uppercase tracking-wider font-bold">Session Management</CardTitle>
                       </CardHeader>
                       <CardContent className="space-y-4 text-xs font-mono">
                         <div className="flex justify-between border-b border-border/30 pb-2">
                           <span className="text-muted-foreground">Poslední Aktivita:</span>
                           <span className="text-accent underline decoration-dotted underline-offset-4 font-bold">DNES, 19:35</span>
                         </div>
                         <div className="flex justify-between border-b border-border/30 pb-2">
                           <span className="text-muted-foreground">IP Adresa:</span>
                           <span className="text-white">192.168.1.44 (Stavba HQ)</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-muted-foreground">Browser Token:</span>
                           <span className="text-green-500 font-bold tracking-widest">ACTIVE / CX-V2</span>
                         </div>
                       </CardContent>
                    </Card>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer Actions */}
            <div className="mt-8 pt-8 border-t border-border/50 flex justify-between items-center">
              <div className="text-[10px] text-muted-foreground uppercase tracking-[0.4em] font-mono">
                Centrix v2.1.0-stable // Build 2026-04-06
              </div>
              <div className="flex gap-4">
                <Button variant="ghost" onClick={() => play('click')}>Zrušit Změny</Button>
                <Button className="bg-accent text-black font-bold uppercase tracking-widest hover:bg-accent/80" onClick={handleSave}>
                   Uložit Nastavení
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </PageTransition>
  );
}
