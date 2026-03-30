#!/usr/bin/env node
/**
 * EEIS 爬虫 - 待审核模式
 * 输出到待审核队列，等待审核agent确认后才入库
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PENDING_PATH = path.join(__dirname, '../data/pending-articles.json')

// 全球新闻数据源（实际使用时可替换为真实API/爬虫）
const GLOBAL_NEWS = [
  // 这里放预置数据，或者从API抓取
  // 目前用示例数据演示流程
]

class PendingQueue {
  constructor() {
    this.pending = this.readPending()
  }

  readPending() {
    try {
      return JSON.parse(fs.readFileSync(PENDING_PATH, 'utf-8'))
    } catch (e) {
      return []
    }
  }

  writePending() {
    fs.writeFileSync(PENDING_PATH, JSON.stringify(this.pending, null, 2))
  }

  // 添加待审核文章
  addArticle(article) {
    const pendingItem = {
      id: `pending-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      article: {
        title: article.title,
        content: article.content,
        summary: article.content.substring(0, 150) + '...',
        category: article.category,
        author: article.source,
        source: article.source,
        country: article.country || '中国',
        originalLang: article.originalLang || null
      },
      fetchedAt: new Date().toISOString(),
      status: 'pending'
    }
    this.pending.push(pendingItem)
    return pendingItem
  }

  // 获取待审核文章
  getPending() {
    return this.pending.filter(p => p.status === 'pending')
  }

  // 标记已审核
  markReviewed(id, approved, reason = '') {
    const item = this.pending.find(p => p.id === id)
    if (item) {
      item.status = approved ? 'approved' : 'rejected'
      item.reviewedAt = new Date().toISOString()
      item.reviewReason = reason
    }
  }

  // 清理已处理的文章
  cleanup() {
    this.pending = this.pending.filter(p => p.status === 'pending')
    this.writePending()
  }
}

export { PendingQueue, PENDING_PATH }
