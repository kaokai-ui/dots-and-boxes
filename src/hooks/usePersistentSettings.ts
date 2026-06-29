import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameConfig } from '../game/types';
import { loadSettings, saveSettings as persistSettings, clearSettings } from '../game/storage';

function getInitialSettings() {
  const saved = loadSettings();
  if (saved) {
    return { settings: saved.config, soundEnabled: saved.soundEnabled, vibrationEnabled: saved.vibrationEnabled };
  }
  return { settings: {} as Partial<GameConfig>, soundEnabled: true, vibrationEnabled: true };
}

export function usePersistentSettings() {
  const [settings, setSettings] = useState<Partial<GameConfig>>(() => getInitialSettings().settings);
  const [soundEnabled, setSoundEnabled] = useState(() => getInitialSettings().soundEnabled);
  const [vibrationEnabled, setVibrationEnabled] = useState(() => getInitialSettings().vibrationEnabled);

  const soundRef = useRef(soundEnabled);
  const vibrationRef = useRef(vibrationEnabled);
  const settingsRef = useRef(settings);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    vibrationRef.current = vibrationEnabled;
  }, [vibrationEnabled]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const updateSettings = useCallback((newSettings: Partial<GameConfig>) => {
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      persistSettings(merged, soundRef.current, vibrationRef.current);
      return merged;
    });
  }, []);

  const updateSound = useCallback((enabled: boolean) => {
    setSoundEnabled(enabled);
    persistSettings(settingsRef.current, enabled, vibrationRef.current);
  }, []);

  const updateVibration = useCallback((enabled: boolean) => {
    setVibrationEnabled(enabled);
    persistSettings(settingsRef.current, soundRef.current, enabled);
  }, []);

  const resetSettings = useCallback(() => {
    clearSettings();
    setSettings({});
    setSoundEnabled(true);
    setVibrationEnabled(true);
  }, []);

  return {
    settings,
    soundEnabled,
    vibrationEnabled,
    updateSettings,
    updateSound,
    updateVibration,
    resetSettings,
  };
}
