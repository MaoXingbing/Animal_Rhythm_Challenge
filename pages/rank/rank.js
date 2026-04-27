Page({
  data: {
    rankList: []
  },

  onLoad() {
    this.loadRankList()
  },

  onShow() {
    this.loadRankList()
  },

  loadRankList() {
    const mockData = [
      { username: '动物大王', score: 78, time: '2026-04-25' },
      { username: '小明', score: 72, time: '2026-04-24' },
      { username: '玩家123', score: 65, time: '2026-04-23' },
      { username: '节奏大师', score: 60, time: '2026-04-22' },
      { username: '语音达人', score: 55, time: '2026-04-21' },
      { username: '萌新玩家', score: 48, time: '2026-04-20' },
      { username: '试一试', score: 40, time: '2026-04-19' }
    ]

    const db = wx.cloud.database()
    
    db.collection('rank_list')
      .orderBy('score', 'desc')
      .limit(20)
      .get()
      .then(res => {
        if (res.data.length > 0) {
          this.setData({ rankList: res.data })
        } else {
          this.setData({ rankList: mockData })
        }
      })
      .catch(() => {
        this.setData({ rankList: mockData })
      })
  },

  goBack() {
    wx.navigateBack({
      delta: 1
    })
  }
})
