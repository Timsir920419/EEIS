/**
 * EEIS 爬虫系统
 * 自动抓取幼儿教育相关文章
 */

import fetch from 'node-fetch'
import * as cheerio from 'cheerio'
import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DB_PATH = path.join(__dirname, '../data/db.json')

// 幼教关键词（用于内容相关性检测）
const KEYWORDS = [
  '幼儿', '学前教育', '幼儿园', '早教', '幼教', '儿童发展',
  '儿童教育', '学前儿童', '幼儿教师', '幼小衔接', '游戏化',
  '蒙特梭利', '华德福', '瑞吉欧', '安吉游戏', 'early childhood',
  'preschool', 'kindergarten', '幼儿教育', '托育', '婴幼儿'
]

// 可信来源权重
const TRUSTED_SOURCES = {
  'moe.gov.cn': 10,      // 教育部
  'gov.cn': 9,           // 政府网站
  'jyb.cn': 8,           // 教育新闻网
  'china.com.cn': 7,     // 中国网
  'people.com.cn': 7,    // 人民网
  'xinhuanet.com': 7,    // 新华网
  'ce.cn': 6,            // 中国经济网
  'youjiao.com': 5,      // 幼教网
  'baby.sina.com.cn': 4, // 新浪育儿
  'youth.cn': 5,         // 中国青年网
}

// 分类关键词映射
const CATEGORY_KEYWORDS = {
  '政策': ['政策', '通知', '规定', '办法', '意见', '条例', '标准', '规划', '教育部', '国务院'],
  '研究': ['研究', '调查', '报告', '论文', '实验', '分析', '发现', '结论', '学术', '期刊'],
  '案例': ['案例', '实践', '经验', '探索', '试点', '示范', '模式', '特色', '创新'],
  '新闻': ['新闻', '报道', '举办', '召开', '活动', '开幕', '启动', '开展']
}

class Crawler {
  constructor() {
    this.stats = {
      total: 0,
      success: 0,
      failed: 0,
      duplicates: 0
    }
  }

  /**
   * 读取数据库
   */
  readDB() {
    try {
      const data = fs.readFileSync(DB_PATH, 'utf-8')
      return JSON.parse(data)
    } catch (e) {
      return { articles: [], users: [], categories: ['新闻', '政策', '研究', '案例'] }
    }
  }

  /**
   * 写入数据库
   */
  writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
  }

  /**
   * 检测内容质量
   */
  checkQuality(article) {
    const scores = {
      source: 0,
      keywords: 0,
      length: 0,
      structure: 0
    }

    // 1. 来源可信度 (0-10分)
    for (const [domain, score] of Object.entries(TRUSTED_SOURCES)) {
      if (article.sourceUrl?.includes(domain)) {
        scores.source = score
        break
      }
    }

    // 2. 关键词匹配 (0-10分)
    const content = (article.title + ' ' + article.content).toLowerCase()
    const matchedKeywords = KEYWORDS.filter(kw => content.includes(kw.toLowerCase()))
    scores.keywords = Math.min(10, matchedKeywords.length * 2)

    // 3. 内容长度 (0-10分)
    const length = article.content?.length || 0
    if (length >= 1000) scores.length = 10
    else if (length >= 500) scores.length = 7
    else if (length >= 300) scores.length = 5
    else if (length >= 100) scores.length = 2

    // 4. 内容结构 (有标题、内容、摘要)
    if (article.title && article.content && article.summary) scores.structure = 10
    else if (article.title && article.content) scores.structure = 6
    else scores.structure = 2

    const totalScore = (scores.source + scores.keywords + scores.length + scores.structure) / 4

    return {
      score: totalScore,
      passed: totalScore >= 4, // 4分以上算合格
      details: scores
    }
  }

  /**
   * 去重检测
   */
  isDuplicate(article, existingArticles) {
    // 标题完全匹配
    if (existingArticles.some(a => a.title === article.title)) {
      return true
    }

    // 标题相似度 > 80%
    const similarTitle = existingArticles.some(a => {
      const similarity = this.calculateSimilarity(a.title, article.title)
      return similarity > 0.8
    })

    return similarTitle
  }

  /**
   * 计算文本相似度（简单版）
   */
  calculateSimilarity(text1, text2) {
    if (!text1 || !text2) return 0
    const words1 = text1.toLowerCase().split(/\s+/)
    const words2 = text2.toLowerCase().split(/\s+/)
    const intersection = words1.filter(w => words2.includes(w))
    const union = [...new Set([...words1, ...words2])]
    return intersection.length / union.length
  }

  /**
   * 自动分类
   */
  autoCategory(title, content) {
    const text = (title + ' ' + content).toLowerCase()

    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
      for (const kw of keywords) {
        if (text.includes(kw.toLowerCase())) {
          return category
        }
      }
    }

    return '新闻' // 默认分类
  }

  /**
   * 生成摘要
   */
  generateSummary(content, maxLength = 150) {
    if (!content) return ''

    // 移除HTML标签
    const cleanText = content.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ')

    if (cleanText.length <= maxLength) return cleanText

    // 截取到句号
    const truncated = cleanText.substring(0, maxLength)
    const lastPeriod = Math.max(
      truncated.lastIndexOf('。'),
      truncated.lastIndexOf('！'),
      truncated.lastIndexOf('？')
    )

    return (lastPeriod > maxLength * 0.5 ? truncated.substring(0, lastPeriod + 1) : truncated) + '...'
  }

  /**
   * 抓取网页
   */
  async fetchPage(url) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
        },
        timeout: 10000
      })
      const html = await res.text()
      return cheerio.load(html)
    } catch (e) {
      console.error(`抓取失败: ${url}`, e.message)
      return null
    }
  }

  /**
   * 抓取教育部新闻
   */
  async crawlMOE() {
    console.log('📰 抓取教育部新闻...')
    const articles = []

    try {
      // 教育部新闻列表页
      const $ = await this.fetchPage('http://www.moe.gov.cn/jyb_xwfb/xw_zt/')
      if (!$) return articles

      // 这里需要根据实际网页结构调整选择器
      // 示例结构
      $('a[href*="/jyb_xwfb/"]').each((i, el) => {
        const $el = $(el)
        const title = $el.text().trim()
        const href = $el.attr('href')

        if (title && href && (title.includes('幼儿') || title.includes('学前') || title.includes('教育'))) {
          articles.push({
            title,
            sourceUrl: href.startsWith('http') ? href : `http://www.moe.gov.cn${href}`,
            source: '教育部',
            category: '政策'
          })
        }
      })
    } catch (e) {
      console.error('教育部抓取失败:', e.message)
    }

    return articles
  }

  /**
   * 抓取中国教育新闻网
   */
  async crawlJYB() {
    console.log('📰 抓取中国教育新闻网...')
    const articles = []

    try {
      const $ = await this.fetchPage('http://www.jyb.cn/rmtzgjyb/')
      if (!$) return articles

      $('a').each((i, el) => {
        const $el = $(el)
        const title = $el.text().trim()
        const href = $el.attr('href')

        if (title && href && title.length > 10) {
          const keywords = ['幼儿', '学前', '幼教', '儿童', '幼儿园']
          const matched = keywords.some(kw => title.includes(kw))

          if (matched) {
            articles.push({
              title,
              sourceUrl: href.startsWith('http') ? href : `http://www.jyb.cn${href}`,
              source: '中国教育新闻网',
              category: '新闻'
            })
          }
        }
      })
    } catch (e) {
      console.error('教育新闻网抓取失败:', e.message)
    }

    return articles
  }

  /**
   * 抓取文章详情
   */
  async fetchArticleDetail(article) {
    const $ = await this.fetchPage(article.sourceUrl)
    if (!$) return null

    // 提取正文（需要根据不同网站调整）
    let content = ''

    // 常见的正文选择器
    const contentSelectors = [
      '.TRS_Editor',
      '.article-content',
      '.news-content',
      '.content',
      'article',
      '#content',
      '.post-content'
    ]

    for (const selector of contentSelectors) {
      const $content = $(selector)
      if ($content.length > 0) {
        content = $content.text().trim()
        if (content.length > 100) break
      }
    }

    // 如果没找到，尝试提取所有段落
    if (!content || content.length < 100) {
      $('p').each((i, el) => {
        const text = $(el).text().trim()
        if (text.length > 20) content += text + '\n\n'
      })
    }

    return {
      ...article,
      content,
      summary: this.generateSummary(content)
    }
  }

  /**
   * 保存文章
   */
  async saveArticle(article) {
    const db = this.readDB()

    // 去重检测
    if (this.isDuplicate(article, db.articles)) {
      this.stats.duplicates++
      console.log(`⏭️  跳过重复: ${article.title}`)
      return null
    }

    // 质量检测
    const quality = this.checkQuality(article)
    if (!quality.passed) {
      console.log(`❌ 质量不达标 (${quality.score.toFixed(1)}分): ${article.title}`)
      return null
    }

    // 自动分类
    const category = this.autoCategory(article.title, article.content)

    // 创建文章
    const newArticle = {
      id: uuidv4(),
      title: article.title,
      content: article.content,
      summary: article.summary,
      category: category,
      author: article.source || 'EEIS爬虫',
      authorId: 'crawler',
      source: article.source,
      sourceUrl: article.sourceUrl,
      cover: article.cover || '',
      views: 0,
      likes: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      qualityScore: quality.score,
      crawled: true
    }

    db.articles.unshift(newArticle)
    this.writeDB(db)

    console.log(`✅ 已保存: ${article.title} (${quality.score.toFixed(1)}分)`)
    return newArticle
  }

  /**
   * 执行爬虫
   */
  async run() {
    console.log('\n🚀 开始爬虫任务...')
    console.log('='.repeat(50))

    const startTime = Date.now()

    // 收集所有文章
    const allArticles = []

    // 抓取各个源
    const moeArticles = await this.crawlMOE()
    const jybArticles = await this.crawlJYB()

    allArticles.push(...moeArticles, ...jybArticles)

    console.log(`\n📄 发现 ${allArticles.length} 篇潜在文章`)

    // 获取详情并保存
    for (const article of allArticles.slice(0, 10)) { // 限制每次最多10篇
      this.stats.total++

      try {
        // 获取详情
        const detail = await this.fetchArticleDetail(article)
        if (!detail || !detail.content) {
          this.stats.failed++
          continue
        }

        // 保存
        const saved = await this.saveArticle(detail)
        if (saved) {
          this.stats.success++
        } else {
          this.stats.failed++
        }

        // 避免请求过快
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (e) {
        console.error(`处理失败: ${article.title}`, e.message)
        this.stats.failed++
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(1)

    console.log('\n' + '='.repeat(50))
    console.log('📊 爬虫任务完成!')
    console.log(`   总计: ${this.stats.total} 篇`)
    console.log(`   成功: ${this.stats.success} 篇`)
    console.log(`   失败: ${this.stats.failed} 篇`)
    console.log(`   去重: ${this.stats.duplicates} 篇`)
    console.log(`   耗时: ${duration} 秒`)
    console.log('='.repeat(50))

    return this.stats
  }
}

export default Crawler
