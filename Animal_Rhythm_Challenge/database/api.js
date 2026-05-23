/**
 * 数据库 API 接口
 * 提供简洁的数据操作接口，供 Vue 组件调用
 */

const { dbManager } = require('./db-manager');
const auth = require('./auth');

// ==================== 用户 API ====================

/**
 * 获取当前用户
 * @param {string} openId - 用户唯一标识
 * @returns {Object} 用户信息
 */
async function getCurrentUser(openId = 'default_user') {
  await dbManager.init();
  return dbManager.getUserByOpenId(openId);
}

/**
 * 更新用户信息
 * @param {number} userId - 用户ID
 * @param {Object} updates - 更新内容
 * @returns {Object} 更新后的用户信息
 */
async function updateUser(userId, updates) {
  await dbManager.init();
  return dbManager.updateUser(userId, updates);
}

/**
 * 更新用户关卡
 * @param {number} userId - 用户ID
 * @param {number} newLevel - 新关卡
 * @returns {Object} 更新后的用户信息
 */
async function updateUserLevel(userId, newLevel) {
  await dbManager.init();
  return dbManager.updateUserLevel(userId, newLevel);
}

// ==================== 游戏记录 API ====================

/**
 * 保存游戏结果
 * @param {Object} data - 游戏数据
 * @returns {Object} 游戏记录
 */
async function saveGameResult(data) {
  await dbManager.init();
  
  // 创建游戏记录
  const record = await dbManager.createGameRecord({
    userId: data.userId,
    level: data.level,
    correctCount: data.correctCount,
    totalCount: data.totalCount,
    score: data.score,
    isWin: data.isWin,
    timeSpent: data.timeSpent
  });
  
  // 如果有错误分析数据，保存错误分析
  if (data.errorAnalysis && data.errorAnalysis.length > 0) {
    await dbManager.createErrorAnalysisBatch(record.id, data.errorAnalysis);
  }
  
  // 更新排行榜
  const user = await dbManager.getUserByOpenId(data.userId.toString());
  if (user) {
    await dbManager.updateLeaderboard(user.id, user.score, user.level);
  }
  
  return record;
}

/**
 * 获取用户最近游戏记录
 * @param {number} userId - 用户ID
 * @param {number} limit - 数量限制
 * @returns {Array} 游戏记录列表
 */
async function getUserGameHistory(userId, limit = 10) {
  await dbManager.init();
  return dbManager.getUserGameRecords(userId, limit);
}

/**
 * 获取最近一次游戏记录
 * @param {number} userId - 用户ID
 * @returns {Object|null} 游戏记录
 */
async function getLastGameRecord(userId) {
  await dbManager.init();
  return dbManager.getLatestGameRecord(userId);
}

// ==================== 关卡配置 API ====================

/**
 * 获取关卡配置
 * @param {number} levelNumber - 关卡编号
 * @returns {Object|null} 关卡配置
 */
async function getLevelConfig(levelNumber) {
  await dbManager.init();
  return dbManager.getLevelConfig(levelNumber);
}

/**
 * 获取所有关卡列表
 * @returns {Array} 关卡列表
 */
async function getAllLevels() {
  await dbManager.init();
  return dbManager.getAllLevels();
}

/**
 * 获取总关卡数
 * @returns {number} 关卡数量
 */
async function getTotalLevels() {
  await dbManager.init();
  return dbManager.getTotalLevels();
}

// ==================== 排行榜 API ====================

/**
 * 获取排行榜
 * @param {number} limit - 数量限制
 * @returns {Array} 排行榜列表
 */
async function getLeaderboard(limit = 10) {
  await dbManager.init();
  return dbManager.getLeaderboard(limit);
}

/**
 * 获取用户排名
 * @param {number} userId - 用户ID
 * @returns {number|null} 排名
 */
async function getUserRank(userId) {
  await dbManager.init();
  return dbManager.getUserRank(userId);
}

// ==================== 广告记录 API ====================

/**
 * 记录广告观看
 * @param {Object} data - 广告数据
 * @returns {Object} 广告记录
 */
async function recordAdView(data) {
  await dbManager.init();
  return dbManager.createAdRecord({
    userId: data.userId,
    adType: data.adType,
    adSource: data.adSource,
    duration: data.duration,
    completed: data.completed,
    skipped: data.skipped
  });
}

/**
 * 获取用户今日广告观看次数
 * @param {number} userId - 用户ID
 * @returns {number} 广告观看次数
 */
async function getTodayAdCount(userId) {
  await dbManager.init();
  return dbManager.getUserTodayAdCount(userId);
}

// ==================== 错误分析 API ====================

/**
 * 获取游戏错误分析
 * @param {number} gameRecordId - 游戏记录ID
 * @returns {Array} 错误分析列表
 */
async function getErrorAnalysis(gameRecordId) {
  await dbManager.init();
  return dbManager.getErrorAnalysisByGameRecord(gameRecordId);
}

/**
 * 获取用户错误统计
 * @param {number} userId - 用户ID
 * @returns {Object} 错误统计
 */
async function getUserErrorStats(userId) {
  await dbManager.init();
  return dbManager.getUserErrorStats(userId);
}

// ==================== 统计数据 API ====================

/**
 * 获取游戏统计数据
 * @returns {Object} 统计数据
 */
async function getGameStats() {
  await dbManager.init();
  return dbManager.getGameStats();
}

// ==================== 工具函数 ====================

/**
 * 初始化数据库
 */
async function initDatabase() {
  return dbManager.init();
}

/**
 * 重置数据库（测试用）
 */
async function resetDatabase() {
  return dbManager.resetDatabase();
}

// 导出所有 API
module.exports = {
  // 用户相关
  getCurrentUser,
  updateUser,
  updateUserLevel,
  
  // 游戏记录相关
  saveGameResult,
  getUserGameHistory,
  getLastGameRecord,
  
  // 关卡配置相关
  getLevelConfig,
  getAllLevels,
  getTotalLevels,
  
  // 排行榜相关
  getLeaderboard,
  getUserRank,
  
  // 广告记录相关
  recordAdView,
  getTodayAdCount,
  
  // 错误分析相关
  getErrorAnalysis,
  getUserErrorStats,
  
  // 统计数据相关
  getGameStats,
  
  // 工具函数
  initDatabase,
  resetDatabase,
  
  // ===== 认证系统 =====
  LoginType: auth.LoginType,
  
  // 登录方法
  loginWithWechat: auth.loginWithWechat,
  loginAnonymous: auth.loginAnonymous,
  loginAsGuest: auth.loginAsGuest,
  loginWithCredentials: auth.loginWithCredentials,
  
  // 登录状态管理
  checkLoginStatus: auth.checkLoginStatus,
  logout: auth.logout,
  getCurrentUser: auth.getCurrentUser,
  getLoginToken: auth.getLoginToken,
  isLoggedIn: auth.isLoggedIn,
  isGuest: auth.isGuest,
  getLoginType: auth.getLoginType,
  
  // 用户升级
  upgradeAnonymousToWechat: auth.upgradeAnonymousToWechat,
  
  // 验证码
  generateVerificationCode: auth.generateVerificationCode,
  verifyCode: auth.verifyCode
};
