const app = getApp()

Page({
  data: {
    finalScore: 0,
    username: '',
    saved: false,
    celebrationEmoji: '🎉',
    rankText: '',
    accuracy: 0
  },

  onLoad() {
    const score = app.globalData.score || 0
    const accuracy = Math.min(100, Math.round((score / 80) * 100))
    
    let emoji = '🎉'
    let rankText = '表现不错！'
    
    if (score >= 70) {
      emoji = '🏆'
      rankText = '太厉害了！你是大神！'
    } else if (score >= 50) {
      emoji = '🌟'
      rankText = '非常棒！继续加油！'
    } else if (score >= 30) {
      emoji = '👍'
      rankText = '还可以，再接再厉！'
    } else {
      emoji = '💪'
      rankText = '多多练习会更好！'
    }

    this.setData({
      finalScore: score,
      celebrationEmoji: emoji,
      rankText: rankText,
      accuracy
    })
  },

  onNameInput(e) {
    this.setData({
      username: e.detail.value
    })
  },

  saveScore() {
    if (!this.data.username.trim()) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      })
      return
    }

    const db = wx.cloud.database()
    
    db.collection('rank_list').add({
      data: {
        username: this.data.username,
        score: this.data.finalScore,
        time: new Date().toLocaleDateString()
      }
    }).then(() => {
      this.setData({ saved: true })
      wx.showToast({
        title: '上传成功！',
        icon: 'success'
      })
    }).catch(() => {
      wx.showToast({
        title: '请先开启云开发',
        icon: 'none'
      })
      this.setData({ saved: true })
    })
  },

  playAgain() {
    const animals = require('../../utils/animals.js')
    const shuffled = [...animals].sort(() => Math.random() - 0.5)
    app.globalData.animalList = shuffled.slice(0, 8)
    app.globalData.score = 0

    wx.redirectTo({
      url: '/pages/game/game'
    })
  },

  goRank() {
    wx.navigateTo({
      url: '/pages/rank/rank'
    })
  },

  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})
