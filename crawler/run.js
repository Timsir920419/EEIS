#!/usr/bin/env node
/**
 * 手动运行爬虫
 */

import Crawler from './index.js'

const crawler = new Crawler()

crawler.run()
  .then(stats => {
    console.log('\n✨ 爬虫执行完成!')
    process.exit(0)
  })
  .catch(err => {
    console.error('❌ 爬虫执行失败:', err)
    process.exit(1)
  })
