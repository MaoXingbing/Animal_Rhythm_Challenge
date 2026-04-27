const app = getApp()
const animals = require('../../utils/animals.js')

Page({
  data: {

  },

  onLoad() {

  },

  startGame() {
    const animalList = this.randomAnimals(animals)
    app.globalData.animalList = animalList
    app.globalData.score = 0
    
    wx.navigateTo({
      url: '/pages/game/game'
    })
  },

  goRank() {
    wx.navigateTo({
      url: '/pages/rank/rank'
    })
  },

  showHelp() {
    wx.showModal({
      title: '🎮 游戏说明',
      content: '1. 游戏共60秒，每5秒切换一个动物\n2. 看到动物图片后，按住话筒说出动物名称\n3. 系统将进行语音识别和语义匹配\n4. 完全正确得10分，相似答案得8分\n5. 快来挑战最高分吧！',
      showCancel: false,
      confirmText: '明白了'
    })
  },

  randomAnimals(list) {
    const shuffled = [...list].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, 8)
  }
})
