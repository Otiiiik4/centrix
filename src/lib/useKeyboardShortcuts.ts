'use client';

import { useEffect, useCallback } from 'react';

export interface Shortcut {
  key: string;
  description: string;
  category: string;
  action: () => void;
  /** Require exact key match (no modifier keys held) */
  noModifiers?: boolean;
}

/**
 * Registers keyboard shortcuts globally.
 * Ignores events when focus is inside inputs/textareas.
 */
export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      for (const shortcut of shortcuts) {
        const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();
        const noModifiers = !e.ctrlKey && !e.altKey && !e.metaKey;

        if (keyMatch && (!shortcut.noModifiers || noModifiers)) {
          e.preventDefault();
          shortcut.action();
          break;
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
