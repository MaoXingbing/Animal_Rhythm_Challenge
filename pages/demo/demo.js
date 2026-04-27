Page({
  data: {
    isRecording: false,
    statusText: '准备就绪',
    status: 'ready',
    resultText: '还没有识别结果',
    logs: [],
    recorderManager: null
  },

  onLoad() {
    this.data.recorderManager = wx.getRecorderManager()
    
    this.addLog('✅ 页面加载完成')
    
    wx.authorize({
      scope: 'scope.record',
      success: () => {
        this.addLog('✅ 录音权限已获取')
      },
      fail: (err) => {
        this.addLog('❌ 录音权限被拒绝: ' + JSON.stringify(err))
      }
    })
    
    this.data.recorderManager.onStart(() => {
      this.addLog('🎙️ 录音开始回调触发')
    })
    
    this.data.recorderManager.onStop((res) => {
      this.addLog('⏹️ 录音停止回调触发')
      this.addLog('📁 临时文件路径: ' + res.tempFilePath)
      this.addLog('📊 文件大小: ' + res.fileSize + ' 字节')
      this.addLog('⏱️ 录音时长: ' + res.duration + ' 毫秒')
      
      const fs = wx.getFileSystemManager()
      try {
        const buffer = fs.readFileSync(res.tempFilePath)
        this.addLog('✅ 读取文件成功: ' + buffer.byteLength + ' 字节')
        const base64 = wx.arrayBufferToBase64(buffer)
        this.addLog('✅ Base64长度: ' + base64.length)
        
        this.setData({
          resultText: '录音成功！长度: ' + (res.duration / 1000).toFixed(1) + '秒'
        })
        
        this.mockRecognize(res.tempFilePath)
      } catch (e) {
        this.addLog('❌ 读取文件失败: ' + e.message)
      }
    })
    
    this.data.recorderManager.onError((err) => {
      this.addLog('❌ 录音错误: ' + JSON.stringify(err))
    })
  },

  startRecord() {
    this.addLog('👆 用户按下按钮')
    
    const options = {
      duration: 10000,
      format: 'mp3',
      sampleRate: 16000,
      numberOfChannels: 1,
      encodeBitRate: 48000
    }
    
    this.addLog('⚙️ 调用 recorderManager.start()')
    
    this.data.recorderManager.start(options)
    
    this.setData({
      isRecording: true,
      status: 'recording',
      statusText: '正在录音...'
    })
  },

  stopRecord() {
    this.addLog('👆 用户松开按钮')
    this.addLog('⚙️ 调用 recorderManager.stop()')
    
    this.data.recorderManager.stop()
    
    this.setData({
      isRecording: false,
      status: 'processing',
      statusText: '处理中...'
    })
  },

  mockRecognize(filePath) {
    this.addLog('🧠 开始模拟识别')
    
    setTimeout(() => {
      const answers = ['虎狮象猴兔熊狐马', '虎 狮 象 猴', '你好世界', '']
      const result = answers[Math.floor(Math.random() * answers.length)]
      
      this.addLog('✅ 模拟识别结果: ' + result)
      this.addLog('='.repeat(30))
      
      this.setData({
        resultText: result || '(空)',
        status: 'done',
        statusText: '识别完成'
      })
    }, 1000)
  },

  addLog(text) {
    const time = new Date().toLocaleTimeString()
    const logs = this.data.logs
    logs.unshift(`[${time}] ${text}`)
    if (logs.length > 20) logs.pop()
    this.setData({ logs })
  }
})
