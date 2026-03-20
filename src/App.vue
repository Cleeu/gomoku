<template>
  <div class="app-container">
    <h4 class="title">五子棋 (Gobang)</h4>
    
    <div class="game-content">
      <div class="board-section">
        <Board 
          :board="board" 
          :last-move="lastMove"
          @place-piece="handlePlayerMove" 
        />
      </div>

      <div class="info-section">
        <div class="status-panel">
          <div v-if="winner" class="winner-message">
            {{ winner === BLACK ? '你赢了！🎉' : 'AI 赢了！💻' }}
          </div>
          <div v-else class="turn-indicator">
            当前回合: {{ currentPlayer === BLACK ? '玩家 (黑子)' : 'AI 思考中...' }}
          </div>
        </div>

        <div class="controls">
          <div class="difficulty-buttons">
            <button 
              v-for="diff in [
                { value: 'beginner', label: '入门' },
                { value: 'easy', label: '简单' },
                { value: 'hard', label: '困难' },
                { value: 'nightmare', label: '噩梦' },
                { value: 'hell', label: '地狱' }
              ]" 
              :key="diff.value"
              :class="['diff-btn', { active: difficulty === diff.value }]"
              :disabled="gameInProgress"
              @click="difficulty = diff.value"
            >
              {{ diff.label }}
            </button>
          </div>
          <div class="action-buttons">
            <button v-if="!gameInProgress && !winner && !boardHasPieces" @click="startGame" class="btn primary-btn">
              开始游戏
            </button>
            <button v-if="gameInProgress" @click="endGame" class="btn danger-btn">
              结束游戏
            </button>
            <button v-if="winner || (!gameInProgress && boardHasPieces)" @click="resetGame" class="btn primary-btn">
              重新开始
            </button>
          </div>
        </div>
      </div>
    </div>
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

const boardHasPieces = computed(() => {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== EMPTY) return true;
    }
  }
  return false;
});

const startGame = () => {
  gameInProgress.value = true;
};

const endGame = () => {
  gameInProgress.value = false;
};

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

const initBoard = () => {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      board[r][c] = EMPTY;
    }
  }
  currentPlayer.value = BLACK;
  winner.value = null;
  lastMove.value = null;
  gameInProgress.value = false; // Initial state is not in progress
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
  if (!gameInProgress.value || winner.value || board[r][c] !== EMPTY || currentPlayer.value !== BLACK) return;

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
  initBoard();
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
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #34495e;
  padding: 15px 40px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  max-width: 900px;
  width: 100%;
}

.game-content {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: center;
  gap: 40px;
  width: 100%;
}

.board-section {
  flex: 0 0 auto;
}

.info-section {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  flex: 1;
  text-align: left;
}

.title {
  line-height: 1.2;
  margin-top: 0;
  margin-bottom: 15px;
  color: #ecf0f1;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
  text-align: center;
}

.controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 20px;
  width: 100%;
}

.difficulty-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.diff-btn {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #7f8c8d;
  background-color: transparent;
  color: #ecf0f1;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s ease;
  outline: none;
}

.diff-btn:hover:not(:disabled) {
  background-color: rgba(255, 255, 255, 0.1);
}

.diff-btn.active {
  background-color: #3498db;
  border-color: #3498db;
  color: white;
  font-weight: bold;
}

.diff-btn:disabled {
  opacity: 0.5;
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

.danger-btn {
  background-color: #e74c3c;
  color: white;
}

.danger-btn:hover {
  background-color: #c0392b;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.danger-btn:active {
  transform: translateY(0);
}

.action-buttons {
  display: flex;
  gap: 15px;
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

@media (max-width: 768px) {
  .game-content {
    flex-direction: column;
    align-items: center;
  }
  
  .app-container {
    padding: 20px;
  }
  
  .info-section {
    align-items: center;
    text-align: center;
    margin-top: 20px;
  }
  
  .controls {
    align-items: center;
  }
}
</style>