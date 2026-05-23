/**
 * 数据库管理器
 * 基于 SQLite 的游戏数据管理模块
 */

const fs = require('fs');
const path = require('path');

// 数据库文件路径
const DB_PATH = path.join(__dirname, 'game.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

// 模拟 SQLite 数据库（微信小游戏环境使用 wx.storage）
class DatabaseManager {
  constructor() {
    this.db = null;
    this.isInitialized = false;
  }

  /**
   * 初始化数据库
   */
  async init() {
    if (this.isInitialized) return;
    
    // 在浏览器/微信小游戏环境中使用 localStorage 模拟
    this.db = {
      users: this._loadTable('users'),
      gameRecords: this._loadTable('gameRecords'),
      levels: this._loadTable('levels'),
      leaderboard: this._loadTable('leaderboard'),
      adRecords: this._loadTable('adRecords'),
      errorAnalysis: this._loadTable('errorAnalysis')
    };

    // 初始化关卡数据（如果为空）
    await this._initLevels();

    this.isInitialized = true;
    console.log('数据库初始化完成');
  }

  /**
   * 加载数据表
   */
  _loadTable(tableName) {
    try {
      const data = localStorage.getItem(`game_${tableName}`);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error(`加载表 ${tableName} 失败:`, e);
      return [];
    }
  }

  /**
   * 保存数据表
   */
  _saveTable(tableName, data) {
    try {
      localStorage.setItem(`game_${tableName}`, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error(`保存表 ${tableName} 失败:`, e);
      return false;
    }
  }

  /**
   * 初始化关卡数据
   */
  async _initLevels() {
    if (this.db.levels.length > 0) return;

    const defaultLevels = [
      { id: 1, levelNumber: 1, animalTypes: 2, totalRounds: 8, passThreshold: 6, timePerRound: 1000, description: '入门关卡：2种动物', enabled: true },
      { id: 2, levelNumber: 2, animalTypes: 3, totalRounds: 8, passThreshold: 6, timePerRound: 900, description: '初级关卡：3种动物', enabled: true },
      { id: 3, levelNumber: 3, animalTypes: 4, totalRounds: 8, passThreshold: 6, timePerRound: 850, description: '中级关卡：4种动物', enabled: true },
      { id: 4, levelNumber: 4, animalTypes: 5, totalRounds: 8, passThreshold: 6, timePerRound: 800, description: '高级关卡：5种动物', enabled: true },
      { id: 5, levelNumber: 5, animalTypes: 6, totalRounds: 8, passThreshold: 6, timePerRound: 750, description: '专家关卡：6种动物', enabled: true },
      { id: 6, levelNumber: 6, animalTypes: 7, totalRounds: 8, passThreshold: 6, timePerRound: 700, description: '大师关卡：7种动物', enabled: true },
      { id: 7, levelNumber: 7, animalTypes: 8, totalRounds: 8, passThreshold: 6, timePerRound: 650, description: '终极关卡：8种动物', enabled: true }
    ];

    this.db.levels = defaultLevels;
    this._saveTable('levels', defaultLevels);
  }

  // ==================== 用户相关操作 ====================

  /**
   * 获取或创建用户
   */
  async getUserByOpenId(openId) {
    let user = this.db.users.find(u => u.openId === openId);
    if (!user) {
      user = {
        id: Date.now(),
        openId,
        nickname: '玩家',
        avatar: '',
        level: 1,
        score: 0,
        bestScore: 0,
        totalGames: 0,
        wins: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.db.users.push(user);
      this._saveTable('users', this.db.users);
    }
    return user;
  }

  /**
   * 更新用户信息
   */
  async updateUser(userId, updates) {
    const index = this.db.users.findIndex(u => u.id === userId);
    if (index !== -1) {
      this.db.users[index] = { ...this.db.users[index], ...updates, updatedAt: new Date().toISOString() };
      this._saveTable('users', this.db.users);
      return this.db.users[index];
    }
    return null;
  }

  /**
   * 更新用户关卡进度
   */
  async updateUserLevel(userId, newLevel) {
    return this.updateUser(userId, { level: newLevel });
  }

  /**
   * 更新用户分数
   */
  async updateUserScore(userId, score) {
    const user = this.db.users.find(u => u.id === userId);
    if (user) {
      const newScore = user.score + score;
      const newBestScore = Math.max(user.bestScore, newScore);
      return this.updateUser(userId, { score: newScore, bestScore: newBestScore });
    }
    return null;
  }

  // ==================== 游戏记录相关操作 ====================

  /**
   * 创建游戏记录
   */
  async createGameRecord(data) {
    const record = {
      id: Date.now(),
      userId: data.userId,
      level: data.level,
      correctCount: data.correctCount || 0,
      totalCount: data.totalCount || 8,
      score: data.score || 0,
      isWin: data.isWin || false,
      timeSpent: data.timeSpent || 0,
      createdAt: new Date().toISOString()
    };
    this.db.gameRecords.push(record);
    this._saveTable('gameRecords', this.db.gameRecords);
    
    // 更新用户统计
    await this._updateUserStats(data.userId, data.isWin, data.score);
    
    return record;
  }

  /**
   * 更新用户统计数据
   */
  async _updateUserStats(userId, isWin, score) {
    const user = this.db.users.find(u => u.id === userId);
    if (user) {
      user.totalGames = (user.totalGames || 0) + 1;
      user.wins = (user.wins || 0) + (isWin ? 1 : 0);
      user.score = (user.score || 0) + score;
      user.bestScore = Math.max(user.bestScore || 0, user.score);
      user.updatedAt = new Date().toISOString();
      this._saveTable('users', this.db.users);
    }
  }

  /**
   * 获取用户游戏记录
   */
  async getUserGameRecords(userId, limit = 10) {
    const records = this.db.gameRecords
      .filter(r => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
    return records;
  }

  /**
   * 获取用户最近的游戏记录
   */
  async getLatestGameRecord(userId) {
    const records = this.db.gameRecords
      .filter(r => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return records[0] || null;
  }

  // ==================== 关卡配置相关操作 ====================

  /**
   * 获取关卡配置
   */
  async getLevelConfig(levelNumber) {
    return this.db.levels.find(l => l.levelNumber === levelNumber) || null;
  }

  /**
   * 获取所有关卡配置
   */
  async getAllLevels() {
    return this.db.levels.filter(l => l.enabled).sort((a, b) => a.levelNumber - b.levelNumber);
  }

  /**
   * 获取关卡数量
   */
  async getTotalLevels() {
    return this.db.levels.filter(l => l.enabled).length;
  }

  // ==================== 排行榜相关操作 ====================

  /**
   * 更新排行榜
   */
  async updateLeaderboard(userId, score, level) {
    let entry = this.db.leaderboard.find(l => l.userId === userId);
    if (entry) {
      entry.score = score;
      entry.level = level;
      entry.updatedAt = new Date().toISOString();
    } else {
      entry = {
        id: Date.now(),
        userId,
        score,
        level,
        rank: 0,
        updatedAt: new Date().toISOString()
      };
      this.db.leaderboard.push(entry);
    }
    
    // 重新计算排名
    this.db.leaderboard.sort((a, b) => b.score - a.score);
    this.db.leaderboard.forEach((item, index) => {
      item.rank = index + 1;
    });
    
    this._saveTable('leaderboard', this.db.leaderboard);
    return entry;
  }

  /**
   * 获取排行榜（前N名）
   */
  async getLeaderboard(limit = 10) {
    const topEntries = this.db.leaderboard
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    
    // 关联用户信息
    return topEntries.map(entry => {
      const user = this.db.users.find(u => u.id === entry.userId);
      return {
        ...entry,
        nickname: user?.nickname || '匿名玩家',
        avatar: user?.avatar || ''
      };
    });
  }

  /**
   * 获取用户排名
   */
  async getUserRank(userId) {
    const entry = this.db.leaderboard.find(l => l.userId === userId);
    return entry?.rank || null;
  }

  // ==================== 广告记录相关操作 ====================

  /**
   * 创建广告记录
   */
  async createAdRecord(data) {
    const record = {
      id: Date.now(),
      userId: data.userId,
      adType: data.adType,
      adSource: data.adSource || '',
      duration: data.duration || 0,
      completed: data.completed || false,
      skipped: data.skipped || false,
      createdAt: new Date().toISOString()
    };
    this.db.adRecords.push(record);
    this._saveTable('adRecords', this.db.adRecords);
    return record;
  }

  /**
   * 获取用户广告记录
   */
  async getUserAdRecords(userId, limit = 10) {
    return this.db.adRecords
      .filter(r => r.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  /**
   * 获取用户今日广告观看次数
   */
  async getUserTodayAdCount(userId) {
    const today = new Date().toDateString();
    return this.db.adRecords.filter(r => {
      return r.userId === userId && 
             new Date(r.createdAt).toDateString() === today;
    }).length;
  }

  // ==================== 错误分析相关操作 ====================

  /**
   * 创建错误分析记录
   */
  async createErrorAnalysis(data) {
    const record = {
      id: Date.now(),
      gameRecordId: data.gameRecordId,
      roundIndex: data.roundIndex,
      animalName: data.animalName,
      isCorrect: data.isCorrect,
      userAnswer: data.userAnswer || '',
      correctAnswer: data.correctAnswer
    };
    this.db.errorAnalysis.push(record);
    this._saveTable('errorAnalysis', this.db.errorAnalysis);
    return record;
  }

  /**
   * 批量创建错误分析记录
   */
  async createErrorAnalysisBatch(gameRecordId, items) {
    const records = items.map((item, index) => ({
      id: Date.now() + index,
      gameRecordId,
      roundIndex: index,
      animalName: item.animalName,
      isCorrect: item.isCorrect,
      userAnswer: item.userAnswer || '',
      correctAnswer: item.correctAnswer
    }));
    this.db.errorAnalysis.push(...records);
    this._saveTable('errorAnalysis', this.db.errorAnalysis);
    return records;
  }

  /**
   * 获取游戏记录的错误分析
   */
  async getErrorAnalysisByGameRecord(gameRecordId) {
    return this.db.errorAnalysis
      .filter(e => e.gameRecordId === gameRecordId)
      .sort((a, b) => a.roundIndex - b.roundIndex);
  }

  /**
   * 获取用户的错误统计
   */
  async getUserErrorStats(userId) {
    const userRecords = this.db.gameRecords.filter(r => r.userId === userId);
    const gameRecordIds = userRecords.map(r => r.id);
    
    const allErrors = this.db.errorAnalysis.filter(e => 
      gameRecordIds.includes(e.gameRecordId) && !e.isCorrect
    );
    
    // 统计错误最多的动物
    const errorCount = {};
    allErrors.forEach(e => {
      errorCount[e.animalName] = (errorCount[e.animalName] || 0) + 1;
    });
    
    return {
      totalErrors: allErrors.length,
      errorByAnimal: errorCount,
      mostErrorAnimal: Object.entries(errorCount).sort((a, b) => b[1] - a[1])[0]?.[0] || null
    };
  }

  // ==================== 数据统计相关操作 ====================

  /**
   * 获取游戏统计数据
   */
  async getGameStats() {
    const totalUsers = this.db.users.length;
    const totalGames = this.db.gameRecords.length;
    const totalWins = this.db.gameRecords.filter(r => r.isWin).length;
    const totalAdViews = this.db.adRecords.length;
    
    return {
      totalUsers,
      totalGames,
      totalWins,
      winRate: totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0,
      totalAdViews,
      avgScore: totalGames > 0 
        ? Math.round(this.db.gameRecords.reduce((sum, r) => sum + r.score, 0) / totalGames) 
        : 0
    };
  }

  /**
   * 重置数据库（测试用）
   */
  async resetDatabase() {
    localStorage.removeItem('game_users');
    localStorage.removeItem('game_gameRecords');
    localStorage.removeItem('game_leaderboard');
    localStorage.removeItem('game_adRecords');
    localStorage.removeItem('game_errorAnalysis');
    
    // 保留关卡数据
    const levels = this.db.levels;
    
    this.db = {
      users: [],
      gameRecords: [],
      levels: levels.length > 0 ? levels : await this._initLevels(),
      leaderboard: [],
      adRecords: [],
      errorAnalysis: []
    };
    
    console.log('数据库已重置');
  }
}

// 创建单例实例
const dbManager = new DatabaseManager();

// 导出模块
module.exports = {
  dbManager,
  DatabaseManager
};
