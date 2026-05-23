<template>
  <div class="page-container result-page">
    <!-- 背景星星装饰 -->
    <div class="bg-decor">
      <div v-for="i in 20" :key="i" class="star" :style="getStarStyle(i)"></div>
    </div>

    <!-- ===== 1. 顶部标题区 ===== -->
    <div class="result-header">
      <button class="btn-circle home-btn" @click="goHome">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 12l9-9 9 9"/>
          <path d="M5 10v10a1 1 0 001 1h3a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h3a1 1 0 001-1V10"/>
        </svg>
      </button>

      <div class="result-title-area">
        <div class="title-decoration left-deco">
          <svg viewBox="0 0 60 20" width="60" height="20">
            <ellipse cx="8" cy="10" rx="6" ry="8" fill="#FF6B9D" opacity="0.3"/>
            <ellipse cx="24" cy="8" rx="4" ry="6" fill="#B16BFF" opacity="0.25"/>
            <ellipse cx="40" cy="12" rx="5" ry="7" fill="#FF6B9D" opacity="0.2"/>
          </svg>
        </div>
        <div class="title-center">
          <div class="result-title" :class="{ passed: isPassed }">{{ resultTitle }}</div>
        </div>
        <div class="title-decoration right-deco">
          <svg viewBox="0 0 60 20" width="60" height="20">
            <ellipse cx="20" cy="12" rx="5" ry="7" fill="#FF6B9D" opacity="0.2"/>
            <ellipse cx="36" cy="8" rx="4" ry="6" fill="#B16BFF" opacity="0.25"/>
            <ellipse cx="52" cy="10" rx="6" ry="8" fill="#FF6B9D" opacity="0.3"/>
          </svg>
        </div>
      </div>

      <button class="btn-circle share-btn" @click="handleShare">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="18" cy="5" r="3"/>
          <circle cx="6" cy="12" r="3"/>
          <circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
      </button>
    </div>

    <!-- ===== 2. 成绩统计卡片 ===== -->
    <div class="score-card card">
      <div class="score-col">
        <div class="score-col-label">本关得分</div>
        <div class="score-col-value" :class="isPassed ? 'passed-value' : 'fail-value'">{{ currentScore }}</div>
        <div class="score-col-footnote">历史最高：{{ bestScore }}</div>
      </div>
      <div class="score-col-divider"></div>
      <div class="score-col">
        <div class="score-col-label">答对数量</div>
        <div class="score-col-value" :class="isPassed ? 'passed-value' : 'fail-value'">{{ correctCount }} <span class="slash-gray">/ {{ totalRounds }}</span></div>
        <div class="score-col-footnote">&nbsp;</div>
      </div>
      <div class="score-col-divider"></div>
      <div class="score-col">
        <div class="score-col-label">最高连击</div>
        <div class="score-col-value dark-value">{{ maxCombo }}</div>
        <div class="score-col-footnote">历史最高：{{ maxLevel }}</div>
      </div>
      <div class="score-col-divider"></div>
      <div class="score-col">
        <div class="score-col-label">累计总分</div>
        <div class="score-col-value purple-grad">{{ totalScore }}</div>
        <div class="score-col-footnote">历史最高：{{ bestScore }}</div>
      </div>
    </div>

    <!-- ===== 3. 通关提示区域 ===== -->
    <div class="hint-bar card">
      <div class="hint-left">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="#FFB800">
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
        </svg>
        <span class="hint-text" v-html="hintText"></span>
      </div>
      <div class="hint-progress">
        <div
          v-for="(animal, index) in resultAnimals"
          :key="index"
          class="hint-dot"
          :class="{ correct: animal.status === 'correct', wrong: animal.status === 'wrong' }"
        >
          <svg v-if="animal.status === 'correct'" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <svg v-else-if="animal.status === 'wrong'" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- ===== 4. 本关答题结果 ===== -->
    <div class="result-section">
      <div class="section-title-wrap">
        <svg viewBox="0 0 40 16" width="40" height="16">
          <ellipse cx="8" cy="8" rx="6" ry="6" fill="#FF6B9D" opacity="0.25"/>
          <ellipse cx="22" cy="6" rx="4" ry="5" fill="#B16BFF" opacity="0.2"/>
          <ellipse cx="34" cy="9" rx="5" ry="5" fill="#FF6B9D" opacity="0.2"/>
        </svg>
        <span class="section-title">本关答题结果</span>
        <svg viewBox="0 0 40 16" width="40" height="16">
          <ellipse cx="6" cy="9" rx="5" ry="5" fill="#FF6B9D" opacity="0.2"/>
          <ellipse cx="18" cy="6" rx="4" ry="5" fill="#B16BFF" opacity="0.2"/>
          <ellipse cx="32" cy="8" rx="6" ry="6" fill="#FF6B9D" opacity="0.25"/>
        </svg>
      </div>

      <div class="result-grid">
        <div
          v-for="(animal, index) in resultAnimals"
          :key="index"
          class="result-animal-card"
          :class="{ correct: animal.status === 'correct', wrong: animal.status === 'wrong' }"
        >
          <div class="result-animal-emoji">{{ animal.emoji }}</div>
          <div class="result-badge" :class="animal.status">
            <svg v-if="animal.status === 'correct'" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="white" stroke-width="3" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 5. 广告功能区域 ===== -->
    <div class="ad-section">
      <div class="ad-card ad-card-pink">
        <div class="ad-card-header">
          <div class="ad-icon-wrap">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#FF4B4B" stroke-width="2.5" stroke-linecap="round">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="3" fill="#FF4B4B"/>
              <line x1="12" y1="2" x2="12" y2="6"/>
              <line x1="12" y1="18" x2="12" y2="22"/>
              <line x1="2" y1="12" x2="6" y2="12"/>
              <line x1="18" y1="12" x2="22" y2="12"/>
            </svg>
          </div>
          <div class="ad-card-title">查看错误解析</div>
        </div>
        <div class="ad-card-subtitle">观看广告解锁详细解析</div>
        <div class="ad-card-btn-wrap">
          <button class="ad-btn ad-btn-red" @click="showErrorAnalysis">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white">
              <polygon points="8,5 19,12 8,19"/>
            </svg>
            观看广告
          </button>
          <div class="ad-free-tag">免费</div>
        </div>
      </div>

      <div class="ad-card ad-card-purple">
        <div class="ad-card-header">
          <div class="ad-icon-wrap purple-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="#8B5BFF">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>
          <div class="ad-card-title">查看排名</div>
        </div>
        <div class="ad-card-subtitle">观看广告查看好友排名</div>
        <div class="ad-card-btn-wrap">
          <button class="ad-btn ad-btn-purple" @click="showRanking">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white">
              <polygon points="8,5 19,12 8,19"/>
            </svg>
            观看广告
          </button>
          <div class="ad-free-tag">免费</div>
        </div>
      </div>
    </div>

    <!-- 错误解析弹窗 -->
    <div v-if="showErrorModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content error-modal" @click.stop>
        <button class="modal-close" @click="closeModals">×</button>
        <div class="modal-title">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#FF4B4B">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="3" fill="#FF4B4B"/>
            <line x1="12" y1="2" x2="12" y2="6" stroke="#FF4B4B" stroke-width="2"/>
            <line x1="12" y1="18" x2="12" y2="22" stroke="#FF4B4B" stroke-width="2"/>
            <line x1="2" y1="12" x2="6" y2="12" stroke="#FF4B4B" stroke-width="2"/>
            <line x1="18" y1="12" x2="22" y2="12" stroke="#FF4B4B" stroke-width="2"/>
          </svg>
          错误解析
        </div>
        <div class="error-list">
          <div v-for="(animal, index) in resultAnimals" :key="index" class="error-item" :class="{ correct: animal.status === 'correct', wrong: animal.status === 'wrong' }">
            <div class="error-emoji">{{ animal.emoji }}</div>
            <div class="error-info">
              <div class="error-name">{{ animal.name }}</div>
              <div v-if="animal.status === 'wrong'" class="error-tip">💡 提示：可以尝试说 "{{ animal.name }}" 的其他称呼</div>
            </div>
            <div class="error-status">
              <svg v-if="animal.status === 'correct'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#45D36B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#FF4B4B" stroke-width="3" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 排名弹窗 -->
    <div v-if="showRankModal" class="modal-overlay" @click="closeModals">
      <div class="modal-content rank-modal" @click.stop>
        <button class="modal-close" @click="closeModals">×</button>
        <div class="modal-title">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#FFB800">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
          </svg>
          排行榜
        </div>
        <div class="rank-list">
          <div v-for="(item, index) in rankList" :key="index" class="rank-item" :class="{ 'current-player': item.isCurrent }">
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

    <!-- 广告倒计时弹窗 -->
    <div v-if="showAdModal" class="modal-overlay ad-overlay">
      <div class="modal-content ad-modal" @click.stop>
        <div class="ad-countdown-wrap">
          <div class="ad-countdown-circle">
            <div class="ad-countdown-number">{{ adCountdown }}</div>
          </div>
          <div class="ad-countdown-text">广告即将开始</div>
        </div>
      </div>
    </div>

    <!-- ===== 6. 底部操作按钮 ===== -->
    <div class="bottom-actions">
      <button class="bottom-btn btn-white" @click="goHome">返回首页</button>
      <button class="bottom-btn btn-yellow" @click="goGame">再来一局</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 游戏结果数据
const currentLevel = ref(1)
const currentScore = ref(0)
const totalScore = ref(0)
const correctCount = ref(0)
const maxCombo = ref(0)
const totalRounds = ref(8)
const passThreshold = ref(6)
const resultAnimals = ref([])
const bestScore = ref(0)
const maxLevel = ref(1)

// 弹窗状态
const showErrorModal = ref(false)
const showRankModal = ref(false)
const isAdWatching = ref(false)

// 广告倒计时
const showAdModal = ref(false)
const adCountdown = ref(3)
const adTarget = ref('') // 'error' 或 'rank'

// 计算是否通关
const isPassed = computed(() => correctCount.value >= passThreshold.value)

// 剩余需要答对的数量
const remainingCorrect = computed(() => {
  return Math.max(0, passThreshold.value - correctCount.value)
})

// 结果标题和副标题
const resultTitle = computed(() => isPassed.value ? '挑战成功' : '挑战失败')
const resultSubtitle = computed(() => {
  if (isPassed.value) {
    return `恭喜通关第 ${currentLevel.value} 关`
  }
  return `答对数量不足 ${passThreshold.value} 个，挑战结束`
})

// 获取星星样式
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

// 分享功能（预留）
function handleShare() {
  alert('分享功能开发中...')
}

// 查看错误解析
function showErrorAnalysis() {
  // 显示广告倒计时
  startAdCountdown('error')
}

// 查看排名
function showRanking() {
  // 显示广告倒计时
  startAdCountdown('rank')
}

// ===== 广告接口 - 开放给外部使用 =====
// 判断是否有真实广告
function checkHasRealAd(target) {
  // 检查广告配置文件，判断是否有真实广告
  // 当前默认返回 false（没有真实广告）
  // 当您添加真实广告后，修改 ad-manager.js 中的配置即可
  return false
}

// 广告倒计时开始
function startAdCountdown(target) {
  // 检查是否有真实广告
  if (checkHasRealAd(target)) {
    // 有真实广告，直接播放
    playRealAd(target)
  } else {
    // 没有真实广告，显示3-2-1倒计时模拟
    adTarget.value = target
    adCountdown.value = 3
    showAdModal.value = true
    
    // 3-2-1 倒计时
    const countdownTimer = setInterval(() => {
      adCountdown.value--
      if (adCountdown.value <= 0) {
        clearInterval(countdownTimer)
        // 广告倒计时结束，调用广告完成回调
        onAdComplete(target)
      }
    }, 1000)
  }
}

// 播放真实广告（预留接口）
function playRealAd(target) {
  // 这里调用真实的广告SDK
  // 例如：adManager.playAd(target, { onComplete, onSkip, onError })
  console.log(`播放真实广告: ${target}`)
  
  // 模拟真实广告播放（实际项目中替换为真实SDK调用）
  setTimeout(() => {
    onAdComplete(target)
  }, 3000) // 模拟3秒广告
}

// 广告完成回调 - 这里可以替换为真实的广告SDK回调
function onAdComplete(target) {
  showAdModal.value = false
  // 根据目标打开对应的弹窗
  if (target === 'error') {
    showErrorModal.value = true
  } else if (target === 'rank') {
    showRankModal.value = true
  }
}

// 跳过广告（预留接口）
function skipAd() {
  showAdModal.value = false
}

// 广告错误处理（预留接口）
function onAdError(error) {
  console.error('广告播放失败:', error)
  showAdModal.value = false
  // 广告失败后的处理，可以选择直接打开内容或显示错误提示
}

// 关闭弹窗
function closeModals() {
  showErrorModal.value = false
  showRankModal.value = false
}

// 获取错误的动物列表
const wrongAnimals = computed(() => {
  return resultAnimals.value.filter(animal => animal.status === 'wrong')
})

// 模拟排名数据
const rankList = computed(() => {
  const currentRank = {
    avatar: '🎮',
    name: '我',
    score: totalScore.value,
    level: currentLevel.value,
    isCurrent: true
  }
  
  const mockRanks = [
    { avatar: '🥇', name: '小明', score: 56890, level: 15 },
    { avatar: '🥈', name: '小红', score: 42350, level: 12 },
    { avatar: '🥉', name: '小华', score: 38720, level: 11 },
    { avatar: '4', name: '玩家4', score: 29650, level: 9 },
    { avatar: '5', name: '玩家5', score: 25680, level: 8 },
  ]
  
  // 将当前玩家插入到合适的位置
  const allRanks = [...mockRanks, currentRank].sort((a, b) => b.score - a.score)
  return allRanks
})

function goHome() {
  router.push('/')
}

function goGame() {
  // 重新开始游戏，跳转到游戏页面
  router.push('/game')
}

// 加载游戏数据
function loadGameData() {
  try {
    const data = localStorage.getItem('gameResult')
    if (data) {
      const parsed = JSON.parse(data)
      currentLevel.value = parsed.currentLevel || 1
      currentScore.value = parsed.currentScore || 0
      totalScore.value = parsed.totalScore || 0
      correctCount.value = parsed.correctCount || 0
      maxCombo.value = parsed.maxCombo || 0
      totalRounds.value = parsed.totalRounds || 8
      passThreshold.value = parsed.passThreshold || 6
      resultAnimals.value = parsed.resultAnimals || []
      // 清除临时数据
      localStorage.removeItem('gameResult')
    }
    
    // 加载历史数据
    const historyData = localStorage.getItem('gameData')
    if (historyData) {
      const parsed = JSON.parse(historyData)
      bestScore.value = parsed.bestScore || 0
      maxLevel.value = parsed.maxLevel || 1
    }
  } catch (e) {
    console.error('加载数据失败:', e)
  }
}

// 生成提示文本
const hintText = computed(() => {
  if (isPassed.value) {
    return '已通关，继续挑战下一关！'
  }
  return `再答对 <span class="hint-highlight">${remainingCorrect.value}</span> 个即可通关本关`
})

onMounted(() => {
  loadGameData()
  // 如果没有数据，返回首页
  if (resultAnimals.value.length === 0) {
    setTimeout(() => {
      router.push('/')
    }, 100)
  }
})
</script>

<style scoped>
/* ===== 页面 ===== */
.result-page {
  padding-top: 24px;
  gap: 16px;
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

/* ===== 1. 顶部标题区 ===== */
.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.result-title-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.title-center {
  text-align: center;
}
.result-title {
  font-size: 24px;
  font-weight: 900;
  color: var(--text-primary);
  line-height: 1.2;
}
.result-title.passed {
  background: linear-gradient(135deg, #45D36B, #29D7B8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.result-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
  white-space: nowrap;
  background: none;
  -webkit-background-clip: text;
  -webkit-text-fill-color: inherit;
}

.title-decoration {
  display: flex;
  align-items: center;
}

/* ===== 2. 成绩统计卡片 ===== */
.score-card {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 20px 12px;
  border-radius: 32px;
  gap: 0;
}

.score-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}

.score-col-divider {
  width: 1px;
  height: 50px;
  background: rgba(217, 207, 194, 0.25);
  align-self: center;
}

.score-col-label {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
}

.score-col-value {
  font-size: 28px;
  font-weight: 900;
  letter-spacing: -1px;
  line-height: 1.1;
}

.fail-value {
  color: #FF4B4B;
}
.passed-value {
  background: linear-gradient(135deg, #45D36B, #29D7B8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.slash-gray {
  font-size: 16px;
  font-weight: 400;
  color: #D7D1CB;
}

.dark-value {
  color: #4A423C;
}

.purple-grad {
  background: linear-gradient(135deg, #B16BFF, #8B5BFF);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.score-col-footnote {
  font-size: 9px;
  color: var(--text-light);
}

/* ===== 3. 通关提示 ===== */
.hint-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-radius: 28px;
  gap: 12px;
}

.hint-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hint-text {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 600;
  white-space: nowrap;
}

.hint-highlight {
  color: #FF4B4B;
  font-weight: 900;
  font-size: 16px;
}

.hint-progress {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hint-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #E8E4DE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.hint-dot.correct {
  background: var(--green);
}
.hint-dot.wrong {
  background: #FF4B4B;
}

/* ===== 4. 答题结果区域 ===== */
.result-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.section-title-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.section-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.result-animal-card {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 24px;
  box-shadow: 0 4px 12px rgba(217, 207, 194, 0.08);
  border: 2.5px solid transparent;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  position: relative;
  transition: all 0.3s ease;
}

.result-animal-card.correct {
  border-color: var(--green);
  box-shadow: 0 0 12px rgba(69, 211, 107, 0.1), 0 4px 12px rgba(217, 207, 194, 0.08);
}
.result-animal-card.wrong {
  border-color: #FF6A6A;
  box-shadow: 0 0 12px rgba(255, 74, 74, 0.08), 0 4px 12px rgba(217, 207, 194, 0.08);
}

.result-animal-emoji {
  font-size: 44px;
  line-height: 1;
}

.result-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
}
.result-badge.correct {
  background: var(--green);
}
.result-badge.wrong {
  background: #FF4B4B;
}

.result-animal-name {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
}

/* ===== 5. 广告功能区域 ===== */
.ad-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.ad-card {
  border-radius: 28px;
  padding: 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
  border: 1px solid rgba(255,255,255,0.6);
}

.ad-card-pink {
  background: linear-gradient(160deg, rgba(255,255,255,0.95), rgba(255, 200, 210, 0.2));
  box-shadow: 0 6px 16px rgba(255, 74, 74, 0.06);
}

.ad-card-purple {
  background: linear-gradient(160deg, rgba(255,255,255,0.95), rgba(200, 180, 255, 0.15));
  box-shadow: 0 6px 16px rgba(139, 91, 255, 0.06);
}

.ad-card-header {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ad-icon-wrap {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 74, 74, 0.08);
}
.purple-icon {
  background: rgba(139, 91, 255, 0.08);
}
.ad-card-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary);
}
.ad-card-subtitle {
  font-size: 9px;
  color: var(--text-secondary);
  line-height: 1.2;
}

.ad-card-btn-wrap {
  position: relative;
  display: inline-flex;
  margin-top: 4px;
}

.ad-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 16px;
  border: none;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.15s ease;
}
.ad-btn:active {
  transform: scale(0.95);
}
.ad-btn-red {
  background: linear-gradient(135deg, #FF6A6A, #FF4B4B);
  box-shadow: 0 3px 10px rgba(255, 74, 74, 0.25);
}
.ad-btn-purple {
  background: linear-gradient(135deg, #B16BFF, #8B5BFF);
  box-shadow: 0 3px 10px rgba(139, 91, 255, 0.25);
}

.ad-free-tag {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #FF4B4B;
  color: white;
  font-size: 8px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 8px;
  line-height: 1.4;
}

/* ===== 广告倒计时弹窗 ===== */
.ad-overlay {
  background: rgba(0, 0, 0, 0.8);
}

.ad-modal {
  width: 200px;
  height: 200px;
  border-radius: 24px;
  background: linear-gradient(135deg, #FF6B9D, #B16BFF);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ad-modal-appear 0.3s ease-out;
}

@keyframes ad-modal-appear {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.ad-countdown-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.ad-countdown-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: circle-pulse 1s ease-in-out infinite;
}

@keyframes circle-pulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 0 15px rgba(255, 255, 255, 0);
  }
}

.ad-countdown-number {
  font-size: 48px;
  font-weight: 900;
  color: white;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  animation: number-pop 1s ease-out;
}

@keyframes number-pop {
  0% {
    transform: scale(1.5);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.ad-countdown-text {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

/* ===== 6. 底部操作按钮 ===== */
.bottom-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 4px;
  padding-bottom: 20px;
}

.bottom-btn {
  height: 56px;
  font-size: 17px;
  border-radius: 28px;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.15s ease;
}
.bottom-btn:active {
  transform: scale(0.97);
}

/* ===== 弹窗样式 ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  width: 85%;
  max-width: 600px;
  background: white;
  border-radius: 36px;
  padding: 32px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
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
  transition: background 0.2s ease;
}

.modal-close:hover {
  background: rgba(0, 0, 0, 0.1);
}

.modal-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* 错误解析弹窗 */
.error-modal {
  max-width: 500px;
}

.error-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.error-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: rgba(255, 74, 74, 0.05);
  border-radius: 16px;
  border: 1px solid rgba(255, 74, 74, 0.1);
}

.error-emoji {
  font-size: 36px;
  flex-shrink: 0;
}

.error-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.error-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
}

.error-tip {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.4;
}

.error-status {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.no-errors {
  text-align: center;
  padding: 40px 20px;
}

.no-errors-icon {
  font-size: 64px;
  margin-bottom: 16px;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.no-errors-text {
  font-size: 18px;
  font-weight: 700;
  color: var(--green);
}

/* 排名弹窗 */
.rank-modal {
  max-width: 500px;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(248, 244, 238, 0.5);
  border-radius: 20px;
  transition: all 0.2s ease;
}

.rank-item.current-player {
  background: rgba(255, 216, 78, 0.15);
  border: 2px solid rgba(255, 216, 78, 0.3);
  box-shadow: 0 4px 12px rgba(255, 216, 78, 0.1);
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
  flex-shrink: 0;
}

.rank-num.gold {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  color: white;
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.3);
}

.rank-num.silver {
  background: linear-gradient(135deg, #C0C0C0, #A8A8A8);
  color: white;
  box-shadow: 0 2px 8px rgba(192, 192, 192, 0.3);
}

.rank-num.bronze {
  background: linear-gradient(135deg, #CD7F32, #B87333);
  color: white;
  box-shadow: 0 2px 8px rgba(205, 127, 50, 0.3);
}

.rank-avatar {
  font-size: 32px;
  flex-shrink: 0;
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
  flex-shrink: 0;
}
</style>
