export type GameMode = 'one_player' | 'two_player' | 'online';

export type AIDifficulty = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';

export type PieceStyle = 'realistic_3d' | 'copper' | 'gunmetal';

export type TimeControl = '3min' | '5min' | '10min' | 'unlimited';

export type BoardAngle = 'top_down' | 'perspective_3d';

export type Language = 'pt' | 'en' | 'es';

export interface GameOptions {
  playerName: string;
  opponentName: string;
  level: AIDifficulty;
  pieceStyle: PieceStyle;
  timeControl: TimeControl;
  boardAngle: BoardAngle;
  language: Language;
  soundEnabled: boolean;
}

export interface GameStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  bestStreak: number;
}

export interface OnlineRoom {
  id: string;
  hostName: string;
  guestName?: string;
  fen: string;
  turn: 'w' | 'b';
  status: 'waiting' | 'playing' | 'ended';
  winner?: 'w' | 'b' | 'draw';
  lastUpdated: number;
}

export interface ConnectedPlayer {
  id: string;
  name: string;
  status: 'available' | 'in_game';
  rating: number;
  avatar: string;
}
