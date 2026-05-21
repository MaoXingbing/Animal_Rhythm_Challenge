// ============================================================
// 动物节奏大挑战 - WeChat Mini Game
// 核心玩法：跟随节奏，语音说出高亮动物名称作答
// ============================================================

const DESIGN_WIDTH = 750;
const DESIGN_HEIGHT = 1334;

const sysInfo = wx.getSystemInfoSync();
const SCREEN_WIDTH = sysInfo.windowWidth;
const SCREEN_HEIGHT = sysInfo.windowHeight;
const SCALE = SCREEN_WIDTH / DESIGN_WIDTH;
const GAME_WIDTH = SCREEN_WIDTH;
const GAME_HEIGHT = DESIGN_HEIGHT * SCALE;

// 动物数据 - 按稀有度排序（匹配UI中的8种动物）
const ANIMALS = [
  { id: 1, name: '猫', emoji: '\u{1F431}', pinyin: 'mao', keywords: ['猫', '喵', '猫咪', '小猫'], rarity: 1 },
  { id: 2, name: '狗', emoji: '\u{1F436}', pinyin: 'gou', keywords: ['狗', '汪', '狗狗', '小狗'], rarity: 1 },
  { id: 3, name: '兔子', emoji: '\u{1F430}', pinyin: 'tuzi', keywords: ['兔子', '兔', '小白兔', '兔兔'], rarity: 1 },
  { id: 4, name: '鸡', emoji: '\u{1F414}', pinyin: 'ji', keywords: ['鸡', '公鸡', '小鸡', '母鸡'], rarity: 1 },
  { id: 5, name: '熊猫', emoji: '\u{1F43C}', pinyin: 'xiongmao', keywords: ['熊猫', '大熊猫', '熊猫宝宝'], rarity: 2 },
  { id: 6, name: '鹿', emoji: '\u{1F98C}', pinyin: 'lu', keywords: ['鹿', '小鹿', '梅花鹿'], rarity: 3 },
  { id: 7, name: '狐狸', emoji: '\u{1F98A}', pinyin: 'huli', keywords: ['狐狸', '狐', '小狐狸'], rarity: 3 },
  { id: 8, name: '刺猬', emoji: '\u{1F994}', pinyin: 'ciwei', keywords: ['刺猬', '小刺猬'], rarity: 3 },
];

const GameState = { MENU: 'menu', COUNTDOWN: 'countdown', PLAYING: 'playing', RESULT: 'result' };
const ROUNDS_PER_LEVEL = 8;
const PASS_THRESHOLD = 6;

class Game {
  constructor() {
    this.canvas = wx.createCanvas();
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = SCREEN_WIDTH;
    this.canvas.height = SCREEN_HEIGHT;
    this.width = DESIGN_WIDTH;
    this.height = DESIGN_HEIGHT;
    this.scale = SCALE;

    // Game state
    this.state = GameState.MENU;
    this.level = 1;
    this.score = 0;
    this.totalScore = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctCount = 0;
    this.answers = [];
    this.activeIndex = 0;
    this.animals = [];

    // Feedback animation
    this.feedbackText = '';
    this.feedbackType = '';
    this.feedbackTimer = 0;
    this.flashAnimal = -1;
    this.recognizedText = '';
    this.showRecognizedText = false;

    // Voice recognition
    this.isRecording = false;
    this.roundActive = false;
    this.answered = false;
    this.debugMode = true; // Enable debug mode for testing
    
    // Timer
    this.rhythmTimer = null;
    this.progressPercent = 0;
    this.gameSpeed = 2000;
    this.timeRemaining = 2;
    
    // Audio
    this.sfxCorrect = null;
    this.sfxWrong = null;
    
    this.initVoiceRecognition();
    this.setupDebugInput();
    this.roundEnded = false;

    // Countdown
    this.countdownValue = 3;
    this.countdownTimer = null;

    // Modals
    this.showRulesModal = false;
    this.showRankModal = false;

    // Stats + persistence
    this.bestScore = 0;
    this.maxLevel = 1;
    this.historicalBest = { levelScore: 0, combo: 0, totalScore: 0 };
    this.loadData();

    // Pre-generate background stars for menu
    this.bgStars = [];
    for (let i = 0; i < 50; i++) {
      this.bgStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.5 + Math.random() * 2,
        alpha: 0.1 + Math.random() * 0.3
      });
    }

    // Audio
    this.audioEnabled = true;
    this.initAudio();

    // Touch
    this.touchHandler = this.onTouch.bind(this);
    this.canvas.addEventListener('touchstart', this.touchHandler);

    // Main loop
    this.gameLoop();
  }

  // ==================== Voice Recognition ====================

  initVoiceRecognition() {
    try {
      this.recorderManager = wx.getRecorderManager();
      this.audioManager = wx.createInnerAudioContext();
      
      this.recorderManager.onStart(() => {
        this.isRecording = true;
      });

      this.recorderManager.onStop((res) => {
        this.isRecording = false;
        if (res.duration < 300) {
          this.showFeedback('说话太短', 'wrong');
          return;
        }
        this.processVoiceResult(res);
      });

      this.recorderManager.onError((err) => {
        this.isRecording = false;
        console.error('录音错误:', err);
        if (err.errMsg && err.errMsg.includes('auth deny')) {
          this.showFeedback('请授权麦克风', 'wrong');
        } else {
          this.showFeedback('录音失败', 'wrong');
        }
      });
    } catch (e) {
      console.error('初始化语音识别失败:', e);
    }
  }

  startRecording() {
    if (this.isRecording || !this.roundActive || this.answered) return;
    
    this.recognizedText = '';
    this.showRecognizedText = false;
    
    if (this.debugMode && typeof window !== 'undefined') {
      this.showFeedback('调试模式：请输入动物名称', 'correct');
      this.recognizedText = '';
      return;
    }
    
    if (typeof wx.requestVoiceRecognition === 'function') {
      this.isRecording = true;
      wx.showLoading({ title: '正在识别...' });
      wx.requestVoiceRecognition({
        lang: 'zh_CN',
        success: (res) => {
          wx.hideLoading();
          this.isRecording = false;
          if (res.result) {
            this.recognizedText = res.result;
            this.showRecognizedText = true;
            this.checkVoiceAnswer(res.result);
          } else {
            this.showFeedback('未识别到语音', 'wrong');
            setTimeout(() => {
              if (this.state === GameState.PLAYING && !this.answered) {
                this.onWrongAnswer();
              }
            }, 500);
          }
        },
        fail: (err) => {
          wx.hideLoading();
          this.isRecording = false;
          console.error('语音识别失败:', err);
          if (err.errMsg && (err.errMsg.includes('auth') || err.errMsg.includes('deny'))) {
            this.showFeedback('请在微信中授权麦克风', 'wrong');
            wx.openSetting({
              success: (res) => {
                console.log('设置页面打开成功');
              }
            });
          } else {
            this.simulateRecognition();
          }
        }
      });
    } else {
      this.simulateRecognition();
    }
  }

  fallbackRecording() {
    if (this.isRecording || !this.roundActive || this.answered) return;
    
    try {
      this.recorderManager.start({
        duration: 3000,
        sampleRate: 16000,
        numberOfChannels: 1,
        encodeBitRate: 48000,
        format: 'mp3'
      });
    } catch (e) {
      console.error('开始录音失败:', e);
      this.showFeedback('录音失败', 'wrong');
    }
  }

  stopRecording() {
    if (!this.isRecording) return;
    
    try {
      this.recorderManager.stop();
    } catch (e) {
      console.error('停止录音失败:', e);
    }
  }

  processVoiceResult(res) {
    if (!this.roundActive || this.answered) return;
    
    if (res.tempFilePath) {
      this.simulateRecognition();
    } else {
      this.showFeedback('未识别到语音', 'wrong');
      setTimeout(() => {
        if (this.state === GameState.PLAYING && !this.answered) {
          this.onWrongAnswer();
        }
      }, 500);
    }
  }

  simulateRecognition() {
    const animalNames = ['猫', '狗', '鸟', '猪', '牛', '羊', '马', '兔', '鸡', '鸭'];
    const randomIndex = Math.floor(Math.random() * animalNames.length);
    const simulatedText = animalNames[randomIndex];
    
    this.recognizedText = simulatedText;
    this.showRecognizedText = true;
    this.checkVoiceAnswer(simulatedText);
  }

  setupDebugInput() {
    if (!this.debugMode) return;
    
    this.debugInput = '';
    const self = this;
    
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('keydown', function(e) {
        if (self.state !== GameState.PLAYING) return;
        
        if (e.key === 'Enter') {
          if (self.debugInput && self.roundActive && !self.answered) {
            self.recognizedText = self.debugInput;
            self.showRecognizedText = true;
            self.checkVoiceAnswer(self.debugInput);
          }
          self.debugInput = '';
        } else if (e.key === 'Backspace') {
          self.debugInput = self.debugInput.slice(0, -1);
        } else if (e.key.length === 1 && e.key !== ' ') {
          self.debugInput += e.key;
        }
      });
    }
    
    console.log('Debug mode enabled. Type animal name and press Enter');
  }

  checkVoiceAnswer(recognizedText) {
    if (this.answered || !this.roundActive) return;
    
    const currentAnimal = this.animals[this.activeIndex];
    if (!currentAnimal) return;

    const text = recognizedText.toLowerCase().trim();
    const isCorrect = currentAnimal.keywords.some(keyword => 
      text.includes(keyword) || keyword.includes(text)
    );

    if (isCorrect) {
      this.onCorrectAnswer(recognizedText);
    } else {
      this.onWrongAnswer(recognizedText);
    }
  }

  onCorrectAnswer(recognizedText) {
    this.answered = true;
    this.stopRecording();
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.correctCount++;

    const timingRatio = this.timeRemaining / (this.gameSpeed / 1000);
    const timingBonus = Math.floor(timingRatio * 50);
    const comboExtra = this.combo * 10;
    const base = 100 + timingBonus + comboExtra;

    this.score += base;
    this.answers[this.activeIndex] = { correct: true, text: recognizedText };
    this.flashAnimal = this.activeIndex;
    this.feedbackText = `正确! +${base}`;
    this.feedbackType = 'correct';
    this.feedbackTimer = Date.now();
    this.playSFX(this.sfxCorrect);

    setTimeout(() => {
      this.flashAnimal = -1;
      this.showRecognizedText = false;
      if (this.state === GameState.PLAYING) {
        this.advanceRound();
      }
    }, 600);
  }

  onWrongAnswer(recognizedText = '') {
    this.answered = true;
    this.stopRecording();
    this.combo = 0;
    this.answers[this.activeIndex] = { correct: false, text: recognizedText || '未识别' };
    this.flashAnimal = this.activeIndex;
    this.feedbackText = recognizedText ? `说的是: ${recognizedText}` : '回答错误';
    this.feedbackType = 'wrong';
    this.feedbackTimer = Date.now();
    this.playSFX(this.sfxWrong);

    setTimeout(() => {
      this.flashAnimal = -1;
      this.showRecognizedText = false;
      if (this.state === GameState.PLAYING) {
        this.advanceRound();
      }
    }, 600);
  }

  showFeedback(text, type) {
    this.feedbackText = text;
    this.feedbackType = type;
    this.feedbackTimer = Date.now();
  }

  // ==================== Audio ====================

  initAudio() {
    try {
      this.bgm = wx.createInnerAudioContext();
      this.bgm.src = 'audio/bgm.mp3';
      this.bgm.loop = true;
      this.bgm.volume = 0.3;

      this.sfxCorrect = wx.createInnerAudioContext();
      this.sfxCorrect.src = 'audio/correct.mp3';
      this.sfxCorrect.volume = 0.5;

      this.sfxWrong = wx.createInnerAudioContext();
      this.sfxWrong.src = 'audio/wrong.mp3';
      this.sfxWrong.volume = 0.5;

      this.sfxTick = wx.createInnerAudioContext();
      this.sfxTick.src = 'audio/rhythm.mp3';
      this.sfxTick.volume = 0.4;
    } catch (e) {
      // Audio not critical
    }
  }

  playBgm() {
    if (this.audioEnabled && this.bgm) {
      this.bgm.play().catch(() => {});
    }
  }

  stopBgm() {
    if (this.bgm) {
      this.bgm.stop().catch(() => {});
    }
  }

  playSFX(sfx) {
    if (!this.audioEnabled || !sfx) return;
    try {
      sfx.seek(0);
      sfx.play().catch(() => {});
    } catch (e) {
      // Ignore audio errors
    }
  }

  toggleAudio() {
    this.audioEnabled = !this.audioEnabled;
    if (this.audioEnabled) {
      this.playBgm();
    } else {
      this.stopBgm();
    }
  }

  // ==================== Data ====================

  loadData() {
    try {
      const data = wx.getStorageSync('gameData') || {};
      this.bestScore = data.bestScore || 0;
      this.maxLevel = data.maxLevel || 1;
      this.totalScore = data.totalScore || 0;
      this.historicalBest = data.historicalBest || { levelScore: 0, combo: 0, totalScore: 0 };
    } catch (e) {
      // Use defaults
    }
  }

  saveData() {
    this.historicalBest = {
      levelScore: Math.max(this.historicalBest.levelScore, this.score),
      combo: Math.max(this.historicalBest.combo, this.maxCombo),
      totalScore: Math.max(this.historicalBest.totalScore, this.totalScore)
    };
    try {
      wx.setStorageSync('gameData', {
        bestScore: Math.max(this.bestScore, this.score),
        maxLevel: Math.max(this.maxLevel, this.level),
        totalScore: this.totalScore,
        historicalBest: this.historicalBest
      });
    } catch (e) {
      // Storage might be full
    }
  }

  // ==================== Helpers ====================

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  getAnimalsForLevel(level) {
    const maxRarity = Math.min(1 + Math.floor(level / 2), 5);
    const pool = ANIMALS.filter(a => a.rarity <= maxRarity);
    const count = Math.min(8 + Math.floor(level / 3), pool.length);
    return this.shuffle(pool).slice(0, Math.min(count, 8));
  }

  getSpeed(level) {
    return Math.max(800, 2000 - (level - 1) * 120);
  }

  isInRect(rx, ry, rw, rh, x, y) {
    return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
  }

  isInCircle(cx, cy, r, x, y) {
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  // ==================== Touch Handling ====================

  onTouch(e) {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    const x = (touch.x !== undefined ? touch.x : touch.clientX) / this.scale;
    const y = (touch.y !== undefined ? touch.y : touch.clientY) / this.scale;

    // Modal close
    if (this.showRulesModal || this.showRankModal) {
      if (this.isInRect(620, 110, 60, 60, x, y)) {
        this.showRulesModal = false;
        this.showRankModal = false;
        return;
      }
      if (this.showRulesModal && !this.isInRect(50, 100, 650, 700, x, y)) {
        this.showRulesModal = false;
        return;
      }
      if (this.showRankModal && !this.isInRect(50, 100, 650, 800, x, y)) {
        this.showRankModal = false;
        return;
      }
      return;
    }

    if (this.state === GameState.MENU) {
      if (this.isInRect(100, 450, 550, 120, x, y)) {
        this.startGame();
      } else if (this.isInRect(100, 600, 550, 100, x, y)) {
        this.showRankModal = true;
      } else if (this.isInRect(100, 730, 550, 100, x, y)) {
        this.showRulesModal = true;
      } else if (this.isInRect(100, 900, 260, 100, x, y)) {
        this.toggleAudio();
      }
    } else if (this.state === GameState.PLAYING) {
      // Pause button
      if (this.isInRect(10, 15, 55, 55, x, y)) {
        this.pauseGame();
        return;
      }
      // Audio toggle in game
      if (this.isInRect(690, 15, 55, 55, x, y)) {
        this.toggleAudio();
        return;
      }
      // Microphone button - start/stop recording
      if (this.roundActive && !this.answered) {
        const micX = this.width / 2;
        const micY = 600;
        if (this.isInCircle(micX, micY, 70, x, y)) {
          if (this.isRecording) {
            this.stopRecording();
          } else {
            this.startRecording();
          }
          return;
        }
      }
    } else if (this.state === GameState.RESULT) {
      // Home button (top-left)
      if (this.isInRect(25, 25, 60, 60, x, y)) {
        this.goToMenu();
        return;
      }
      // Home bottom button
      if (this.isInRect(40, 890, 330, 80, x, y)) {
        this.goToMenu();
        return;
      }
      // Retry button
      if (this.isInRect(380, 890, 330, 80, x, y)) {
        this.startGame();
        return;
      }
    }
  }

  // ==================== Game Flow ====================

  startGame() {
    this.state = GameState.COUNTDOWN;
    this.countdownValue = 3;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctCount = 0;
    this.answers = new Array(ROUNDS_PER_LEVEL).fill(null);
    this.activeIndex = 0;
    this.animals = this.getAnimalsForLevel(this.level);
    this.gameSpeed = this.getSpeed(this.level);
    this.showRankModal = false;
    this.showRulesModal = false;
    this.flashAnimal = -1;
    this.feedbackText = '';
    this.feedbackTimer = 0;
    this.recognizedText = '';
    this.showRecognizedText = false;
    this.isRecording = false;

    this.stopRhythm();
    this.startCountdown();
  }

  startCountdown() {
    this.countdownTimer = setInterval(() => {
      this.countdownValue--;
      if (this.countdownValue <= 0) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
        this.state = GameState.PLAYING;
        this.startRound();
      }
    }, 700);
  }

  startRound() {
    if (this.activeIndex >= this.animals.length) {
      this.endLevel();
      return;
    }
    this.answered = false;
    this.roundActive = true;
    this.roundEnded = false;
    this.progressPercent = 0;
    this.timeRemaining = this.gameSpeed / 1000;
    this.recognizedText = '';
    this.showRecognizedText = false;

    this.playSFX(this.sfxTick);
    this.startRhythm();
  }

  advanceRound() {
    if (this.roundEnded) return;
    this.roundEnded = true;
    this.stopRhythm();
    this.stopRecording();
    this.roundActive = false;
    this.activeIndex++;

    if (this.activeIndex >= this.animals.length) {
      setTimeout(() => this.endLevel(), 300);
    } else {
      setTimeout(() => this.startRound(), 300);
    }
  }

  startRhythm() {
    const tickInterval = 50;
    const progressPerTick = 100 / (this.gameSpeed / tickInterval);
    const timePerTick = (this.gameSpeed / 1000) / (this.gameSpeed / tickInterval);

    this.rhythmTimer = setInterval(() => {
      if (this.state !== GameState.PLAYING || this.answered) return;

      this.progressPercent += progressPerTick;
      this.timeRemaining -= timePerTick;

      if (this.progressPercent >= 100) {
        this.progressPercent = 0;
        this.stopRhythm();
        this.roundActive = false;
        this.onTimeout();
      }
    }, tickInterval);
  }

  stopRhythm() {
    if (this.rhythmTimer) {
      clearInterval(this.rhythmTimer);
      this.rhythmTimer = null;
    }
  }

  onTimeout() {
    this.answered = true;
    this.stopRecording();
    this.combo = 0;
    this.answers[this.activeIndex] = { correct: false, text: '超时' };
    this.feedbackText = '超时!';
    this.feedbackType = 'wrong';
    this.feedbackTimer = Date.now();
    this.playSFX(this.sfxWrong);

    setTimeout(() => {
      if (this.state === GameState.PLAYING) {
        this.advanceRound();
      }
    }, 400);
  }

  endLevel() {
    this.stopRhythm();
    this.stopRecording();
    this.state = GameState.RESULT;
    this.totalScore += this.score;

    if (this.correctCount >= PASS_THRESHOLD) {
      this.totalScore += 300;
      this.level++;
    }

    this.saveData();
  }

  pauseGame() {
    this.stopRhythm();
    this.stopRecording();
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    wx.showModal({
      title: '游戏暂停',
      content: '确定退出当前游戏吗？',
      confirmText: '退出',
      cancelText: '继续',
      success: (res) => {
        if (res.confirm) {
          this.goToMenu();
        } else {
          if (this.state === GameState.COUNTDOWN) {
            this.startCountdown();
          } else if (this.state === GameState.PLAYING && this.roundActive && !this.answered) {
            this.startRhythm();
          }
        }
      }
    });
  }

  goToMenu() {
    this.stopRhythm();
    this.stopRecording();
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    this.state = GameState.MENU;
    this.showRulesModal = false;
    this.showRankModal = false;
  }

  // ==================== Game Loop ====================

  gameLoop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.gameLoop());
  }

  update() {
    if (this.feedbackTimer && Date.now() - this.feedbackTimer > 1200) {
      this.feedbackText = '';
      this.feedbackTimer = 0;
    }
  }

  // ==================== Render ====================

  render() {
    this.ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    this.ctx.save();
    this.ctx.scale(this.scale, this.scale);

    switch (this.state) {
      case GameState.MENU:
        this.renderMenu();
        break;
      case GameState.COUNTDOWN:
        this.renderCountdown();
        break;
      case GameState.PLAYING:
        this.renderGame();
        break;
      case GameState.RESULT:
        this.renderResult();
        break;
    }

    if (this.showRankModal) this.renderRankModal();
    if (this.showRulesModal) this.renderRulesModal();

    this.ctx.restore();
  }

  renderMenu() {
    const bg = this.ctx.createLinearGradient(0, 0, 0, this.height);
    bg.addColorStop(0, '#1a1a2e');
    bg.addColorStop(0.3, '#16213e');
    bg.addColorStop(0.6, '#0f3460');
    bg.addColorStop(1, '#1a1a2e');
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.bgStars.forEach(s => {
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
      this.ctx.fill();
    });

    this.ctx.font = '120px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('\u{1F3B5}', this.width / 2, 220);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 52px Arial';
    this.ctx.fillText('动物节奏大挑战', this.width / 2, 310);

    this.ctx.font = '26px Arial';
    this.ctx.fillStyle = 'rgba(255,255,255,0.7)';
    this.ctx.fillText('跟随节奏 · 语音说出动物名称', this.width / 2, 360);

    this.roundRect(100, 450, 550, 120, 60);
    const btnGrad = this.ctx.createLinearGradient(100, 450, 650, 570);
    btnGrad.addColorStop(0, '#e94560');
    btnGrad.addColorStop(1, '#c23152');
    this.ctx.fillStyle = btnGrad;
    this.ctx.fill();

    this.ctx.font = 'bold 40px Arial';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('开始挑战', this.width / 2, 525);

    this.renderMenuButton(100, 600, '\u{1F3C6}  排行榜', '#4fc3f7');
    this.renderMenuButton(100, 730, '\u{1F4D6}  游戏规则', '#ffb74d');

    this.roundRect(100, 900, 260, 100, 20);
    this.ctx.fillStyle = 'rgba(255,255,255,0.12)';
    this.ctx.fill();
    this.ctx.font = '28px Arial';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(this.audioEnabled ? '\u{1F50A} 音效开' : '\u{1F507} 音效关', 230, 960);

    this.roundRect(380, 900, 270, 100, 20);
    this.ctx.fillStyle = 'rgba(255,255,255,0.12)';
    this.ctx.fill();
    this.ctx.font = '22px Arial';
    this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`最高分: ${this.bestScore}`, 515, 945);
    this.ctx.fillText(`最高关卡: ${this.maxLevel}`, 515, 975);

    this.ctx.font = '18px Arial';
    this.ctx.fillStyle = 'rgba(255,255,255,0.3)';
    this.ctx.fillText('v1.0 · 语音跟读 · 节奏闯关', this.width / 2, 1060);
  }

  renderMenuButton(x, y, text, color) {
    this.roundRect(x, y, 550, 100, 50);
    this.ctx.fillStyle = 'rgba(255,255,255,0.15)';
    this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.font = 'bold 32px Arial';
    this.ctx.fillStyle = color;
    this.ctx.textAlign = 'center';
    this.ctx.fillText(text, this.width / 2, y + 63);
  }

  renderCountdown() {
    this.ctx.fillStyle = '#0f3460';
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.ctx.font = 'bold 36px Arial';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`第 ${this.level} 关`, this.width / 2, 400);

    this.ctx.font = '24px Arial';
    this.ctx.fillStyle = 'rgba(255,255,255,0.6)';
    this.ctx.fillText(`节奏速度: ${(60000 / this.gameSpeed).toFixed(0)} BPM`, this.width / 2, 450);

    this.ctx.font = 'bold 160px Arial';
    this.ctx.fillStyle = '#e94560';
    this.ctx.fillText(this.countdownValue.toString(), this.width / 2, 700);

    this.ctx.font = '28px Arial';
    this.ctx.fillStyle = 'rgba(255,255,255,0.5)';
    this.ctx.fillText('准备开始...', this.width / 2, 760);
  }

  renderGame() {
    const bg = this.ctx.createLinearGradient(0, 0, 0, this.height);
    bg.addColorStop(0, '#fffef7');
    bg.addColorStop(1, '#fdf8e8');
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    this.ctx.fillRect(0, 0, this.width, 80);

    this.ctx.beginPath();
    this.ctx.arc(35, 40, 28, 0, Math.PI * 2);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.font = '24px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('\u{23F8}', 35, 50);

    this.ctx.font = 'bold 26px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`第 ${this.level} 关`, this.width / 2, 52);

    this.ctx.beginPath();
    this.ctx.arc(715, 40, 28, 0, Math.PI * 2);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.font = '22px Arial';
    this.ctx.fillStyle = '#666';
    this.ctx.fillText(this.audioEnabled ? '\u{1F50A}' : '\u{1F507}', 715, 50);

    this.ctx.fillStyle = '#f0f0f0';
    this.ctx.fillRect(40, 100, 670, 8);
    
    const progressWidth = (this.activeIndex / this.animals.length) * 670;
    this.ctx.fillStyle = '#4CAF50';
    this.ctx.fillRect(40, 100, progressWidth, 8);

    for (let i = 0; i < this.animals.length; i++) {
      const dx = 44 + i * 83.75;
      this.ctx.beginPath();
      this.ctx.arc(dx, 104, 6, 0, Math.PI * 2);
      this.ctx.fillStyle = i < this.activeIndex ? '#4CAF50' : '#ddd';
      this.ctx.fill();
    }

    this.ctx.font = '18px Arial';
    this.ctx.fillStyle = '#999';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`${this.activeIndex + 1}/${this.animals.length}`, 710, 125);

    const gridStartX = 35;
    const gridStartY = 145;
    const cardSize = 165;
    const gap = 12;

    this.animals.forEach((animal, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = gridStartX + col * (cardSize + gap);
      const cy = gridStartY + row * (cardSize + gap);

      this.ctx.save();
      this.ctx.shadowColor = 'rgba(0,0,0,0.1)';
      this.ctx.shadowBlur = 8;
      this.ctx.shadowOffsetY = 4;

      this.roundRect(cx, cy, cardSize, cardSize, 16);

      if (i === this.activeIndex && this.roundActive) {
        const glowPulse = 0.4 + 0.3 * Math.sin(Date.now() / 120);
        const glow = this.ctx.createRadialGradient(
          cx + cardSize / 2, cy + cardSize / 2, 0,
          cx + cardSize / 2, cy + cardSize / 2, cardSize / 1.2
        );
        glow.addColorStop(0, `rgba(76, 175, 80, ${glowPulse})`);
        glow.addColorStop(1, 'rgba(76, 175, 80, 0)');
        this.ctx.fillStyle = glow;
        this.ctx.fill();

        this.roundRect(cx, cy, cardSize, cardSize, 16);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.strokeStyle = '#4CAF50';
        this.ctx.lineWidth = 4;
        this.ctx.stroke();

        for (let s = 0; s < 8; s++) {
          const angle = (Date.now() / 300 + s * Math.PI / 4) % (Math.PI * 2);
          const sparkDist = cardSize / 2 + 20;
          const sx = cx + cardSize / 2 + Math.cos(angle) * sparkDist;
          const sy = cy + cardSize / 2 + Math.sin(angle) * sparkDist;
          this.ctx.beginPath();
          this.ctx.arc(sx, sy, 3, 0, Math.PI * 2);
          this.ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + 0.6 * Math.sin(Date.now() / 150 + s)})`;
          this.ctx.fill();
        }
      } else if (this.answers[i] && this.answers[i].correct) {
        this.ctx.fillStyle = '#e8f5e9';
        this.ctx.fill();
        this.ctx.strokeStyle = '#a5d6a7';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      } else if (this.answers[i] && !this.answers[i].correct) {
        this.ctx.fillStyle = '#ffebee';
        this.ctx.fill();
        this.ctx.strokeStyle = '#ef9a9a';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      } else {
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      }
      this.ctx.restore();

      this.ctx.font = '72px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(animal.emoji, cx + cardSize / 2, cy + 100);

      this.ctx.font = 'bold 22px Arial';
      this.ctx.fillStyle = '#555';
      this.ctx.fillText(animal.name, cx + cardSize / 2, cy + cardSize - 25);

      if (this.answers[i]) {
        this.ctx.beginPath();
        this.ctx.arc(cx + cardSize - 24, cy + 24, 18, 0, Math.PI * 2);
        this.ctx.fillStyle = this.answers[i].correct ? '#4CAF50' : '#f44336';
        this.ctx.fill();
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#fff';
        this.ctx.fillText(this.answers[i].correct ? '\u2713' : '\u2715', cx + cardSize - 24, cy + 32);
      }
    });

    this.ctx.save();
    this.ctx.shadowColor = 'rgba(0,0,0,0.1)';
    this.ctx.shadowBlur = 10;
    this.roundRect(30, 500, 690, 140, 20);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.restore();

    const waveY = 535;
    for (let i = 0; i < 50; i++) {
      const baseH = this.isRecording ? 15 + Math.random() * 20 : 8 + Math.random() * 8;
      const h = baseH * (0.8 + 0.2 * Math.sin(Date.now() / 80 + i * 0.3));
      const x = 50 + i * 13;
      this.ctx.fillStyle = this.isRecording ? '#4CAF50' : '#ddd';
      this.ctx.fillRect(x, waveY + (25 - h) / 2, 4, h);
    }

    this.roundRect(50, 575, 85, 85, 12);
    this.ctx.fillStyle = '#f5f5f5';
    this.ctx.fill();
    
    if (this.activeIndex >= 0 && this.activeIndex < this.animals.length) {
      const targetAnim = this.animals[this.activeIndex];
      this.ctx.globalAlpha = this.roundActive ? 1 : 0.3;
      this.ctx.font = '44px Arial';
      this.ctx.fillStyle = '#333';
      this.ctx.fillText(targetAnim.emoji, 92, 625);
      this.ctx.globalAlpha = 1;
      this.ctx.font = '14px Arial';
      this.ctx.fillStyle = '#666';
      this.ctx.fillText('目标', 92, 655);
    }

    const micX = this.width / 2;
    const micY = 600;
    
    if (this.roundActive && !this.answered) {
      const micGlow = this.ctx.createRadialGradient(micX, micY, 0, micX, micY, 70);
      micGlow.addColorStop(0, this.isRecording ? 'rgba(244, 67, 54, 0.4)' : 'rgba(76, 175, 80, 0.3)');
      micGlow.addColorStop(1, 'rgba(76, 175, 80, 0)');
      this.ctx.beginPath();
      this.ctx.arc(micX, micY, 70, 0, Math.PI * 2);
      this.ctx.fillStyle = micGlow;
      this.ctx.fill();
    }

    this.ctx.beginPath();
    this.ctx.arc(micX, micY, 55, 0, Math.PI * 2);
    const micGrad = this.ctx.createRadialGradient(micX, micY, 0, micX, micY, 55);
    if (this.isRecording) {
      micGrad.addColorStop(0, '#ef5350');
      micGrad.addColorStop(1, '#c62828');
    } else {
      micGrad.addColorStop(0, '#66bb6a');
      micGrad.addColorStop(1, '#388e3c');
    }
    this.ctx.fillStyle = micGrad;
    this.ctx.fill();
    
    this.ctx.font = '40px Arial';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('\u{1F3A4}', micX, micY + 12);

    this.roundRect(600, 575, 85, 85, 12);
    this.ctx.fillStyle = '#fff8e1';
    this.ctx.fill();
    
    this.ctx.font = '14px Arial';
    this.ctx.fillStyle = '#ff9800';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('节奏', 642, 600);
    
    const timePercent = Math.max(0, this.timeRemaining / (this.gameSpeed / 1000));
    this.ctx.fillStyle = '#ffe0b2';
    this.ctx.fillRect(610, 615, 65, 4);
    this.ctx.fillStyle = timePercent > 0.3 ? '#ff9800' : '#f44336';
    this.ctx.fillRect(610, 615, 65 * timePercent, 4);
    
    this.ctx.font = 'bold 20px Arial';
    this.ctx.fillStyle = '#e65100';
    this.ctx.fillText(this.timeRemaining.toFixed(1) + 's', 642, 645);

    const statusPanelY = 665;
    
    this.roundRect(30, statusPanelY, 690, 120, 16);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();

    const statusItems = [
      { icon: '\u{2B50}', label: '当前得分', value: this.score },
      { icon: '\u{1F525}', label: '连击', value: this.combo },
      { icon: '\u{2705}', label: '答对', value: `${this.correctCount}/8` },
      { icon: '\u{1F381}', label: '奖励', value: '+300' }
    ];

    statusItems.forEach((item, i) => {
      const sx = 50 + i * 172.5;
      const sy = statusPanelY + 15;

      this.ctx.font = '26px Arial';
      this.ctx.fillStyle = '#666';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(item.icon, sx, sy + 28);

      this.ctx.font = 'bold 32px Arial';
      this.ctx.fillStyle = '#333';
      this.ctx.fillText(String(item.value), sx + 30, sy + 28);

      this.ctx.font = '18px Arial';
      this.ctx.fillStyle = '#999';
      this.ctx.fillText(item.label, sx, sy + 60);

      if (i === 1) {
        for (let j = 0; j < 5; j++) {
          this.ctx.beginPath();
          this.ctx.arc(sx + 30 + j * 16, sy + 45, 4, 0, Math.PI * 2);
          this.ctx.fillStyle = j < Math.min(this.combo, 5) ? '#ff6b6b' : '#e0e0e0';
          this.ctx.fill();
        }
      }
    });

    this.ctx.fillStyle = '#fff';
    this.ctx.fillRect(0, 800, this.width, 80);

    this.ctx.font = '18px Arial';
    this.ctx.fillStyle = '#999';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('\u{1F3C6}', 45, 835);
    this.ctx.fillText('总分', 75, 835);
    this.ctx.font = 'bold 28px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.fillText(this.totalScore.toString(), 75, 865);

    this.ctx.font = '18px Arial';
    this.ctx.fillStyle = '#999';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`关卡 ${this.level}`, this.width / 2, 835);
    
    const levelDotsX = this.width / 2 - 80;
    for (let i = 0; i < 5; i++) {
      this.ctx.beginPath();
      this.ctx.arc(levelDotsX + i * 32, 860, 6, 0, Math.PI * 2);
      this.ctx.fillStyle = i < Math.min(this.level, 5) ? '#ff9800' : '#ddd';
      this.ctx.fill();
    }
    this.ctx.font = '14px Arial';
    this.ctx.fillStyle = '#ff9800';
    this.ctx.fillText('\u{1F3C1}', levelDotsX + 5 * 32, 862);

    this.ctx.font = '18px Arial';
    this.ctx.fillStyle = '#999';
    this.ctx.textAlign = 'right';
    this.ctx.fillText('\u{1F451}', 700, 835);
    this.ctx.fillText('最高', 660, 835);
    this.ctx.font = 'bold 28px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.fillText(this.maxLevel.toString(), 700, 865);

    // Show recognized text
    if (this.showRecognizedText && this.recognizedText) {
      this.roundRect(this.width / 2 - 150, 420, 300, 50, 10);
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fill();
      this.ctx.font = '20px Arial';
      this.ctx.fillStyle = '#fff';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(`识别: ${this.recognizedText}`, this.width / 2, 452);
    }

    // Feedback popup
    if (this.feedbackText && Date.now() - this.feedbackTimer < 1200) {
      const elapsed = Date.now() - this.feedbackTimer;
      const alpha = Math.max(0, 1 - elapsed / 1200);
      const scale = 1 + 0.3 * Math.sin(elapsed / 50);
      const yOffset = -elapsed / 3;
      
      this.ctx.save();
      this.ctx.translate(this.width / 2, 380 + yOffset);
      this.ctx.scale(scale, scale);
      this.ctx.font = 'bold 44px Arial';
      this.ctx.fillStyle = this.feedbackType === 'correct' ?
        `rgba(76, 175, 80, ${alpha})` : `rgba(244, 67, 54, ${alpha})`;
      this.ctx.textAlign = 'center';
      this.ctx.fillText(this.feedbackText, 0, 0);
      this.ctx.restore();
    }
  }

  renderResult() {
    const isPassed = this.correctCount >= PASS_THRESHOLD;
    const remaining = PASS_THRESHOLD - this.correctCount;

    const bg = this.ctx.createLinearGradient(0, 0, 0, this.height);
    bg.addColorStop(0, '#fffef7');
    bg.addColorStop(1, '#fdf8e8');
    this.ctx.fillStyle = bg;
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.ctx.fillStyle = '#fff';
    this.ctx.fillRect(0, 0, this.width, 90);

    this.roundRect(25, 25, 60, 60, 15);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.font = '28px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('\u{1F3E0}', 55, 60);

    this.ctx.font = '24px Arial';
    this.ctx.fillStyle = '#ddd';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('\u{266A} \u{266B} \u{266A}', 160, 52);
    this.ctx.fillText('\u{266A} \u{266B} \u{266A}', 590, 52);

    this.ctx.font = 'bold 44px Arial';
    this.ctx.fillStyle = isPassed ? '#4CAF50' : '#f44336';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(isPassed ? '\u{1F389} 挑战成功' : '\u{1F494} 挑战失败', this.width / 2, 55);

    this.ctx.font = '22px Arial';
    this.ctx.fillStyle = '#999';
    this.ctx.fillText(
      isPassed ? '恭喜通关！继续挑战下一关吧' : `答对 ${this.correctCount}/${ROUNDS_PER_LEVEL}，差${remaining}个即可通关`,
      this.width / 2, 88
    );

    this.ctx.save();
    this.ctx.shadowColor = 'rgba(0,0,0,0.1)';
    this.ctx.shadowBlur = 10;
    this.roundRect(30, 110, 690, 180, 20);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.restore();

    const stats = [
      { icon: '\u{2B50}', label: '本关得分', value: this.score, sub: `最高: ${this.historicalBest.levelScore}` },
      { icon: '\u{2705}', label: '答对数量', value: `${this.correctCount}/${ROUNDS_PER_LEVEL}`, sub: isPassed ? '已通关' : `差${remaining}个` },
      { icon: '\u{1F525}', label: '最高连击', value: this.maxCombo, sub: `历史最高: ${this.historicalBest.combo}` },
      { icon: '\u{1F3C6}', label: '累计总分', value: this.totalScore, sub: `历史最高: ${this.historicalBest.totalScore}` }
    ];

    stats.forEach((s, i) => {
      const sx = 55 + i * 172.5;
      
      this.ctx.font = '28px Arial';
      this.ctx.fillStyle = '#666';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(s.icon, sx + 60, 150);

      this.ctx.font = 'bold 36px Arial';
      this.ctx.fillStyle = i === 3 ? '#7b1fa2' : '#333';
      this.ctx.fillText(String(s.value), sx + 60, 195);

      this.ctx.font = '18px Arial';
      this.ctx.fillStyle = '#999';
      this.ctx.fillText(s.label, sx + 60, 225);

      this.ctx.font = '14px Arial';
      this.ctx.fillStyle = '#bbb';
      this.ctx.fillText(s.sub, sx + 60, 248);
    });

    if (isPassed) {
      this.roundRect(30, 310, 690, 50, 12);
      this.ctx.fillStyle = '#fff3e0';
      this.ctx.fill();
      this.ctx.font = '22px Arial';
      this.ctx.fillStyle = '#e65100';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('\u{1F381} 通关奖励 +300 分已计入总分', this.width / 2, 343);
    }

    this.roundRect(30, isPassed ? 380 : 310, 690, 360, 20);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();

    this.ctx.font = 'bold 26px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('\u{1F4CB} 答题详情', 50, isPassed ? 420 : 350);

    const dotsY = isPassed ? 465 : 395;
    for (let i = 0; i < this.animals.length; i++) {
      const dx = 50 + i * 85;
      this.ctx.beginPath();
      this.ctx.arc(dx, dotsY, 16, 0, Math.PI * 2);
      if (this.answers[i] && this.answers[i].correct) {
        this.ctx.fillStyle = '#4CAF50';
      } else if (this.answers[i] && !this.answers[i].correct) {
        this.ctx.fillStyle = '#f44336';
      } else {
        this.ctx.fillStyle = '#e0e0e0';
      }
      this.ctx.fill();

      if (this.answers[i]) {
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#fff';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.answers[i].correct ? '\u2713' : '\u2715', dx, dotsY + 5);
      }
    }

    const startX = 50;
    const startY = isPassed ? 510 : 445;
    const rCardSize = 158;
    const rGap = 14;

    this.animals.forEach((animal, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const rx = startX + col * (rCardSize + rGap);
      const ry = startY + row * (rCardSize + rGap);

      this.roundRect(rx, ry, rCardSize, rCardSize, 14);

      if (this.answers[i] && this.answers[i].correct) {
        this.ctx.fillStyle = '#e8f5e9';
        this.ctx.fill();
        this.ctx.strokeStyle = '#a5d6a7';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      } else if (this.answers[i] && !this.answers[i].correct) {
        this.ctx.fillStyle = '#ffebee';
        this.ctx.fill();
        this.ctx.strokeStyle = '#ef9a9a';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      } else {
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      }

      this.ctx.font = '64px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(animal.emoji, rx + rCardSize / 2, ry + 72);

      this.ctx.font = 'bold 20px Arial';
      this.ctx.fillStyle = '#555';
      this.ctx.fillText(animal.name, rx + rCardSize / 2, ry + 115);

      if (this.answers[i]) {
        this.ctx.beginPath();
        this.ctx.arc(rx + rCardSize - 22, ry + 22, 16, 0, Math.PI * 2);
        this.ctx.fillStyle = this.answers[i].correct ? '#4CAF50' : '#f44336';
        this.ctx.fill();
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#fff';
        this.ctx.fillText(this.answers[i].correct ? '\u2713' : '\u2715', rx + rCardSize - 22, ry + 29);
      }
    });

    const btnY = isPassed ? 890 : 825;

    this.roundRect(40, btnY, 330, 80, 20);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.font = 'bold 28px Arial';
    this.ctx.fillStyle = '#666';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('\u{1F3E0} 返回首页', 205, btnY + 50);

    this.roundRect(380, btnY, 330, 80, 20);
    const retryGrad = this.ctx.createLinearGradient(380, btnY, 710, btnY + 80);
    retryGrad.addColorStop(0, '#ff9800');
    retryGrad.addColorStop(1, '#f57c00');
    this.ctx.fillStyle = retryGrad;
    this.ctx.fill();
    this.ctx.font = 'bold 28px Arial';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('\u{1F504} 再来一局', 545, btnY + 50);

    const infoY = isPassed ? 990 : 925;
    this.ctx.font = '20px Arial';
    this.ctx.fillStyle = '#999';
    this.ctx.textAlign = 'center';
    if (isPassed) {
      this.ctx.fillText(`\u{1F3AF} 下一关: 第 ${this.level} 关 · 更多稀有动物 · 更快节奏`, this.width / 2, infoY);
    } else {
      this.ctx.fillText(`\u{1F4AA} 当前关卡: 第 ${this.level} 关 · 再接再厉！`, this.width / 2, infoY);
    }
  }

  renderRankModal() {
    this.ctx.fillStyle = 'rgba(0,0,0,0.6)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.roundRect(50, 120, 650, 750, 24);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();

    this.ctx.font = 'bold 36px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('\u{1F3C6} 排行榜', 90, 200);

    this.ctx.font = '28px Arial';
    this.ctx.fillStyle = '#aaa';
    this.ctx.textAlign = 'right';
    this.ctx.fillText('\u2715', 660, 200);

    this.ctx.fillStyle = '#eee';
    this.ctx.fillRect(50, 220, 650, 2);

    this.roundRect(70, 240, 610, 80, 16);
    this.ctx.fillStyle = '#e3f2fd';
    this.ctx.fill();
    this.ctx.font = '22px Arial';
    this.ctx.fillStyle = '#1565c0';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('\u{1F4CA} 我的最高分', 100, 278);
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`${this.bestScore} 分 · 第${this.maxLevel}关`, 650, 278);

    const ranks = [
      { name: '节奏大师', score: 12580, level: 15, combo: 25 },
      { name: '动物达人', score: 10320, level: 12, combo: 18 },
      { name: '闯关高手', score: 8760, level: 10, combo: 15 },
      { name: '萌新玩家', score: 6540, level: 8, combo: 12 },
      { name: '快乐闯关', score: 4320, level: 6, combo: 10 }
    ];

    ranks.forEach((r, i) => {
      const ry = 350 + i * 95;

      this.ctx.font = '38px Arial';
      this.ctx.textAlign = 'center';
      const medal = ['\u{1F947}', '\u{1F948}', '\u{1F949}', '4', '5'][i];
      this.ctx.fillText(medal, 110, ry + 25);

      this.roundRect(150, ry - 20, 60, 60, 15);
      this.ctx.fillStyle = '#f0f0f0';
      this.ctx.fill();
      this.ctx.font = '30px Arial';
      this.ctx.fillText(['\u{1F431}', '\u{1F436}', '\u{1F430}', '\u{1F414}', '\u{1F43C}'][i], 180, ry + 22);

      this.ctx.font = 'bold 26px Arial';
      this.ctx.fillStyle = '#333';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(r.name, 230, ry);

      this.ctx.font = '20px Arial';
      this.ctx.fillStyle = '#999';
      this.ctx.fillText(`关卡 ${r.level} · ${r.combo}连击`, 230, ry + 32);

      this.ctx.font = 'bold 30px Arial';
      this.ctx.fillStyle = '#e94560';
      this.ctx.textAlign = 'right';
      this.ctx.fillText(String(r.score), 650, ry + 18);
    });

    this.ctx.font = '18px Arial';
    this.ctx.fillStyle = '#bbb';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('排名依据：累计总得分', this.width / 2, 840);
  }

  renderRulesModal() {
    this.ctx.fillStyle = 'rgba(0,0,0,0.6)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.roundRect(50, 100, 650, 720, 24);
    this.ctx.fillStyle = '#fff';
    this.ctx.fill();

    this.ctx.font = 'bold 36px Arial';
    this.ctx.fillStyle = '#333';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('\u{1F4D6} 游戏规则', 90, 180);

    this.ctx.font = '28px Arial';
    this.ctx.fillStyle = '#aaa';
    this.ctx.textAlign = 'right';
    this.ctx.fillText('\u2715', 660, 180);

    this.ctx.fillStyle = '#eee';
    this.ctx.fillRect(50, 210, 650, 2);

    const rules = [
      { icon: '\u{1F3B5}', text: '8个动物跟随节奏依次高亮闪烁' },
      { icon: '\u{1F3A4}', text: '点击麦克风按钮，说出高亮动物名称' },
      { icon: '\u{2705}', text: `答对\u2265${PASS_THRESHOLD}个即可通关晋级下一关` },
      { icon: '\u{1F525}', text: '连续答对获得连击加成，得分更高' },
      { icon: '\u{1F4C8}', text: '关卡越高，动物越稀有，节奏越快' },
    ];

    rules.forEach((r, i) => {
      const ry = 260 + i * 90;

      this.ctx.beginPath();
      this.ctx.arc(95, ry, 28, 0, Math.PI * 2);
      const numGrad = this.ctx.createLinearGradient(67, ry - 28, 123, ry + 28);
      numGrad.addColorStop(0, '#e94560');
      numGrad.addColorStop(1, '#c23152');
      this.ctx.fillStyle = numGrad;
      this.ctx.fill();

      this.ctx.font = 'bold 24px Arial';
      this.ctx.fillStyle = '#fff';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(String(i + 1), 95, ry + 10);

      this.ctx.font = '24px Arial';
      this.ctx.fillStyle = '#333';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(`${r.icon} ${r.text}`, 150, ry + 10);
    });

    this.roundRect(70, 700, 610, 70, 16);
    this.ctx.fillStyle = '#f3e5f5';
    this.ctx.fill();
    this.ctx.font = '22px Arial';
    this.ctx.fillStyle = '#7b1fa2';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('\u{1F4A1} 保持连击是冲刺高分的关键！', this.width / 2, 745);
  }

  // ==================== Drawing Utility ====================

  roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + w - r, y);
    this.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    this.ctx.lineTo(x + w, y + h - r);
    this.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.ctx.lineTo(x + r, y + h);
    this.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    this.ctx.lineTo(x, y + r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.closePath();
  }
}

// Boot
new Game();
