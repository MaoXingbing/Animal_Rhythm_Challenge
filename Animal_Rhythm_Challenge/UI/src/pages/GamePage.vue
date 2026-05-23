<template>
  <div class="page-container game-page">
    <!-- ===== 1. 顶部控制栏 ===== -->
    <div class="top-bar">
      <button class="btn-circle pause-btn" @click="pauseGame">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round">
          <rect x="6" y="4" width="4" height="16" rx="1" fill="#3A312B" stroke="none"/>
          <rect x="14" y="4" width="4" height="16" rx="1" fill="#3A312B" stroke="none"/>
        </svg>
      </button>

      <div class="level-progress">
        <div class="progress-track">
          <!-- 起点 -->
          <div class="progress-start">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3" fill="white"/>
              <circle cx="18" cy="16" r="3" fill="white"/>
            </svg>
          </div>
          
          <!-- 圆圈进度条 -->
          <div class="progress-pipe">
            <div
              v-for="(result, index) in animalResults"
              :key="index"
              class="progress-node"
              :class="{ correct: result === 'correct', wrong: result === 'wrong', active: index === activeIndex && gameState === 'playing' }"
            >
              <div v-if="result === 'correct'" class="node-icon correct-icon">✓</div>
              <div v-else-if="result === 'wrong'" class="node-icon wrong-icon">✗</div>
            </div>
          </div>
          
          <!-- 终点 -->
          <div class="progress-end">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 21V4h12l-2 5l2 5H4"/>
            </svg>
          </div>
        </div>
      </div>

      <button class="btn-circle volume-btn" @click="toggleAudio">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#3A312B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 5L6 9H2v6h4l5 4V5z"/>
          <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
          <line v-if="!audioEnabled" x1="1" y1="1" x2="23" y2="23"/>
        </svg>
      </button>
    </div>

    <!-- 关卡信息 -->
    <div class="level-info">
      <span class="level-badge">关卡 {{ currentLevel }}</span>
    </div>

    <!-- ===== 2. 动物九宫格 (2x4) ===== -->
    <div class="animal-grid">
      <!-- 准备提示 -->
      <div v-if="isPreparing" class="prepare-hint">
        <div class="hint-text">准备好了吗？</div>
        <div class="hint-subtext">仔细记住这些动物</div>
      </div>
      
      <!-- 动物卡片 -->
      <template v-else>
        <div
          v-for="(animal, index) in animals"
          :key="index"
          class="animal-card"
          :class="{ 
            revealed: revealedAnimals[index],
            highlighting: index === activeIndex && gameState === 'playing', 
            highlighted: index === activeIndex && gameState === 'playing', 
            correct: animalResults[index] === 'correct', 
            wrong: animalResults[index] === 'wrong' 
          }"
          :style="{ animationDelay: index * 0.3 + 's' }"
        >
          <div class="animal-emoji">{{ animal.emoji }}</div>
          <div v-if="index === activeIndex && gameState === 'playing'" class="glow-ring"></div>
          <div v-if="animalResults[index]" class="result-badge" :class="animalResults[index]">
            <svg v-if="animalResults[index] === 'correct'" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="white" stroke-width="3" stroke-linecap="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <svg v-else viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="white" stroke-width="3" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </div>
        </div>
      </template>
    </div>

    <!-- 底部操作区 -->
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
            <span class="target-emoji">{{ currentAnimal?.emoji || '🐾' }}</span>
          </div>
        </div>

        <!-- 中：语音识别按钮 -->
        <div class="voice-center">
          <div class="mic-button-wrap">
            <button class="mic-button" @click="handleMicClick" :disabled="!canInteract">
              <div class="mic-glow" :class="{ active: isRecording }"></div>
              <div class="mic-glow-2" :class="{ active: isRecording }"></div>
              <div class="mic-inner">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="white">
                  <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                  <path d="M19 10v2a7 7 0 01-14 0v-2" stroke="white" stroke-width="2" fill="none"/>
                  <line x1="12" y1="19" x2="12" y2="23" stroke="white" stroke-width="2"/>
                </svg>
              </div>
            </button>
          </div>
          <div class="mic-hint" :class="{ remind: shouldRemind }">{{ micHintText }}</div>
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
          <div class="countdown-number" :class="{ warning: countdownTime < 1 }">{{ countdownTime.toFixed(1) }}s</div>
        </div>
      </div>
    </div>

    <!-- 识别结果显示 -->
    <div v-if="recognizedText" class="recognized-text">
      <span class="recognized-label">识别结果：</span>
      <span class="recognized-value">{{ recognizedText }}</span>
    </div>

    <!-- 反馈弹窗 -->
    <div v-if="feedbackText" class="feedback-popup" :class="feedbackType">
      {{ feedbackText }}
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
        <div class="stat-value text-gradient-yellow">{{ currentScore }}</div>
        <div class="stat-detail"><span class="stat-base">基础 1000</span> <span class="stat-bonus">+{{ bonusScore }}</span></div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item">
        <div class="stat-icon lightning-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#8B5BFF">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <div class="stat-label">连击</div>
        <div class="stat-value purple-text">{{ combo }}</div>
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
        <div class="stat-value blue-text">{{ correctCount }} <span class="stat-slash">/ {{ totalRounds }}</span></div>
        <div class="stat-footnote">答对{{ passThreshold }}个即可通关</div>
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

    <!-- 暂停弹窗 -->
    <div v-if="showPauseModal" class="modal-overlay pause-overlay">
      <div class="modal-content pause-modal">
        <div class="pause-icon">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="#3A312B">
            <rect x="6" y="4" width="4" height="16" rx="1" fill="#3A312B"/>
            <rect x="14" y="4" width="4" height="16" rx="1" fill="#3A312B"/>
          </svg>
        </div>
        <div class="pause-title">游戏暂停</div>
        <div class="pause-subtitle">当前关卡：第 {{ currentLevel }} 关</div>
        
        <div class="pause-actions">
          <button class="pause-btn-option btn-resume" @click="resumeGame">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
              <polygon points="5,3 19,12 5,21"/>
            </svg>
            继续游戏
          </button>
          <button class="pause-btn-option btn-exit" @click="exitGame">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="white">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3" fill="currentColor"/>
              <circle cx="18" cy="16" r="3" fill="currentColor"/>
            </svg>
            退出游戏
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();

// 音频对象
let bgmAudio = null;
const audioEnabled = ref(true);
// 持续识别相关
let continuousRecognitionTimer = null;
const continuousRecognitionActive = ref(false);
const roundsStarted = ref(false); // 标记游戏回合是否正式开始
const showPauseModal = ref(false); // 暂停弹窗显示状态

// 游戏状态
const gameState = ref('countdown'); // countdown, playing, paused
const currentLevel = ref(1);
const currentScore = ref(0);
const totalScore = ref(0);
const combo = ref(0);
const maxCombo = ref(0);
const correctCount = ref(0);
const bonusScore = ref(0);
// 关卡配置
const totalRounds = 8;
const passThreshold = 6;
// 当前回合
const activeIndex = ref(0);
const completedRounds = ref(0);
const countdownValue = ref(3);
const countdownTime = ref(2);
const countdownPercent = ref(100);
const isRecording = ref(false);
const recognizedText = ref('');
const feedbackText = ref('');
const feedbackType = ref('');
// 动物数据
const ANIMALS = [
 { id: 1, name: '小猫', emoji: '🐱', pinyin: 'mao', keywords: ['猫', '喵', '猫咪', '小猫'] },
 { id: 2, name: '小狗', emoji: '🐶', pinyin: 'gou', keywords: ['狗', '汪', '狗狗', '小狗'] },
 { id: 3, name: '小兔', emoji: '🐰', pinyin: 'tuzi', keywords: ['兔子', '兔', '小白兔', '兔兔'] },
 { id: 4, name: '小鸡', emoji: '🐤', pinyin: 'ji', keywords: ['鸡', '公鸡', '小鸡', '母鸡'] },
 { id: 5, name: '熊猫', emoji: '🐼', pinyin: 'xiongmao', keywords: ['熊猫', '大熊猫', '熊猫宝宝'] },
 { id: 6, name: '小鹿', emoji: '🦌', pinyin: 'lu', keywords: ['鹿', '小鹿', '梅花鹿'] },
 { id: 7, name: '狐狸', emoji: '🦊', pinyin: 'huli', keywords: ['狐狸', '狐', '小狐狸'] },
 { id: 8, name: '刺猬', emoji: '🦔', pinyin: 'ciwei', keywords: ['刺猬', '小刺猬'] },
];
const animals = ref([]);
const animalResults = ref([]);
const revealedAnimals = ref([]);
// 音波动画
const waveHeights = ref(Array(24).fill(8));
let waveInterval = null;
let countdownTimer = null;
let gameTimer = null;
let revealTimers = [];
// 计算属性
const currentAnimal = computed(() => animals.value[activeIndex.value]);
const progressLineWidth = computed(() => {
 if (completedRounds.value <= 0)
 return 0;
 return Math.min(100, (completedRounds.value / totalRounds) * 100);
});
const isPreparing = computed(() => gameState.value === 'playing' && revealedAnimals.value.every(r => !r));
const canInteract = computed(() => gameState.value === 'playing');
const micHintText = computed(() => {
 if (gameState.value === 'countdown')
 return '准备开始...';
 if (continuousRecognitionActive.value)
 return '持续识别中...';
 if (isRecording.value)
 return '正在识别...';
 return '点击按钮 开始识别';
});
// 是否需要提醒玩家点击识别
const shouldRemind = computed(() => {
 // 游戏正在进行中（图片开始放大）且未开启持续识别
 return gameState.value === 'playing' && roundsStarted.value && !continuousRecognitionActive.value;
});
// 方法
function shuffle(arr) {
 const a = [...arr];
 for (let i = a.length - 1; i > 0; i--) {
 const j = Math.floor(Math.random() * (i + 1));
 [a[i], a[j]] = [a[j], a[i]];
 }
 return a;
}
function initAnimals() {
  // 重置游戏回合状态
  roundsStarted.value = false;
  
  // 根据关卡确定动物种类数量
  // 第1关: 2种动物, 第2关: 3种动物, ..., 最多8种动物
  const animalTypes = Math.min(2 + (currentLevel.value - 1), 8);
  
  // 随机选择指定数量的动物种类
  const selectedTypes = shuffle(ANIMALS).slice(0, animalTypes);
  
  // 生成8张卡片，每种动物均匀分布
  animals.value = [];
  const cardsPerType = Math.floor(totalRounds / animalTypes);
  const remainder = totalRounds % animalTypes;
  
  selectedTypes.forEach((animal, index) => {
    const count = index < remainder ? cardsPerType + 1 : cardsPerType;
    for (let i = 0; i < count; i++) {
      animals.value.push({ ...animal });
    }
  });
  
  // 打乱顺序
  animals.value = shuffle(animals.value);
  animalResults.value = Array(totalRounds).fill(null);
  revealedAnimals.value = Array(totalRounds).fill(false);
}
function startWave() {
 waveInterval = setInterval(() => {
 waveHeights.value = waveHeights.value.map(() => {
 const baseHeight = isRecording.value ? 12 : 6;
 return Math.floor(Math.random() * (isRecording.value ? 24 : 16)) + baseHeight;
 });
 }, 100);
}
function stopWave() {
 if (waveInterval) {
 clearInterval(waveInterval);
 waveInterval = null;
 }
}
function comboDotClass(i) {
 if (i <= combo.value)
 return 'filled';
 if (i === combo.value + 1 && combo.value > 0)
 return 'half';
 return '';
}
function showFeedback(text, type) {
 feedbackText.value = text;
 feedbackType.value = type;
 setTimeout(() => {
 feedbackText.value = '';
 }, 1500);
}
function startCountdown() {
 // 直接进入游戏状态
 gameState.value = 'playing';
 
 // 2.5秒后开始依次显示动物
 let revealIndex = 0;
 // 2.5秒后开始揭示
 const revealDelay = setTimeout(() => {
 const revealTimer = setInterval(() => {
 if (revealIndex < totalRounds) {
 revealedAnimals.value[revealIndex] = true;
 revealIndex++;
 } else {
 clearInterval(revealTimer);
 }
 }, 300); // 每0.3秒显示一个
 revealTimers.push(revealTimer);
 }, 2500); // 2.5秒后开始
 
 // 5秒后开始第一回合
 const startDelay = setTimeout(() => {
 // 确保所有动物都显示
 revealedAnimals.value = revealedAnimals.value.map(() => true);
 startRound();
 }, 5000);
 
 revealTimers.push(revealDelay);
 revealTimers.push(startDelay);
}
function startRound() {
 // 标记游戏回合正式开始
 if (!roundsStarted.value) {
 roundsStarted.value = true;
 }
 if (activeIndex.value >= totalRounds) {
 endLevel();
 return;
 }
 // 清除之前的定时器，防止多个定时器同时运行
 clearInterval(gameTimer);
 countdownTime.value = getRoundTime();
 countdownPercent.value = 100;
 recognizedText.value = '';
 const interval = 50;
 const totalTime = countdownTime.value * 1000;
 gameTimer = setInterval(() => {
 if (gameState.value !== 'playing')
 return;
 countdownTime.value -= interval / 1000;
 countdownPercent.value = (countdownTime.value / (totalTime / 1000)) * 100;
 if (countdownTime.value <= 0) {
 clearInterval(gameTimer);
 handleTimeout();
 }
 }, interval);
}
function getRoundTime() {
 // 每回合答题时间固定为0.3秒
 return 0.3;
}
function handleMicClick() {
 // 点击麦克风按钮，开始或停止持续识别
 if (continuousRecognitionActive.value) {
 // 已开启则停止
 stopContinuousRecognition();
 return;
 }
 // 游戏进行中，点击开始持续识别
 if (gameState.value === 'playing' && !continuousRecognitionActive.value) {
 startContinuousRecognition();
 }
}
function startContinuousRecognition() {
 continuousRecognitionActive.value = true;
 isRecording.value = true;
 
 // 持续识别循环
 continuousRecognitionTimer = setInterval(() => {
 if (gameState.value !== 'playing') return;
 
 // 模拟持续识别 - 随机检测到语音
 // 这里用随机模拟，实际中应该是真正的语音识别
 const detectionChance = Math.random();
 
 // 30%概率检测到语音
 if (detectionChance < 0.3) {
 // 模拟识别结果
 const possibleAnswers = currentAnimal.value?.keywords || [];
 const randomAnswer = possibleAnswers[Math.floor(Math.random() * possibleAnswers.length)] || '未知';
 
 // 70%概率识别正确（根据当前动物）
 const isCorrect = Math.random() > 0.3;
 
 if (!isCorrect) {
 // 随机选一个错误的动物名称
 const wrongAnimals = ANIMALS.filter(a => a.name !== currentAnimal.value?.name);
 if (wrongAnimals.length > 0) {
 const wrongAnimal = wrongAnimals[Math.floor(Math.random() * wrongAnimals.length)];
 recognizedText.value = wrongAnimal.keywords[0];
 } else {
 recognizedText.value = randomAnswer;
 }
 }
 else {
 recognizedText.value = randomAnswer;
 }
 
 // 检查答案
 checkAnswer(recognizedText.value);
 }
 }, 100); // 每100ms检测一次
}
function stopContinuousRecognition() {
 if (continuousRecognitionTimer) {
 clearInterval(continuousRecognitionTimer);
 continuousRecognitionTimer = null;
 }
 continuousRecognitionActive.value = false;
 isRecording.value = false;
}
function checkAnswer(text) {
 // 只有在游戏回合正式开始后才能答题
 if (gameState.value !== 'playing' || !roundsStarted.value)
 return;
 clearInterval(gameTimer);
 const correctKeywords = currentAnimal.value?.keywords || [];
 const isCorrect = correctKeywords.some(keyword => text.includes(keyword) || keyword.includes(text));
 if (isCorrect) {
 handleCorrect();
 }
 else {
 handleWrong(text);
 }
}
function handleCorrect() {
 combo.value++;
 maxCombo.value = Math.max(maxCombo.value, combo.value);
 correctCount.value++;
 currentScore.value += 100;
 // 连击加分
 const comboBonus = combo.value * 10;
 currentScore.value += comboBonus;
 // 时间加分（越快越多）
 const timeBonus = Math.floor(countdownTime.value * 50);
 currentScore.value += timeBonus;
 bonusScore.value = comboBonus + timeBonus;
 animalResults.value[activeIndex.value] = 'correct';
 showFeedback(`正确! +${100 + comboBonus + timeBonus}`, 'correct');
 nextRound();
}
function handleWrong(text) {
 combo.value = 0;
 animalResults.value[activeIndex.value] = 'wrong';
 showFeedback(`错误: ${text}`, 'wrong');
 nextRound();
}
function handleTimeout() {
 combo.value = 0;
 animalResults.value[activeIndex.value] = 'wrong';
 // 超时不显示任何提示，直接进入下一回合，保持节奏连贯
 nextRound();
}
function nextRound() {
 completedRounds.value++;
 activeIndex.value++;
 // 直接进入下一回合，无延迟，保持节奏连贯
 if (activeIndex.value >= totalRounds) {
 endLevel();
 }
 else {
 startRound();
 }
}
function endLevel() {
  totalScore.value += currentScore.value;
  const isPassed = correctCount.value >= passThreshold;
  if (isPassed) {
    totalScore.value += 300; // 通关奖励
    currentLevel.value++;
  }
  // 保存结果数据（供结果页面使用）
  const resultData = {
    currentLevel: currentLevel.value,
    currentScore: currentScore.value,
    totalScore: totalScore.value,
    correctCount: correctCount.value,
    maxCombo: maxCombo.value,
    totalRounds: totalRounds,
    passThreshold: passThreshold,
    isPassed: isPassed,
    resultAnimals: animals.value.map((animal, index) => ({
      emoji: animal.emoji,
      name: animal.name,
      status: animalResults.value[index]
    }))
  };
  localStorage.setItem('gameResult', JSON.stringify(resultData));
  
  // 保存历史数据
  saveData();
  // 停止持续识别
  stopContinuousRecognition();
  // 停止背景音乐
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio = null;
  }
  // 跳转到结果页面
  router.push('/result');
}
function pauseGame() {
 clearInterval(gameTimer);
 clearInterval(countdownTimer);
 stopContinuousRecognition();
 // 暂停背景音乐
 if (bgmAudio) {
 bgmAudio.pause();
 }
 gameState.value = 'paused';
 showPauseModal.value = true;
}

function resumeGame() {
 showPauseModal.value = false;
 gameState.value = 'playing';
 // 恢复背景音乐
 if (bgmAudio) {
 bgmAudio.play().catch(err => {
 console.log('恢复播放失败:', err);
 });
 }
 startRound();
}

function exitGame() {
 showPauseModal.value = false;
 router.push('/');
}
function toggleAudio() {
  audioEnabled.value = !audioEnabled.value
  if (bgmAudio) {
    if (audioEnabled.value) {
      bgmAudio.volume = 0.5
      bgmAudio.play().catch(err => {
        console.log('播放失败:', err)
      })
    } else {
      bgmAudio.volume = 0
    }
  }
}
function saveData() {
 try {
 const data = {
 bestScore: Math.max(currentScore.value, parseInt(localStorage.getItem('bestScore') || '0')),
 maxLevel: Math.max(currentLevel.value, parseInt(localStorage.getItem('maxLevel') || '1')),
 totalScore: totalScore.value
 };
 localStorage.setItem('gameData', JSON.stringify(data));
 localStorage.setItem('bestScore', data.bestScore.toString());
 localStorage.setItem('maxLevel', data.maxLevel.toString());
 }
 catch (e) {
 console.error('保存数据失败:', e);
 }
}
function loadData() {
 try {
 const data = localStorage.getItem('gameData');
 if (data) {
 const parsed = JSON.parse(data);
 totalScore.value = parsed.totalScore || 0;
 maxLevel.value = parsed.maxLevel || 1;
 }
 }
 catch (e) {
 // 使用默认值
 }
}
onMounted(() => {
 // 播放背景音乐
 bgmAudio = new Audio('/รอบกองเฟรนด์ - หมูหมากาไก่ Say The Word On Beat.mp3');
 bgmAudio.loop = true;
 bgmAudio.volume = 0.5;
 bgmAudio.play().catch(err => {
 console.log('音频播放失败:', err);
 });
 
 loadData();
 initAnimals();
 startWave();
 startCountdown();
});
onUnmounted(() => {
 stopWave();
 clearInterval(countdownTimer);
 clearInterval(gameTimer);
 clearInterval(continuousRecognitionTimer);
 revealTimers.forEach(t => {
 clearInterval(t);
 clearTimeout(t);
 });
 revealTimers = [];
 // 停止背景音乐
 if (bgmAudio) {
 bgmAudio.pause();
 bgmAudio = null;
 }
});
</script>

<style scoped>
/* ===== 页面容器 ===== */
.game-page {
  padding-top: 16px;
  gap: 12px;
}

/* ===== 1. 顶部控制栏 ===== */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
}

.btn-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: white;
  border: none;
  box-shadow: 0 4px 12px rgba(217, 207, 194, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.btn-circle:active {
  transform: scale(0.95);
}

/* 关卡进度条 */
.level-progress {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 0 16px;
}

.progress-track {
  display: flex;
  align-items: center;
  gap: 0;
}

.progress-start {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--green);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 12px rgba(69, 211, 107, 0.5);
  flex-shrink: 0;
}

.progress-pipe {
  display: flex;
  align-items: center;
  flex: 1;
  overflow: hidden;
}



.progress-node {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #D7D1CB;
  border: 3px solid #E8E4DE;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin: 0 4px;
  transition: all 0.3s ease;
  position: relative;
}

.progress-node.correct {
  background: var(--green);
  border-color: var(--green);
  box-shadow: 0 0 12px rgba(69, 211, 107, 0.5);
}

.progress-node.wrong {
  background: var(--red-start);
  border-color: var(--red-start);
  box-shadow: 0 0 12px rgba(255, 106, 106, 0.5);
}

.progress-node.active {
  transform: scale(1.2);
  border-color: var(--purple-start);
  box-shadow: 0 0 16px rgba(177, 107, 255, 0.6);
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1.2); }
  50% { transform: scale(1.3); }
}

.node-icon {
  font-size: 12px;
  font-weight: bold;
  color: white;
}

.progress-end {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: white;
  border: 3px solid #D7D1CB;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.progress-end.completed {
  border-color: var(--yellow);
  box-shadow: 0 0 12px rgba(246, 193, 26, 0.5);
}

/* 关卡信息 */
.level-info {
  text-align: center;
  padding: 4px 0;
}

.level-badge {
  display: inline-block;
  padding: 6px 20px;
  background: rgba(255, 216, 78, 0.15);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: #E65100;
}

/* ===== 2. 动物九宫格 ===== */
.animal-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 0 8px;
  min-height: 200px;
  align-items: center;
  justify-items: center;
}

/* 准备提示样式 */
.prepare-hint {
  grid-column: 1 / -1;
  text-align: center;
  animation: pulse-scale 1.2s ease-in-out infinite;
}

.hint-text {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
  background: linear-gradient(135deg, var(--purple-start), var(--btn-yellow-end));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hint-subtext {
  font-size: 16px;
  color: var(--text-secondary);
  animation: fade-pulse 1.2s ease-in-out infinite;
}

@keyframes pulse-scale {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.08);
    opacity: 0.85;
  }
}

@keyframes fade-pulse {
  0%, 100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}

.animal-card {
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
  box-shadow: 0 6px 16px rgba(217, 207, 194, 0.1);
  border: 2px solid transparent;
  aspect-ratio: 1;
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 0.3s ease, transform 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  position: relative;
  overflow: hidden;
}

.animal-card.revealed {
  opacity: 1;
  transform: scale(1);
}

.animal-card.highlighted {
  animation: card-pulse 0.8s ease-in-out infinite;
  border-color: var(--green-glow);
  box-shadow: 0 0 30px rgba(168, 255, 140, 0.4), 0 0 60px rgba(168, 255, 140, 0.15), 0 6px 16px rgba(217, 207, 194, 0.1);
  background: radial-gradient(ellipse at center, rgba(168, 255, 140, 0.15), rgba(255, 255, 255, 0.85) 70%);
}

@keyframes card-pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.4);
  }
}

.animal-card.correct {
  border-color: var(--green);
  background: rgba(168, 255, 140, 0.1);
}

.animal-card.wrong {
  border-color: #FF6A6A;
  background: rgba(255, 106, 106, 0.1);
}

.animal-emoji {
  font-size: 52px;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.05));
}

.animal-name {
  font-size: 11px;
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

.result-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 22px;
  height: 22px;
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

@keyframes glowPulse {
  0%, 100% { opacity: 0.6; border-color: rgba(168, 255, 140, 0.6); }
  50% { opacity: 1; border-color: rgba(168, 255, 140, 1); }
}

/* 倒计时覆盖层 */
.countdown-overlay {
  position: fixed;
  inset: 0;
  background: rgba(248, 244, 238, 0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.countdown-number {
  font-size: 120px;
  font-weight: 900;
  color: var(--green);
  animation: countdownScale 1s ease-out;
}

.countdown-text {
  font-size: 20px;
  color: var(--text-secondary);
  margin-top: 16px;
}

@keyframes countdownScale {
  0% { transform: scale(1.5); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

/* ===== 3. 语音区域 ===== */
.voice-area {
  padding: 16px;
  display: flex;
  flex-direction: column;
  border-radius: 36px;
}

/* 音波条 */
.wave-bar {
  display: flex;
  align-items: center;
  gap: 8px;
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
  gap: 2px;
  height: 100%;
}

.wave-line {
  flex: 1;
  background: linear-gradient(to top, #73E66F, #45D36B);
  border-radius: 2px;
  opacity: 0.6;
  min-height: 4px;
  transition: height 0.1s ease;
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
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
}

.target-preview {
  width: 60px;
  height: 60px;
  border-radius: 18px;
  background: rgba(255,255,255,0.6);
  border: 1px solid rgba(217, 207, 194, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.target-emoji {
  font-size: 34px;
  filter: grayscale(0.2);
  opacity: 0.8;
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
  width: 110px;
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mic-button {
  width: 95px;
  height: 95px;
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

.mic-button:active:not(:disabled) {
  transform: scale(0.95);
}

.mic-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
  inset: -10px;
  border-radius: 50%;
  border: 2px solid rgba(141, 255, 124, 0.3);
  animation: breathe 2s ease-in-out infinite;
}

.mic-glow-2 {
  position: absolute;
  inset: -22px;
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
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
  transition: all 0.3s ease;
}
.mic-hint.remind {
  color: #FF4B4B;
  font-weight: 700;
  animation: remind-pulse 0.8s ease-in-out infinite;
}
@keyframes remind-pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}

/* 右栏 - 倒计时 */
.voice-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.countdown-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.countdown-bar-bg {
  width: 80%;
  height: 5px;
  background: #F0EDE8;
  border-radius: 3px;
  overflow: hidden;
}

.countdown-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #FFD84E, #F6C11A);
  border-radius: 3px;
  transition: width 0.05s linear;
}

.countdown-label {
  font-size: 9px;
  color: var(--text-secondary);
  font-weight: 500;
}

.countdown-number {
  font-size: 26px;
  font-weight: 300;
  color: var(--green);
  letter-spacing: -1px;
}

.countdown-number.warning {
  color: #FF4B4B;
}

/* 识别结果显示 */
.recognized-text {
  text-align: center;
  padding: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.recognized-label {
  color: var(--text-light);
}

.recognized-value {
  font-weight: 600;
  color: var(--green);
}

/* 反馈弹窗 */
.feedback-popup {
  position: fixed;
  top: 30%;
  left: 50%;
  transform: translateX(-50%);
  padding: 16px 32px;
  border-radius: 24px;
  font-size: 28px;
  font-weight: 800;
  animation: feedbackPopup 1.5s ease-out forwards;
  z-index: 100;
}

.feedback-popup.correct {
  background: rgba(76, 175, 80, 0.95);
  color: white;
}

.feedback-popup.wrong {
  background: rgba(244, 67, 54, 0.95);
  color: white;
}

@keyframes feedbackPopup {
  0% { transform: translateX(-50%) scale(0.5); opacity: 0; }
  20% { transform: translateX(-50%) scale(1.1); opacity: 1; }
  80% { transform: translateX(-50%) translateY(-20px) scale(1); opacity: 1; }
  100% { transform: translateX(-50%) translateY(-40px) scale(1); opacity: 0; }
}

/* ===== 4. 统计栏 ===== */
.stats-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 14px 6px;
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
  height: 56px;
  background: rgba(217, 207, 194, 0.25);
  align-self: center;
}

.stat-icon {
  width: 26px;
  height: 26px;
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
  font-size: 26px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -1px;
}

.stat-value .stat-slash {
  font-size: 14px;
  font-weight: 400;
  color: #D7D1CB;
}

.text-gradient-yellow {
  background: linear-gradient(135deg, #FFD84E, #F6C11A);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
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
  font-size: 8px;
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
  width: 7px;
  height: 7px;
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

/* ===== 暂停弹窗 ===== */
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
  max-width: 400px;
  background: white;
  border-radius: 36px;
  padding: 40px 32px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.pause-overlay {
  backdrop-filter: blur(8px);
}

.pause-modal {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.pause-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #F8F4EE, #E8E4DE);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.pause-title {
  font-size: 28px;
  font-weight: 800;
  color: var(--text-primary);
}

.pause-subtitle {
  font-size: 13px;
  color: var(--text-secondary);
}

.pause-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  margin-top: 8px;
}

.pause-btn-option {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 52px;
  border-radius: 26px;
  border: none;
  font-size: 16px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.15s ease, box-shadow 0.2s ease;
}

.pause-btn-option:active {
  transform: scale(0.97);
}

.btn-resume {
  background: linear-gradient(135deg, #45D36B, #29D7B8);
  box-shadow: 0 4px 16px rgba(69, 211, 107, 0.3);
}

.btn-exit {
  background: linear-gradient(135deg, #FF6A6A, #FF4B4B);
  box-shadow: 0 4px 16px rgba(255, 74, 74, 0.3);
}

.btn-resume:hover,
.btn-resume:focus {
  box-shadow: 0 6px 20px rgba(69, 211, 107, 0.4);
}

.btn-exit:hover,
.btn-exit:focus {
  box-shadow: 0 6px 20px rgba(255, 74, 74, 0.4);
}
</style>