import { useCallback, useMemo } from 'react';
import type { GameConfig } from './game/types';
import { DEFAULT_CONFIG } from './game/constants';
import { useGame } from './hooks/useGame';
import { useAiTurn } from './hooks/useAiTurn';
import { usePersistentSettings } from './hooks/usePersistentSettings';
import { useGameStats } from './hooks/useGameStats';
import { useGameSounds } from './hooks/useGameSounds';
import { useGameDialogs } from './hooks/useGameDialogs';
import { useThemeMode } from './hooks/useThemeMode';
import { GameShell } from './components/GameShell';
import { SettingsPanel } from './components/SettingsPanel';
import { GameOverDialog } from './components/GameOverDialog';
import { loadSettings } from './game/storage';
import { normalizeGameConfig } from './game/rules';
import './styles/global.css';

function mergeConfigWithSettings(): GameConfig {
  const saved = loadSettings();
  if (saved?.config) {
    return normalizeGameConfig({
      ...DEFAULT_CONFIG,
      ...saved.config,
      players: saved.config.players ?? DEFAULT_CONFIG.players,
      aiDifficulty: saved.config.aiDifficulty ?? DEFAULT_CONFIG.aiDifficulty,
    });
  }
  return DEFAULT_CONFIG;
}

function App() {
  const initialConfig = useMemo(() => mergeConfigWithSettings(), []);
  const { state, startGame, selectEdge, undo, reset, canUndo, dispatch } = useGame(initialConfig);
  const { isDark, toggleTheme } = useThemeMode();
  const {
    settingsOpen,
    gameOverDialogOpen,
    openSettings,
    closeSettings,
    closeGameOver,
    resetGameOverAck,
  } = useGameDialogs(state);
  const {
    soundEnabled,
    vibrationEnabled,
    updateSettings,
    updateSound,
    updateVibration,
  } = usePersistentSettings();

  useGameStats(state, vibrationEnabled);
  useGameSounds(state, soundEnabled);
  useAiTurn({ state, dispatch, delayMs: 600 });

  const handleStartGame = useCallback(
    (config: GameConfig) => {
      startGame(config);
      updateSettings(config);
      resetGameOverAck();
    },
    [startGame, updateSettings, resetGameOverAck],
  );

  const handleRestart = useCallback(() => {
    reset();
    closeGameOver();
  }, [reset, closeGameOver]);

  return (
    <div className="app-root">
      <header className="app-header">
        <h1 className="app-header__title">Dots & Boxes</h1>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={isDark ? '切換亮色主題' : '切換暗色主題'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </header>

      <GameShell
        state={state}
        onSelectEdge={selectEdge}
        onUndo={undo}
        onReset={reset}
        onOpenSettings={openSettings}
        canUndo={canUndo}
        soundEnabled={soundEnabled}
        onToggleSound={() => updateSound(!soundEnabled)}
        vibrationEnabled={vibrationEnabled}
        onToggleVibration={() => updateVibration(!vibrationEnabled)}
      />

      <SettingsPanel
        initialConfig={state.config}
        open={settingsOpen}
        onClose={closeSettings}
        onStartGame={handleStartGame}
        zTop={gameOverDialogOpen}
      />

      <GameOverDialog
        state={state}
        open={gameOverDialogOpen}
        onRestart={handleRestart}
        onOpenSettings={openSettings}
        onClose={closeGameOver}
      />
    </div>
  );
}

export default App;
