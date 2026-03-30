#!/usr/bin/env node
/**
 * EEIS 发布已审核文章
 * 将审核通过的文章写入数据库
 */

import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PENDING_PATH = path.join(__dirname, '../data/pending-articles.json')
const DB_PATH = path.join(__dirname, '../data/db.json')

function main() {
  // 读取待审核队列
  let pending = []
  try {
    pending = JSON.parse(fs.readFileSync(PENDING_PATH, 'utf-8'))
  } catch (e) {
    console.log('📭 无待审核队列')
    return
  }
  
  // 读取数据库
  let db = { articles: [], users: [], categories: ['新闻', '政策', '研究', '案例'] }
  try {
    db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
  } catch (e) {}
  
  // 获取审核通过的文章
  const approved = pending.filter(p => p.status === 'approved')
  
  if (approved.length === 0) {
    console.log('📭 无审核通过的文章')
    return
  }
  
  // 入库
  let published = 0
  for (const item of approved) {
    // 检查重复
    if (db.articles.some(a => a.title === item.article.title)) {
      console.log(`⏭️ 跳过重复: ${item.article.title.substring(0, 30)}...`)
      continue
    }
    
    const article = {
      id: uuidv4(),
      title: item.article.title,
      content: item.article.content,
      summary: item.article.summary || item.article.content.substring(0, 150) + '...',
      category: item.article.category,
      author: item.article.author || item.article.source,
      authorId: 'crawler',
      source: item.article.source,
      country: item.article.country || '中国',
      cover: '',
      views: Math.floor(Math.random() * 80) + 20,
      likes: Math.floor(Math.random() * 30) + 5,
      createdAt: new Date().toISOString(),
      publishedAt: item.article.publishedAt || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString(),
      translated: !!item.article.originalLang,
      originalLang: item.article.originalLang || null,
      reviewedAt: item.reviewedAt,
      reviewReason: item.reviewReason
    }
    
    db.articles.unshift(article)
    published++
    console.log(`✅ 发布: ${article.title.substring(0, 40)}...`)
  }
  
  // 保存数据库
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2))
  
  // 清理已发布的文章
  pending = pending.filter(p => p.status !== 'approved')
  fs.writeFileSync(PENDING_PATH, JSON.stringify(pending, null, 2))
  
  console.log(`\n📊 发布完成: ${published} 篇`)
  console.log(`📚 数据库总计: ${db.articles.length} 篇`)
}

main()
