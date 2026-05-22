<template>
  <div class="page-container menu-page">
    <!-- 背景装饰 -->
    <div class="bg-decor">
      <div v-for="i in 30" :key="i" class="star" :style="getStarStyle(i)"></div>
    </div>

    <!-- 标题区域 -->
    <div class="menu-header">
      <div class="title-icon">🎵</div>
      <div class="menu-title">动物节奏大挑战</div>
      <div class="menu-subtitle">跟随节奏 · 语音说出动物名称</div>
    </div>

    <!-- 菜单按钮区 -->
    <div class="menu-buttons">
      <!-- 开始挑战按钮 -->
      <button class="menu-btn btn-primary" @click="startGame">
        <span class="btn-text">开始挑战</span>
        <span class="btn-arrow">→</span>
      </button>

      <!-- 排行榜按钮 -->
      <button class="menu-btn btn-secondary" @click="showRankModal = true">
        <span class="btn-icon">🏆</span>
        <span class="btn-text">排行榜</span>
      </button>

      <!-- 游戏规则按钮 -->
      <button class="menu-btn btn-secondary" @click="showRulesModal = true">
        <span class="btn-icon">📖</span>
        <span class="btn-text">游戏规则</span>
      </button>
    </div>

    <!-- 底部信息栏 -->
    <div class="menu-footer">
      <button class="audio-toggle" @click="toggleAudio">
        <span class="audio-icon">{{ audioEnabled ? '🔊' : '🔇' }}</span>
        <span class="audio-text">{{ audioEnabled ? '音效开' : '音效关' }}</span>
      </button>
      
      <div class="record-info">
        <div class="record-item">
          <span class="record-label">最高分</span>
          <span class="record-value">{{ bestScore }}</span>
        </div>
        <div class="record-divider"></div>
        <div class="record-item">
          <span class="record-label">最高关卡</span>
          <span class="record-value">{{ maxLevel }}</span>
        </div>
      </div>
    </div>

    <!-- 版本信息 -->
    <div class="version-info">v1.0 · 语音跟读 · 节奏闯关</div>

    <!-- 排行榜弹窗 -->
    <div v-if="showRankModal" class="modal-overlay" @click="showRankModal = false">
      <div class="modal-content rank-modal" @click.stop>
        <button class="modal-close" @click="showRankModal = false">×</button>
        <div class="modal-title">🏆 排行榜</div>
        <div class="rank-list">
          <div v-for="(item, index) in mockRankList" :key="index" class="rank-item">
            <div class="rank-num" :class="getRankClass(index)">{{ index + 1 }}</div>
            <div class="rank-avatar">{{ item.avatar }}</div>
            <div class="rank-info">
              <div class="rank-name">{{ item.name }}</div>
              <div class="rank-score">{{ item.score }} 分</div>
            </div>
            <div class="rank-level">关卡 {{ item.level }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 游戏规则弹窗 -->
    <div v-if="showRulesModal" class="modal-overlay" @click="showRulesModal = false">
      <div class="modal-content rules-modal" @click.stop>
        <button class="modal-close" @click="showRulesModal = false">×</button>
        <div class="modal-title">📖 游戏规则</div>
        <div class="rules-content">
          <div class="rule-item">
            <div class="rule-num">1</div>
            <div class="rule-text">观察高亮的动物卡片</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">2</div>
            <div class="rule-text">在倒计时结束前点击麦克风按钮</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">3</div>
            <div class="rule-text">清晰说出动物名称进行识别</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">4</div>
            <div class="rule-text">每关答对6个即可通关</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">5</div>
            <div class="rule-text">连击越高，得分越高</div>
          </div>
        </div>
        <div class="rules-tip">💡 提示：回答越快，精准分越高！</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const audioEnabled = ref(true)
const showRankModal = ref(false)
const showRulesModal = ref(false)
const bestScore = ref(0)
const maxLevel = ref(1)

const mockRankList = [
  { avatar: '🥇', name: '小明', score: 56890, level: 15 },
  { avatar: '🥈', name: '小红', score: 42350, level: 12 },
  { avatar: '🥉', name: '小华', score: 38720, level: 11 },
  { avatar: '4', name: '玩家4', score: 29650, level: 9 },
  { avatar: '5', name: '玩家5', score: 25680, level: 8 },
]

function getStarStyle(index) {
  return {
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    animationDelay: Math.random() * 3 + 's',
    opacity: 0.1 + Math.random() * 0.3
  }
}

function getRankClass(index) {
  if (index === 0) return 'gold'
  if (index === 1) return 'silver'
  if (index === 2) return 'bronze'
  return ''
}

function startGame() {
  router.push('/game')
}

function toggleAudio() {
  audioEnabled.value = !audioEnabled.value
}

function loadData() {
  try {
    const data = localStorage.getItem('gameData')
    if (data) {
      const parsed = JSON.parse(data)
      bestScore.value = parsed.bestScore || 0
      maxLevel.value = parsed.maxLevel || 1
    }
  } catch (e) {
    // Use defaults
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
/* 页面容器 */
.menu-page {
  padding-top: 80px;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.star {
  position: absolute;
  width: 3px;
  height: 3px;
  background: white;
  border-radius: 50%;
  animation: twinkle 3s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.5); }
}

/* 标题区域 */
.menu-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 60px;
}

.title-icon {
  font-size: 80px;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.menu-title {
  font-size: 36px;
  font-weight: 900;
  color: var(--text-primary);
  letter-spacing: -1px;
}

.menu-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* 菜单按钮区 */
.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 24px;
}

.menu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 72px;
  border-radius: 36px;
  border: none;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.menu-btn:active {
  transform: scale(0.98);
}

.btn-primary {
  background: linear-gradient(135deg, #FFD84E, #F6C11A);
  color: #5A4300;
  font-size: 22px;
  font-weight: 800;
  box-shadow: 0 8px 24px rgba(246, 193, 26, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.9);
  color: var(--text-primary);
  font-size: 19px;
  font-weight: 700;
  box-shadow: 0 4px 16px rgba(217, 207, 194, 0.15);
  border: 1px solid rgba(217, 207, 194, 0.2);
}

.btn-icon {
  font-size: 24px;
}

.btn-arrow {
  font-size: 20px;
  font-weight: 400;
}

/* 底部信息栏 */
.menu-footer {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 24px;
  margin-top: 40px;
}

.audio-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 56px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
  border: none;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.2s ease;
}

.audio-toggle:active {
  background: rgba(255, 255, 255, 0.95);
}

.audio-icon {
  font-size: 22px;
}

.audio-text {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.record-info {
  display: flex;
  align-items: center;
  justify-content: space-around;
  height: 56px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
}

.record-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.record-label {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
}

.record-value {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-primary);
}

.record-divider {
  width: 1px;
  height: 32px;
  background: rgba(217, 207, 194, 0.3);
}

/* 版本信息 */
.version-info {
  text-align: center;
  font-size: 11px;
  color: rgba(155, 144, 136, 0.5);
  margin-top: 30px;
}

/* 弹窗遮罩 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-content {
  width: 85%;
  max-width: 600px;
  background: white;
  border-radius: 36px;
  padding: 32px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.05);
  font-size: 28px;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 24px;
}

/* 排行榜弹窗 */
.rank-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(248, 244, 238, 0.5);
  border-radius: 20px;
}

.rank-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #E8E4DE;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-secondary);
}

.rank-num.gold {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  color: white;
}

.rank-num.silver {
  background: linear-gradient(135deg, #C0C0C0, #A8A8A8);
  color: white;
}

.rank-num.bronze {
  background: linear-gradient(135deg, #CD7F32, #B87333);
  color: white;
}

.rank-avatar {
  font-size: 32px;
}

.rank-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rank-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.rank-score {
  font-size: 11px;
  color: var(--text-secondary);
}

.rank-level {
  font-size: 13px;
  font-weight: 600;
  color: #FF9800;
}

/* 规则弹窗 */
.rules-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rule-item {
  display: flex;
  gap: 12px;
}

.rule-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8DFF7C, #29D7B8);
  color: white;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rule-text {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.5;
  padding-top: 4px;
}

.rules-tip {
  margin-top: 20px;
  padding: 16px;
  background: rgba(255, 216, 78, 0.15);
  border-radius: 16px;
  text-align: center;
  font-size: 13px;
  color: #E65100;
  font-weight: 500;
}
</style>