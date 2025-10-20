<script setup>
import { ref, onMounted } from 'vue'
import TodoForm from '@/components/TodoForm.vue'
import TodoList from '@/components/TodoList.vue'
import { useTodoStore } from '@/stores/todoStore'

// ============================================
// STORE
// ============================================
const todoStore = useTodoStore()

// ============================================
// LOCAL STATE
// ============================================
// Sayfa yüklendi mi?
const isLoaded = ref(false)

// Karanlık mod aktif mi?
const isDarkMode = ref(false)

// ============================================
// LIFECYCLE HOOKS
// ============================================
// Component mount olduğunda (sayfa yüklendiğinde) çalışır
onMounted(() => {
  // Kısa bir animasyon gecikmesi
  setTimeout(() => {
    isLoaded.value = true
  }, 100)
  
  // Karanlık mod tercihini local storage'dan oku
  const savedDarkMode = localStorage.getItem('darkMode')
  if (savedDarkMode === 'true') {
    isDarkMode.value = true
    document.body.classList.add('dark-mode')
  }
})

// ============================================
// METHODS
// ============================================
// Karanlık modu aç/kapat
function toggleDarkMode() {
  isDarkMode.value = !isDarkMode.value
  
  if (isDarkMode.value) {
    document.body.classList.add('dark-mode')
    localStorage.setItem('darkMode', 'true')
  } else {
    document.body.classList.remove('dark-mode')
    localStorage.setItem('darkMode', 'false')
  }
}

// Bugünün tarihini al
function getCurrentDate() {
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }
  return new Date().toLocaleDateString('tr-TR', options)
}
</script>

<template>
  <!-- 
    transition: Sayfa yüklenirken animasyon
    :class: Reactive class binding
  -->
  <transition name="fade">
    <div v-if="isLoaded" class="home-view">
      
      <!-- Üst Başlık -->
      <header class="page-header">
        <div class="header-content">
          <div class="header-left">
            <h1 class="main-title">
              <span class="title-icon">✨</span>
              Görev Yöneticim
            </h1>
            <p class="subtitle">{{ getCurrentDate() }}</p>
          </div>
          
          <div class="header-right">
            <!-- Karanlık Mod Toggle -->
            <button 
              @click="toggleDarkMode" 
              class="theme-toggle"
              :title="isDarkMode ? 'Aydınlık Mod' : 'Karanlık Mod'"
            >
              <span v-if="isDarkMode">☀️</span>
              <span v-else>🌙</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Ana İçerik -->
      <main class="main-content">
        
        <!-- Görev Ekleme Formu -->
        <section class="section">
          <TodoForm />
        </section>

        <!-- Görev Listesi -->
        <section class="section">
          <TodoList />
        </section>

        <!-- Alt Bilgi -->
        <footer class="page-footer">
          <div class="footer-content">
            <p class="footer-text">
              🎯 Toplam <strong>{{ todoStore.totalTodos }}</strong> görev
              <span v-if="todoStore.completedCount > 0">
                • ✅ <strong>{{ todoStore.completedCount }}</strong> tamamlandı
              </span>
            </p>
            <p class="footer-info">
              Vue.js ile ❤️ ile yapıldı
            </p>
          </div>
        </footer>
      </main>

    </div>
  </transition>
</template>

<style scoped>
/* Ana Container */
.home-view {
  min-height: 100vh;
  padding: 20px;
}

/* Sayfa Başlığı */
.page-header {
  margin-bottom: 40px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 25px 30px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.header-left {
  flex: 1;
}

.main-title {
  font-size: 36px;
  font-weight: 800;
  color: #333;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-icon {
  font-size: 40px;
  animation: rotate 3s ease-in-out infinite;
}

.subtitle {
  font-size: 14px;
  color: #666;
  margin: 8px 0 0 0;
  font-weight: 500;
}

.header-right {
  display: flex;
  gap: 15px;
  align-items: center;
}

/* Tema Toggle Butonu */
.theme-toggle {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.theme-toggle:hover {
  transform: scale(1.1) rotate(10deg);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.theme-toggle:active {
  transform: scale(0.95);
}

/* Ana İçerik */
.main-content {
  max-width: 1200px;
  margin: 0 auto;
}

.section {
  margin-bottom: 30px;
}

/* Alt Bilgi */
.page-footer {
  margin-top: 50px;
  padding: 30px 0;
}

.footer-content {
  text-align: center;
}

.footer-text {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 10px;
  font-weight: 500;
}

.footer-text strong {
  color: white;
  font-weight: 700;
}

.footer-info {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
}

/* Fade Animasyonu */
.fade-enter-active {
  transition: all 0.5s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

/* Başlık İkon Animasyonu */
@keyframes rotate {
  0%, 100% {
    transform: rotate(0deg) scale(1);
  }
  25% {
    transform: rotate(-10deg) scale(1.1);
  }
  75% {
    transform: rotate(10deg) scale(1.1);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }
  
  .header-left {
    width: 100%;
  }
  
  .main-title {
    font-size: 28px;
    justify-content: center;
  }
  
  .title-icon {
    font-size: 32px;
  }
  
  .header-right {
    width: 100%;
    justify-content: center;
  }
}

/* Karanlık Mod Stilleri */
:global(body.dark-mode) {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%) !important;
}

:global(body.dark-mode) .header-content {
  background: rgba(30, 30, 46, 0.95);
}

:global(body.dark-mode) .main-title {
  color: #fff;
}

:global(body.dark-mode) .subtitle {
  color: #aaa;
}

:global(body.dark-mode) .footer-text {
  color: rgba(255, 255, 255, 0.8);
}
</style>