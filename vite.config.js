import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  base: '/gomoku/', // 配置 Gitee Pages 打包的基础路径
  plugins: [vue()],
})
