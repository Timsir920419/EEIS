/**
 * 定时爬虫任务
 * 使用node-cron每天定时执行
 */

import cron from 'node-cron'
import Crawler from './index.js'

// 每天 8:00 和 20:00 执行
const schedule = '0 8,20 * * *'

console.log('🤖 爬虫定时任务已启动')
console.log(`⏰ 执行时间: 每天 8:00 和 20:00`)

cron.schedule(schedule, async () => {
  console.log(`\n⏰ [${new Date().toLocaleString('zh-CN')}] 开始定时爬虫任务...`)

  const crawler = new Crawler()
  await crawler.run()
}, {
  timezone: 'Asia/Shanghai'
})

// 保持进程运行
process.on('SIGINT', () => {
  console.log('\n👋 爬虫服务已停止')
  process.exit(0)
})
