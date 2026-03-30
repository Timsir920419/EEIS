#!/usr/bin/env node
/**
 * 检查文章链接状态
 * 用法: node scripts/check-urls.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, '../data/db.json')

console.log('🔍 检查文章链接状态...\n')
console.log('='.repeat(50))

try {
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))
  
  const stats = {
    total: db.articles.length,
    external: 0,
    internal: 0,
    withUrl: 0,
    noUrl: 0,
    emptyUrl: 0
  }
  
  const missingUrl = []
  
  db.articles.forEach(article => {
    if (article.isExternal) {
      stats.external++
      
      if (article.sourceUrl) {
        // 检查是否是假链接
        if (article.sourceUrl.includes('123456') || 
            article.sourceUrl.includes('example.com')) {
          stats.emptyUrl++
          missingUrl.push(article.title)
        } else {
          stats.withUrl++
        }
      } else {
        stats.noUrl++
        missingUrl.push(article.title)
      }
    } else {
      stats.internal++
    }
  })
  
  console.log('📊 文章统计:')
  console.log(`   总计: ${stats.total} 篇`)
  console.log(`   外部链接: ${stats.external} 篇`)
  console.log(`   内部文章: ${stats.internal} 篇`)
  
  console.log('\n🔗 链接状态:')
  console.log(`   有效链接: ${stats.withUrl} 篇`)
  console.log(`   待更新: ${stats.emptyUrl + stats.noUrl} 篇`)
  
  if (missingUrl.length > 0) {
    console.log('\n⚠️  需要更新链接的文章:')
    missingUrl.slice(0, 10).forEach((title, i) => {
      console.log(`   ${i + 1}. ${title.substring(0, 45)}...`)
    })
    if (missingUrl.length > 10) {
      console.log(`   ... 还有 ${missingUrl.length - 10} 篇`)
    }
    
    console.log('\n💡 操作: 编辑 scripts/update-urls.js 添加URL映射')
  }
  
  console.log('='.repeat(50))
  
} catch (e) {
  console.error('❌ 错误:', e.message)
  process.exit(1)
}
