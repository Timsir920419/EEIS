#!/usr/bin/env node
/**
 * EEIS 爬虫入口 - 抓取内容到待审核队列
 * 每天6点运行，抓取新闻后通知审核agent
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PENDING_PATH = path.join(__dirname, '../data/pending-articles.json')

// 示例：真实抓取时可替换为实际API
// 这里演示流程，使用模拟数据
const FETCH_SOURCES = [
  {
    name: '教育部官网',
    url: 'http://www.moe.gov.cn/',
    category: '政策'
  },
  {
    name: '中国教育新闻网',
    url: 'http://www.jyb.cn/',
    category: '新闻'
  }
]

// 模拟抓取（实际使用时替换为真实爬虫逻辑）
function mockFetchNews() {
  // 这里应该是真实的爬虫逻辑
  // 目前返回空数组，表示没有新内容
  // 实际部署时可以接入：
  // 1. RSS feeds
  // 2. 新闻API
  // 3. 网页爬虫
  
  console.log('📡 抓取模式：目前使用本地预置数据')
  console.log('💡 提示：可接入真实API/爬虫来获取最新内容')
  return []
}

function main() {
  console.log('\n🚀 EEIS 新闻抓取启动')
  console.log('='.repeat(50))
  console.log(`📅 时间: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`)
  
  // 获取当前待审核队列
  let pending = []
  try {
    pending = JSON.parse(fs.readFileSync(PENDING_PATH, 'utf-8'))
  } catch (e) {
    pending = []
  }
  
  // 抓取新内容
  const newArticles = mockFetchNews()
  
  if (newArticles.length === 0) {
    console.log('\n📭 本次抓取无新内容')
    console.log(`📊 待审核队列: ${pending.filter(p => p.status === 'pending').length} 篇`)
    return
  }
  
  // 添加到待审核队列
  for (const article of newArticles) {
    pending.push({
      id: `pending-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      article,
      fetchedAt: new Date().toISOString(),
      status: 'pending'
    })
  }
  
  // 保存
  fs.writeFileSync(PENDING_PATH, JSON.stringify(pending, null, 2))
  
  console.log(`\n✅ 新抓取: ${newArticles.length} 篇`)
  console.log(`📊 待审核队列: ${pending.filter(p => p.status === 'pending').length} 篇`)
  console.log('⏳ 等待审核agent确认...')
}

main()
