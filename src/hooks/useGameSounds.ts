import { useEffect, useRef } from 'react';
import type { GameState } from '../game/types';

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioContext) {
      audioContext = new AudioContext();
    }
    if (audioContext.state === 'suspended') {
      void audioContext.resume();
    }
    return audioContext;
  } catch {
    return null;
  }
}

function playTone(freq: number, durationMs: number, delayMs = 0, volume = 0.08) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delayMs / 1000;
    const end = start + durationMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(end);
  } catch {
    // audio unavailable
  }
}

export function useGameSounds(state: GameState, soundEnabled: boolean) {
  const lastMoveKeyRef = useRef<string | null>(null);
  const gameOverKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!state.lastMove) return;
    const key = `${state.gameId}:${state.selectedEdges.length}`;
    if (lastMoveKeyRef.current === key) return;
    lastMoveKeyRef.current = key;

    if (!soundEnabled) return;
    if (state.lastMove.completedBoxes.length > 0) {
      playTone(660, 120);
      playTone(880, 160, 100);
    } else {
      playTone(440, 80);
    }
  }, [state.lastMove, state.gameId, state.selectedEdges.length, soundEnabled]);

  useEffect(() => {
    if (state.status !== 'gameOver') return;
    if (gameOverKeyRef.current === state.gameId) return;
    gameOverKeyRef.current = state.gameId;

    if (!soundEnabled) return;
    playTone(523, 150);
    playTone(659, 150, 150);
    playTone(784, 300, 300);
  }, [state.status, state.gameId, soundEnabled]);
}
