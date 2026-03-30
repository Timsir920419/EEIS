const express = require('express')
const cors = require('cors')
const { createClient } = require('@supabase/supabase-js')
const { v4: uuidv4 } = require('uuid')

const app = express()
app.use(cors())
app.use(express.json())

// Supabase 配置
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://escuzgcpvozxljpgapxp.supabase.co'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || ''

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

// 分类映射（中文 -> 英文）
const categoryMap = {
  '新闻': 'news',
  '政策': 'policy',
  '研究': 'research',
  '案例': 'cases'
}

const categoryMapReverse = {
  'news': '新闻',
  'policy': '政策',
  'research': '研究',
  'cases': '案例'
}

// ========== API ==========

// 获取文章列表
app.get('/api/articles', async (req, res) => {
  const { category, page = 1, limit = 100 } = req.query
  const offset = (page - 1) * limit

  let query = supabase
    .from('articles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + parseInt(limit) - 1)

  if (category) {
    query = query.eq('category', category)
  }

  const { data, error, count } = await query

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  // 转换字段名以兼容前端
  const articles = data.map(a => ({
    ...a,
    createdAt: a.created_at,
    publishedAt: a.published_at
  }))

  res.json({
    data: articles,
    total: count,
    page: parseInt(page),
    limit: parseInt(limit)
  })
})

// 获取单篇文章
app.get('/api/articles/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('id', req.params.id)
    .single()

  if (error || !data) {
    return res.status(404).json({ error: '文章不存在' })
  }

  // 增加阅读量
  await supabase
    .from('articles')
    .update({ views: (data.views || 0) + 1 })
    .eq('id', req.params.id)

  res.json({
    ...data,
    createdAt: data.created_at,
    publishedAt: data.published_at
  })
})

// 发布文章
app.post('/api/articles', async (req, res) => {
  const { title, content, category, author, authorId, cover, summary, source, url, tags, publishedAt } = req.body

  if (!title) {
    return res.status(400).json({ error: '缺少标题' })
  }

  const article = {
    id: uuidv4(),
    title,
    content: content || '',
    summary: summary || '',
    category: category || 'news',
    source: source || '',
    url: url || '',
    tags: tags || [],
    author: author || '匿名用户',
    author_id: authorId || 'guest',
    cover: cover || '',
    views: 0,
    likes: 0,
    published_at: publishedAt || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }

  const { data, error } = await supabase
    .from('articles')
    .insert(article)
    .select()
    .single()

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  res.json({
    ...data,
    createdAt: data.created_at,
    publishedAt: data.published_at
  })
})

// 点赞
app.post('/api/articles/:id/like', async (req, res) => {
  // 先获取当前点赞数
  const { data: article } = await supabase
    .from('articles')
    .select('likes')
    .eq('id', req.params.id)
    .single()

  if (!article) {
    return res.status(404).json({ error: '文章不存在' })
  }

  const newLikes = (article.likes || 0) + 1

  await supabase
    .from('articles')
    .update({ likes: newLikes })
    .eq('id', req.params.id)

  res.json({ likes: newLikes })
})

// 获取分类
app.get('/api/categories', async (req, res) => {
  res.json(['新闻', '政策', '研究', '案例'])
})

// 搜索
app.get('/api/search', async (req, res) => {
  const { q } = req.query

  if (!q) {
    return res.json({ data: [] })
  }

  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
    .limit(20)

  if (error) {
    return res.status(500).json({ error: error.message })
  }

  res.json({
    data: data.map(a => ({
      ...a,
      createdAt: a.created_at,
      publishedAt: a.published_at
    }))
  })
})

const PORT = process.env.PORT || 3002
app.listen(PORT, () => {
  console.log(`✅ API服务器运行在端口 ${PORT}`)
})
