import { createRouter, createWebHashHistory } from 'vue-router'
import MenuPage from '../pages/MenuPage.vue'
import GamePage from '../pages/GamePage.vue'
import ResultPage from '../pages/ResultPage.vue'

const routes = [
  { path: '/', name: 'menu', component: MenuPage },
  { path: '/game', name: 'game', component: GamePage },
  { path: '/result', name: 'result', component: ResultPage }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
