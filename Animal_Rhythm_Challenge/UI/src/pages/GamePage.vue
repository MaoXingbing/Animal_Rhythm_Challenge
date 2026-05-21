<template>
  <div class="page-container game-page">
    <!-- ===== 1. 顶部控制栏 ===== -->
    <div class="top-bar">
      <button class="btn-circle pause-btn" @click="goResult">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round">
          <rect x="6" y="4" width="4" height="16" rx="1" fill="#3A312B" stroke="none"/>
          <rect x="14" y="4" width="4" height="16" rx="1" fill="#3A312B" stroke="none"/>
        </svg>
      </button>

      <div class="level-progress">
        <div class="progress-dots">
          <div class="dot dot-music active">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="white">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3" fill="white"/>
              <circle cx="18" cy="16" r="3" fill="white"/>
            </svg>
          </div>
          <div class="dot-line"><div class="dot-line-fill" style="width: 100%"></div></div>
          <div class="dot active"></div>
          <div class="dot-line"><div class="dot-line-fill" style="width: 0%"></div></div>
          <div class="dot"></div>
          <div class="dot-line"></div>
          <div class="dot"></div>
          <div class="dot-line"></div>
          <div class="dot"></div>
          <div class="dot-line"></div>
          <div class="dot dot-flag">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 21V4h12l-2 5l2 5H4"/>
            </svg>
          </div>
        </div>
      </div>

      <button class="btn-circle volume-btn">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 5L6 9H2v6h4l5 4V5z"/>
          <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
        </svg>
      </button>
    </div>

    <!-- ===== 2. 动物九宫格 (2x4) ===== -->
    <div class="animal-grid">
      <div
        v-for="(animal, index) in animals"
        :key="index"
        class="animal-card"
        :class="{ highlighted: animal.highlight, correct: animal.correct, wrong: animal.wrong }"
      >
        <div class="animal-emoji">{{ animal.emoji }}</div>
        <div class="animal-name">{{ animal.name }}</div>
        <div v-if="animal.highlight" class="glow-ring"></div>
      </div>
    </div>

    <!-- ===== 3. 中部语音识别区域 ===== -->
    <div class="voice-area card">
      <!-- 上方音波条 -->
      <div class="wave-bar">
        <div class="wave-target">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#73E66F">
            <circle cx="12" cy="12" r="10" fill="none" stroke="#73E66F" stroke-width="2"/>
            <circle cx="12" cy="12" r="4" fill="#73E66F"/>
          </svg>
        </div>
        <div class="wave-lines">
          <div v-for="i in 24" :key="i" class="wave-line" :style="{ height: waveHeights[i-1] + 'px' }"></div>
        </div>
      </div>

      <!-- 三栏内容 -->
      <div class="voice-content">
        <!-- 左：当前目标 -->
        <div class="voice-left">
          <div class="voice-label">当前目标</div>
          <div class="target-preview">
            <span class="target-emoji">🐰</span>
          </div>
        </div>

        <!-- 中：语音识别按钮 -->
        <div class="voice-center">
          <div class="mic-button-wrap">
            <button class="mic-button" @click="toggleMic">
              <div class="mic-glow" :class="{ active: micActive }"></div>
              <div class="mic-glow-2" :class="{ active: micActive }"></div>
              <div class="mic-inner">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="white">
                  <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                  <path d="M19 10v2a7 7 0 01-14 0v-2" stroke="white" stroke-width="2" fill="none"/>
                  <line x1="12" y1="19" x2="12" y2="23" stroke="white" stroke-width="2"/>
                </svg>
              </div>
            </button>
          </div>
          <div class="mic-hint">点击按钮 开始识别</div>
        </div>

        <!-- 右：倒计时 -->
        <div class="voice-right">
          <div class="countdown-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="#9B9088">
              <circle cx="12" cy="12" r="10" fill="none" stroke="#9B9088" stroke-width="2"/>
              <path d="M12 6v6l4 2" stroke="#9B9088" stroke-width="2" fill="none" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="countdown-bar-bg">
            <div class="countdown-bar-fill" :style="{ width: countdownPercent + '%' }"></div>
          </div>
          <div class="countdown-label">节奏倒计时</div>
          <div class="countdown-number">{{ countdownTime }}</div>
        </div>
      </div>
    </div>

    <!-- ===== 4. 底部数据统计栏 ===== -->
    <div class="stats-bar card">
      <div class="stat-item">
        <div class="stat-icon star-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#FFB800">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
          </svg>
        </div>
        <div class="stat-label">当前得分</div>
        <div class="stat-value text-gradient-yellow">1250</div>
        <div class="stat-detail"><span class="stat-base">基础 1000</span> <span class="stat-bonus">+250</span></div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <div class="stat-icon lightning-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#8B5BFF">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <div class="stat-label">连击</div>
        <div class="stat-value purple-text">12</div>
        <div class="combo-dots">
          <div v-for="i in 7" :key="i" class="combo-dot" :class="comboDotClass(i)"></div>
        </div>
        <div class="stat-footnote">连击越高 得分越高</div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <div class="stat-icon target-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#4A9EFF" stroke-width="2.5">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="4" fill="#4A9EFF"/>
          </svg>
        </div>
        <div class="stat-label">答对数量</div>
        <div class="stat-value blue-text">5 <span class="stat-slash">/ 8</span></div>
        <div class="stat-footnote">答对6个即可通关</div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <div class="stat-icon gift-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#FF6B9D">
            <rect x="3" y="7" width="18" height="4" rx="1"/>
            <path d="M12 7V3M7 7c0-2 2-4 5-4s5 2 5 4"/>
            <path d="M12 11v10" stroke="#FF6B9D" stroke-width="2"/>
            <rect x="7" y="11" width="10" height="10" rx="2" fill="none" stroke="#FF6B9D" stroke-width="1.5"/>
          </svg>
        </div>
        <div class="stat-label">通关奖励</div>
        <div class="stat-value pink-text">+300</div>
        <div class="stat-footnote">通关后获得</div>
      </div>
    </div>

    <!-- ===== 5. 最底部关卡区域 ===== -->
    <div class="bottom-level">
      <div class="level-left card">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="#FFB800">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        <span class="level-score">25680</span>
      </div>
      <div class="level-center">
        <div class="level-label">当前关卡</div>
        <div class="level-number">关卡 12</div>
        <div class="level-dots">
          <div class="mini-dot done"></div>
          <div class="mini-line fill"></div>
          <div class="mini-dot done"></div>
          <div class="mini-line"></div>
          <div class="mini-dot"></div>
          <div class="mini-line"></div>
          <div class="mini-dot"></div>
          <div class="mini-line"></div>
          <div class="mini-dot flag">
            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#9B9088" stroke-width="3" stroke-linecap="round">
              <path d="M3 21V4h8l-1.5 4L11 12H3"/>
            </svg>
          </div>
        </div>
      </div>
      <div class="level-right card">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="#FFB800">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        <span class="level-score">12</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const micActive = ref(false)
const countdownTime = ref('1.2s')
const countdownPercent = ref(72)

const animals = ref([
  { emoji: '🐱', name: '小猫', highlight: false, correct: true, wrong: false },
  { emoji: '🐶', name: '小狗', highlight: false, correct: true, wrong: false },
  { emoji: '🐰', name: '小兔', highlight: true, correct: false, wrong: false },
  { emoji: '🐤', name: '小鸡', highlight: false, correct: false, wrong: false },
  { emoji: '🐼', name: '熊猫', highlight: false, correct: false, wrong: false },
  { emoji: '🦌', name: '小鹿', highlight: false, correct: false, wrong: false },
  { emoji: '🦊', name: '狐狸', highlight: false, correct: false, wrong: false },
  { emoji: '🦔', name: '刺猬', highlight: false, correct: false, wrong: false },
])

// 音波动画
const waveHeights = ref(Array(24).fill(8))

let waveInterval = null
function startWave() {
  waveInterval = setInterval(() => {
    waveHeights.value = waveHeights.value.map(() => {
      return Math.floor(Math.random() * 28) + 4
    })
  }, 300)
}

function toggleMic() {
  micActive.value = !micActive.value
}

function comboDotClass(i) {
  if (i <= 4) return 'filled'
  if (i === 5) return 'half'
  return ''
}

function goResult() {
  router.push('/result')
}

onMounted(() => {
  startWave()
})

onUnmounted(() => {
  if (waveInterval) clearInterval(waveInterval)
})
</script>

<style scoped>
/* ===== 页面容器 ===== */
.game-page {
  padding-top: 20px;
  gap: 16px;
}

/* ===== 1. 顶部控制栏 ===== */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  margin-bottom: 4px;
}

/* 关卡进度条 */
.level-progress {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 0 20px;
}
.progress-dots {
  display: flex;
  align-items: center;
  gap: 0;
}
.dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #D7D1CB;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.dot.active {
  background: var(--green);
  box-shadow: 0 0 8px rgba(69, 211, 107, 0.4);
}
.dot-music {
  background: var(--green);
  box-shadow: 0 0 8px rgba(69, 211, 107, 0.4);
}
.dot-flag {
  background: transparent;
  border: 2px solid #D7D1CB;
}
.dot-line {
  width: 28px;
  height: 2px;
  background: #E8E4DE;
  position: relative;
  border-radius: 1px;
}
.dot-line-fill {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: var(--green);
  border-radius: 1px;
}

/* ===== 2. 动物九宫格 ===== */
.animal-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding: 4px;
}

.animal-card {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
  box-shadow: 0 6px 16px rgba(217, 207, 194, 0.1);
  border: 2px solid transparent;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.animal-card.highlighted {
  border-color: var(--green-glow);
  box-shadow: 0 0 30px rgba(168, 255, 140, 0.4), 0 0 60px rgba(168, 255, 140, 0.15), 0 6px 16px rgba(217, 207, 194, 0.1);
  background: radial-gradient(ellipse at center, rgba(168, 255, 140, 0.15), rgba(255, 255, 255, 0.85) 70%);
}

.animal-card.correct {
  border-color: var(--green);
}

.animal-card.wrong {
  border-color: #FF6A6A;
}

.animal-emoji {
  font-size: 56px;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.05));
}

.animal-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.glow-ring {
  position: absolute;
  inset: -4px;
  border-radius: 32px;
  border: 3px solid transparent;
  animation: glowPulse 2s ease-in-out infinite;
  pointer-events: none;
}

@keyframes glowPulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

/* ===== 3. 语音区域 ===== */
.voice-area {
  padding: 16px 20px 20px;
  display: flex;
  flex-direction: column;
  border-radius: 36px;
}

/* 音波条 */
.wave-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  height: 32px;
}
.wave-target {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.wave-lines {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 100%;
}
.wave-line {
  flex: 1;
  background: linear-gradient(to top, #73E66F, #45D36B);
  border-radius: 2px;
  opacity: 0.6;
  min-height: 4px;
  transition: height 0.3s ease;
}

/* 三栏 */
.voice-content {
  display: grid;
  grid-template-columns: 1fr 1.4fr 1fr;
  gap: 12px;
  align-items: center;
}

/* 左栏 */
.voice-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.voice-label {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}
.target-preview {
  width: 64px;
  height: 64px;
  border-radius: 20px;
  background: rgba(255,255,255,0.6);
  border: 1px solid rgba(217, 207, 194, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}
.target-emoji {
  font-size: 36px;
  filter: grayscale(0.3);
  opacity: 0.7;
}

/* 中栏 - 麦克风 */
.voice-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.mic-button-wrap {
  position: relative;
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mic-button {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FFFFFF, #FFFFFF);
  padding: 3px;
  transition: transform 0.2s ease;
}
.mic-button:active {
  transform: scale(0.95);
}
.mic-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: linear-gradient(135deg, #8DFF7C, #29D7B8);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(41, 215, 184, 0.3);
}
.mic-glow {
  position: absolute;
  inset: -12px;
  border-radius: 50%;
  border: 2px solid rgba(141, 255, 124, 0.3);
  animation: breathe 2s ease-in-out infinite;
}
.mic-glow-2 {
  position: absolute;
  inset: -24px;
  border-radius: 50%;
  border: 1.5px solid rgba(141, 255, 124, 0.15);
  animation: breathe 2.5s ease-in-out infinite 0.5s;
}
.mic-glow.active, .mic-glow-2.active {
  border-color: rgba(141, 255, 124, 0.6);
}

@keyframes breathe {
  0%, 100% { transform: scale(1); opacity: 0.5; }
  50% { transform: scale(1.08); opacity: 1; }
}

.mic-hint {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* 右栏 - 倒计时 */
.voice-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.countdown-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.countdown-bar-bg {
  width: 80%;
  height: 6px;
  background: #F0EDE8;
  border-radius: 3px;
  overflow: hidden;
}
.countdown-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #FFD84E, #F6C11A);
  border-radius: 3px;
  transition: width 0.5s ease;
}
.countdown-label {
  font-size: 10px;
  color: var(--text-secondary);
  font-weight: 500;
}
.countdown-number {
  font-size: 28px;
  font-weight: 300;
  color: var(--green);
  letter-spacing: -1px;
}

/* ===== 4. 统计栏 ===== */
.stats-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 16px 8px;
  border-radius: 32px;
  gap: 0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 0 4px;
  text-align: center;
}

.stat-divider {
  width: 1px;
  height: 60px;
  background: rgba(217, 207, 194, 0.25);
  align-self: center;
}

.stat-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  margin-bottom: 2px;
}

.stat-label {
  font-size: 10px;
  color: var(--text-secondary);
  font-weight: 500;
  white-space: nowrap;
}

.stat-value {
  font-size: 28px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -1px;
}

.stat-value .stat-slash {
  font-size: 16px;
  font-weight: 400;
  color: #D7D1CB;
}

.purple-text {
  color: #8B5BFF;
}
.blue-text {
  color: #4A9EFF;
}
.pink-text {
  color: #FF6B9D;
}

.stat-detail {
  font-size: 9px;
  color: var(--text-secondary);
  display: flex;
  gap: 4px;
}
.stat-base {
  color: var(--text-secondary);
}
.stat-bonus {
  color: var(--green);
  font-weight: 600;
}

/* 连击点 */
.combo-dots {
  display: flex;
  gap: 3px;
  margin: 2px 0;
}
.combo-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #E8E4DE;
}
.combo-dot.filled {
  background: #8B5BFF;
}
.combo-dot.half {
  background: linear-gradient(135deg, #FFD84E 50%, #8B5BFF 50%);
}

.stat-footnote {
  font-size: 8px;
  color: var(--text-light);
  white-space: nowrap;
}

/* ===== 5. 底部关卡 ===== */
.bottom-level {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  margin-top: 4px;
}

.level-left, .level-right {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 24px;
}

.level-score {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.5px;
}

.level-center {
  text-align: center;
}
.level-label {
  font-size: 10px;
  color: var(--text-secondary);
  font-weight: 500;
}
.level-number {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-primary);
}

.level-dots {
  display: flex;
  align-items: center;
  gap: 0;
  justify-content: center;
  margin-top: 4px;
}
.mini-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #E8E4DE;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mini-dot.done {
  background: var(--green);
}
.mini-line {
  width: 16px;
  height: 2px;
  background: #E8E4DE;
}
.mini-line.fill {
  background: var(--green);
}
.mini-dot.flag {
  background: transparent;
  border: 1.5px solid #D7D1CB;
}
</style>
