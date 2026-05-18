const APPID = '你的腾讯云APPID'
const SECRET_ID = '你的SecretId'
const SECRET_KEY = '你的SecretKey'

function speechToText(filePath) {
  return new Promise((resolve, reject) => {
    
    const fs = wx.getFileSystemManager()
    const fileContent = fs.readFileSync(filePath, 'base64')
    
    wx.request({
      url: 'https://asr.tencentcloudapi.com',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'X-TC-Action': 'SentenceRecognition',
        'X-TC-Version': '2019-06-14',
        'X-TC-Region': 'ap-guangzhou'
      },
      data: {
        EngSerViceType: '16k_zh',
        SourceType: 1,
        VoiceFormat: 'mp3',
        Data: fileContent,
        DataLen: fileContent.length,
        SpeakerDiarization: 0
      },
      success: (res) => {
        if (res.data.Response) {
          const text = res.data.Response.Result || ''
          console.log('识别结果:', text)
          resolve(text)
        } else {
          resolve('')
        }
      },
      fail: (err) => {
        console.error('识别失败:', err)
        resolve('')
      }
    })
  })
}

function simpleRecognition(userText) {
  const keywords = ['老', '虎', '狮', '子', '大', '象', '猴', '兔', '熊', '猫', '狗', '狐', '狸', '斑', '马']
  
  let result = ''
  for (let word of userText) {
    if (keywords.includes(word)) {
      result += word
    }
  }
  
  return result || userText
}

module.exports = {
  speechToText,
  simpleRecognition
}
