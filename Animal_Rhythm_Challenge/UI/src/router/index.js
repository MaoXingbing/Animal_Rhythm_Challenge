import { createRouter, createWebHistory } from 'vue-router'
import GamePage from '../pages/GamePage.vue'
import ResultPage from '../pages/ResultPage.vue'

const routes = [
  { path: '/', name: 'game', component: GamePage },
  { path: '/result', name: 'result', component: ResultPage }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
