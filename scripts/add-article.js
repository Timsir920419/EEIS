#!/usr/bin/env node
/**
 * 快速添加新文章
 * 用法: node scripts/add-article.js
 */

import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, '../data/db.json')

// ============================================
// 在这里编辑新文章信息
// ============================================
const newArticle = {
  title: '文章标题（替换这里）',
  content: '文章内容或摘要...',
  summary: '简短摘要（150字内）',
  category: '新闻',  // 新闻|政策|研究|案例
  source: '来源机构',
  sourceUrl: 'https://真实URL地址',
  publishedAt: '2024-03-29'  // 原始发布日期
}
// ============================================

console.log('📝 添加新文章...\n')

try {
  // 验证
  if (newArticle.title === '文章标题（替换这里）') {
    console.error('❌ 请先编辑脚本中的 newArticle 对象')
    console.log('\n打开文件: scripts/add-article.js')
    process.exit(1)
  }
  
  // 读取数据库
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
  
  // 检查重复
  if (db.articles.some(a => a.title === newArticle.title)) {
    console.error('❌ 文章标题已存在')
    process.exit(1)
  }
  
  // 创建文章对象
  const article = {
    id: uuidv4(),
    title: newArticle.title,
    content: newArticle.content,
    summary: newArticle.summary || newArticle.content.substring(0, 150),
    category: newArticle.category,
    author: newArticle.source,
    authorId: 'manual',
    source: newArticle.source,
    sourceUrl: newArticle.sourceUrl || '',
    cover: '',
    views: 0,
    likes: 0,
    createdAt: new Date().toISOString(),
    publishedAt: newArticle.publishedAt,
    updatedAt: new Date().toISOString(),
    isExternal: !!newArticle.sourceUrl,
    crawled: false
  }
  
  // 添加到开头
  db.articles.unshift(article)
  
  // 保存
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2))
  
  console.log('✅ 文章已添加:')
  console.log(`   标题: ${article.title}`)
  console.log(`   分类: ${article.category}`)
  console.log(`   来源: ${article.source}`)
  console.log(`   链接: ${article.sourceUrl || '无'}`)
  console.log('\n💡 刷新浏览器查看: http://localhost:3000')
  
} catch (e) {
  console.error('❌ 错误:', e.message)
  process.exit(1)
}
