const app = getApp()
const { checkAnswer } = require('../../utils/animals.js')
const { voiceToText } = require('../../utils/asr.js')

const animalEmojis = {
  '虎': '🐯',
  '狮': '🦁',
  '象': '🐘',
  '猴': '🐵',
  '兔': '🐰',
  '熊': '🐻',
  '狐': '🦊',
  '马': '🦓',
  '鹅': '🐧',
  '鹿': '🦒',
  '猫': '🐱',
  '狗': '🐶',
  '鸟': '🐦',
  '鱼': '🐟',
  '蛙': '🐸',
  '鸭': '🦆'
}

const GAME_CONFIG = {
  TOTAL_TIME: 60,
  ANIMAL_SWITCH_INTERVAL: 3000,
}

Page({
  data: {
    animalList: [],
    currentIndex: 0,
    score: 0,
    timeLeft: 60,
    isRecording: false,
    isRecognizing: false,
    feedbackText: '',
    feedbackType: '',
    answered: [],
    animalEmojis: animalEmojis,
    recorderManager: null,
    mainTimer: null,
    switchTimer: null,
    audioPath: ''
  },

  onLoad() {
    const animalList = app.globalData.animalList
    this.setData({
      animalList: animalList,
      answered: new Array(animalList.length).fill(false)
    })
    
    this.data.recorderManager = wx.getRecorderManager()
    
    this.data.recorderManager.onStop((res) => {
      console.log('录音结束', res)
      this.setData({ 
        audioPath: res.tempFilePath,
        isRecording: false,
        isRecognizing: true,
        feedbackText: '正在识别语音...'
      })
      this.processAllAudio(res.tempFilePath)
    })
    
    this.startGame()
  },

  startGame() {
    const startTime = Date.now()
    const recorderOptions = {
      duration: GAME_CONFIG.TOTAL_TIME * 1000,
      format: 'mp3',
      sampleRate: 16000,
      numberOfChannels: 1
    }
    this.data.recorderManager.start(recorderOptions)
    this.setData({ isRecording: true })
    
    const mainTimer = setInterval(() => {
      const elapsed = Date.now() - startTime
      const timeLeft = Math.max(0, GAME_CONFIG.TOTAL_TIME - Math.floor(elapsed / 1000))
      
      const isUrgent = timeLeft <= 10
      this.setData({ timeLeft, isUrgent })
      
      if (timeLeft <= 0) {
        this.endGame()
      }
    }, 100)

    const switchTimer = setInterval(() => {
      this.nextAnimal()
    }, GAME_CONFIG.ANIMAL_SWITCH_INTERVAL)

    this.setData({ mainTimer, switchTimer })
    this.setData({
      feedbackText: '看着变大的图片，跟着说就行！',
      feedbackType: 'correct'
    })
  },

  nextAnimal() {
    const nextIdx = (this.data.currentIndex + 1) % this.data.animalList.length
    this.setData({
      currentIndex: nextIdx
    })
    wx.vibrateShort()
  },

  processAllAudio(filePath) {
    voiceToText(filePath).then((text) => {
      console.log('完整识别结果:', text)
      this.calculateAllScores(text)
    }).catch(() => {
      this.calculateAllScores('')
    })
  },

  calculateAllScores(userText) {
    let totalScore = 0
    const details = []
    const answered = []
    
    this.data.animalList.forEach((animal, index) => {
      const result = checkAnswer(userText, animal.name)
      totalScore += result.score
      answered[index] = result.score > 0
      
      details.push({
        animal: animal.name,
        score: result.score,
        matched: result.score > 0
      })
    })
    
    console.log('得分详情:', details)
    
    this.setData({
      score: totalScore,
      answered: answered,
      isRecognizing: false
    })
    
    setTimeout(() => {
      this.navigateToResult(totalScore, details)
    }, 1000)
  },

  navigateToResult(totalScore, details) {
    this.clearAllTimers()
    
    wx.navigateTo({
      url: `/pages/result/result?score=${totalScore}&details=${JSON.stringify(details)}`
    })
  },

  endGame() {
    this.setData({
      feedbackText: '时间到！正在处理...'
    })
    this.data.recorderManager.stop()
  },

  clearAllTimers() {
    if (this.data.mainTimer) clearInterval(this.data.mainTimer)
    if (this.data.switchTimer) clearInterval(this.data.switchTimer)
  },

  onUnload() {
    this.clearAllTimers()
  },

  playBackgroundMusic() {
  }
})
