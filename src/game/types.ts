export type PlayerId = 'P1' | 'P2';

export type Orientation = 'h' | 'v';

export type EdgeId = `${Orientation}:${number}:${number}`;

export type BoxId = `b:${number}:${number}`;

export type GameStatus = 'setup' | 'playing' | 'gameOver';

export type GameMode = 'local' | 'ai';

export type AiDifficulty = 'easy' | 'normal' | 'hard';

export type Player = {
  id: PlayerId;
  name: string;
  color: string;
  isAi: boolean;
};

export type BoardSize = {
  rows: number;
  cols: number;
};

export type BoardModel = {
  rows: number;
  cols: number;
  dotRows: number;
  dotCols: number;
  horizontalEdges: EdgeId[];
  verticalEdges: EdgeId[];
  boxes: BoxId[];
};

export type GameConfig = {
  rows: number;
  cols: number;
  mode: GameMode;
  aiDifficulty?: AiDifficulty;
  players: [Player, Player];
};

export type MoveRecord = {
  edgeId: EdgeId;
  playerId: PlayerId;
  completedBoxes: BoxId[];
  previousPlayer: PlayerId;
  nextPlayer: PlayerId;
  createdAt: number;
};

export type GameSnapshot = Omit<GameState, 'history'>;

export type HistoryEntry = {
  state: GameSnapshot;
  move: MoveRecord;
};

export type GameState = {
  config: GameConfig;
  board: BoardModel;
  status: GameStatus;
  currentPlayer: PlayerId;
  selectedEdges: EdgeId[];
  edgeOwners: Record<EdgeId, PlayerId>;
  claimedBoxes: Record<BoxId, PlayerId | null>;
  scores: Record<PlayerId, number>;
  history: HistoryEntry[];
  lastMove: MoveRecord | null;
  gameId: string;
};

export type PersistedGame = {
  version: 1;
  state: GameState;
};

export type PersistedSettings = {
  version: 1;
  config: Partial<GameConfig>;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
};

export type GameStats = {
  version: 1;
  P1: number;
  P2: number;
  draw: number;
  total: number;
};

export type GameAction =
  | { type: 'START_GAME'; config: GameConfig }
  | { type: 'SELECT_EDGE'; edgeId: EdgeId; playerId: PlayerId }
  | { type: 'UNDO' }
  | { type: 'RESET' }
  | { type: 'LOAD_GAME'; state: GameState }
  | { type: 'CHANGE_SETTINGS'; config: Partial<GameConfig> };

export type BoardLayout = {
  cellSize: number;
  boardWidth: number;
  boardHeight: number;
  getDotPoint: (row: number, col: number) => { x: number; y: number };
  getEdgeLine: (edgeId: EdgeId) => { x1: number; y1: number; x2: number; y2: number };
  getBoxRect: (boxId: BoxId) => { x: number; y: number; width: number; height: number };
};
