import React, { useState } from 'react';
import type { GameConfig, GameMode, AiDifficulty, Player } from '../game/types';

type SettingsPanelProps = {
  initialConfig: GameConfig;
  open: boolean;
  onClose: () => void;
  onStartGame: (config: GameConfig) => void;
  zTop?: boolean;
};

const BOARD_SIZES = [2, 3, 4, 5, 6] as const;

const DIFFICULTY_LABELS: Record<AiDifficulty, string> = {
  easy: '簡單',
  normal: '普通',
  hard: '困難',
};

function SettingsPanelInner({ initialConfig, onClose, onStartGame, zTop }: Omit<SettingsPanelProps, 'open'>) {
  const [rows, setRows] = useState(initialConfig.rows);
  const [cols, setCols] = useState(initialConfig.cols);
  const [mode, setMode] = useState<GameMode>(initialConfig.mode);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialConfig.aiDifficulty ?? 'normal');
  const [p1Name, setP1Name] = useState(initialConfig.players[0].name);
  const [p2Name, setP2Name] = useState(initialConfig.players[1].name);

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    if (nextMode === 'ai' && p2Name === 'Player 2') {
      setP2Name('AI');
    }
  };

  const handleStart = () => {
    const p2DisplayName = mode === 'ai' ? (p2Name || 'AI') : (p2Name || 'Player 2');
    const players: [Player, Player] = [
      { id: 'P1', name: p1Name || 'Player 1', color: '#2563eb', isAi: false },
      { id: 'P2', name: p2DisplayName, color: '#e11d48', isAi: mode === 'ai' },
    ];
    onStartGame({ rows, cols, mode, aiDifficulty: mode === 'ai' ? difficulty : undefined, players });
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className={`overlay ${zTop ? 'overlay--z300' : 'overlay--z100'}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        className="dialog"
        role="dialog"
        aria-label="遊戲設定"
        aria-modal="true"
        onKeyDown={handleKeyDown}
      >
        <h2 className="dialog__title">遊戲設定</h2>

        <div className="settings-field">
          <label className="settings-field__label">棋盤大小</label>
          <div className="settings-field__row">
            <span>行：</span>
            <select
              className="settings-field__select"
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
            >
              {BOARD_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <span>列：</span>
            <select
              className="settings-field__select"
              value={cols}
              onChange={(e) => setCols(Number(e.target.value))}
            >
              {BOARD_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="settings-field">
          <label className="settings-field__label">遊戲模式</label>
          <div className="settings-field__row">
            <button
              className={`mode-button ${mode === 'local' ? 'mode-button--active' : 'mode-button--inactive'}`}
              onClick={() => handleModeChange('local')}
            >
              本機雙人
            </button>
            <button
              className={`mode-button ${mode === 'ai' ? 'mode-button--active' : 'mode-button--inactive'}`}
              onClick={() => handleModeChange('ai')}
            >
              AI 對戰
            </button>
          </div>
        </div>

        {mode === 'ai' && (
          <div className="settings-field">
            <label className="settings-field__label">AI 難度</label>
            <div className="settings-field__row">
              {(['easy', 'normal', 'hard'] as AiDifficulty[]).map((d) => (
                <button
                  key={d}
                  className={`difficulty-button ${difficulty === d ? 'difficulty-button--active' : 'difficulty-button--inactive'}`}
                  onClick={() => setDifficulty(d)}
                >
                  {DIFFICULTY_LABELS[d]}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="settings-field">
          <label className="settings-field__label">玩家名稱</label>
          <div className="settings-field__row">
            <input
              className="settings-field__input"
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              placeholder="Player 1"
            />
            <input
              className="settings-field__input"
              value={mode === 'ai' ? 'AI' : p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              placeholder="Player 2"
              disabled={mode === 'ai'}
            />
          </div>
        </div>

        <div className="dialog__actions dialog__actions--end">
          <button className="btn btn--ghost" onClick={onClose}>
            取消
          </button>
          <button className="btn btn--primary" onClick={handleStart}>
            開始新局
          </button>
        </div>
      </div>
    </div>
  );
}

export const SettingsPanel: React.FC<SettingsPanelProps> = (props) => {
  if (!props.open) return null;
  return <SettingsPanelInner key={JSON.stringify(props.initialConfig)} {...props} />;
};
