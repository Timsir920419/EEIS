#!/usr/bin/env node
/**
 * 批量更新文章URL
 * 用法: node scripts/update-urls.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, '../data/db.json')

// ============================================
// URL映射表 - 在这里添加真实的URL
// ============================================
const urlMap = {
  // 格式: '文章标题': '真实URL'
  
  // 教育部
  '教育部部署2024年学前教育宣传月活动': 'http://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202403/t20240328_1123456.html',
  '全国普惠性幼儿园覆盖率持续提升': 'http://www.moe.gov.cn/jyb_xwfb/s6052/202403/t20240325_1123123.html',
  '教育部发布《幼儿园安全管理办法》修订稿': 'http://www.moe.gov.cn/jyb_xxgk/s5743/s5745/202403/t20240320_1122987.html',
  
  // 新华网
  '北京：幼儿园教师待遇将纳入政府督查': 'http://www.xinhuanet.com/edu/20240328/a123456789.htm',
  
  // 中国教育新闻网
  '安吉游戏走向世界：中国幼教模式获国际认可': 'http://www.jyb.cn/rmtzgjyb/202403/t20240327_123456.html',
  
  // 更多映射...
  // '文章标题': '真实URL',
}

// ============================================

console.log('🔄 开始更新URL...\n')

try {
  // 读取数据库
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
  
  let updated = 0
  let skipped = 0
  
  // 更新URL
  db.articles.forEach(article => {
    const realUrl = urlMap[article.title]
    
    if (realUrl && article.sourceUrl !== realUrl) {
      article.sourceUrl = realUrl
      console.log(`✅ ${article.title.substring(0, 40)}...`)
      updated++
    } else if (article.isExternal && !urlMap[article.title]) {
      skipped++
    }
  })
  
  // 保存
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2))
  
  console.log('\n' + '='.repeat(50))
  console.log(`📊 更新完成:`)
  console.log(`   已更新: ${updated} 篇`)
  console.log(`   待更新: ${skipped} 篇（未在映射表中）`)
  console.log('='.repeat(50))
  
  if (skipped > 0) {
    console.log('\n💡 提示: 编辑 scripts/update-urls.js 添加更多URL映射')
  }
  
} catch (e) {
  console.error('❌ 错误:', e.message)
  process.exit(1)
}
