# EEIS 新闻链接维护手册

## 📋 概述

EEIS系统中的新闻文章包含外部链接，需要定期更新为真实的URL地址。

---

## 🗂️ 数据文件位置

```
/Users/tim/.openclaw/workspace/projects/eep/data/db.json
```

---

## ✏️ 如何更新文章链接

### 方法一：直接编辑数据库（推荐）

#### 步骤1：打开数据库文件

```bash
# 使用编辑器打开
code /Users/tim/.openclaw/workspace/projects/eep/data/db.json

# 或用其他编辑器
open -a "Sublime Text" /Users/tim/.openclaw/workspace/projects/eep/data/db.json
```

#### 步骤2：找到需要更新的文章

在JSON文件中，文章按时间倒序排列，找到 `"isExternal": true` 的文章。

#### 步骤3：更新 `sourceUrl` 字段

```json
{
  "id": "xxx",
  "title": "教育部部署2024年学前教育宣传月活动",
  "sourceUrl": "http://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202403/t20240328_1123456.html",  // ← 修改这里
  "isExternal": true,
  ...
}
```

#### 步骤4：保存并重启服务

```bash
# 重启后端
pm2 restart eep-api

# 或
cd /Users/tim/.openclaw/workspace/projects/eep/server && node index.js
```

---

### 方法二：通过API更新（开发者）

#### 步骤1：获取文章ID

```bash
curl http://localhost:3002/api/articles | python3 -c "
import sys, json
d = json.load(sys.stdin)
for a in d['data'][:5]:
    if a.get('isExternal'):
        print(f\"{a['id']}: {a['title'][:40]}\")
"
```

#### 步骤2：更新文章

```bash
curl -X PUT http://localhost:3002/api/articles/{文章ID} \
  -H "Content-Type: application/json" \
  -d '{
    "sourceUrl": "https://真实URL地址"
  }'
```

---

## 🔍 如何查找真实URL

### 官方来源（推荐）

| 来源 | 网址 | 说明 |
|------|------|------|
| 教育部官网 | http://www.moe.gov.cn | 最权威的政策来源 |
| 中国教育新闻网 | http://www.jyb.cn | 教育行业新闻 |
| 新华网教育 | http://www.xinhuanet.com/edu | 综合教育新闻 |
| 人民网教育 | http://edu.people.com.cn | 教育资讯 |

### 搜索技巧

1. **百度搜索**
   ```
   site:moe.gov.cn 学前教育政策
   ```

2. **Google搜索**
   ```
   site:edu.cn 幼儿教育
   ```

3. **官方微信**
   - 关注"微言教育"（教育部官方）
   - 关注各地教育局公众号

---

## 📝 添加新文章

### 方法一：通过发布页面

访问：http://localhost:3000/publish

填写：
- 标题
- 来源
- 分类
- 内容/摘要
- **原文链接**（sourceUrl字段）

### 方法二：直接编辑数据库

在 `db.json` 的 `articles` 数组开头添加：

```json
{
  "id": "使用UUID生成",
  "title": "文章标题",
  "content": "文章摘要或内容",
  "summary": "文章摘要",
  "category": "新闻|政策|研究|案例",
  "author": "来源机构",
  "source": "来源名称",
  "sourceUrl": "https://真实URL地址",
  "isExternal": true,
  "views": 0,
  "likes": 0,
  "createdAt": "2024-03-28T00:00:00.000Z",
  "updatedAt": "2024-03-28T00:00:00.000Z"
}
```

---

## 🤖 自动化脚本

### 更新链接脚本

创建文件：`/Users/tim/.openclaw/workspace/projects/eep/scripts/update-urls.js`

```javascript
// 批量更新URL脚本
const fs = require('fs')
const path = require('path')

const dbPath = path.join(__dirname, '../data/db.json')
const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'))

// URL映射表（手动维护）
const urlMap = {
  '教育部部署2024年学前教育宣传月活动': 'http://www.moe.gov.cn/真实链接',
  '全国普惠性幼儿园覆盖率持续提升': 'http://www.moe.gov.cn/真实链接',
  // ... 添加更多映射
}

// 更新URL
db.articles.forEach(article => {
  if (urlMap[article.title]) {
    article.sourceUrl = urlMap[article.title]
    console.log(`✅ 更新: ${article.title}`)
  }
})

// 保存
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2))
console.log('完成!')
```

运行：
```bash
node /Users/tim/.openclaw/workspace/projects/eep/scripts/update-urls.js
```

---

## 📅 维护计划

### 建议频率

| 任务 | 频率 | 时间 |
|------|------|------|
| 更新新闻链接 | 每周 | 周一上午 |
| 添加新文章 | 每天 | 随时 |
| 检查链接有效性 | 每月 | 月初 |
| 备份数据库 | 每周 | 周五 |

### 维护流程

```
1. 浏览官方来源 → 发现新文章
2. 复制文章标题和URL
3. 打开发布页面或数据库
4. 添加新文章（含真实URL）
5. 保存并刷新验证
```

---

## 🛠️ 常用命令

### 查看当前文章

```bash
cd /Users/tim/.openclaw/workspace/projects/eep
cat data/db.json | python3 -c "
import sys, json
d = json.load(sys.stdin)
print(f'文章总数: {len(d[\"articles\"])}')
print(f'外部链接: {sum(1 for a in d[\"articles\"] if a.get(\"isExternal\"))}')
"
```

### 检查空链接

```bash
cd /Users/tim/.openclaw/workspace/projects/eep
cat data/db.json | python3 -c "
import sys, json
d = json.load(sys.stdin)
for a in d['articles']:
    if a.get('isExternal') and not a.get('sourceUrl'):
        print(f'空链接: {a[\"title\"][:40]}')
"
```

### 备份数据库

```bash
cd /Users/tim/.openclaw/workspace/projects/eep
cp data/db.json data/db.backup.$(date +%Y%m%d).json
```

---

## 📞 技术支持

- 项目路径：`/Users/tim/.openclaw/workspace/projects/eep`
- 数据库：`data/db.json`
- 后端服务：PM2管理 (`pm2 list`)
- 前端服务：Vite开发服务器

---

## ⚠️ 注意事项

1. **编辑数据库前先备份**
   ```bash
   cp data/db.json data/db.backup.json
   ```

2. **JSON格式要正确**
   - 最后一个元素后不加逗号
   - 字符串用双引号
   - 保存后验证格式

3. **更新后需重启服务**
   ```bash
   pm2 restart eep-api
   ```

4. **测试链接有效性**
   - 在浏览器中打开链接确认
   - 确保链接可公开访问

---

## 📊 数据结构参考

```json
{
  "articles": [
    {
      "id": "UUID",
      "title": "文章标题",
      "content": "文章内容或摘要",
      "summary": "简短摘要（150字内）",
      "category": "新闻|政策|研究|案例",
      "author": "作者或来源",
      "authorId": "作者ID",
      "source": "来源机构",
      "sourceUrl": "原文链接（重点维护）",
      "cover": "封面图URL",
      "views": 0,
      "likes": 0,
      "createdAt": "2024-03-28T00:00:00.000Z",
      "updatedAt": "2024-03-28T00:00:00.000Z",
      "isExternal": true,
      "publishedAt": "原始发布日期"
    }
  ],
  "users": [],
  "categories": ["新闻", "政策", "研究", "案例"]
}
```

---

*最后更新：2026-03-29*
