// Pinia'dan gerekli fonksiyonları içe aktarıyoruz
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 'useTodoStore' adında bir store oluşturuyoruz
// 'todos' bu store'un benzersiz kimliği
export const useTodoStore = defineStore('todos', () => {
  
  // ============================================
  // STATE (Durum) - Uygulamamızın verileri
  // ============================================
  
  // ref() reaktif bir değişken oluşturur
  // todos dizimiz - tüm görevlerimiz burada
  const todos = ref([])
  
  // Filtreleme için aktif kategori
  const activeFilter = ref('all') // 'all', 'active', 'completed'
  
  // Sonraki todo için benzersiz ID
  const nextId = ref(1)

  
  // ============================================
  // COMPUTED (Hesaplanmış Özellikler)
  // ============================================
  
  // Filtrelenmiş todo listesi - aktif filtreye göre
  const filteredTodos = computed(() => {
    if (activeFilter.value === 'active') {
      // Sadece tamamlanmamış görevler
      return todos.value.filter(todo => !todo.completed)
    } else if (activeFilter.value === 'completed') {
      // Sadece tamamlanmış görevler
      return todos.value.filter(todo => todo.completed)
    }
    // 'all' - tüm görevler
    return todos.value
  })
  
  // İstatistikler - toplam görev sayısı
  const totalTodos = computed(() => todos.value.length)
  
  // Tamamlanmış görev sayısı
  const completedCount = computed(() => {
    return todos.value.filter(todo => todo.completed).length
  })
  
  // Aktif (tamamlanmamış) görev sayısı
  const activeCount = computed(() => {
    return todos.value.filter(todo => !todo.completed).length
  })
  
  // Tamamlanma yüzdesi
  const completionPercentage = computed(() => {
    if (totalTodos.value === 0) return 0
    return Math.round((completedCount.value / totalTodos.value) * 100)
  })

  
  // ============================================
  // ACTIONS (Eylemler) - Veriyi değiştiren fonksiyonlar
  // ============================================
  
  // Yeni todo ekleme
  function addTodo(title, description, priority, dueDate) {
    const newTodo = {
      id: nextId.value++, // ID'yi artır
      title: title,
      description: description,
      priority: priority, // 'low', 'medium', 'high'
      dueDate: dueDate,
      completed: false,
      createdAt: new Date().toISOString()
    }
    
    todos.value.push(newTodo) // Diziye ekle
    saveTodosToLocalStorage() // Local Storage'a kaydet
  }
  
  // Todo'yu tamamlanmış/tamamlanmamış olarak işaretle
  function toggleTodo(id) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
      saveTodosToLocalStorage()
    }
  }
  
  // Todo'yu sil
  function deleteTodo(id) {
    // Filter ile o ID hariç tüm todo'ları al
    todos.value = todos.value.filter(todo => todo.id !== id)
    saveTodosToLocalStorage()
  }
  
  // Todo'yu güncelle
  function updateTodo(id, updates) {
    const todo = todos.value.find(t => t.id === id)
    if (todo) {
      // Object.assign ile mevcut todo'ya yeni değerleri ekle
      Object.assign(todo, updates)
      saveTodosToLocalStorage()
    }
  }
  
  // Filtreyi değiştir
  function setFilter(filter) {
    activeFilter.value = filter
  }
  
  // Tüm tamamlanmış todo'ları sil
  function clearCompleted() {
    todos.value = todos.value.filter(todo => !todo.completed)
    saveTodosToLocalStorage()
  }

  
  // ============================================
  // LOCAL STORAGE (Tarayıcıda veri saklama)
  // ============================================
  
  // Todos'ları Local Storage'a kaydet
  function saveTodosToLocalStorage() {
    // JSON.stringify ile JavaScript objesini string'e çevir
    localStorage.setItem('vue-todos', JSON.stringify(todos.value))
    localStorage.setItem('vue-todos-nextId', nextId.value.toString())
  }
  
  // Local Storage'dan todos'ları yükle
  function loadTodosFromLocalStorage() {
    const savedTodos = localStorage.getItem('vue-todos')
    const savedNextId = localStorage.getItem('vue-todos-nextId')
    
    if (savedTodos) {
      // JSON.parse ile string'i tekrar JavaScript objesine çevir
      todos.value = JSON.parse(savedTodos)
    }
    
    if (savedNextId) {
      nextId.value = parseInt(savedNextId)
    }
  }
  
  // Uygulama başladığında verileri yükle
  loadTodosFromLocalStorage()

  
  // ============================================
  // RETURN - Dışarıya açılan özellikler
  // ============================================
  
  // Bu store'u kullanan component'ler bu özelliklere erişebilir
  return {
    // State
    todos,
    activeFilter,
    
    // Computed
    filteredTodos,
    totalTodos,
    completedCount,
    activeCount,
    completionPercentage,
    
    // Actions
    addTodo,
    toggleTodo,
    deleteTodo,
    updateTodo,
    setFilter,
    clearCompleted
  }
})