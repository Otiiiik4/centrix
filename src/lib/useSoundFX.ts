'use client';

import { useCallback, useRef, useMemo } from 'react';

/**
 * Centrix SoundFX Engine
 * 
 * Syntetické zvuky generované pomocí Web Audio API.
 * Žádné soubory, žádné závislosti. Čistá syntéza.
 * 
 * Zvukový design: Industrial / Sci-Fi / Command Center
 */

type SoundName = 
  | 'success'      // Tým vytvořen, akce úspěšná
  | 'delete'       // Smazání, varování
  | 'incident'     // Krizové hlášení, alarm
  | 'click'        // UI kliknutí, jemný tick
  | 'navigate'     // Přechod mezi sekcemi
  | 'notify'       // Toast notifikace
  | 'zone_ready'   // Zóna přepnuta na Ready
  | 'zone_blocked' // Zóna zablokována
  | 'drag_start'   // Začátek tahu (drag)
  | 'drag_drop'    // Puštění (drop)
  | 'panel_open'   // Otevření bočního panelu
  | 'panel_close'  // Zavření panelu
  | 'boot';        // Systémový startup zvuk

export function useSoundFX() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  // ─── Primitive Oscillator Helper ───
  const playTone = useCallback((
    freq: number, 
    duration: number, 
    type: OscillatorType = 'sine',
    volume: number = 0.15,
    delay: number = 0,
    detune: number = 0,
  ) => {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    
    gain.gain.setValueAtTime(0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.05);
  }, [getCtx]);

  // ─── Noise Generator ───
  const playNoise = useCallback((duration: number, volume: number = 0.03, delay: number = 0) => {
    const ctx = getCtx();
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3000;
    
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    source.start(ctx.currentTime + delay);
  }, [getCtx]);

  // ═══════════════════════════════════════
  //  SOUND DEFINITIONS
  // ═══════════════════════════════════════

  const sounds: Record<SoundName, () => void> = useMemo(() => ({

    // ✅ SUCCESS: Dvojitý stoupající tón (C5 → E5) – čistý, spokojený
    success: () => {
      playTone(523, 0.15, 'sine', 0.12);         // C5
      playTone(659, 0.25, 'sine', 0.1, 0.08);    // E5
      playTone(784, 0.3, 'sine', 0.06, 0.16);    // G5 (jemný doznívající)
      playNoise(0.05, 0.02);                      // Jemný praskot
    },

    // 🗑️ DELETE: Klesající třítónový zvuk – varovný
    delete: () => {
      playTone(440, 0.12, 'sawtooth', 0.06);     // A4
      playTone(349, 0.15, 'sawtooth', 0.05, 0.08); // F4
      playTone(262, 0.3, 'sawtooth', 0.04, 0.16);  // C4 (hluboký fade)
      playNoise(0.08, 0.03);
    },

    // 🚨 INCIDENT: Alarm – dvoutonový pulz
    incident: () => {
      playTone(880, 0.1, 'square', 0.08);        // A5 - ostrý
      playTone(660, 0.1, 'square', 0.08, 0.12);  // E5
      playTone(880, 0.1, 'square', 0.06, 0.24);  // A5
      playTone(660, 0.15, 'square', 0.05, 0.36); // E5 fade
      playNoise(0.15, 0.04, 0.1);                // Šum na pozadí
    },

    // 🖱️ CLICK: Mechanický "tik" – jemný a krátký
    click: () => {
      playTone(1200, 0.04, 'sine', 0.08);
      playNoise(0.02, 0.04);
    },

    // 🧭 NAVIGATE: Měkký "swoosh" – futuristický přechod
    navigate: () => {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
      osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
      
      playNoise(0.15, 0.02);
    },

    // 🔔 NOTIFY: Jemný "ding" – notifikační zvuk
    notify: () => {
      playTone(1047, 0.2, 'sine', 0.1);           // C6
      playTone(1319, 0.35, 'sine', 0.06, 0.05);   // E6
    },

    // ✅ ZONE READY: Pozitivní potvrzovací ping
    zone_ready: () => {
      playTone(523, 0.08, 'sine', 0.1);            // C5
      playTone(784, 0.2, 'sine', 0.08, 0.06);      // G5
    },

    // 🔴 ZONE BLOCKED: Temný varovný huk
    zone_blocked: () => {
      playTone(150, 0.3, 'sawtooth', 0.08);        // Hluboký bas
      playTone(200, 0.2, 'square', 0.05, 0.05);
      playNoise(0.2, 0.05);
    },

    // ✋ DRAG START: Zdvihnutí elementu
    drag_start: () => {
      playTone(600, 0.06, 'sine', 0.06);
      playTone(900, 0.08, 'sine', 0.04, 0.03);
    },

    // 📦 DRAG DROP: Položení elementu
    drag_drop: () => {
      playTone(800, 0.06, 'sine', 0.08);
      playTone(500, 0.12, 'sine', 0.06, 0.04);
      playNoise(0.05, 0.04);
    },

    // 📂 PANEL OPEN: Otevření panelu
    panel_open: () => {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    },

    // 📁 PANEL CLOSE: Zavření panelu
    panel_close: () => {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.12);
      
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    },

    // 🖥️ BOOT: Systémový startup zvuk (při načtení login stránky)
    boot: () => {
      // Hluboký bas kick
      playTone(80, 0.4, 'sine', 0.1);
      // Stoupající sweep
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, ctx.currentTime + 0.1);
      osc.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.6);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.75);
      // Finální "online" ping
      playTone(1047, 0.15, 'sine', 0.08, 0.5);     // C6
      playTone(1319, 0.15, 'sine', 0.06, 0.55);     // E6
      playTone(1568, 0.4, 'sine', 0.04, 0.6);       // G6
    },
  }), [getCtx, playTone, playNoise]);

  const play = useCallback((name: SoundName) => {
    try {
      sounds[name]?.();
    } catch {
      // Silently fail if audio context is blocked
    }
  }, [sounds]);

  return { play };
}
