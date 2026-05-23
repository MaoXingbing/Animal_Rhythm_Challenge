-- ==============================================
-- 动物节奏大挑战 - 数据库Schema设计
-- ==============================================

-- ------------------------------
-- 1. 用户表 (users)
-- ------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    open_id VARCHAR(64) UNIQUE NOT NULL,  -- 用户唯一标识（微信openid等）
    nickname VARCHAR(100) DEFAULT '',     -- 用户昵称
    avatar VARCHAR(500) DEFAULT '',       -- 头像URL
    level INTEGER DEFAULT 1,              -- 当前关卡
    score INTEGER DEFAULT 0,              -- 总积分
    best_score INTEGER DEFAULT 0,         -- 最高分
    total_games INTEGER DEFAULT 0,        -- 总游戏次数
    wins INTEGER DEFAULT 0,               -- 获胜次数
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------
-- 2. 游戏记录表 (game_records)
-- ------------------------------
CREATE TABLE IF NOT EXISTS game_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,             -- 用户ID
    level INTEGER NOT NULL,               -- 游戏关卡
    correct_count INTEGER DEFAULT 0,      -- 答对数量
    total_count INTEGER DEFAULT 8,        -- 总题数
    score INTEGER DEFAULT 0,              -- 本局得分
    is_win BOOLEAN DEFAULT FALSE,         -- 是否通关
    time_spent INTEGER DEFAULT 0,         -- 用时（毫秒）
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ------------------------------
-- 3. 关卡配置表 (levels)
-- ------------------------------
CREATE TABLE IF NOT EXISTS levels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level_number INTEGER UNIQUE NOT NULL, -- 关卡编号
    animal_types INTEGER NOT NULL,        -- 动物种类数量
    total_rounds INTEGER DEFAULT 8,       -- 总回合数
    pass_threshold INTEGER DEFAULT 6,     -- 通关阈值
    time_per_round INTEGER DEFAULT 1000,  -- 每回合时间（毫秒）
    description TEXT DEFAULT '',          -- 关卡描述
    enabled BOOLEAN DEFAULT TRUE          -- 是否启用
);

-- 初始化关卡数据
INSERT OR IGNORE INTO levels (level_number, animal_types, total_rounds, pass_threshold, time_per_round, description) VALUES
(1, 2, 8, 6, 1000, '入门关卡：2种动物'),
(2, 3, 8, 6, 900, '初级关卡：3种动物'),
(3, 4, 8, 6, 850, '中级关卡：4种动物'),
(4, 5, 8, 6, 800, '高级关卡：5种动物'),
(5, 6, 8, 6, 750, '专家关卡：6种动物'),
(6, 7, 8, 6, 700, '大师关卡：7种动物'),
(7, 8, 8, 6, 650, '终极关卡：8种动物');

-- ------------------------------
-- 4. 排行榜表 (leaderboard)
-- ------------------------------
CREATE TABLE IF NOT EXISTS leaderboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,             -- 用户ID
    score INTEGER DEFAULT 0,              -- 分数
    level INTEGER DEFAULT 1,              -- 达到关卡
    rank INTEGER DEFAULT 0,               -- 排名
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id)
);

-- ------------------------------
-- 5. 广告记录表 (ad_records)
-- ------------------------------
CREATE TABLE IF NOT EXISTS ad_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,             -- 用户ID
    ad_type VARCHAR(20) NOT NULL,         -- 广告类型：error/rank/reward
    ad_source VARCHAR(200) DEFAULT '',    -- 广告来源
    duration INTEGER DEFAULT 0,           -- 观看时长（秒）
    completed BOOLEAN DEFAULT FALSE,      -- 是否完成观看
    skipped BOOLEAN DEFAULT FALSE,        -- 是否跳过
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ------------------------------
-- 6. 错误分析表 (error_analysis)
-- ------------------------------
CREATE TABLE IF NOT EXISTS error_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_record_id INTEGER NOT NULL,      -- 游戏记录ID
    round_index INTEGER NOT NULL,         -- 回合索引（0-7）
    animal_name VARCHAR(50) NOT NULL,     -- 动物名称
    is_correct BOOLEAN NOT NULL,          -- 是否正确
    user_answer VARCHAR(50) DEFAULT '',   -- 用户答案
    correct_answer VARCHAR(50) NOT NULL,  -- 正确答案
    FOREIGN KEY (game_record_id) REFERENCES game_records(id) ON DELETE CASCADE
);

-- ------------------------------
-- 索引优化
-- ------------------------------
CREATE INDEX IF NOT EXISTS idx_users_open_id ON users(open_id);
CREATE INDEX IF NOT EXISTS idx_game_records_user_id ON game_records(user_id);
CREATE INDEX IF NOT EXISTS idx_game_records_created_at ON game_records(created_at);
CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard(score DESC);
CREATE INDEX IF NOT EXISTS idx_ad_records_user_id ON ad_records(user_id);
CREATE INDEX IF NOT EXISTS idx_ad_records_created_at ON ad_records(created_at);
