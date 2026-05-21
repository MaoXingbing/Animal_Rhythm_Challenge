<template>
  <div class="page-container result-page">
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
          <div class="result-title">挑战失败</div>
          <div class="result-subtitle">答对数量不足 6 个，挑战结束</div>
        </div>
        <div class="title-decoration right-deco">
          <svg viewBox="0 0 60 20" width="60" height="20">
            <ellipse cx="20" cy="12" rx="5" ry="7" fill="#FF6B9D" opacity="0.2"/>
            <ellipse cx="36" cy="8" rx="4" ry="6" fill="#B16BFF" opacity="0.25"/>
            <ellipse cx="52" cy="10" rx="6" ry="8" fill="#FF6B9D" opacity="0.3"/>
          </svg>
        </div>
      </div>

      <button class="btn-circle share-btn">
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
        <div class="score-col-value fail-value">1280</div>
        <div class="score-col-footnote">历史最高：3820</div>
      </div>
      <div class="score-col-divider"></div>
      <div class="score-col">
        <div class="score-col-label">答对数量</div>
        <div class="score-col-value fail-value">4 <span class="slash-gray">/ 8</span></div>
        <div class="score-col-footnote">&nbsp;</div>
      </div>
      <div class="score-col-divider"></div>
      <div class="score-col">
        <div class="score-col-label">最高连击</div>
        <div class="score-col-value dark-value">3</div>
        <div class="score-col-footnote">历史最高：12</div>
      </div>
      <div class="score-col-divider"></div>
      <div class="score-col">
        <div class="score-col-label">累计总分</div>
        <div class="score-col-value purple-grad">25680</div>
        <div class="score-col-footnote">历史最高：56890</div>
      </div>
    </div>

    <!-- ===== 3. 通关提示区域 ===== -->
    <div class="hint-bar card">
      <div class="hint-left">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="#FFB800">
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
        </svg>
        <span class="hint-text">再答对 <span class="hint-highlight">2</span> 个即可通关本关</span>
      </div>
      <div class="hint-progress">
        <div class="hint-dot done">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="hint-line done"></div>
        <div class="hint-dot done">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="hint-line done"></div>
        <div class="hint-dot done">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="hint-line done"></div>
        <div class="hint-dot done">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="hint-line"></div>
        <div class="hint-dot"></div>
        <div class="hint-line"></div>
        <div class="hint-dot"></div>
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
          <div class="result-animal-name">{{ animal.name }}</div>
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
          <button class="ad-btn ad-btn-red">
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
          <button class="ad-btn ad-btn-purple">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white">
              <polygon points="8,5 19,12 8,19"/>
            </svg>
            观看广告
          </button>
          <div class="ad-free-tag">免费</div>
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
import { useRouter } from 'vue-router'

const router = useRouter()

const resultAnimals = [
  { emoji: '🐱', name: '小猫', status: 'correct' },
  { emoji: '🐶', name: '小狗', status: 'correct' },
  { emoji: '🐰', name: '小兔', status: 'wrong' },
  { emoji: '🐤', name: '小鸡', status: 'correct' },
  { emoji: '🐼', name: '熊猫', status: 'correct' },
  { emoji: '🦌', name: '小鹿', status: 'wrong' },
  { emoji: '🦊', name: '狐狸', status: 'wrong' },
  { emoji: '🦔', name: '刺猬', status: 'correct' },
]

function goHome() {
  router.push('/')
}

function goGame() {
  router.push('/')
}
</script>

<style scoped>
/* ===== 页面 ===== */
.result-page {
  padding-top: 24px;
  gap: 16px;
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
  font-size: 32px;
  font-weight: 900;
  color: var(--text-primary);
  line-height: 1.2;
}
.result-subtitle {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
  white-space: nowrap;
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
  gap: 0;
}

.hint-dot {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #E8E4DE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.hint-dot.done {
  background: var(--green);
}

.hint-line {
  width: 16px;
  height: 2px;
  background: #E8E4DE;
}
.hint-line.done {
  background: var(--green);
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
</style>
