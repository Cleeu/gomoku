<template>
  <div class="app-container">
    <h1 class="title">五子棋 (Gobang)</h1>
    
    <div class="controls">
      <div class="difficulty-selector">
        <label>难度选择: </label>
        <select v-model="difficulty" :disabled="gameInProgress" class="select-box">
          <option value="beginner">入门 (Beginner)</option>
          <option value="easy">简单 (Easy)</option>
          <option value="hard">困难 (Hard)</option>
          <option value="nightmare">噩梦 (Nightmare)</option>
          <option value="hell">地狱 (Hell)</option>
        </select>
      </div>
      
      <button @click="resetGame" class="btn primary-btn">
        {{ gameInProgress ? '重新开始' : '开始游戏' }}
      </button>
    </div>

    <div class="status-panel">
      <div v-if="winner" class="winner-message">
        {{ winner === BLACK ? '你赢了！🎉' : 'AI 赢了！💻' }}
      </div>
      <div v-else class="turn-indicator">
        当前回合: {{ currentPlayer === BLACK ? '玩家 (黑子)' : 'AI 思考中...' }}
      </div>
    </div>

    <Board 
      :board="board" 
      :last-move="lastMove"
      @place-piece="handlePlayerMove" 
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import Board from './components/Board.vue';
import { BOARD_SIZE, EMPTY, BLACK, WHITE, getBestMove, checkWin } from './utils/ai';

// State
const board = reactive(Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(EMPTY)));
const currentPlayer = ref(BLACK);
const winner = ref(null);
const difficulty = ref('easy');
const lastMove = ref(null);
const gameInProgress = ref(false);

const resetGame = () => {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      board[r][c] = EMPTY;
    }
  }
  currentPlayer.value = BLACK;
  winner.value = null;
  lastMove.value = null;
  gameInProgress.value = true;
};

const makeMove = (r, c, role) => {
  board[r][c] = role;
  lastMove.value = { r, c };
  
  if (checkWin(board, r, c, role)) {
    winner.value = role;
    gameInProgress.value = false;
    return true; // Game over
  }
  return false; // Continue
};

const handlePlayerMove = (r, c) => {
  if (winner.value || board[r][c] !== EMPTY || currentPlayer.value !== BLACK) return;

  if (!gameInProgress.value) {
    gameInProgress.value = true;
  }

  const gameOver = makeMove(r, c, BLACK);
  
  if (!gameOver) {
    currentPlayer.value = WHITE;
    
    // AI Move
    setTimeout(() => {
      const aiMove = getBestMove(board, difficulty.value);
      if (aiMove) {
        const aiGameOver = makeMove(aiMove.r, aiMove.c, WHITE);
        if (!aiGameOver) {
          currentPlayer.value = BLACK;
        }
      } else {
        // Draw (Board full)
        alert('平局！');
        gameInProgress.value = false;
      }
    }, 100); // Small delay for UX
  }
};

onMounted(() => {
  resetGame();
});
</script>

<style>
body {
  margin: 0;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  background-color: #2c3e50;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

#app {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.app-container {
  text-align: center;
  background: #34495e;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  max-width: 600px;
  width: 100%;
}

.title {
  margin-top: 0;
  color: #ecf0f1;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.difficulty-selector {
  font-size: 1.1rem;
}

.select-box {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #7f8c8d;
  background-color: #ecf0f1;
  font-size: 1rem;
  cursor: pointer;
  outline: none;
}

.select-box:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: bold;
}

.primary-btn {
  background-color: #27ae60;
  color: white;
}

.primary-btn:hover {
  background-color: #2ecc71;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.primary-btn:active {
  transform: translateY(0);
}

.status-panel {
  margin-bottom: 20px;
  font-size: 1.5rem;
  font-weight: bold;
  height: 35px;
}

.winner-message {
  color: #f1c40f;
  animation: pulse 1.5s infinite;
}

.turn-indicator {
  color: #bdc3c7;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
</style>