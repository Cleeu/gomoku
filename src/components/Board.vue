<template>
  <div class="board-container">
    <div class="board">
      <div 
        v-for="row in BOARD_SIZE - 1" 
        :key="'row-'+row" 
        class="board-row"
      >
        <div 
          v-for="col in BOARD_SIZE - 1" 
          :key="'cell-'+row+'-'+col" 
          class="board-cell"
        ></div>
      </div>
      
      <!-- Intersections (where pieces are placed) -->
      <div class="intersections">
        <div 
          v-for="r in BOARD_SIZE" 
          :key="'ir-'+r" 
          class="intersection-row"
        >
          <div 
            v-for="c in BOARD_SIZE" 
            :key="'ic-'+r+'-'+c" 
            class="intersection-point"
            role="button"
            tabindex="0"
            :aria-label="`Place piece at row ${r}, column ${c}`"
            @click="placePiece(r - 1, c - 1)"
          >
            <div 
              v-if="board[r - 1][c - 1] !== EMPTY" 
              class="piece"
              :class="board[r - 1][c - 1] === BLACK ? 'black' : 'white'"
            >
              <div v-if="lastMove && lastMove.r === r - 1 && lastMove.c === c - 1" class="last-move-indicator"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { BOARD_SIZE, EMPTY, BLACK, WHITE } from '../utils/ai';

const props = defineProps({
  board: {
    type: Array,
    required: true
  },
  lastMove: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['place-piece']);

const placePiece = (r, c) => {
  emit('place-piece', r, c);
};
</script>

<style scoped>
.board-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: #f0d9b5;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  margin: 20px auto;
  width: fit-content;
}

.board {
  position: relative;
  width: 450px;
  height: 450px;
  background-color: #e6c280;
  border: 2px solid #5c3a21;
}

.board-row {
  display: flex;
  height: calc(100% / 14);
}

.board-cell {
  flex: 1;
  border: 1px solid #a37c4d;
  box-sizing: border-box;
}

.intersections {
  position: absolute;
  top: -16px;
  left: -16px;
  width: calc(100% + 32px);
  height: calc(100% + 32px);
  display: flex;
  flex-direction: column;
}

.intersection-row {
  display: flex;
  flex: 1;
}

.intersection-point {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  position: relative;
}

.intersection-point:hover::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 50%;
}

.piece {
  width: 80%;
  height: 80%;
  border-radius: 50%;
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: center;
}

.piece.black {
  background: radial-gradient(circle at 30% 30%, #4a4a4a, #000);
}

.piece.white {
  background: radial-gradient(circle at 30% 30%, #fff, #d4d4d4);
}

.last-move-indicator {
  width: 30%;
  height: 30%;
  background-color: rgba(255, 0, 0, 0.7);
  border-radius: 50%;
}
</style>