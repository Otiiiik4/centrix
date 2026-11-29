'use client';

import { useState, useEffect } from 'react';
import { CommandPalette } from '@/components/CommandPalette';

/**
 * Global Cmd+K / Ctrl+K listener that renders the CommandPalette.
 * Mount this once in the root layout (client boundary).
 */
export function GlobalCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <CommandPalette open={open} onClose={() => setOpen(false)} />
  );
}
