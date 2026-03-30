#!/usr/bin/env node
/**
 * 测试爬虫 - 使用模拟数据
 */

import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DB_PATH = path.join(__dirname, '../data/db.json')

// 模拟新闻数据
const mockArticles = [
  {
    title: '教育部发布2024年学前教育重点工作通知',
    content: `教育部近日发布2024年学前教育重点工作通知，明确指出要继续扩大普惠性学前教育资源，提高幼儿园保教质量。

通知强调，各地要深入贯彻落实《中共中央 国务院关于学前教育深化改革规范发展的若干意见》，坚持公益普惠基本方向，推进学前教育普及普惠安全优质发展。

主要工作包括：
一、扩大普惠性资源供给。大力发展公办园，积极扶持普惠性民办园。

二、完善投入保障机制。健全学前教育经费投入机制，合理确定公办园收费标准。

三、加强教师队伍建设。严格教师资质管理，提高教师待遇保障。

四、提升保教质量。坚持以游戏为基本活动，防止和纠正"小学化"倾向。

五、强化规范管理。严格幼儿园准入管理，加强安全监管。`,
    category: '政策',
    source: '教育部',
    sourceUrl: 'http://www.moe.gov.cn/jyb_xwfb/s5147/'
  },
  {
    title: '上海探索幼小衔接新模式：游戏化学习效果显著',
    content: `上海市教育局近日公布幼小衔接试点成果，多所幼儿园通过游戏化学习方式，帮助幼儿顺利过渡到小学阶段。

试点项目历时两年，覆盖全市50所幼儿园和30所小学。研究显示，采用游戏化衔接的儿童在入学适应、学习兴趣、社交能力等方面表现更好。

项目负责人李教授表示："幼小衔接不是提前学习小学课程，而是培养孩子的学习兴趣和习惯。游戏是最好的学习方式。"

主要做法包括：
- 设置过渡性活动区域
- 开发幼小衔接游戏课程
- 建立幼儿园与小学联合教研机制
- 家长参与式亲子活动

该模式将在全市推广，为全国幼小衔接工作提供参考。`,
    category: '案例',
    source: '上海市教育局',
    sourceUrl: 'http://edu.sh.gov.cn/'
  },
  {
    title: '研究发现：户外活动时间与幼儿注意力发展呈正相关',
    content: `北京大学儿童发展研究中心最新研究表明，每天户外活动时间达到3小时的幼儿，其注意力集中程度明显高于户外活动不足1小时的幼儿。

研究团队对500名3-6岁幼儿进行了为期一年的跟踪研究。结果显示：
- 户外活动≥3小时/天的幼儿，注意力测试平均分85分
- 户外活动1-2小时/天的幼儿，注意力测试平均分72分
- 户外活动<1小时/天的幼儿，注意力测试平均分61分

研究负责人王教授指出："户外活动提供了丰富的感官刺激，有利于大脑发育和注意力培养。建议家长每天保证孩子有足够的户外活动时间。"

该研究已发表在《学前教育研究》期刊上，为幼儿园课程安排提供了科学依据。`,
    category: '研究',
    source: '北京大学',
    sourceUrl: 'https://www.pku.edu.cn/'
  },
  {
    title: '芬兰幼儿教育专家访华交流经验',
    content: `应中国教育学会邀请，芬兰幼儿教育代表团近日访问北京、上海等地，与中国幼教工作者进行深入交流。

芬兰作为全球幼儿教育的典范，其"以儿童为中心"的教育理念受到广泛关注。代表团分享了芬兰幼儿园的特色做法：

1. 教师高度专业化：所有幼儿教师需具备硕士学位
2. 小班化教学：师幼比通常为1:4
3. 重视户外活动：无论天气如何，每天至少户外活动2小时
4. 个性化教育：尊重每个孩子的发展节奏
5. 家园共育：与家长建立紧密合作关系

中国教育学会秘书长表示，将借鉴芬兰经验，结合中国实际，推动我国幼儿教育质量提升。`,
    category: '新闻',
    source: '中国教育新闻网',
    sourceUrl: 'http://www.jyb.cn/'
  },
  {
    title: '安吉游戏走向世界：美国幼儿园引入中国幼教模式',
    content: `浙江省安吉县的幼儿园游戏模式"安吉游戏"正在被越来越多的美国幼儿园采用。

安吉游戏创始人程学琴介绍，这种模式的核心是"把游戏还给孩子"，让幼儿在自主游戏中学习和发展。目前已有全球20多个国家和地区的幼儿园引入安吉游戏。

美国加州一所幼儿园园长表示："安吉游戏改变了我们对幼儿教育的认知。孩子们在自主游戏中展现出惊人的创造力和问题解决能力。"

安吉游戏的主要特点：
- 真游戏：孩子自主选择、自主开展
- 爱冒险：提供适度的挑战
- 喜探究：鼓励发现问题、解决问题
- 真喜悦：孩子获得真实的情感体验

该模式已被联合国教科文组织列为优秀教育案例。`,
    category: '案例',
    source: '浙江教育报',
    sourceUrl: 'https://www.zjer.cn/'
  },
  {
    title: '托育服务迎来政策利好：多地出台补贴政策',
    content: `近期，北京、上海、广州、深圳等城市陆续出台托育服务补贴政策，鼓励社会力量兴办托育机构。

北京市发布《关于促进3岁以下婴幼儿照护服务发展的实施意见》，明确：
- 对新建托育机构给予最高50万元补贴
- 对托育从业人员给予岗位补贴
- 鼓励用人单位提供托育服务

上海市推出"托育服务三年行动计划"，计划到2025年实现普惠性托育点覆盖率不低于85%。

专家认为，托育服务政策的完善将有效缓解"幼托难"问题，促进三孩政策落地见效，有利于提高生育意愿。

数据显示，目前我国0-3岁婴幼儿托育服务覆盖率约为5%，远低于发达国家50%以上的水平，发展空间巨大。`,
    category: '政策',
    source: '国家卫健委',
    sourceUrl: 'http://www.nhc.gov.cn/'
  }
]

// 读取数据库
function readDB() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8')
    return JSON.parse(data)
  } catch (e) {
    return { articles: [], users: [], categories: ['新闻', '政策', '研究', '案例'] }
  }
}

// 写入数据库
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

// 运行测试
console.log('🧪 测试爬虫 - 导入模拟数据...\n')

const db = readDB()

mockArticles.forEach((article, index) => {
  const newArticle = {
    id: uuidv4(),
    title: article.title,
    content: article.content,
    summary: article.content.substring(0, 150) + '...',
    category: article.category,
    author: article.source,
    authorId: 'crawler',
    source: article.source,
    sourceUrl: article.sourceUrl,
    cover: '',
    views: Math.floor(Math.random() * 100),
    likes: Math.floor(Math.random() * 50),
    createdAt: new Date(Date.now() - index * 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
    crawled: true
  }

  // 避免重复
  if (!db.articles.some(a => a.title === newArticle.title)) {
    db.articles.unshift(newArticle)
    console.log(`✅ 已导入: ${article.title}`)
  } else {
    console.log(`⏭️  跳过重复: ${article.title}`)
  }
})

writeDB(db)

console.log(`\n📊 数据库现有 ${db.articles.length} 篇文章`)
console.log('✨ 测试完成!')
