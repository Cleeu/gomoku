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

  // Check how many pieces are on the board
  let pieceCount = 0;
  for (let i = 0; i < BOARD_SIZE; i++) {
    for (let j = 0; j < BOARD_SIZE; j++) {
      if (board[i][j] !== EMPTY) {
        pieceCount++;
      }
    }
  }
  
  if (pieceCount === 0) return { r: Math.floor(BOARD_SIZE / 2), c: Math.floor(BOARD_SIZE / 2) };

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
        } else if (difficulty === 'nightmare' || difficulty === 'hell') {
          // Nightmare and Hell logic is handled below using minimax, but we need this heuristic loop to generate candidates.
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
    // 动态调整噩梦深度，开局（棋子少于4个）时不需要深搜
    let depth = pieceCount <= 4 ? 1 : 3;
    return getAdvancedMove(board, WHITE, depth, 10);
  } else if (difficulty === 'hell' && bestMoves.length > 0) {
    // 动态调整地狱深度，根据用户建议：前4步深度2，5-10步深度4，10步后全开（深度5）
    let depth = 2;
    let candidates = 8;
    if (pieceCount > 4 && pieceCount <= 10) {
      depth = 4;
      candidates = 10;
    } else if (pieceCount > 10) {
      depth = 5;
      candidates = 12;
    }
    return getAdvancedMove(board, WHITE, depth, candidates);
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

function getAdvancedMove(board, role, depth, maxCandidates) {
  let bestScore = -Infinity;
  let bestMove = null;
  let alpha = -Infinity;
  let beta = Infinity;

  // 1. Generate top candidate moves using heuristic
  let candidates = generateCandidates(board, maxCandidates, true);
  
  if (candidates.length === 0) return null;
  
  // If there is an immediate win, take it immediately
  if (candidates.length === 1 && candidates[0].aiScore >= 100000) {
    return candidates[0];
  }

  // 2. Run minimax with depth
  for (let move of candidates) {
    board[move.r][move.c] = role;
    let score = minimax(board, depth, alpha, beta, false, move.r, move.c, maxCandidates);
    board[move.r][move.c] = EMPTY;
    
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
    alpha = Math.max(alpha, score);
  }
  
  return bestMove || candidates[0];
}

function minimax(board, depth, alpha, beta, isMaximizing, lastR, lastC, maxCandidates) {
  let lastRole = isMaximizing ? BLACK : WHITE;
  if (checkWin(board, lastR, lastC, lastRole)) {
    return isMaximizing ? -1000000 - depth : 1000000 + depth;
  }
  
  if (depth === 0) {
    return evaluateBoardState(board, maxCandidates);
  }

  let candidates = generateCandidates(board, maxCandidates, isMaximizing);
  if (candidates.length === 0) return 0; // Draw

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (let move of candidates) {
      board[move.r][move.c] = WHITE;
      let evalScore = minimax(board, depth - 1, alpha, beta, false, move.r, move.c, maxCandidates);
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
      let evalScore = minimax(board, depth - 1, alpha, beta, true, move.r, move.c, maxCandidates);
      board[move.r][move.c] = EMPTY;
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function generateCandidates(board, maxCandidates = 10, isMaximizing = null) {
  let moves = [];
  let center = Math.floor(BOARD_SIZE / 2);
  
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === EMPTY) {
        if (hasAdjacent(board, r, c)) {
          let aiScore = evaluatePosition(board, r, c, WHITE);
          let playerScore = evaluatePosition(board, r, c, BLACK);
          
          // 给靠近中心的位置一点额外分数，避免AI在边缘乱下
          let dist = Math.max(Math.abs(r - center), Math.abs(c - center));
          let centerBonus = (BOARD_SIZE - dist) * 0.1;
          
          let score = aiScore * 1.5 + playerScore + centerBonus;
          if (score > 0) {
            moves.push({ r, c, score, aiScore, playerScore });
          }
        }
      }
    }
  }
  
  // 关键剪枝：如果当前方有必胜步，或者对手有必胜步需要拦截
  if (isMaximizing !== null) {
    // 1. 发现自己有必胜步（连五），直接返回这一步
    for (let m of moves) {
      let myScore = isMaximizing ? m.aiScore : m.playerScore;
      if (myScore >= 100000) return [m];
    }
    // 2. 发现对手有必胜步（连五），必须拦截，返回所有拦截步
    let forcedBlocks = [];
    for (let m of moves) {
      let oppScore = isMaximizing ? m.playerScore : m.aiScore;
      if (oppScore >= 100000) forcedBlocks.push(m);
    }
    if (forcedBlocks.length > 0) return forcedBlocks;
  }
  
  moves.sort((a, b) => b.score - a.score);
  return moves.slice(0, maxCandidates);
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

function evaluateBoardState(board, maxCandidates = 10) {
  let aiTotal = 0;
  let playerTotal = 0;
  
  // To avoid evaluating the whole board which is slow,
  // we just evaluate the top interesting empty cells
  let candidates = generateCandidates(board, maxCandidates, null);
  
  for (let move of candidates) {
    aiTotal += move.aiScore;
    playerTotal += move.playerScore;
  }
  
  return aiTotal - playerTotal * 1.5; // Favor defensive play a bit
}