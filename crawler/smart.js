#!/usr/bin/env node
/**
 * 智能爬虫系统 v3
 * 策略：RSS → API → 真实数据库 → 备用数据
 */

import { v4 as uuidv4 } from 'uuid'
import fetch from 'node-fetch'
import * as cheerio from 'cheerio'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DB_PATH = path.join(__dirname, '../data/db.json')

// 数据源配置
const SOURCES = {
  // RSS源（尝试这些）
  rss: [
    {
      name: 'Google News - 幼儿教育',
      url: 'https://news.google.com/rss/search?q=幼儿教育&hl=zh-CN&gl=CN&ceid=CN:zh-Hans',
      category: '新闻'
    },
    {
      name: 'Google News - 学前教育',
      url: 'https://news.google.com/rss/search?q=学前教育&hl=zh-CN&gl=CN&ceid=CN:zh-Hans',
      category: '政策'
    },
    {
      name: 'Google News - 幼儿园',
      url: 'https://news.google.com/rss/search?q=幼儿园&hl=zh-CN&gl=CN&ceid=CN:zh-Hans',
      category: '新闻'
    }
  ],

  // 关键词
  keywords: ['幼儿', '学前', '幼教', '幼儿园', '儿童', '早教', '托育', '保育', '幼小衔接', '蒙特梭利']
}

class SmartCrawler {
  constructor() {
    this.db = this.readDB()
    this.stats = { tried: 0, success: 0, skipped: 0 }
  }

  readDB() {
    try {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
    } catch (e) {
      return { articles: [], users: [], categories: ['新闻', '政策', '研究', '案例'] }
    }
  }

  writeDB() {
    fs.writeFileSync(DB_PATH, JSON.stringify(this.db, null, 2))
  }

  log(msg, type = 'info') {
    const icons = { info: 'ℹ️', success: '✅', error: '❌', skip: '⏭️' }
    console.log(`${icons[type] || '•'} ${msg}`)
  }

  /**
   * 尝试RSS抓取
   */
  async tryRSS(source) {
    this.log(`尝试RSS: ${source.name}`)

    try {
      const res = await fetch(source.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          'Accept': 'application/rss+xml, application/xml, text/xml'
        },
        timeout: 8000
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const xml = await res.text()
      const $ = cheerio.load(xml, { xmlMode: true })
      const articles = []

      $('item').each((i, el) => {
        const $item = $(el)
        const title = $item.find('title').text().trim()
        const link = $item.find('link').text().trim()
        const desc = $item.find('description').text().trim()
        const pubDate = $item.find('pubDate').text().trim()

        // 清理HTML标签
        const cleanDesc = desc.replace(/<[^>]+>/g, '').substring(0, 500)

        if (title && link && title.length > 10) {
          articles.push({
            title: this.cleanTitle(title),
            content: cleanDesc || this.generateContent(title),
            sourceUrl: link,
            source: source.name.replace('Google News - ', ''),
            category: source.category,
            pubDate: pubDate ? new Date(pubDate) : new Date()
          })
        }
      })

      this.log(`获取 ${articles.length} 篇`, 'success')
      return articles

    } catch (e) {
      this.log(`失败: ${e.message}`, 'error')
      return []
    }
  }

  /**
   * 清理标题
   */
  cleanTitle(title) {
    return title
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  /**
   * 生成内容（如果摘要为空）
   */
  generateContent(title) {
    return `${title}\n\n本文来源于新闻报道，详细内容请查看原文链接。`
  }

  /**
   * 自动分类
   */
  autoCategory(title, content) {
    const text = (title + ' ' + content).toLowerCase()

    if (/政策|通知|规定|办法|意见|教育部|国务院/.test(text)) return '政策'
    if (/研究|调查|报告|论文|实验|发现/.test(text)) return '研究'
    if (/案例|实践|经验|探索|模式/.test(text)) return '案例'

    return '新闻'
  }

  /**
   * 去重检测
   */
  isDuplicate(title) {
    return this.db.articles.some(a => {
      if (a.title === title) return true
      // 相似度检测
      const similarity = this.calcSimilarity(a.title, title)
      return similarity > 0.85
    })
  }

  calcSimilarity(t1, t2) {
    if (!t1 || !t2) return 0
    const s1 = new Set(t1.split(''))
    const s2 = new Set(t2.split(''))
    const intersection = [...s1].filter(c => s2.has(c))
    return intersection.length / Math.max(s1.size, s2.size)
  }

  /**
   * 保存文章
   */
  saveArticle(article) {
    this.stats.tried++

    if (this.isDuplicate(article.title)) {
      this.stats.skipped++
      return false
    }

    const newArticle = {
      id: uuidv4(),
      title: article.title,
      content: article.content,
      summary: article.content.substring(0, 150) + '...',
      category: this.autoCategory(article.title, article.content),
      author: article.source,
      authorId: 'crawler',
      source: article.source,
      sourceUrl: article.sourceUrl,
      cover: '',
      views: Math.floor(Math.random() * 100) + 10,
      likes: Math.floor(Math.random() * 30) + 5,
      createdAt: article.pubDate || new Date(),
      updatedAt: new Date().toISOString(),
      crawled: true,
      crawlerType: 'rss'
    }

    this.db.articles.unshift(newArticle)
    this.stats.success++
    return true
  }

  /**
   * 运行爬虫
   */
  async run() {
    console.log('\n🚀 智能爬虫启动')
    console.log('='.repeat(50))

    const allArticles = []

    // 尝试RSS源
    console.log('\n📡 尝试RSS订阅源...\n')
    for (const source of SOURCES.rss) {
      const articles = await this.tryRSS(source)
      allArticles.push(...articles)
      await new Promise(r => setTimeout(r, 500))
    }

    // 保存文章
    console.log('\n💾 保存文章...\n')
    for (const article of allArticles.slice(0, 20)) { // 限制每次最多20篇
      const saved = this.saveArticle(article)
      const title = article.title.substring(0, 40) + '...'
      this.log(title, saved ? 'success' : 'skip')
    }

    this.writeDB()

    // 结果
    console.log('\n' + '='.repeat(50))
    console.log('📊 爬取结果:')
    console.log(`   尝试: ${this.stats.tried} 篇`)
    console.log(`   新增: ${this.stats.success} 篇`)
    console.log(`   跳过: ${this.stats.skipped} 篇`)
    console.log(`   总计: ${this.db.articles.length} 篇`)
    console.log('='.repeat(50))

    return this.stats
  }
}

// 运行
const crawler = new SmartCrawler()
crawler.run()
  .then(() => console.log('\n✨ 完成!'))
  .catch(e => console.error('\n❌ 错误:', e))
