<script setup>
import { ref, computed } from 'vue'
import { useTodoStore } from '@/stores/todoStore'

// ============================================
// PROPS (Üst component'ten gelen veriler)
// ============================================
// defineProps ile component'e dışarıdan veri alabiliriz
const props = defineProps({
  todo: {
    type: Object,      // Veri tipi Object olmalı
    required: true     // Bu prop zorunludur
  }
})

// ============================================
// STORE
// ============================================
const todoStore = useTodoStore()

// ============================================
// LOCAL STATE
// ============================================
// Düzenleme modu açık mı?
const isEditing = ref(false)

// Düzenleme için geçici değerler
const editTitle = ref('')
const editDescription = ref('')
const editPriority = ref('')
const editDueDate = ref('')

// ============================================
// COMPUTED PROPERTIES
// ============================================
// Öncelik rengini hesapla
const priorityColor = computed(() => {
  const colors = {
    low: '#4caf50',      // Yeşil
    medium: '#ff9800',   // Turuncu
    high: '#f44336'      // Kırmızı
  }
  return colors[props.todo.priority] || colors.medium
})

// Öncelik emoji'si
const priorityEmoji = computed(() => {
  const emojis = {
    low: '🟢',
    medium: '🟡',
    high: '🔴'
  }
  return emojis[props.todo.priority] || '⚪'
})

// Öncelik metni
const priorityText = computed(() => {
  const texts = {
    low: 'Düşük',
    medium: 'Orta',
    high: 'Yüksek'
  }
  return texts[props.todo.priority] || 'Orta'
})

// Tarihi Türkçe formatta göster
const formattedDueDate = computed(() => {
  if (!props.todo.dueDate) return null
  
  const date = new Date(props.todo.dueDate)
  const options = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }
  return date.toLocaleDateString('tr-TR', options)
})

// Tarihin geçip geçmediğini kontrol et
const isOverdue = computed(() => {
  if (!props.todo.dueDate || props.todo.completed) return false
  
  const dueDate = new Date(props.todo.dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  return dueDate < today
})

// Bugüne ne kadar gün kaldı
const daysUntilDue = computed(() => {
  if (!props.todo.dueDate) return null
  
  const dueDate = new Date(props.todo.dueDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  dueDate.setHours(0, 0, 0, 0)
  
  const diffTime = dueDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  return diffDays
})

// ============================================
// METHODS (Fonksiyonlar)
// ============================================
// Tamamlanma durumunu değiştir
function toggleComplete() {
  todoStore.toggleTodo(props.todo.id)
}

// Görevi sil (onay ile)
function deleteTodo() {
  // Tarayıcının yerleşik onay kutusu
  if (confirm('Bu görevi silmek istediğine emin misin?')) {
    todoStore.deleteTodo(props.todo.id)
  }
}

// Düzenleme modunu aç
function startEdit() {
  isEditing.value = true
  // Mevcut değerleri geçici değişkenlere kopyala
  editTitle.value = props.todo.title
  editDescription.value = props.todo.description
  editPriority.value = props.todo.priority
  editDueDate.value = props.todo.dueDate
}

// Düzenlemeyi kaydet
function saveEdit() {
  // Başlık boş olamaz
  if (!editTitle.value.trim()) {
    alert('Başlık boş bırakılamaz!')
    return
  }
  
  // Store'daki todo'yu güncelle
  todoStore.updateTodo(props.todo.id, {
    title: editTitle.value.trim(),
    description: editDescription.value.trim(),
    priority: editPriority.value,
    dueDate: editDueDate.value
  })
  
  // Düzenleme modunu kapat
  isEditing.value = false
}

// Düzenlemeyi iptal et
function cancelEdit() {
  isEditing.value = false
  // Geçici değerleri temizle
  editTitle.value = ''
  editDescription.value = ''
  editPriority.value = ''
  editDueDate.value = ''
}
</script>

<template>
  <div 
    class="todo-item" 
    :class="{ 
      completed: todo.completed,
      overdue: isOverdue,
      editing: isEditing 
    }"
  >
    <!-- Düzenleme Modu DEĞİLSE normal görünüm -->
    <div v-if="!isEditing" class="todo-content">
      
      <!-- Sol Taraf: Checkbox ve İçerik -->
      <div class="todo-main">
        <!-- Checkbox -->
        <input
          type="checkbox"
          :checked="todo.completed"
          @change="toggleComplete"
          class="todo-checkbox"
          :id="'todo-' + todo.id"
        />
        
        <div class="todo-info">
          <!-- Başlık -->
          <label :for="'todo-' + todo.id" class="todo-title">
            {{ todo.title }}
          </label>
          
          <!-- Açıklama (varsa) -->
          <p v-if="todo.description" class="todo-description">
            {{ todo.description }}
          </p>
          
          <!-- Meta Bilgiler -->
          <div class="todo-meta">
            <!-- Öncelik Badge -->
            <span 
              class="priority-badge" 
              :style="{ backgroundColor: priorityColor }"
            >
              {{ priorityEmoji }} {{ priorityText }}
            </span>
            
            <!-- Tarih Badge (varsa) -->
            <span 
              v-if="todo.dueDate" 
              class="date-badge"
              :class="{ overdue: isOverdue }"
            >
              📅 {{ formattedDueDate }}
              
              <!-- Gün sayısı -->
              <span v-if="daysUntilDue !== null && !todo.completed">
                <span v-if="daysUntilDue === 0"> (Bugün)</span>
                <span v-else-if="daysUntilDue === 1"> (Yarın)</span>
                <span v-else-if="daysUntilDue > 1"> ({{ daysUntilDue }} gün sonra)</span>
                <span v-else-if="daysUntilDue < 0"> ({{ Math.abs(daysUntilDue) }} gün gecikti)</span>
              </span>
            </span>
          </div>
        </div>
      </div>
      
      <!-- Sağ Taraf: Aksiyon Butonları -->
      <div class="todo-actions">
        <button 
          @click="startEdit" 
          class="btn-edit" 
          title="Düzenle"
          :disabled="todo.completed"
        >
          ✏️
        </button>
        <button 
          @click="deleteTodo" 
          class="btn-delete" 
          title="Sil"
        >
          🗑️
        </button>
      </div>
    </div>

    <!-- Düzenleme Modu İSE edit formu -->
    <div v-else class="edit-form">
      <div class="edit-group">
        <input
          v-model="editTitle"
          type="text"
          placeholder="Başlık"
          class="edit-input"
        />
      </div>
      
      <div class="edit-group">
        <textarea
          v-model="editDescription"
          placeholder="Açıklama"
          rows="2"
          class="edit-textarea"
        ></textarea>
      </div>
      
      <div class="edit-row">
        <select v-model="editPriority" class="edit-select">
          <option value="low">🟢 Düşük</option>
          <option value="medium">🟡 Orta</option>
          <option value="high">🔴 Yüksek</option>
        </select>
        
        <input
          v-model="editDueDate"
          type="date"
          class="edit-input"
        />
      </div>
      
      <div class="edit-actions">
        <button @click="saveEdit" class="btn-save">
          ✅ Kaydet
        </button>
        <button @click="cancelEdit" class="btn-cancel">
          ❌ İptal
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.todo-item {
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.todo-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

/* Tamamlanmış görev */
.todo-item.completed {
  opacity: 0.7;
  background: #f5f5f5;
}

/* Süresi geçmiş görev */
.todo-item.overdue {
  border-left-color: #f44336;
  background: #fff5f5;
}

/* Düzenleme modu */
.todo-item.editing {
  border-left-color: #667eea;
}

/* Todo İçeriği */
.todo-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
}

.todo-main {
  display: flex;
  gap: 15px;
  flex: 1;
  align-items: flex-start;
}

/* Checkbox */
.todo-checkbox {
  width: 20px;
  height: 20px;
  margin-top: 4px;
  cursor: pointer;
  flex-shrink: 0;
}

/* Todo Bilgileri */
.todo-info {
  flex: 1;
}

.todo-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  cursor: pointer;
  display: block;
  margin-bottom: 8px;
  transition: color 0.3s ease;
}

.completed .todo-title {
  text-decoration: line-through;
  color: #999;
}

.todo-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
  line-height: 1.5;
}

.completed .todo-description {
  text-decoration: line-through;
  color: #aaa;
}

/* Meta Bilgiler */
.todo-meta {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.priority-badge,
.date-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.priority-badge {
  /* Renk inline style ile gelecek */
  display: inline-block;
}

.date-badge {
  background: #2196f3;
}

.date-badge.overdue {
  background: #f44336;
  animation: pulse 2s infinite;
}

/* Aksiyon Butonları */
.todo-actions {
  display: flex;
  gap: 8px;
}

.btn-edit,
.btn-delete {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.btn-edit:hover {
  background: #e3f2fd;
}

.btn-edit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-delete:hover {
  background: #ffebee;
}

/* Düzenleme Formu */
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.edit-group {
  display: flex;
  flex-direction: column;
}

.edit-input,
.edit-textarea,
.edit-select {
  width: 100%;
  padding: 10px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
}

.edit-input:focus,
.edit-textarea:focus,
.edit-select:focus {
  outline: none;
  border-color: #667eea;
}

.edit-textarea {
  resize: vertical;
}

.edit-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.edit-actions {
  display: flex;
  gap: 10px;
}

.btn-save,
.btn-cancel {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-save {
  background: #4caf50;
  color: white;
}

.btn-save:hover {
  background: #45a049;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

/* Animasyonlar */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .todo-content {
    flex-direction: column;
  }
  
  .todo-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .edit-row {
    grid-template-columns: 1fr;
  }
}
</style>