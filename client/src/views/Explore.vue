<template>
  <div class="explore-page">
    <!-- 搜索和筛选 -->
    <div class="filter-bar card-chu">
      <div class="search-box">
        <el-input
          v-model="keyword"
          placeholder="搜索景点、美食、文化..."
          size="large"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
      
      <div class="filter-tabs">
        <div 
          class="tab-item" 
          :class="{ active: activeCategory === 'all' }"
          @click="selectCategory('all')"
        >
          全部
        </div>
        <div 
          class="tab-item" 
          v-for="cat in categories" 
          :key="cat.key"
          :class="{ active: activeCategory === cat.key }"
          @click="selectCategory(cat.key)"
        >
          {{ cat.icon }} {{ cat.name }}
        </div>
      </div>
      
      <div class="filter-options">
        <span class="filter-label">排序：</span>
        <el-radio-group v-model="sortBy" size="small" @change="fetchList">
          <el-radio-button value="rating">评分最高</el-radio-button>
          <el-radio-button value="hot">最热门</el-radio-button>
          <el-radio-button value="new">最新</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 标签筛选 -->
    <div class="tag-filter" v-if="hotTags.length > 0">
      <span class="filter-label">热门标签：</span>
      <span 
        class="tag-chip"
        :class="{ active: activeTag === tag.tag }"
        v-for="tag in hotTags.slice(0, 12)"
        :key="tag.tag"
        @click="toggleTag(tag.tag)"
      >
        {{ tag.tag }}
      </span>
      <span class="tag-chip clear-tag" v-if="activeTag" @click="clearTag">
        清除筛选
      </span>
    </div>

    <!-- 内容列表 -->
    <div class="result-header">
      <span class="result-count">共找到 <b>{{ total }}</b> 个内容</span>
    </div>

    <div class="content-grid" v-loading="loading">
      <ContentCard v-for="item in list" :key="item.id" :item="item" />
    </div>

    <!-- 空状态 -->
    <div class="empty-state" v-if="!loading && list.length === 0">
      <div class="empty-icon">🔍</div>
      <p>没有找到相关内容</p>
      <el-button type="primary" @click="resetFilter">重置筛选条件</el-button>
    </div>

    <!-- 分页 -->
    <div class="pagination" v-if="total > pageSize">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[9, 12, 24]"
        layout="total, prev, pager, next, jumper"
        background
        @current-change="fetchList"
        @size-change="handleSizeChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { getContentList, getHotTags } from '@/api/content'
import ContentCard from '@/components/ContentCard.vue'

const route = useRoute()
const router = useRouter()

const categories = [
  { key: 'scenic', name: '文旅景点', icon: '🏛️' },
  { key: 'food', name: '美食推荐', icon: '🍜' },
  { key: 'culture', name: '文化知识', icon: '📚' },
  { key: 'news', name: '资讯活动', icon: '🎉' }
]

const keyword = ref('')
const activeCategory = ref('all')
const activeTag = ref('')
const sortBy = ref('rating')
const page = ref(1)
const pageSize = ref(9)
const total = ref(0)
const list = ref([])
const hotTags = ref([])
const loading = ref(false)

let searchTimer = null

const fetchList = async () => {
  loading.value = true
  try {
    const res = await getContentList({
      category: activeCategory.value,
      keyword: keyword.value,
      tag: activeTag.value,
      sort: sortBy.value,
      page: page.value,
      pageSize: pageSize.value
    })
    if (res.code === 0) {
      list.value = res.data.list
      total.value = res.data.total
    }
  } finally {
    loading.value = false
  }
}

const fetchHotTags = async () => {
  const res = await getHotTags()
  if (res.code === 0) {
    hotTags.value = res.data
  }
}

const selectCategory = (cat) => {
  activeCategory.value = cat
  page.value = 1
  fetchList()
}

const toggleTag = (tag) => {
  activeTag.value = activeTag.value === tag ? '' : tag
  page.value = 1
  fetchList()
}

const clearTag = () => {
  activeTag.value = ''
  page.value = 1
  fetchList()
}

const handleSearch = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    fetchList()
  }, 300)
}

const handleSizeChange = () => {
  page.value = 1
  fetchList()
}

const resetFilter = () => {
  keyword.value = ''
  activeCategory.value = 'all'
  activeTag.value = ''
  sortBy.value = 'rating'
  page.value = 1
  fetchList()
}

onMounted(() => {
  // 从URL参数读取初始状态
  if (route.query.category) {
    activeCategory.value = route.query.category
  }
  if (route.query.tag) {
    activeTag.value = route.query.tag
  }
  fetchList()
  fetchHotTags()
})

// 监听路由变化
watch(() => route.query, (query) => {
  if (query.category && query.category !== activeCategory.value) {
    activeCategory.value = query.category
    fetchList()
  }
})
</script>

<style scoped>
.explore-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.filter-bar {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-box {
  width: 100%;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.tab-item {
  padding: 8px 18px;
  background: var(--bg-page);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  color: var(--text-secondary);
}

.tab-item:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.tab-item.active {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
  font-weight: 500;
}

.filter-options {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-label {
  font-size: 13px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.tag-filter {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 0 4px;
}

.tag-chip {
  padding: 4px 14px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
  color: var(--text-secondary);
}

.tag-chip:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.tag-chip.active {
  background: var(--primary-color);
  color: white;
  border-color: var(--primary-color);
}

.tag-chip.clear-tag {
  color: var(--primary-color);
  border-color: var(--primary-color);
  background: transparent;
}

.result-header {
  padding: 0 4px;
}

.result-count {
  font-size: 14px;
  color: var(--text-secondary);
}

.result-count b {
  color: var(--primary-color);
  font-size: 18px;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.pagination {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}

@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-options {
    flex-wrap: wrap;
  }
}
</style>
