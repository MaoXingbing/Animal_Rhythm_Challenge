<template>
  <div class="page-container menu-page">
    <!-- 背景装饰 -->
    <div class="bg-decor">
      <div v-for="i in 30" :key="i" class="star" :style="getStarStyle(i)"></div>
    </div>

    <!-- 标题区域 -->
    <div class="menu-header">
      <div class="title-icon">🎵</div>
      <div class="menu-title">动物节奏大挑战</div>
      <div class="menu-subtitle">跟随节奏 · 语音说出动物名称</div>
    </div>

    <!-- 菜单按钮区 -->
    <div class="menu-buttons">
      <!-- 开始挑战按钮 -->
      <button class="menu-btn btn-primary" @click="startGame">
        <span class="btn-text">开始挑战</span>
        <span class="btn-arrow">→</span>
      </button>

      <!-- 排行榜按钮 -->
      <button class="menu-btn btn-secondary" @click="showRankModal = true">
        <span class="btn-icon">🏆</span>
        <span class="btn-text">排行榜</span>
      </button>

      <!-- 游戏规则按钮 -->
      <button class="menu-btn btn-secondary" @click="showRulesModal = true">
        <span class="btn-icon">📖</span>
        <span class="btn-text">游戏规则</span>
      </button>
    </div>

    <!-- 底部信息栏 -->
    <div class="menu-footer">
      <button class="audio-toggle" @click="toggleAudio">
        <span class="audio-icon">{{ audioEnabled ? '🔊' : '🔇' }}</span>
        <span class="audio-text">{{ audioEnabled ? '音效开' : '音效关' }}</span>
      </button>
      
      <div class="record-info">
        <div class="record-item">
          <span class="record-label">最高分</span>
          <span class="record-value">{{ bestScore }}</span>
        </div>
        <div class="record-divider"></div>
        <div class="record-item">
          <span class="record-label">最高关卡</span>
          <span class="record-value">{{ maxLevel }}</span>
        </div>
      </div>
    </div>

    <!-- 版本信息 -->
    <div class="version-info">v1.0 · 语音跟读 · 节奏闯关</div>

    <!-- 用户登录区域 -->
    <div class="user-section">
      <div v-if="isLoggedIn" class="user-info">
        <div class="user-avatar">{{ currentUser?.avatar || '👤' }}</div>
        <div class="user-details">
          <div class="user-name">{{ currentUser?.nickname || '玩家' }}</div>
          <div class="user-score">积分: {{ currentUser?.score || 0 }}</div>
        </div>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </div>
      <button v-else class="login-btn" @click="showLoginModal = true">
        <span class="login-icon">👤</span>
        <span class="login-text">登录</span>
      </button>
    </div>

    <!-- 登录弹窗 -->
    <div v-if="showLoginModal" class="modal-overlay" @click="showLoginModal = false">
      <div class="modal-content login-modal" @click.stop>
        <button class="modal-close" @click="showLoginModal = false">×</button>
        <div class="modal-title">🎮 选择登录方式</div>
        
        <!-- 登录方式选择 -->
        <div class="login-options">
          <button class="login-option-btn wechat-login" @click="loginWithWechat">
            <div class="login-option-icon">💚</div>
            <div class="login-option-text">微信登录</div>
            <div class="login-option-desc">绑定微信账号，数据永久保存</div>
          </button>
          <button class="login-option-btn credentials-login" @click="showCredentialsForm = true; showLoginModal = false; showLoginFormModal = true">
            <div class="login-option-icon">📝</div>
            <div class="login-option-text">账号登录</div>
            <div class="login-option-desc">使用用户名和密码登录</div>
          </button>
          <button class="login-option-btn guest-login" @click="loginAsGuest">
            <div class="login-option-icon">🎮</div>
            <div class="login-option-text">游客模式</div>
            <div class="login-option-desc">快速开始，游戏数据不保存</div>
          </button>
        </div>
      </div>
    </div>
    
    <!-- 账号登录表单弹窗 -->
    <div v-if="showLoginFormModal" class="modal-overlay" @click="showLoginFormModal = false; showLoginModal = true">
      <div class="modal-content login-form-modal" @click.stop>
        <button class="modal-close" @click="showLoginFormModal = false; showLoginModal = true">×</button>
        <div class="modal-title">📝 账号登录</div>
        
        <div class="credentials-form">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input 
              v-model="credentialsForm.username" 
              type="text" 
              class="form-input" 
              placeholder="请输入用户名"
            />
          </div>
          <div class="form-group">
            <label class="form-label">密码</label>
            <input 
              v-model="credentialsForm.password" 
              type="password" 
              class="form-input" 
              placeholder="请输入密码"
            />
          </div>
          <div v-if="loginError" class="form-error">{{ loginError }}</div>
          <div class="form-actions">
            <button class="form-btn-secondary" @click="showLoginFormModal = false; showLoginModal = true">返回</button>
            <button class="form-btn-primary" @click="handleCredentialsLogin" :disabled="isLoggingIn">
              {{ isLoggingIn ? '登录中...' : '登录' }}
            </button>
            <button class="form-btn-primary" @click="openRegisterModal" :disabled="isRegistering">
              注册
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 注册弹窗 -->
    <div v-if="showRegisterModal" class="modal-overlay" @click="showRegisterModal = false; showLoginFormModal = true">
      <div class="modal-content register-form-modal" @click.stop>
        <button class="modal-close" @click="showRegisterModal = false; showLoginFormModal = true">×</button>
        <div class="modal-title">📝 注册账号</div>
        
        <div class="credentials-form">
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input 
              v-model="registerForm.username" 
              type="text" 
              class="form-input" 
              placeholder="请输入用户名（3-20位）"
            />
          </div>
          <div class="form-group">
            <label class="form-label">密码</label>
            <input 
              v-model="registerForm.password" 
              type="password" 
              class="form-input" 
              placeholder="请输入密码（6位以上）"
            />
          </div>
          <div class="form-group">
            <label class="form-label">确认密码</label>
            <input 
              v-model="registerForm.confirmPassword" 
              type="password" 
              class="form-input" 
              placeholder="请再次输入密码"
            />
          </div>
          <div v-if="registerError" class="form-error">{{ registerError }}</div>
          <div class="form-actions">
            <button class="form-btn-secondary" @click="showRegisterModal = false; showLoginFormModal = true">返回</button>
            <button class="form-btn-primary form-btn-full" @click="handleRegisterSubmit" :disabled="isRegistering">
              {{ isRegistering ? '注册中...' : '注册' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 排行榜弹窗 -->
    <div v-if="showRankModal" class="modal-overlay" @click="showRankModal = false">
      <div class="modal-content rank-modal" @click.stop>
        <button class="modal-close" @click="showRankModal = false">×</button>
        <div class="modal-title">🏆 排行榜</div>
        <div class="rank-list">
          <div v-for="(item, index) in mockRankList" :key="index" class="rank-item">
            <div class="rank-num" :class="getRankClass(index)">{{ index + 1 }}</div>
            <div class="rank-avatar">{{ item.avatar }}</div>
            <div class="rank-info">
              <div class="rank-name">{{ item.name }}</div>
              <div class="rank-score">{{ item.score }} 分</div>
            </div>
            <div class="rank-level">关卡 {{ item.level }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 游戏规则弹窗 -->
    <div v-if="showRulesModal" class="modal-overlay" @click="showRulesModal = false">
      <div class="modal-content rules-modal" @click.stop>
        <button class="modal-close" @click="showRulesModal = false">×</button>
        <div class="modal-title">📖 游戏规则</div>
        <div class="rules-content">
          <div class="rule-item">
            <div class="rule-num">1</div>
            <div class="rule-text">观察高亮的动物卡片</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">2</div>
            <div class="rule-text">在倒计时结束前点击麦克风按钮</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">3</div>
            <div class="rule-text">清晰说出动物名称进行识别</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">4</div>
            <div class="rule-text">每关答对6个即可通关</div>
          </div>
          <div class="rule-item">
            <div class="rule-num">5</div>
            <div class="rule-text">连击越高，得分越高</div>
          </div>
        </div>
        <div class="rules-tip">💡 提示：回答越快，精准分越高！</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const audioEnabled = ref(true)
const showRankModal = ref(false)
const showRulesModal = ref(false)
const showLoginModal = ref(false)
const bestScore = ref(0)
const maxLevel = ref(1)
const isLoggedIn = ref(false)
const currentUser = ref(null)
const showCredentialsForm = ref(false)
const showLoginFormModal = ref(false)
const showRegisterModal = ref(false)
const isLoggingIn = ref(false)
const isRegistering = ref(false)
const loginError = ref('')
const registerError = ref('')
const credentialsForm = ref({
  username: '',
  password: ''
})
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: ''
})

// 音频对象
let bgmAudio = null

const mockRankList = [
  { avatar: '🥇', name: '小明', score: 56890, level: 15 },
  { avatar: '🥈', name: '小红', score: 42350, level: 12 },
  { avatar: '🥉', name: '小华', score: 38720, level: 11 },
  { avatar: '4', name: '玩家4', score: 29650, level: 9 },
  { avatar: '5', name: '玩家5', score: 25680, level: 8 },
]

function getStarStyle(index) {
  return {
    left: Math.random() * 100 + '%',
    top: Math.random() * 100 + '%',
    animationDelay: Math.random() * 3 + 's',
    opacity: 0.1 + Math.random() * 0.3
  }
}

function getRankClass(index) {
  if (index === 0) return 'gold'
  if (index === 1) return 'silver'
  if (index === 2) return 'bronze'
  return ''
}

function startGame() {
  // 停止首页背景音乐
  if (bgmAudio) {
    bgmAudio.pause()
    bgmAudio = null
  }
  router.push('/game')
}

function toggleAudio() {
  audioEnabled.value = !audioEnabled.value
  if (bgmAudio) {
    if (audioEnabled.value) {
      bgmAudio.play().catch(err => {
        console.log('播放失败:', err)
      })
    } else {
      bgmAudio.pause()
    }
  }
}

// ===== 登录相关功能 =====
async function checkLoginStatus() {
  try {
    // 检查本地存储的登录状态
    const savedUser = localStorage.getItem('game_current_user')
    if (savedUser) {
      currentUser.value = JSON.parse(savedUser)
      isLoggedIn.value = true
      // 更新显示数据
      if (currentUser.value) {
        bestScore.value = currentUser.value.bestScore || 0
        maxLevel.value = currentUser.value.level || 1
      }
    }
  } catch (e) {
    console.error('检查登录状态失败:', e)
  }
}

async function loginWithWechat() {
  try {
    // 模拟微信登录
    // 在实际项目中，这里应该调用微信 SDK 获取用户信息
    const mockUserInfo = {
      openId: 'wx_' + Date.now(),
      nickname: '玩家' + Math.floor(Math.random() * 10000),
      avatar: '👤'
    }

    // 初始化数据库
    const { initDatabase, getUserByOpenId, updateUser } = await import('../../../database/api.js')
    await initDatabase()

    // 获取或创建用户
    let user = await getUserByOpenId(mockUserInfo.openId)
    
    // 更新用户信息
    if (!user.nickname || user.nickname === '玩家') {
      user.nickname = mockUserInfo.nickname
    }
    user.avatar = mockUserInfo.avatar
    await updateUser(user.id, user)

    // 保存登录状态
    localStorage.setItem('game_current_user', JSON.stringify(user))
    localStorage.setItem('game_login_token', Date.now().toString())

    currentUser.value = user
    isLoggedIn.value = true
    showLoginModal.value = false
    
    // 更新显示数据
    bestScore.value = user.bestScore || 0
    maxLevel.value = user.level || 1
    
    console.log('微信登录成功:', user)
  } catch (e) {
    console.error('登录失败:', e)
    alert('登录失败，请重试')
  }
}

async function loginAsGuest() {
  try {
    // 游客模式 - 临时用户
    const guestUser = {
      id: 'guest_' + Date.now(),
      openId: 'guest',
      nickname: '游客',
      avatar: '👤',
      level: 1,
      score: 0,
      bestScore: 0,
      totalGames: 0,
      wins: 0,
      isGuest: true
    }

    // 保存登录状态
    localStorage.setItem('game_current_user', JSON.stringify(guestUser))
    localStorage.setItem('game_login_token', Date.now().toString())

    currentUser.value = guestUser
    isLoggedIn.value = true
    showLoginModal.value = false
    
    console.log('游客模式登录成功')
  } catch (e) {
    console.error('登录失败:', e)
    alert('登录失败，请重试')
  }
}

function handleLogout() {
  if (confirm('确定要退出登录吗？')) {
    localStorage.removeItem('game_current_user')
    localStorage.removeItem('game_login_token')
    currentUser.value = null
    isLoggedIn.value = false
    bestScore.value = 0
    maxLevel.value = 1
    // 重置表单状态
    showCredentialsForm.value = false
    showLoginFormModal.value = false
    showRegisterModal.value = false
    credentialsForm.value = { username: '', password: '' }
    registerForm.value = { username: '', password: '', confirmPassword: '' }
    loginError.value = ''
    registerError.value = ''
  }
}

// ===== 账号登录相关 =====
function openRegisterModal() {
  // 关闭登录表单弹窗，打开注册弹窗
  showLoginFormModal.value = false
  showRegisterModal.value = true
  registerError.value = ''
}

async function handleCredentialsLogin() {
  loginError.value = ''
  
  const { username, password } = credentialsForm.value
  
  if (!username.trim()) {
    loginError.value = '请输入用户名'
    return
  }
  
  if (!password.trim()) {
    loginError.value = '请输入密码'
    return
  }
  
  isLoggingIn.value = true
  
  try {
    // 从数据库加载账号数据
    const { initDatabase, getUserByOpenId } = await import('../../../database/api.js')
    await initDatabase()
    
    // 查找用户（使用 custom_ 前缀作为账号类型标识）
    const userId = `custom_${username}`
    const user = await getUserByOpenId(userId)
    
    if (!user) {
      loginError.value = '账号不存在，请先注册'
      isLoggingIn.value = false
      return
    }
    
    // 验证密码（这里使用简单验证，实际项目应该加密存储和验证）
    const storedPassword = localStorage.getItem(`password_${userId}`)
    if (!storedPassword || storedPassword !== password) {
      loginError.value = '密码错误'
      isLoggingIn.value = false
      return
    }
    
    // 登录成功
    localStorage.setItem('game_current_user', JSON.stringify(user))
    localStorage.setItem('game_login_token', Date.now().toString())
    
    currentUser.value = user
    isLoggedIn.value = true
    showLoginModal.value = false
    showLoginFormModal.value = false
    showRegisterModal.value = false
    showCredentialsForm.value = false
    credentialsForm.value = { username: '', password: '' }
    
    // 更新显示数据
    bestScore.value = user.bestScore || 0
    maxLevel.value = user.level || 1
    
    console.log('账号登录成功:', user)
  } catch (e) {
    console.error('登录失败:', e)
    loginError.value = '登录失败，请重试'
  } finally {
    isLoggingIn.value = false
  }
}

async function handleRegisterSubmit() {
  registerError.value = ''
  
  const { username, password, confirmPassword } = registerForm.value
  
  // 验证用户名
  if (!username.trim()) {
    registerError.value = '请输入用户名'
    return
  }
  if (username.length < 3 || username.length > 20) {
    registerError.value = '用户名长度应为3-20位'
    return
  }
  
  // 验证密码
  if (!password.trim()) {
    registerError.value = '请输入密码'
    return
  }
  if (password.length < 6) {
    registerError.value = '密码长度应大于6位'
    return
  }
  
  // 验证确认密码
  if (password !== confirmPassword) {
    registerError.value = '两次输入的密码不一致'
    return
  }
  
  isRegistering.value = true
  
  try {
    // 从数据库加载账号数据
    const { initDatabase, getUserByOpenId, updateUser } = await import('../../../database/api.js')
    await initDatabase()
    
    // 检查用户名是否已存在
    const userId = `custom_${username}`
    const existingUser = await getUserByOpenId(userId)
    
    if (existingUser && existingUser.nickname !== '玩家') {
      registerError.value = '用户名已存在'
      isRegistering.value = false
      return
    }
    
    // 创建新用户
    let user = existingUser
    if (!user) {
      // 获取或创建用户（数据库会自动创建）
      user = await getUserByOpenId(userId)
    }
    
    // 更新用户信息
    user.nickname = username
    user.avatar = '👤'
    await updateUser(user.id, user)
    
    // 保存密码（实际项目应该加密存储）
    localStorage.setItem(`password_${userId}`, password)
    
    // 自动登录
    localStorage.setItem('game_current_user', JSON.stringify(user))
    localStorage.setItem('game_login_token', Date.now().toString())
    
    currentUser.value = user
    isLoggedIn.value = true
    showLoginModal.value = false
    showLoginFormModal.value = false
    showRegisterModal.value = false
    showCredentialsForm.value = false
    credentialsForm.value = { username: '', password: '' }
    registerForm.value = { username: '', password: '', confirmPassword: '' }
    
    // 更新显示数据
    bestScore.value = user.bestScore || 0
    maxLevel.value = user.level || 1
    
    alert('注册成功！')
    console.log('注册并登录成功:', user)
  } catch (e) {
    console.error('注册失败:', e)
    registerError.value = '注册失败，请重试'
  } finally {
    isRegistering.value = false
  }
}

function loadData() {
  try {
    const data = localStorage.getItem('gameData')
    if (data) {
      const parsed = JSON.parse(data)
      bestScore.value = parsed.bestScore || 0
      maxLevel.value = parsed.maxLevel || 1
    }
  } catch (e) {
    // Use defaults
  }
}

onMounted(() => {
  loadData()
  // 检查登录状态
  checkLoginStatus()
  // 初始化背景音乐
  bgmAudio = new Audio('/รอบกองเฟรนด์ - หมูหมากาไก่ Say The Word On Beat.mp3')
  bgmAudio.loop = true
  bgmAudio.volume = 0.5
  // 尝试播放背景音乐（需要用户交互后才能播放）
  bgmAudio.play().catch(err => {
    console.log('自动播放失败，等待用户交互:', err)
  })
})
</script>

<style scoped>
/* 页面容器 */
.menu-page {
  padding-top: 80px;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.star {
  position: absolute;
  width: 3px;
  height: 3px;
  background: white;
  border-radius: 50%;
  animation: twinkle 3s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.5); }
}

/* 标题区域 */
.menu-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 60px;
}

.title-icon {
  font-size: 80px;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.menu-title {
  font-size: 36px;
  font-weight: 900;
  color: var(--text-primary);
  letter-spacing: -1px;
}

.menu-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* 菜单按钮区 */
.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 24px;
}

.menu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 72px;
  border-radius: 36px;
  border: none;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.menu-btn:active {
  transform: scale(0.98);
}

.btn-primary {
  background: linear-gradient(135deg, #FFD84E, #F6C11A);
  color: #5A4300;
  font-size: 22px;
  font-weight: 800;
  box-shadow: 0 8px 24px rgba(246, 193, 26, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.9);
  color: var(--text-primary);
  font-size: 19px;
  font-weight: 700;
  box-shadow: 0 4px 16px rgba(217, 207, 194, 0.15);
  border: 1px solid rgba(217, 207, 194, 0.2);
}

.btn-icon {
  font-size: 24px;
}

.btn-arrow {
  font-size: 20px;
  font-weight: 400;
}

/* 底部信息栏 */
.menu-footer {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 24px;
  margin-top: 40px;
}

.audio-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 56px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
  border: none;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.2s ease;
}

.audio-toggle:active {
  background: rgba(255, 255, 255, 0.95);
}

.audio-icon {
  font-size: 22px;
}

.audio-text {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.record-info {
  display: flex;
  align-items: center;
  justify-content: space-around;
  height: 56px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
}

.record-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.record-label {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 500;
}

.record-value {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-primary);
}

.record-divider {
  width: 1px;
  height: 32px;
  background: rgba(217, 207, 194, 0.3);
}

/* 版本信息 */
.version-info {
  text-align: center;
  font-size: 11px;
  color: rgba(155, 144, 136, 0.5);
  margin-top: 30px;
}

/* 弹窗遮罩 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-content {
  width: 85%;
  max-width: 600px;
  background: white;
  border-radius: 36px;
  padding: 32px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.05);
  font-size: 28px;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-title {
  font-size: 24px;
  font-weight: 800;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 24px;
}

/* 排行榜弹窗 */
.rank-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(248, 244, 238, 0.5);
  border-radius: 20px;
}

.rank-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #E8E4DE;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: var(--text-secondary);
}

.rank-num.gold {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  color: white;
}

.rank-num.silver {
  background: linear-gradient(135deg, #C0C0C0, #A8A8A8);
  color: white;
}

.rank-num.bronze {
  background: linear-gradient(135deg, #CD7F32, #B87333);
  color: white;
}

.rank-avatar {
  font-size: 32px;
}

.rank-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rank-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.rank-score {
  font-size: 11px;
  color: var(--text-secondary);
}

.rank-level {
  font-size: 13px;
  font-weight: 600;
  color: #FF9800;
}

/* 规则弹窗 */
.rules-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rule-item {
  display: flex;
  gap: 12px;
}

.rule-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #8DFF7C, #29D7B8);
  color: white;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rule-text {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.5;
  padding-top: 4px;
}

.rules-tip {
  margin-top: 20px;
  padding: 16px;
  background: rgba(255, 216, 78, 0.15);
  border-radius: 16px;
  text-align: center;
  font-size: 13px;
  color: #E65100;
  font-weight: 500;
}

/* ===== 登录区域 ===== */
.user-section {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 50;
}

.login-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: white;
  border: 2px solid var(--primary);
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(139, 91, 255, 0.2);
}

.login-btn:hover {
  background: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(139, 91, 255, 0.3);
}

.login-btn:hover .login-icon,
.login-btn:hover .login-text {
  color: white;
}

.login-icon {
  font-size: 20px;
}

.login-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  background: white;
  border-radius: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), #FF6B9D);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.user-score {
  font-size: 12px;
  color: var(--text-secondary);
}

.logout-btn {
  padding: 6px 14px;
  background: #f5f5f5;
  border: none;
  border-radius: 15px;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: #ff4444;
  color: white;
}

/* ===== 登录弹窗 ===== */
.login-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 10px;
}

.login-option-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px 20px;
  border: 2px solid #E8E4DE;
  border-radius: 24px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.login-option-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.login-option-btn.wechat-login:hover {
  border-color: #07C160;
  background: rgba(7, 193, 96, 0.05);
}

.login-option-btn.guest-login:hover {
  border-color: var(--primary);
  background: rgba(139, 91, 255, 0.05);
}

.login-option-btn.credentials-login:hover {
  border-color: #FF9800;
  background: rgba(255, 152, 0, 0.05);
}

.login-option-icon {
  font-size: 48px;
  margin-bottom: 4px;
}

.login-option-text {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.login-option-desc {
  font-size: 13px;
  color: var(--text-secondary);
  text-align: center;
}

/* ===== 账号登录表单 ===== */
.credentials-form {
  padding: 0 10px;
  width: 100%;
  box-sizing: border-box;
}

.form-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  margin-bottom: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 14px 18px;
  border: 2px solid #E8E4DE;
  border-radius: 16px;
  font-size: 16px;
  color: var(--text-primary);
  background: white;
  transition: all 0.3s ease;
  outline: none;
}

.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(139, 91, 255, 0.1);
}

.form-input::placeholder {
  color: #C4B8AA;
}

.form-error {
  color: #F44336;
  font-size: 13px;
  margin-bottom: 16px;
  text-align: center;
  padding: 10px;
  background: rgba(244, 67, 54, 0.1);
  border-radius: 10px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-bottom: 10px;
  justify-content: center;
}

.form-btn-secondary {
  width: 100px;
  padding: 14px 20px;
  background: #F5F5F5;
  border: none;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.form-btn-secondary:hover {
  background: #E8E4DE;
  color: var(--text-primary);
}

.form-btn-primary {
  flex: 1;
  min-width: 100px;
  padding: 14px 20px;
  background: linear-gradient(135deg, var(--primary), #FF6B9D);
  border: none;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 700;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.form-btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(139, 91, 255, 0.4);
}

.form-btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-btn-full {
  flex: 2;
}
</style>