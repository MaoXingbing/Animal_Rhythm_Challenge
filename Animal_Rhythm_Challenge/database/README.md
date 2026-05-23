# 数据库系统说明

## 概述

本数据库系统为「动物节奏大挑战」游戏设计，使用 **localStorage** 作为数据存储方案（兼容微信小游戏环境），提供完整的用户管理、游戏记录、排行榜、广告统计和用户认证功能。

## 目录结构

```
database/
├── schema.sql          # 数据库Schema设计（SQLite格式）
├── db-manager.js       # 数据库管理器核心模块
├── auth.js             # 用户认证系统
├── api.js              # 数据操作API接口
└── README.md           # 使用说明文档
```

## 数据表结构

### 1. 用户表 (users)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 用户ID（主键） |
| openId | VARCHAR(64) | 用户唯一标识 |
| nickname | VARCHAR(100) | 用户昵称 |
| avatar | VARCHAR(500) | 头像URL |
| level | INTEGER | 当前关卡 |
| score | INTEGER | 总积分 |
| bestScore | INTEGER | 最高分 |
| totalGames | INTEGER | 总游戏次数 |
| wins | INTEGER | 获胜次数 |
| createdAt | TIMESTAMP | 创建时间 |
| updatedAt | TIMESTAMP | 更新时间 |

### 2. 游戏记录表 (gameRecords)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 记录ID（主键） |
| userId | INTEGER | 用户ID |
| level | INTEGER | 游戏关卡 |
| correctCount | INTEGER | 答对数量 |
| totalCount | INTEGER | 总题数 |
| score | INTEGER | 本局得分 |
| isWin | BOOLEAN | 是否通关 |
| timeSpent | INTEGER | 用时（毫秒） |
| createdAt | TIMESTAMP | 创建时间 |

### 3. 关卡配置表 (levels)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 配置ID（主键） |
| levelNumber | INTEGER | 关卡编号 |
| animalTypes | INTEGER | 动物种类数量 |
| totalRounds | INTEGER | 总回合数 |
| passThreshold | INTEGER | 通关阈值 |
| timePerRound | INTEGER | 每回合时间（毫秒） |
| description | TEXT | 关卡描述 |
| enabled | BOOLEAN | 是否启用 |

### 4. 排行榜表 (leaderboard)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 记录ID（主键） |
| userId | INTEGER | 用户ID |
| score | INTEGER | 分数 |
| level | INTEGER | 达到关卡 |
| rank | INTEGER | 排名 |
| updatedAt | TIMESTAMP | 更新时间 |

### 5. 广告记录表 (adRecords)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 记录ID（主键） |
| userId | INTEGER | 用户ID |
| adType | VARCHAR(20) | 广告类型 |
| adSource | VARCHAR(200) | 广告来源 |
| duration | INTEGER | 观看时长（秒） |
| completed | BOOLEAN | 是否完成观看 |
| skipped | BOOLEAN | 是否跳过 |
| createdAt | TIMESTAMP | 创建时间 |

### 6. 错误分析表 (errorAnalysis)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 记录ID（主键） |
| gameRecordId | INTEGER | 游戏记录ID |
| roundIndex | INTEGER | 回合索引 |
| animalName | VARCHAR(50) | 动物名称 |
| isCorrect | BOOLEAN | 是否正确 |
| userAnswer | VARCHAR(50) | 用户答案 |
| correctAnswer | VARCHAR(50) | 正确答案 |

## API 使用示例

### 初始化数据库

```javascript
const { initDatabase } = require('./database/api');

// 在应用启动时初始化
async function bootstrap() {
  await initDatabase();
  console.log('数据库初始化完成');
}
```

### 用户操作

```javascript
const { getCurrentUser, updateUser } = require('./database/api');

// 获取或创建用户
const user = await getCurrentUser('user_openid_xxx');

// 更新用户信息
await updateUser(user.id, {
  nickname: '新昵称',
  avatar: '头像URL'
});
```

### 保存游戏结果

```javascript
const { saveGameResult } = require('./database/api');

const result = await saveGameResult({
  userId: 1,
  level: 3,
  correctCount: 7,
  totalCount: 8,
  score: 100,
  isWin: true,
  timeSpent: 15000,
  errorAnalysis: [
    { animalName: '猫', isCorrect: true, correctAnswer: 'cat' },
    { animalName: '狗', isCorrect: false, userAnswer: 'cat', correctAnswer: 'dog' }
  ]
});
```

### 获取排行榜

```javascript
const { getLeaderboard } = require('./database/api');

// 获取前10名
const leaderboard = await getLeaderboard(10);
console.log(leaderboard);
```

### 记录广告观看

```javascript
const { recordAdView } = require('./database/api');

await recordAdView({
  userId: 1,
  adType: 'error',        // error | rank | reward
  adSource: 'video_ad',
  duration: 15,
  completed: true,
  skipped: false
});
```

## 数据持久化说明

由于微信小游戏环境限制，本系统使用 `localStorage` 进行数据存储：

- 数据以 JSON 格式存储在 localStorage 中
- 每个数据表对应一个 localStorage key
- 数据格式：`game_<tableName>`

### localStorage Key 映射

| 表名 | localStorage Key |
|------|------------------|
| users | game_users |
| gameRecords | game_gameRecords |
| levels | game_levels |
| leaderboard | game_leaderboard |
| adRecords | game_adRecords |
| errorAnalysis | game_errorAnalysis |

## 扩展说明

### 切换到真实数据库

如需切换到 SQLite/MySQL 等真实数据库，只需修改 `db-manager.js` 中的数据库操作实现，API 接口保持不变。

### 数据迁移

```javascript
// 从 localStorage 导出数据
const users = JSON.parse(localStorage.getItem('game_users'));

// 导入到新数据库
// INSERT INTO users (...) VALUES (...);
```

## 用户认证系统

### 登录方式

| 登录类型 | 说明 | 数据持久化 |
|----------|------|------------|
| **微信登录** | 使用微信账号登录 | 是 |
| **匿名登录** | 自动生成匿名账号 | 是 |
| **游客模式** | 临时登录，不保存数据 | 否 |
| **账号密码** | 自定义账号密码登录 | 是 |

### 登录 API 使用示例

```javascript
const { 
  loginWithWechat, 
  loginAnonymous, 
  loginAsGuest, 
  checkLoginStatus,
  logout,
  isLoggedIn,
  getCurrentUser 
} = require('./database/api');

// 1. 微信登录
const wechatResult = await loginWithWechat({
  openId: 'wx_xxxxxxxx',
  nickname: '玩家昵称',
  avatar: 'https://...'
});

// 2. 匿名登录
const anonymousResult = await loginAnonymous();

// 3. 游客登录（不保存数据）
const guestResult = await loginAsGuest();

// 4. 检查登录状态
const user = await checkLoginStatus();

// 5. 检查是否已登录
if (isLoggedIn()) {
  const current = getCurrentUser();
  console.log('当前用户:', current.nickname);
}

// 6. 登出
logout();
```

### 匿名用户升级

```javascript
const { upgradeAnonymousToWechat } = require('./database/api');

// 将匿名用户升级为微信用户
const result = await upgradeAnonymousToWechat({
  openId: 'wx_xxxxxxxx',
  nickname: '新昵称',
  avatar: 'https://...'
});

if (result.success) {
  console.log('升级成功:', result.user);
}
```

### 验证码功能

```javascript
const { generateVerificationCode, verifyCode } = require('./database/api');

// 发送验证码
generateVerificationCode('13800138000');

// 验证验证码
const isValid = verifyCode('13800138000', '1234');
```

### 登录状态存储

登录状态保存在 localStorage 中：

| Key | 说明 |
|-----|------|
| game_login_token | 登录Token |
| game_current_user | 当前用户信息（JSON） |

## 注意事项

1. localStorage 有存储大小限制（通常约 5MB）
2. 敏感数据建议加密存储
3. 定期备份重要数据
4. 微信小程序环境需注意异步存储限制
5. 游客模式下数据不会持久化，刷新后丢失
