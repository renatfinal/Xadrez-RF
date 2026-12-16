import { Chess, Square } from 'chess.js';
import { AIDifficulty } from '@/types/chess';

// Piece values for evaluation
const pieceValues: Record<string, number> = {
  p: 10,
  n: 30,
  b: 35,
  r: 50,
  q: 90,
  k: 1000,
};

// Basic positional tables for evaluation
const pawnTable: number[][] = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [ 5,  5, 10, 25, 25, 10,  5,  5],
  [ 0,  0,  0, 20, 20,  0,  0,  0],
  [ 5, -5,-10,  0,  0,-10, -5,  5],
  [ 5, 10, 10,-20,-20, 10, 10,  5],
  [ 0,  0,  0,  0,  0,  0,  0,  0]
];

const knightTable: number[][] = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50],
];

function evaluateBoard(game: Chess): number {
  let totalEvaluation = 0;
  const board = game.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece) {
        const val = pieceValues[piece.type];
        let posVal = 0;
        if (piece.type === 'p') {
          posVal = piece.color === 'w' ? pawnTable[7 - r][c] : pawnTable[r][c];
        } else if (piece.type === 'n') {
          posVal = knightTable[r][c];
        }

        const score = val + posVal;
        if (piece.color === 'w') {
          totalEvaluation += score;
        } else {
          totalEvaluation -= score;
        }
      }
    }
  }
  return totalEvaluation;
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean
): number {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game);
  }

  const moves = game.moves({ verbose: true });

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      maxEval = Math.max(maxEval, evaluation);
      alpha = Math.max(alpha, evaluation);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evaluation = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      minEval = Math.min(minEval, evaluation);
      beta = Math.min(beta, evaluation);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function getAIMove(game: Chess, level: AIDifficulty): { from: Square; to: Square; promotion?: string } | null {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;

  // Level I: Random moves
  if (level === 'I') {
    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    return { from: randomMove.from, to: randomMove.to, promotion: randomMove.promotion };
  }

  // Level II: Captures preferred or random
  if (level === 'II') {
    const capturingMoves = moves.filter(m => m.captured);
    const chosen = capturingMoves.length > 0 && Math.random() < 0.7
      ? capturingMoves[Math.floor(Math.random() * capturingMoves.length)]
      : moves[Math.floor(Math.random() * moves.length)];
    return { from: chosen.from, to: chosen.to, promotion: chosen.promotion };
  }

  // Level III: Minimax Depth 1 (Greedy material)
  // Level IV: Minimax Depth 2
  // Level V: Minimax Depth 3
  // Level VI: Minimax Depth 4 (Alpha-beta)
  const depthMap: Record<AIDifficulty, number> = {
    'I': 1,
    'II': 1,
    'III': 2,
    'IV': 3,
    'V': 3,
    'VI': 4,
  };

  const depth = depthMap[level];
  const isMaximizing = game.turn() === 'w';
  let bestScore = isMaximizing ? -Infinity : Infinity;
  let bestMoves: typeof moves = [];

  for (const move of moves) {
    game.move(move);
    const score = minimax(game, depth - 1, -Infinity, Infinity, !isMaximizing);
    game.undo();

    if (isMaximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    }
  }

  const selected = bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
  return { from: selected.from, to: selected.to, promotion: selected.promotion };
}
