const express = require('express')
const cors = require('cors')
const { Low } = require('lowdb')
const { JSONFile } = require('lowdb/node')
const { v4: uuidv4 } = require('uuid')
const path = require('path')

const app = express()
app.use(cors())
app.use(express.json())

// 数据库
const dbFile = path.join(__dirname, '../data/db.json')
const adapter = new JSONFile(dbFile)
const db = new Low(adapter, {
  articles: [],
  users: [],
  categories: ['新闻', '政策', '研究', '案例']
})

// 初始化数据库
async function initDB() {
  await db.read()
  
  // 如果没有文章，添加示例数据
  if (db.data.articles.length === 0) {
    db.data.articles = [
      {
        id: uuidv4(),
        title: '教育部发布学前教育新政策',
        content: `# 教育部发布学前教育新政策

## 政策背景

教育部近日发布关于学前教育改革发展的指导意见，强调要科学保教，防止和纠正幼儿园"小学化"倾向。

## 主要内容

1. **科学保教**：坚持以游戏为基本活动，保护幼儿好奇心和学习兴趣
2. **规范办学**：严格幼儿园准入管理，规范招生行为
3. **质量提升**：加强教师队伍建设，提高保教质量
4. **家园共育**：建立家园合作机制，形成教育合力

## 政策意义

这一政策的出台，标志着我国学前教育进入了高质量发展新阶段。`,
        category: '政策',
        author: 'EEIS编辑部',
        authorId: 'admin',
        cover: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
        createdAt: new Date().toISOString(),
        views: 128,
        likes: 45
      },
      {
        id: uuidv4(),
        title: '芬兰教育模式在中国幼儿园实践',
        content: `# 芬兰教育模式在中国幼儿园实践

## 背景

芬兰教育以其独特的理念和实践闻名全球，特别是"游戏即学习"的教育观念。

## 实践探索

多地幼儿园引入芬兰教育理念，开展以下实践：

- **现象教学法**：以主题整合多学科学习
- **户外教育**：每天至少2小时户外活动
- **个性化学习**：尊重每个孩子的节奏

## 成效

实践表明，参与项目的幼儿在学习主动性、创造力方面显著提升。`,
        category: '案例',
        author: '教育观察',
        authorId: 'user1',
        cover: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&q=80',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        views: 89,
        likes: 32
      },
      {
        id: uuidv4(),
        title: '游戏化学习对幼儿认知发展的影响研究',
        content: `# 游戏化学习对幼儿认知发展的影响研究

## 摘要

本研究采用纵向追踪设计，考察游戏化学习方式对3-6岁儿童认知发展的影响。

## 研究方法

- 样本：200名3-6岁幼儿
- 周期：12个月追踪
- 测量：认知能力测验、行为观察、家长问卷

## 主要发现

1. 游戏化学习显著提升幼儿的问题解决能力
2. 社交游戏促进语言和情感能力发展
3. 教师引导是关键变量

## 建议

建议幼儿园在日常教学中增加游戏化学习环节。`,
        category: '研究',
        author: '张教授',
        authorId: 'user2',
        cover: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        views: 156,
        likes: 67
      }
    ]
    await db.write()
  }
}

initDB()

// ========== API ==========

// 获取文章列表
app.get('/api/articles', async (req, res) => {
  await db.read()
  const { category, page = 1, limit = 10 } = req.query
  
  let articles = db.data.articles
  
  if (category) {
    articles = articles.filter(a => a.category === category)
  }
  
  // 按时间倒序
  articles = articles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  
  const start = (page - 1) * limit
  const paginated = articles.slice(start, start + parseInt(limit))
  
  res.json({
    data: paginated,
    total: articles.length,
    page: parseInt(page),
    limit: parseInt(limit)
  })
})

// 获取单篇文章
app.get('/api/articles/:id', async (req, res) => {
  await db.read()
  const article = db.data.articles.find(a => a.id === req.params.id)
  
  if (!article) {
    return res.status(404).json({ error: '文章不存在' })
  }
  
  // 增加阅读量
  article.views = (article.views || 0) + 1
  await db.write()
  
  res.json(article)
})

// 发布文章
app.post('/api/articles', async (req, res) => {
  await db.read()
  
  const { title, content, category, author, authorId, cover } = req.body
  
  if (!title || !content || !category) {
    return res.status(400).json({ error: '缺少必要字段' })
  }
  
  const article = {
    id: uuidv4(),
    title,
    content,
    category,
    author: author || '匿名用户',
    authorId: authorId || 'guest',
    cover: cover || '',
    createdAt: new Date().toISOString(),
    views: 0,
    likes: 0
  }
  
  db.data.articles.push(article)
  await db.write()
  
  res.json(article)
})

// 点赞
app.post('/api/articles/:id/like', async (req, res) => {
  await db.read()
  const article = db.data.articles.find(a => a.id === req.params.id)
  
  if (!article) {
    return res.status(404).json({ error: '文章不存在' })
  }
  
  article.likes = (article.likes || 0) + 1
  await db.write()
  
  res.json({ likes: article.likes })
})

// 获取分类
app.get('/api/categories', async (req, res) => {
  await db.read()
  res.json(db.data.categories)
})

// 搜索
app.get('/api/search', async (req, res) => {
  await db.read()
  const { q } = req.query
  
  if (!q) {
    return res.json({ data: [] })
  }
  
  const articles = db.data.articles.filter(a => 
    a.title.includes(q) || a.content.includes(q)
  )
  
  res.json({ data: articles })
})

const PORT = 3002
app.listen(PORT, () => {
  console.log(`✅ API服务器运行在 http://localhost:${PORT}`)
})
