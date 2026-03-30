#!/usr/bin/env node
/**
 * 迁移脚本：将 db.json 数据迁移到 Supabase
 */

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Supabase 配置
const SUPABASE_URL = 'https://escuzgcpvozxljpgapxp.supabase.co'
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzY3V6Z2Nwdm96eGxqcGdhcHhwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDg2MjMzOCwiZXhwIjoyMDkwNDM4MzM4fQ.Pd929qe3Q40ZdrBiIRbqyFrTz1-JYF68Ip9yrdYEjXU'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

// 读取本地数据库
const dbPath = path.join(__dirname, '../data/db.json')
const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))

async function migrate() {
  console.log(`📦 准备迁移 ${dbData.articles.length} 篇文章...`)

  // 转换数据格式
  const articles = dbData.articles.map(a => ({
    id: a.id,
    title: a.title,
    summary: a.summary || a.content?.substring(0, 200) || '',
    content: a.content || '',
    source: a.source || 'EEIS',
    category: categoryToEnglish(a.category),
    tags: a.tags || [],
    url: a.url || '',
    author: a.author || 'EEIS编辑部',
    author_id: a.authorId || 'admin',
    cover: a.cover || '',
    views: a.views || 0,
    likes: a.likes || 0,
    published_at: a.publishedAt || a.createdAt || null,
    created_at: a.createdAt || new Date().toISOString(),
    updated_at: a.updatedAt || a.createdAt || new Date().toISOString()
  }))

  // 批量插入（每次100条）
  const batchSize = 100
  let inserted = 0

  for (let i = 0; i < articles.length; i += batchSize) {
    const batch = articles.slice(i, i + batchSize)
    const { error } = await supabase.from('articles').insert(batch)

    if (error) {
      console.error(`❌ 批次 ${i / batchSize + 1} 失败:`, error.message)
    } else {
      inserted += batch.length
      console.log(`✅ 已迁移 ${inserted}/${articles.length} 篇`)
    }
  }

  console.log(`\n🎉 迁移完成！共迁移 ${inserted} 篇文章`)
}

function categoryToEnglish(cat) {
  const map = {
    '新闻': 'news',
    '政策': 'policy',
    '研究': 'research',
    '案例': 'cases'
  }
  return map[cat] || 'news'
}

migrate().catch(console.error)
