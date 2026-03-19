export const BOARD_SIZE = 15;
export const EMPTY = 0;
export const BLACK = 1; // Player
export const WHITE = 2; // AI

// Direction vectors
const dirs = [
  [1, 0], [0, 1], [1, 1], [1, -1]
];

// Evaluate the board for a specific role
function evaluatePosition(board, r, c, role) {
  let score = 0;
  let win = 0, flex4 = 0, block4 = 0, flex3 = 0, block3 = 0, flex2 = 0, block2 = 0;

  for (let d of dirs) {
    let count = 1;
    let empty1 = 0, empty2 = 0;
    let blocked1 = false, blocked2 = false;

    // Check forward
    let i = r + d[0];
    let j = c + d[1];
    while (i >= 0 && i < BOARD_SIZE && j >= 0 && j < BOARD_SIZE) {
      if (board[i][j] === role) {
        count++;
      } else if (board[i][j] === EMPTY) {
        empty1++;
        break;
      } else {
        blocked1 = true;
        break;
      }
      i += d[0];
      j += d[1];
    }
    if (i < 0 || i >= BOARD_SIZE || j < 0 || j >= BOARD_SIZE) blocked1 = true;

    // Check backward
    i = r - d[0];
    j = c - d[1];
    while (i >= 0 && i < BOARD_SIZE && j >= 0 && j < BOARD_SIZE) {
      if (board[i][j] === role) {
        count++;
      } else if (board[i][j] === EMPTY) {
        empty2++;
        break;
      } else {
        blocked2 = true;
        break;
      }
      i -= d[0];
      j -= d[1];
    }
    if (i < 0 || i >= BOARD_SIZE || j < 0 || j >= BOARD_SIZE) blocked2 = true;

    if (count >= 5) win++;
    else if (count === 4) {
      if (!blocked1 && !blocked2) flex4++;
      else if (!blocked1 || !blocked2) block4++;
    } else if (count === 3) {
      if (!blocked1 && !blocked2) flex3++;
      else if (!blocked1 || !blocked2) block3++;
    } else if (count === 2) {
      if (!blocked1 && !blocked2) flex2++;
      else if (!blocked1 || !blocked2) block2++;
    }
  }

  // Calculate score based on patterns
  if (win > 0) score += 100000;
  else if (flex4 > 0 || block4 >= 2 || (block4 > 0 && flex3 > 0)) score += 10000;
  else if (flex3 >= 2) score += 5000;
  else if (block4 > 0) score += 1000;
  else if (flex3 > 0) score += 500;
  else if (flex2 >= 2) score += 100;
  else if (block3 > 0) score += 50;
  else if (flex2 > 0) score += 10;
  else if (block2 > 0) score += 5;

  return score;
}

export function getBestMove(board, difficulty) {
  let bestScore = -1;
  let bestMoves = [];

  // Check if board is empty
  let isEmpty = true;
  for (let i = 0; i < BOARD_SIZE; i++) {
    for (let j = 0; j < BOARD_SIZE; j++) {
      if (board[i][j] !== EMPTY) {
        isEmpty = false;
        break;
      }
    }
    if (!isEmpty) break;
  }
  if (isEmpty) return { r: Math.floor(BOARD_SIZE / 2), c: Math.floor(BOARD_SIZE / 2) };

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === EMPTY) {
        let aiScore = evaluatePosition(board, r, c, WHITE);
        let playerScore = evaluatePosition(board, r, c, BLACK);

        let score = 0;

        if (difficulty === 'beginner') {
          // Beginner: Focus mainly on immediate threats/wins, random otherwise
          if (aiScore >= 100000) score = 100000; // AI Win
          else if (playerScore >= 100000) score = 90000; // Block Player Win
          else score = Math.random() * 100; // Random moves
        } else if (difficulty === 'easy') {
          // Easy: Simple heuristic, less blocking
          score = aiScore + playerScore * 0.5 + Math.random() * 10;
        } else if (difficulty === 'hard') {
          // Hard: Aggressive heuristic
          // Prioritize AI wins, then blocking player wins
          if (aiScore >= 100000) score = 200000;
          else if (playerScore >= 100000) score = 100000;
          else if (aiScore >= 10000) score = 90000;
          else if (playerScore >= 10000) score = 80000;
          else score = aiScore * 1.2 + playerScore; // Favor AI attack slightly
        } else if (difficulty === 'nightmare') {
          // Nightmare logic is handled below using minimax, but we need this heuristic loop to generate candidates.
          score = aiScore * 1.5 + playerScore;
        }

        if (score > bestScore) {
          bestScore = score;
          bestMoves = [{ r, c, score }];
        } else if (score === bestScore) {
          bestMoves.push({ r, c, score });
        }
      }
    }
  }

  if (difficulty === 'nightmare' && bestMoves.length > 0) {
    return getNightmareMove(board, WHITE);
  }

  // Pick random among best moves
  if (bestMoves.length > 0) {
    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  return null;
}

export function checkWin(board, r, c, role) {
  for (let d of dirs) {
    let count = 1;
    // Check forward
    let i = r + d[0], j = c + d[1];
    while (i >= 0 && i < BOARD_SIZE && j >= 0 && j < BOARD_SIZE && board[i][j] === role) {
      count++;
      i += d[0];
      j += d[1];
    }
    // Check backward
    i = r - d[0], j = c - d[1];
    while (i >= 0 && i < BOARD_SIZE && j >= 0 && j < BOARD_SIZE && board[i][j] === role) {
      count++;
      i -= d[0];
      j -= d[1];
    }
    if (count >= 5) return true;
  }
  return false;
}

function getNightmareMove(board, role) {
  let bestScore = -Infinity;
  let bestMove = null;
  let alpha = -Infinity;
  let beta = Infinity;

  // 1. Generate top candidate moves using heuristic
  let candidates = generateCandidates(board);
  
  if (candidates.length === 0) return null;
  
  // If there is an immediate win or forced block, take it immediately to save time.
  for (let move of candidates) {
    if (move.aiScore >= 100000) return move;
  }
  for (let move of candidates) {
    if (move.playerScore >= 100000) return move;
  }

  // 2. Run minimax with depth 3 (AI, Player, AI)
  for (let move of candidates) {
    board[move.r][move.c] = role;
    let score = minimax(board, 2, alpha, beta, false, move.r, move.c);
    board[move.r][move.c] = EMPTY;
    
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    alpha = Math.max(alpha, score);
  }
  
  return bestMove || candidates[0];
}

function minimax(board, depth, alpha, beta, isMaximizing, lastR, lastC) {
  let lastRole = isMaximizing ? BLACK : WHITE;
  if (checkWin(board, lastR, lastC, lastRole)) {
    return isMaximizing ? -1000000 - depth : 1000000 + depth;
  }
  
  if (depth === 0) {
    return evaluateBoardState(board);
  }

  let candidates = generateCandidates(board);
  if (candidates.length === 0) return 0; // Draw

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (let move of candidates) {
      board[move.r][move.c] = WHITE;
      let evalScore = minimax(board, depth - 1, alpha, beta, false, move.r, move.c);
      board[move.r][move.c] = EMPTY;
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (let move of candidates) {
      board[move.r][move.c] = BLACK;
      let evalScore = minimax(board, depth - 1, alpha, beta, true, move.r, move.c);
      board[move.r][move.c] = EMPTY;
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function generateCandidates(board) {
  let moves = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === EMPTY) {
        if (hasAdjacent(board, r, c)) {
          let aiScore = evaluatePosition(board, r, c, WHITE);
          let playerScore = evaluatePosition(board, r, c, BLACK);
          let score = aiScore * 1.5 + playerScore;
          if (score > 0) {
            moves.push({ r, c, score, aiScore, playerScore });
          }
        }
      }
    }
  }
  moves.sort((a, b) => b.score - a.score);
  return moves.slice(0, 10); // Top 10 moves for speed
}

function hasAdjacent(board, r, c) {
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      if (i === 0 && j === 0) continue;
      let nr = r + i, nc = c + j;
      if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
        if (board[nr][nc] !== EMPTY) return true;
      }
    }
  }
  return false;
}

function evaluateBoardState(board) {
  let aiTotal = 0;
  let playerTotal = 0;
  
  // To avoid evaluating the whole board which is slow,
  // we just evaluate the top 15 most interesting empty cells
  let candidates = generateCandidates(board);
  
  for (let move of candidates) {
    aiTotal += move.aiScore;
    playerTotal += move.playerScore;
  }
  
  return aiTotal - playerTotal * 1.5; // Favor defensive play a bit
}