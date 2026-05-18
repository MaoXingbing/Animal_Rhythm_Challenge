const CONFIG = {
  USE_REAL_ASR: false,
  SecretId: '你的SecretId',
  SecretKey: '你的SecretKey'
}

async function voiceToText(tempFilePath) {
  
  if (!CONFIG.USE_REAL_ASR) {
    console.log('⚠️ 当前为模拟识别模式，改成USE_REAL_ASR=true开启真实识别')
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockTexts = ['虎', '狮', '象', '猴', '兔', '熊', '狐', '马', '']
        const randomText = mockTexts[Math.floor(Math.random() * mockTexts.length)]
        console.log('🎤 模拟识别结果:', randomText)
        resolve(randomText)
      }, 800)
    })
  }
  
  return cloudFunctionASR(tempFilePath)
}

async function cloudFunctionASR(tempFilePath) {
  return new Promise((resolve) => {
    const fs = wx.getFileSystemManager()
    const fileBuffer = fs.readFileSync(tempFilePath)
    const base64 = wx.arrayBufferToBase64(fileBuffer)
    
    wx.cloud.callFunction({
      name: 'asrCall',
      data: {
        base64: base64,
        len: fileBuffer.byteLength
      },
      success: (res) => {
        console.log('✅ 云函数识别结果:', res.result)
        resolve(res.result.text || '')
      },
      fail: (err) => {
        console.log('❌ 云函数失败:', err)
        resolve('')
      }
    })
  })
}

module.exports = {
  voiceToText,
  CONFIG
}
