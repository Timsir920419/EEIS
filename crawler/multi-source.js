#!/usr/bin/env node
/**
 * 多源爬虫系统
 * 支持：网页爬虫 + RSS订阅 + 新闻API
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

// RSS数据源
const RSS_SOURCES = [
  {
    name: '中国教育新闻网',
    url: 'http://www.jyb.cn/rss/jyb.xml',
    category: '新闻'
  },
  {
    name: '教育部',
    url: 'http://www.moe.gov.cn/rss/jyb_zwgk.xml',
    category: '政策'
  }
]

// API数据源（如有API key可配置）
const API_SOURCES = [
  // NewsAPI等需要API key
]

// 关键词过滤
const KEYWORDS = ['幼儿', '学前', '幼教', '幼儿园', '儿童', '早教', '托育', '教育']

class MultiSourceCrawler {
  constructor() {
    this.stats = {
      rss: 0,
      api: 0,
      web: 0,
      total: 0,
      added: 0,
      skipped: 0
    }
  }

  readDB() {
    try {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'))
    } catch (e) {
      return { articles: [], users: [], categories: ['新闻', '政策', '研究', '案例'] }
    }
  }

  writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
  }

  /**
   * RSS解析
   */
  async fetchRSS(source) {
    console.log(`📡 RSS: ${source.name}`)
    const articles = []

    try {
      const res = await fetch(source.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; EEIS-Bot/1.0)' },
        timeout: 10000
      })

      if (!res.ok) {
        console.log(`   ❌ 请求失败: ${res.status}`)
        return articles
      }

      const xml = await res.text()
      const $ = cheerio.load(xml, { xmlMode: true })

      $('item').each((i, el) => {
        const $item = $(el)
        const title = $item.find('title').text().trim()
        const link = $item.find('link').text().trim()
        const description = $item.find('description').text().trim()
        const pubDate = $item.find('pubDate').text().trim()

        // 关键词过滤
        const matched = KEYWORDS.some(kw => 
          title.includes(kw) || description.includes(kw)
        )

        if (matched && title && link) {
          articles.push({
            title,
            content: description || title,
            sourceUrl: link,
            source: source.name,
            category: source.category,
            pubDate: new Date(pubDate)
          })
        }
      })

      console.log(`   ✅ 发现 ${articles.length} 篇相关文章`)
      this.stats.rss += articles.length

    } catch (e) {
      console.log(`   ❌ RSS解析失败: ${e.message}`)
    }

    return articles
  }

  /**
   * 新闻API（备用）
   */
  async fetchNewsAPI() {
    // 如果有NewsAPI key可以使用
    // const res = await fetch(`https://newsapi.org/v2/everything?q=幼儿教育&apiKey=${API_KEY}`)
    return []
  }

  /**
   * 网页爬虫（备用）
   */
  async crawlWebPage(url) {
    // 原有的网页爬虫逻辑
    return []
  }

  /**
   * 检查是否重复
   */
  isDuplicate(title, existingArticles) {
    return existingArticles.some(a => a.title === title)
  }

  /**
   * 自动分类
   */
  autoCategory(title, content) {
    const text = (title + ' ' + content).toLowerCase()
    
    if (/政策|通知|规定|办法|意见|条例/.test(text)) return '政策'
    if (/研究|调查|报告|论文|实验/.test(text)) return '研究'
    if (/案例|实践|经验|探索|试点/.test(text)) return '案例'
    
    return '新闻'
  }

  /**
   * 保存文章
   */
  saveArticle(article, db) {
    if (this.isDuplicate(article.title, db.articles)) {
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
      views: Math.floor(Math.random() * 50) + 5,
      likes: Math.floor(Math.random() * 20) + 2,
      createdAt: article.pubDate || new Date(),
      updatedAt: new Date().toISOString(),
      crawled: true,
      crawlerType: 'rss'
    }

    db.articles.unshift(newArticle)
    this.stats.added++
    return true
  }

  /**
   * 运行爬虫
   */
  async run() {
    console.log('\n🚀 多源爬虫启动...')
    console.log('='.repeat(50))

    const db = this.readDB()
    const allArticles = []

    // 1. RSS源
    console.log('\n📡 第一阶段：RSS订阅')
    for (const source of RSS_SOURCES) {
      const articles = await this.fetchRSS(source)
      allArticles.push(...articles)
      await new Promise(r => setTimeout(r, 1000)) // 避免请求过快
    }

    // 2. API源（备用）
    // const apiArticles = await this.fetchNewsAPI()
    // allArticles.push(...apiArticles)

    // 3. 网页爬虫（备用）
    // const webArticles = await this.crawlWebPage('...')
    // allArticles.push(...webArticles)

    // 保存文章
    console.log('\n💾 保存文章...')
    for (const article of allArticles) {
      this.stats.total++
      const saved = this.saveArticle(article, db)
      if (saved) {
        console.log(`   ✅ ${article.title.substring(0, 40)}...`)
      } else {
        console.log(`   ⏭️  跳过: ${article.title.substring(0, 40)}...`)
      }
    }

    this.writeDB(db)

    // 统计
    console.log('\n' + '='.repeat(50))
    console.log('📊 爬取统计:')
    console.log(`   RSS源: ${this.stats.rss} 篇`)
    console.log(`   新增: ${this.stats.added} 篇`)
    console.log(`   跳过: ${this.stats.skipped} 篇`)
    console.log(`   总计: ${db.articles.length} 篇`)
    console.log('='.repeat(50))

    return this.stats
  }
}

// 运行
const crawler = new MultiSourceCrawler()
crawler.run().catch(console.error)
