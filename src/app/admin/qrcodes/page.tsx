'use client';

import { useState } from "react";
import { useCentrix } from "@/lib/CentrixContext";
import QRCode from "react-qr-code";
import { ChevronLeft, Download, Printer, QrCode } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

export default function QRCodeStation() {
  const { zones, projects } = useCentrix();
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  const activeZone = zones.find(z => z.id === selectedZoneId);
  const activeProject = projects.find(p => p.id === activeZone?.projectId);

  const handlePrint = () => {
    window.print();
  };

  const downloadSVG = (zoneId: string, zoneName: string) => {
    const svg = document.getElementById(`qr-${zoneId}`);
    if (!svg) return;
    
    // Get SVG data
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    // Create download link
    const link = document.createElement("a");
    link.href = url;
    link.download = `Centrix-QR-${zoneName.replace(/[^a-zA-Z0-9]/g, '_')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] text-foreground flex flex-col font-mono selection:bg-purple-500/40 print:bg-white print:text-black">
      
      {/* Non-printable Header */}
      <header className="h-16 flex-none border-b border-purple-900/30 bg-black/80 backdrop-blur-md flex items-center px-6 justify-between z-20 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
            <ChevronLeft className="w-4 h-4 text-purple-400" />
          </Link>
          <div className="w-8 h-8 rounded shrink-0 bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-sm shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <QrCode className="w-4 h-4" />
          </div>
          <h1 className="text-xl font-bold tracking-[0.2em] uppercase text-purple-100">
            QR Print <span className="text-purple-500/50">Station</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={handlePrint} variant="outline" className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:text-white gap-2">
             <Printer className="w-4 h-4"/> Vytisknout vše (A4)
          </Button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden print:overflow-visible">
        
        {/* Sidebar - Zones List (Hidden on Print) */}
        <div className="w-96 border-r border-purple-900/30 bg-black/40 p-6 flex flex-col gap-4 overflow-y-auto custom-scrollbar print:hidden">
           <h2 className="text-sm tracking-widest text-purple-400/50 uppercase mb-4">Dostupné Zóny</h2>
           {zones.map(zone => {
              const proj = projects.find(p => p.id === zone.projectId);
              return (
                <Card 
                  key={zone.id} 
                  className={`cursor-pointer transition-colors bg-black/60 border ${selectedZoneId === zone.id ? 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.2)]' : 'border-purple-900/30 hover:border-purple-500/50'}`}
                  onClick={() => setSelectedZoneId(zone.id)}
                >
                   <CardContent className="p-4">
                      <h4 className="font-bold text-white mb-1">{zone.name}</h4>
                      <p className="text-xs text-purple-200/50 uppercase">{proj?.name || 'Neznámý projekt'}</p>
                   </CardContent>
                </Card>
              )
           })}
        </div>

        {/* Main Preview Area */}
        <div className="flex-1 overflow-y-auto p-12 bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.05),transparent_70%)] print:p-0 print:bg-none">
          
          <div className="max-w-4xl mx-auto">
             {!selectedZoneId && (
                <div className="text-center mt-32 print:hidden h-full">
                   <QrCode className="w-24 h-24 text-purple-500/20 mx-auto mb-6" />
                   <h2 className="text-2xl font-bold tracking-widest text-purple-100 uppercase mb-2">Editor Štítků</h2>
                   <p className="text-purple-400/50">Vyberte zónu z levého menu pro vygenerování QR kódu k tisku.</p>
                </div>
             )}

             {selectedZoneId && activeZone && (
                 <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="print:m-0">
                    
                    <div className="mb-8 flex items-center justify-between print:hidden text-white border-b border-purple-900/30 pb-4">
                       <h2 className="text-2xl font-bold tracking-widest uppercase">Náhled ke stažení</h2>
                       <Button onClick={() => downloadSVG(activeZone.id, activeZone.name)} className="bg-purple-600 hover:bg-purple-500 text-white gap-2 font-bold uppercase tracking-wider">
                          <Download className="w-4 h-4" /> Stáhnout SVG
                       </Button>
                    </div>

                    {/* THE PRINTABLE LABEL ITEM */}
                    <div className="bg-white text-black border-4 border-black p-12 w-full max-w-2xl mx-auto shadow-2xl relative overflow-hidden print:border-none print:shadow-none print:w-full print:max-w-none print:p-0 print:page-break-inside-avoid">
                       
                       {/* Label Header */}
                       <div className="border-b-4 border-black pb-8 mb-8 flex justify-between items-end">
                         <div>
                            <h1 className="text-5xl font-black uppercase tracking-tighter mb-2">{activeZone.name}</h1>
                            <p className="text-xl font-bold text-gray-500 uppercase tracking-widest">{activeProject?.name || 'Neznámý projekt'}</p>
                         </div>
                         <div className="text-right">
                           <div className="text-3xl font-black bg-black text-white px-4 py-2 inline-block tracking-widest">CX</div>
                         </div>
                       </div>

                       {/* QR Code Container */}
                       <div className="flex flex-col items-center justify-center py-12">
                         <div className="p-4 border-8 border-black bg-white inline-block mb-8">
                            <QRCode
                              id={`qr-${activeZone.id}`}
                              value={`CENTRIX-ZONE-${activeZone.id}`}
                              size={350}
                              level="H"
                              bgColor="#FFFFFF"
                              fgColor="#000000"
                            />
                         </div>
                         <p className="text-3xl font-black tracking-[0.3em] font-mono">{activeZone.id}</p>
                       </div>

                       {/* Footer / Instructions */}
                       <div className="border-t-4 border-black pt-8 mt-8 flex items-start gap-8">
                          <div className="w-16 h-16 border-4 border-black rounded-full flex items-center justify-center shrink-0">
                             <div className="w-8 h-8 bg-black rounded-full" />
                          </div>
                          <div>
                             <h3 className="text-2xl font-bold uppercase mb-2">Identifikace Stanoviště</h3>
                             <p className="text-gray-600 font-medium text-lg leading-relaxed">
                               Tento kód slouží pro přihlášení operativy k zóně. Naskenováním QR kódu přes aplikaci Centrix se mobilní zařízení automaticky spáruje se systémem.
                             </p>
                          </div>
                       </div>

                    </div>
                 </motion.div>
             )}
          </div>

        </div>
      </main>
    </div>
  );
}
