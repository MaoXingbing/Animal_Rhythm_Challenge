/**
 * 用户认证系统
 * 支持多种登录方式：微信登录、匿名登录、游客模式等
 */

const { dbManager } = require('./db-manager');

// 登录类型枚举
const LoginType = {
  WECHAT: 'wechat',      // 微信登录
  ANONYMOUS: 'anonymous', // 匿名登录
  GUEST: 'guest',        // 游客模式
  CUSTOM: 'custom'       // 自定义登录
};

// 当前登录用户
let currentUser = null;
let loginToken = null;

/**
 * 生成唯一Token
 */
function generateToken() {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * 存储登录状态
 */
function saveLoginState(user, token) {
  currentUser = user;
  loginToken = token;
  
  // 保存到 localStorage
  localStorage.setItem('game_login_token', token);
  localStorage.setItem('game_current_user', JSON.stringify(user));
}

/**
 * 清除登录状态
 */
function clearLoginState() {
  currentUser = null;
  loginToken = null;
  
  localStorage.removeItem('game_login_token');
  localStorage.removeItem('game_current_user');
}

/**
 * 微信登录（模拟）
 * @param {Object} wxUserInfo - 微信用户信息
 * @returns {Object} 登录结果
 */
async function loginWithWechat(wxUserInfo) {
  await dbManager.init();
  
  const { openId, nickname, avatar } = wxUserInfo;
  
  // 获取或创建用户
  let user = await dbManager.getUserByOpenId(openId);
  
  // 更新用户信息
  if (nickname) user.nickname = nickname;
  if (avatar) user.avatar = avatar;
  await dbManager.updateUser(user.id, user);
  
  // 生成登录Token
  const token = generateToken();
  saveLoginState(user, token);
  
  return {
    success: true,
    user,
    token,
    loginType: LoginType.WECHAT
  };
}

/**
 * 匿名登录
 * @returns {Object} 登录结果
 */
async function loginAnonymous() {
  await dbManager.init();
  
  // 生成匿名用户ID
  const anonymousId = `anonymous_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  
  // 创建匿名用户
  let user = await dbManager.getUserByOpenId(anonymousId);
  user.nickname = `匿名玩家${Math.floor(Math.random() * 10000)}`;
  await dbManager.updateUser(user.id, user);
  
  // 生成登录Token
  const token = generateToken();
  saveLoginState(user, token);
  
  return {
    success: true,
    user,
    token,
    loginType: LoginType.ANONYMOUS
  };
}

/**
 * 游客登录（不保存数据）
 * @returns {Object} 登录结果
 */
async function loginAsGuest() {
  // 游客模式不创建持久化用户
  const guestUser = {
    id: `guest_${Date.now()}`,
    openId: 'guest',
    nickname: '游客',
    avatar: '',
    level: 1,
    score: 0,
    bestScore: 0,
    totalGames: 0,
    wins: 0,
    isGuest: true
  };
  
  const token = generateToken();
  saveLoginState(guestUser, token);
  
  return {
    success: true,
    user: guestUser,
    token,
    loginType: LoginType.GUEST
  };
}

/**
 * 自定义登录（账号密码）
 * @param {string} username - 用户名
 * @param {string} password - 密码（建议加密后传递）
 * @returns {Object} 登录结果
 */
async function loginWithCredentials(username, password) {
  await dbManager.init();
  
  // 在实际项目中，这里应该调用后端API验证账号密码
  // 当前模拟实现：使用用户名作为openId
  const customId = `custom_${username}`;
  
  let user = await dbManager.getUserByOpenId(customId);
  user.nickname = username;
  await dbManager.updateUser(user.id, user);
  
  const token = generateToken();
  saveLoginState(user, token);
  
  return {
    success: true,
    user,
    token,
    loginType: LoginType.CUSTOM
  };
}

/**
 * 检查登录状态
 * @returns {Object|null} 当前用户
 */
async function checkLoginStatus() {
  // 如果已有登录用户，直接返回
  if (currentUser) {
    return currentUser;
  }
  
  // 尝试从 localStorage 恢复登录状态
  const savedToken = localStorage.getItem('game_login_token');
  const savedUser = localStorage.getItem('game_current_user');
  
  if (savedToken && savedUser) {
    try {
      const user = JSON.parse(savedUser);
      
      // 如果是游客模式，直接恢复
      if (user.isGuest) {
        saveLoginState(user, savedToken);
        return user;
      }
      
      // 如果是真实用户，验证用户是否存在
      await dbManager.init();
      const dbUser = await dbManager.getUserByOpenId(user.openId);
      
      if (dbUser) {
        saveLoginState(dbUser, savedToken);
        return dbUser;
      }
    } catch (e) {
      console.error('恢复登录状态失败:', e);
    }
  }
  
  return null;
}

/**
 * 登出
 * @returns {boolean} 是否成功
 */
function logout() {
  clearLoginState();
  return true;
}

/**
 * 获取当前登录用户
 * @returns {Object|null} 当前用户
 */
function getCurrentUser() {
  return currentUser;
}

/**
 * 获取登录Token
 * @returns {string|null} Token
 */
function getLoginToken() {
  return loginToken;
}

/**
 * 检查是否已登录
 * @returns {boolean} 是否已登录
 */
function isLoggedIn() {
  return currentUser !== null;
}

/**
 * 检查是否是游客模式
 * @returns {boolean} 是否是游客
 */
function isGuest() {
  return currentUser?.isGuest || false;
}

/**
 * 获取登录类型
 * @returns {string|null} 登录类型
 */
function getLoginType() {
  if (!currentUser) return null;
  if (currentUser.isGuest) return LoginType.GUEST;
  if (currentUser.openId.startsWith('anonymous_')) return LoginType.ANONYMOUS;
  if (currentUser.openId.startsWith('custom_')) return LoginType.CUSTOM;
  return LoginType.WECHAT;
}

/**
 * 匿名用户升级为正式用户
 * @param {Object} wxUserInfo - 微信用户信息
 * @returns {Object} 升级结果
 */
async function upgradeAnonymousToWechat(wxUserInfo) {
  if (!currentUser || !currentUser.openId.startsWith('anonymous_')) {
    return {
      success: false,
      message: '当前不是匿名用户'
    };
  }
  
  await dbManager.init();
  const { openId, nickname, avatar } = wxUserInfo;
  
  // 检查微信用户是否已存在
  const existingUser = await dbManager.getUserByOpenId(openId);
  
  if (existingUser) {
    // 如果微信用户已存在，合并数据
    existingUser.score += currentUser.score;
    existingUser.bestScore = Math.max(existingUser.bestScore, currentUser.bestScore);
    existingUser.totalGames += currentUser.totalGames;
    existingUser.wins += currentUser.wins;
    existingUser.level = Math.max(existingUser.level, currentUser.level);
    
    if (nickname) existingUser.nickname = nickname;
    if (avatar) existingUser.avatar = avatar;
    
    await dbManager.updateUser(existingUser.id, existingUser);
    
    // 删除原匿名用户数据（可选）
    // ...
    
    const token = generateToken();
    saveLoginState(existingUser, token);
    
    return {
      success: true,
      user: existingUser,
      message: '账号合并成功'
    };
  } else {
    // 将匿名用户转换为微信用户
    currentUser.openId = openId;
    if (nickname) currentUser.nickname = nickname;
    if (avatar) currentUser.avatar = avatar;
    
    await dbManager.updateUser(currentUser.id, currentUser);
    
    const token = generateToken();
    saveLoginState(currentUser, token);
    
    return {
      success: true,
      user: currentUser,
      message: '账号升级成功'
    };
  }
}

/**
 * 生成验证码（用于注册/找回密码）
 * @param {string} phone - 手机号
 * @returns {Object} 验证码结果
 */
function generateVerificationCode(phone) {
  // 模拟生成4位验证码
  const code = Math.floor(1000 + Math.random() * 9000).toString();
  
  // 在实际项目中，这里应该调用短信服务发送验证码
  console.log(`向 ${phone} 发送验证码: ${code}`);
  
  // 临时存储验证码（有效期5分钟）
  localStorage.setItem(`game_verify_code_${phone}`, JSON.stringify({
    code,
    expireTime: Date.now() + 5 * 60 * 1000
  }));
  
  return {
    success: true,
    code // 仅用于测试，实际项目中不应返回验证码
  };
}

/**
 * 验证验证码
 * @param {string} phone - 手机号
 * @param {string} code - 验证码
 * @returns {boolean} 是否验证通过
 */
function verifyCode(phone, code) {
  const stored = localStorage.getItem(`game_verify_code_${phone}`);
  
  if (!stored) return false;
  
  try {
    const { code: storedCode, expireTime } = JSON.parse(stored);
    
    if (Date.now() > expireTime) {
      localStorage.removeItem(`game_verify_code_${phone}`);
      return false;
    }
    
    if (code === storedCode) {
      localStorage.removeItem(`game_verify_code_${phone}`);
      return true;
    }
    
    return false;
  } catch (e) {
    return false;
  }
}

// 导出模块
module.exports = {
  // 登录类型
  LoginType,
  
  // 登录方法
  loginWithWechat,
  loginAnonymous,
  loginAsGuest,
  loginWithCredentials,
  
  // 登录状态管理
  checkLoginStatus,
  logout,
  getCurrentUser,
  getLoginToken,
  isLoggedIn,
  isGuest,
  getLoginType,
  
  // 用户升级
  upgradeAnonymousToWechat,
  
  // 验证码
  generateVerificationCode,
  verifyCode
};
