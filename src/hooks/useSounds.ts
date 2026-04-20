import { useCallback, useEffect, useRef, useState } from 'react';

// Royalty-free SFX from mixkit CDN
const SOUND_URLS = {
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  win: 'https://assets.mixkit.co/active_storage/sfx/270/270-preview.mp3',
  draw: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3',
  hover: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
} as const;

export type SoundName = keyof typeof SOUND_URLS;

const STORAGE_KEY = 'ttt_muted';

export function useSounds() {
  const [muted, setMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEY) === '1';
  });
  const audiosRef = useRef<Record<SoundName, HTMLAudioElement> | null>(null);

  useEffect(() => {
    const map = {} as Record<SoundName, HTMLAudioElement>;
    (Object.keys(SOUND_URLS) as SoundName[]).forEach((k) => {
      const a = new Audio(SOUND_URLS[k]);
      a.preload = 'auto';
      a.volume = k === 'hover' ? 0.25 : 0.5;
      map[k] = a;
    });
    audiosRef.current = map;
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  }, [muted]);

  const play = useCallback(
    (name: SoundName) => {
      if (muted || !audiosRef.current) return;
      const a = audiosRef.current[name];
      try {
        a.currentTime = 0;
        void a.play();
      } catch {
        /* ignore */
      }
    },
    [muted]
  );

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return { play, muted, toggleMute };
}
