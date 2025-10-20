<script setup>
import { computed } from 'vue'
import { useTodoStore } from '@/stores/todoStore'
import TodoItem from './TodoItem.vue'

// ============================================
// STORE
// ============================================
const todoStore = useTodoStore()

// ============================================
// COMPUTED PROPERTIES
// ============================================
// Filtrelenmiş todo'ları al
const displayedTodos = computed(() => todoStore.filteredTodos)

// Aktif filtre
const activeFilter = computed(() => todoStore.activeFilter)

// İstatistikler
const stats = computed(() => ({
  total: todoStore.totalTodos,
  active: todoStore.activeCount,
  completed: todoStore.completedCount,
  percentage: todoStore.completionPercentage
}))

// Liste boş mu?
const isEmpty = computed(() => displayedTodos.value.length === 0)

// Tüm todos boş mu?
const noTodos = computed(() => todoStore.totalTodos === 0)

// ============================================
// METHODS
// ============================================
// Filtreyi değiştir
function setFilter(filter) {
  todoStore.setFilter(filter)
}

// Tamamlanmış görevleri temizle
function clearCompleted() {
  if (stats.value.completed === 0) return
  
  if (confirm(`${stats.value.completed} tamamlanmış görevi silmek istediğine emin misin?`)) {
    todoStore.clearCompleted()
  }
}

// Filtre buton class'ı
function getFilterClass(filter) {
  return {
    active: activeFilter.value === filter
  }
}
</script>

<template>
  <div class="todo-list-container">
    
    <!-- İstatistik Kartları -->
    <div v-if="!noTodos" class="stats-grid">
      <!-- Toplam Görevler -->
      <div class="stat-card total">
        <div class="stat-icon">📊</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">Toplam Görev</div>
        </div>
      </div>
      
      <!-- Aktif Görevler -->
      <div class="stat-card active">
        <div class="stat-icon">⏳</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.active }}</div>
          <div class="stat-label">Aktif Görev</div>
        </div>
      </div>
      
      <!-- Tamamlanan Görevler -->
      <div class="stat-card completed">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.completed }}</div>
          <div class="stat-label">Tamamlanan</div>
        </div>
      </div>
      
      <!-- İlerleme Yüzdesi -->
      <div class="stat-card progress">
        <div class="stat-icon">🎯</div>
        <div class="stat-info">
          <div class="stat-value">%{{ stats.percentage }}</div>
          <div class="stat-label">İlerleme</div>
        </div>
      </div>
    </div>

    <!-- İlerleme Çubuğu -->
    <div v-if="!noTodos" class="progress-bar-container">
      <div class="progress-bar-label">
        <span>Genel İlerleme</span>
        <span class="progress-text">
          {{ stats.completed }}/{{ stats.total }} görev tamamlandı
        </span>
      </div>
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: stats.percentage + '%' }"
        >
          <span v-if="stats.percentage > 10" class="progress-percentage">
            %{{ stats.percentage }}
          </span>
        </div>
      </div>
    </div>

    <!-- Filtre Butonları -->
    <div v-if="!noTodos" class="filter-buttons">
      <button
        @click="setFilter('all')"
        :class="getFilterClass('all')"
        class="filter-btn"
      >
        📋 Tümü ({{ stats.total }})
      </button>
      
      <button
        @click="setFilter('active')"
        :class="getFilterClass('active')"
        class="filter-btn"
      >
        ⏳ Aktif ({{ stats.active }})
      </button>
      
      <button
        @click="setFilter('completed')"
        :class="getFilterClass('completed')"
        class="filter-btn"
      >
        ✅ Tamamlanan ({{ stats.completed }})
      </button>
      
      <!-- Tamamlananları Temizle Butonu -->
      <button
        v-if="stats.completed > 0"
        @click="clearCompleted"
        class="filter-btn clear-btn"
      >
        🗑️ Tamamlananları Temizle
      </button>
    </div>

    <!-- Görev Listesi -->
    <div class="todo-list">
      <!-- Hiç görev yoksa -->
      <div v-if="noTodos" class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>Henüz görev eklemedin</h3>
        <p>Yukarıdaki "Yeni Görev Ekle" butonuna tıklayarak ilk görevini oluştur!</p>
      </div>

      <!-- Filtrelenmiş liste boşsa -->
      <div v-else-if="isEmpty" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3>Bu filtrede görev bulunamadı</h3>
        <p v-if="activeFilter === 'active'">
          Tüm görevlerin tamamlanmış! 🎉
        </p>
        <p v-else-if="activeFilter === 'completed'">
          Henüz tamamlanmış görev yok.
        </p>
      </div>

      <!-- Todo'ları Göster -->
      <!-- 
        v-for: Dizi elemanlarını döngüye alır
        :key: Her eleman için benzersiz anahtar (performans için önemli)
        :todo: TodoItem component'ine todo prop'u gönderir
      -->
      <transition-group name="list" tag="div">
        <TodoItem
          v-for="todo in displayedTodos"
          :key="todo.id"
          :todo="todo"
        />
      </transition-group>
    </div>

    <!-- Motivasyon Mesajları -->
    <div v-if="!noTodos" class="motivation-box">
      <!-- Tüm görevler tamamlandıysa -->
      <div v-if="stats.active === 0 && stats.completed > 0" class="motivation success">
        <span class="motivation-icon">🎉</span>
        <span class="motivation-text">
          Harika! Tüm görevlerini tamamladın! 
        </span>
      </div>
      
      <!-- Yarıdan fazlası tamamlandıysa -->
      <div v-else-if="stats.percentage >= 50" class="motivation progress">
        <span class="motivation-icon">💪</span>
        <span class="motivation-text">
          Süper gidiyorsun! %{{ stats.percentage }} tamamlandı!
        </span>
      </div>
      
      <!-- Yeni başlamışsa -->
      <div v-else-if="stats.completed > 0" class="motivation start">
        <span class="motivation-icon">🚀</span>
        <span class="motivation-text">
          İyi başlangıç! Devam et!
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.todo-list-container {
  max-width: 900px;
  margin: 0 auto;
}

/* İstatistik Kartları */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 25px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  font-size: 32px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card.total .stat-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card.active .stat-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card.completed .stat-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-card.progress .stat-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #666;
  margin-top: 5px;
}

/* İlerleme Çubuğu */
.progress-bar-container {
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 25px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.progress-bar-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 14px;
  color: #666;
  font-weight: 600;
}

.progress-text {
  color: #999;
}

.progress-bar {
  height: 30px;
  background: #f0f0f0;
  border-radius: 15px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  transition: width 0.5s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.progress-percentage {
  color: white;
  font-size: 12px;
  font-weight: 700;
}

/* Filtre Butonları */
.filter-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.filter-btn {
  flex: 1;
  min-width: 150px;
  padding: 12px 20px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-2px);
}

.filter-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
  color: white;
}

.clear-btn {
  background: #ffebee;
  color: #f44336;
  border-color: #ffcdd2;
}

.clear-btn:hover {
  background: #f44336;
  color: white;
  border-color: #f44336;
}

/* Görev Listesi */
.todo-list {
  min-height: 200px;
}

/* Boş Durum */
.empty-state {
  background: white;
  padding: 60px 40px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-state h3 {
  font-size: 24px;
  color: #333;
  margin-bottom: 10px;
}

.empty-state p {
  font-size: 16px;
  color: #666;
  line-height: 1.6;
}

/* Motivasyon Kutusu */
.motivation-box {
  margin-top: 25px;
}

.motivation {
  background: white;
  padding: 20px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  animation: fadeIn 0.5s ease;
}

.motivation-icon {
  font-size: 32px;
}

.motivation-text {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.motivation.success {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.motivation.success .motivation-text {
  color: white;
}

.motivation.progress {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  color: white;
}

.motivation.progress .motivation-text {
  color: white;
}

/* Liste Animasyonları */
.list-enter-active,
.list-leave-active {
  transition: all 0.4s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

.list-move {
  transition: transform 0.4s ease;
}

/* Fade In Animasyonu */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filter-buttons {
    flex-direction: column;
  }
  
  .filter-btn {
    min-width: 100%;
  }
  
  .empty-state {
    padding: 40px 20px;
  }
  
  .empty-icon {
    font-size: 48px;
  }
}
</style>