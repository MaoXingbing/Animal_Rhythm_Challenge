/**
 * 广告管理器
 * 用于管理游戏中的广告内容和播放逻辑
 * 
 * 使用说明：
 * 1. 将视频广告文件放入此文件夹
 * 2. 在 adConfig 中配置广告信息
 * 3. 在游戏中调用相应的接口
 */

// 广告配置
const adConfig = {
  // 错误解析广告
  errorAnalysis: {
    type: 'video', // 'video' | 'image' | 'native'
    source: './error-analysis-ad.mp4', // 广告文件路径
    duration: 15, // 广告时长（秒）
    skipAfter: 5, // 可跳过时间（秒）
    enabled: false, // 设置为 true 表示有真实广告
    hasRealAd: false // 是否有真实广告文件
  },
  
  // 排名广告
  ranking: {
    type: 'video', // 'video' | 'image' | 'native'
    source: './ranking-ad.mp4', // 广告文件路径
    duration: 15, // 广告时长（秒）
    skipAfter: 5, // 可跳过时间（秒）
    enabled: false, // 设置为 true 表示有真实广告
    hasRealAd: false // 是否有真实广告文件
  },
  
  // 奖励广告（预留）
  reward: {
    type: 'video',
    source: './reward-ad.mp4',
    duration: 20,
    skipAfter: 8,
    enabled: false,
    hasRealAd: false
  }
};

// 广告状态
let currentAd = null;
let adCallback = null;
let skipTimer = null;

/**
 * 初始化广告管理器
 */
function initAdManager() {
  console.log('广告管理器已初始化');
}

/**
 * 检查是否有真实广告
 * @param {string} adType - 广告类型
 * @returns {boolean} - 是否有真实广告
 */
function hasRealAd(adType) {
  const config = getAdConfig(adType);
  return config && config.enabled && config.hasRealAd;
}

/**
 * 播放广告
 * @param {string} adType - 广告类型：'error', 'rank', 'reward'
 * @param {Object} options - 选项
 * @param {Function} options.onComplete - 广告完成回调
 * @param {Function} options.onSkip - 广告跳过回调
 * @param {Function} options.onError - 广告错误回调
 */
function playAd(adType, options = {}) {
  const config = getAdConfig(adType);
  
  if (!config || !config.enabled) {
    console.warn(`广告类型 ${adType} 未配置或未启用`);
    options.onComplete && options.onComplete();
    return;
  }
  
  adCallback = options;
  currentAd = {
    type: adType,
    config: config,
    startTime: Date.now()
  };
  
  console.log(`开始播放广告: ${adType}`);
  
  // 当前使用模拟倒计时，实际项目中替换为真实广告SDK
  simulateAd(config);
}

/**
 * 获取广告配置
 */
function getAdConfig(adType) {
  const configMap = {
    'error': adConfig.errorAnalysis,
    'rank': adConfig.ranking,
    'reward': adConfig.reward
  };
  return configMap[adType];
}

/**
 * 模拟广告播放（当前实现）
 * 实际项目中替换为真实的视频广告播放逻辑
 */
function simulateAd(config) {
  // 模拟广告播放时长
  const adDuration = config.duration * 1000;
  
  // 设置跳过定时器
  if (config.skipAfter > 0) {
    skipTimer = setTimeout(() => {
      console.log('广告可跳过');
      adCallback.onSkip && adCallback.onSkip();
    }, config.skipAfter * 1000);
  }
  
  // 广告播放完成
  setTimeout(() => {
    clearTimeout(skipTimer);
    console.log('广告播放完成');
    adCallback.onComplete && adCallback.onComplete();
    currentAd = null;
    adCallback = null;
  }, adDuration);
}

/**
 * 跳过广告
 */
function skipAd() {
  if (!currentAd) return;
  
  clearTimeout(skipTimer);
  console.log(`跳过广告: ${currentAd.type}`);
  
  if (adCallback && adCallback.onSkip) {
    adCallback.onSkip();
  }
  
  currentAd = null;
  adCallback = null;
}

/**
 * 检查是否有广告正在播放
 */
function isAdPlaying() {
  return currentAd !== null;
}

/**
 * 获取当前播放的广告信息
 */
function getCurrentAd() {
  return currentAd;
}

/**
 * 销毁广告管理器
 */
function destroyAdManager() {
  clearTimeout(skipTimer);
  currentAd = null;
  adCallback = null;
  console.log('广告管理器已销毁');
}

// 导出接口
export {
  initAdManager,
  playAd,
  skipAd,
  isAdPlaying,
  getCurrentAd,
  destroyAdManager,
  adConfig,
  hasRealAd
};
