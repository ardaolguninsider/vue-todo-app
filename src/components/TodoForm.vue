<script setup>
// Vue'dan gerekli fonksiyonları içe aktar
import { ref } from 'vue'
// Todo Store'umuzu içe aktar
import { useTodoStore } from '@/stores/todoStore'

// ============================================
// STORE BAĞLANTISI
// ============================================
const todoStore = useTodoStore()

// ============================================
// FORM STATE (Form Verileri)
// ============================================
// Her input için ayrı reaktif değişken
const title = ref('')
const description = ref('')
const priority = ref('medium') // Varsayılan öncelik
const dueDate = ref('')

// Form görünürlüğü
const showForm = ref(false)

// ============================================
// FORM VALİDASYONU
// ============================================
// Hata mesajları için
const errors = ref({
  title: '',
  dueDate: ''
})

// Form validasyonu - true ise geçerli
function validateForm() {
  // Hataları temizle
  errors.value = { title: '', dueDate: '' }
  
  let isValid = true
  
  // Başlık kontrolü - boş olamaz, minimum 3 karakter
  if (!title.value.trim()) {
    errors.value.title = 'Başlık boş bırakılamaz'
    isValid = false
  } else if (title.value.trim().length < 3) {
    errors.value.title = 'Başlık en az 3 karakter olmalı'
    isValid = false
  }
  
  // Tarih kontrolü - geçmiş tarih seçilemez
  if (dueDate.value) {
    const selectedDate = new Date(dueDate.value)
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Saati sıfırla
    
    if (selectedDate < today) {
      errors.value.dueDate = 'Geçmiş bir tarih seçemezsiniz'
      isValid = false
    }
  }
  
  return isValid
}

// ============================================
// FORM İŞLEMLERİ
// ============================================
// Form gönderildiğinde
function handleSubmit() {
  // Önce validasyon yap
  if (!validateForm()) {
    return // Geçersizse işlemi durdur
  }
  
  // Store'a yeni todo ekle
  todoStore.addTodo(
    title.value.trim(),
    description.value.trim(),
    priority.value,
    dueDate.value
  )
  
  // Formu temizle
  resetForm()
  
  // Formu kapat
  showForm.value = false
}

// Formu sıfırla
function resetForm() {
  title.value = ''
  description.value = ''
  priority.value = 'medium'
  dueDate.value = ''
  errors.value = { title: '', dueDate: '' }
}

// Formu iptal et
function cancelForm() {
  resetForm()
  showForm.value = false
}

// Formu aç/kapat toggle
function toggleForm() {
  showForm.value = !showForm.value
  if (!showForm.value) {
    resetForm()
  }
}
</script>

<template>
  <div class="todo-form-container">
    <!-- Form Açma Butonu -->
    <button 
      @click="toggleForm" 
      class="toggle-form-btn"
      :class="{ active: showForm }"
    >
      <span v-if="!showForm">➕ Yeni Görev Ekle</span>
      <span v-else>✖ Formu Kapat</span>
    </button>

    <!-- Form - showForm true ise göster -->
    <transition name="slide-fade">
      <div v-if="showForm" class="form-card">
        <h2>Yeni Görev Oluştur</h2>
        
        <form @submit.prevent="handleSubmit">
          
          <!-- Başlık Input -->
          <div class="form-group">
            <label for="title">
              Görev Başlığı <span class="required">*</span>
            </label>
            <input
              id="title"
              v-model="title"
              type="text"
              placeholder="Örn: Proje sunumunu hazırla"
              :class="{ error: errors.title }"
              @input="errors.title = ''"
            />
            <!-- Hata mesajı varsa göster -->
            <span v-if="errors.title" class="error-message">
              {{ errors.title }}
            </span>
          </div>

          <!-- Açıklama Textarea -->
          <div class="form-group">
            <label for="description">Açıklama</label>
            <textarea
              id="description"
              v-model="description"
              rows="3"
              placeholder="Görev detaylarını buraya yazabilirsin..."
            ></textarea>
          </div>

          <!-- Öncelik Seçimi -->
          <div class="form-group">
            <label for="priority">Öncelik Seviyesi</label>
            <select id="priority" v-model="priority">
              <option value="low">🟢 Düşük</option>
              <option value="medium">🟡 Orta</option>
              <option value="high">🔴 Yüksek</option>
            </select>
          </div>

          <!-- Tarih Seçimi -->
          <div class="form-group">
            <label for="dueDate">Bitiş Tarihi</label>
            <input
              id="dueDate"
              v-model="dueDate"
              type="date"
              :class="{ error: errors.dueDate }"
              @input="errors.dueDate = ''"
            />
            <span v-if="errors.dueDate" class="error-message">
              {{ errors.dueDate }}
            </span>
          </div>

          <!-- Form Butonları -->
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              ✅ Görevi Kaydet
            </button>
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="cancelForm"
            >
              ❌ İptal
            </button>
          </div>
        </form>
      </div>
    </transition>
  </div>
</template>

<style scoped>
/* scoped = Bu stiller sadece bu component'e uygulanır */

.todo-form-container {
  margin-bottom: 30px;
}

/* Form Açma Butonu */
.toggle-form-btn {
  width: 100%;
  padding: 15px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.toggle-form-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.toggle-form-btn.active {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

/* Form Kartı */
.form-card {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  margin-top: 20px;
}

.form-card h2 {
  margin-bottom: 25px;
  color: #333;
  font-size: 24px;
}

/* Form Grubu */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #555;
  font-weight: 600;
  font-size: 14px;
}

.required {
  color: #f5576c;
}

/* Input Stilleri */
.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* Hata Durumu */
.form-group input.error,
.form-group textarea.error {
  border-color: #f5576c;
}

.error-message {
  display: block;
  color: #f5576c;
  font-size: 12px;
  margin-top: 5px;
}

/* Textarea */
.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

/* Butonlar */
.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 25px;
}

.btn {
  flex: 1;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #f5f5f5;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

/* Animasyon */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from {
  transform: translateY(-20px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}
</style>