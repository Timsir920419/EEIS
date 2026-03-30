import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

const API = 'http://localhost:3002/api'

// AI角色评论数据（模拟）
const AI_ROLES = [
  {
    name: '张教授',
    title: '学前教育专家',
    style: { borderColor: '#2997ff', bgColor: 'rgba(41, 151, 255, 0.05)' }
  },
  {
    name: '李老师',
    title: '一线幼教工作者',
    style: { borderColor: '#bf5af2', bgColor: 'rgba(191, 90, 242, 0.05)' }
  },
  {
    name: '王妈妈',
    title: '幼儿家长代表',
    style: { borderColor: '#30d158', bgColor: 'rgba(48, 209, 88, 0.05)' }
  },
  {
    name: '陈园长',
    title: '幼儿园管理者',
    style: { borderColor: '#ff9f0a', bgColor: 'rgba(255, 159, 10, 0.05)' }
  },
  {
    name: '国际视角',
    title: '全球教育观察',
    style: { borderColor: '#ff375f', bgColor: 'rgba(255, 55, 95, 0.05)' }
  }
]

// 生成AI评论
function generateComments(article) {
  const comments = []
  const { title, content, category, source, country } = article
  
  // 教授视角
  comments.push({
    role: AI_ROLES[0],
    content: `从学术角度来看，"${title}"这一议题值得深入探讨。${category === '研究' ? '这项研究为幼儿教育领域提供了新的实证支持，其研究方法和结论对我们理解儿童发展规律具有重要意义。' : '这反映了当前学前教育发展的新趋势，需要我们从理论和实践两个层面加以关注。'}我们需要关注其长期影响和可推广性，同时也要考虑中国本土的文化背景和教育传统。`
  })
  
  // 一线教师视角
  comments.push({
    role: AI_ROLES[1],
    content: `作为一名幼教工作者，我认为这个新闻对我们的日常工作很有启发。在实际教学中，我们可以借鉴这些理念，但要结合本园实际情况灵活运用。每个孩子都是独特的个体，教育实践需要因材施教。同时，我也希望看到更多可操作的具体指导，帮助一线教师更好地落实相关要求。`
  })
  
  // 家长视角
  comments.push({
    role: AI_ROLES[2],
    content: `看到这条新闻，作为家长我感到${category === '政策' ? '很欣慰，说明国家越来越重视幼儿教育，相关政策也在不断完善' : '很有收获，对家庭教育很有帮助'}。${source}提供的信息让我们更了解幼儿教育的发展方向。希望幼儿园能落实好相关措施，让孩子们在科学、健康的环境中成长。作为家长，我们也应该学习科学育儿知识，与幼儿园形成教育合力。`
  })
  
  // 园长视角
  if (category === '政策' || category === '案例') {
    comments.push({
      role: AI_ROLES[3],
      content: `从管理角度，这项${category}对幼儿园运营有重要指导意义。我们需要认真学习领会，在园本实践中加以落实。具体来说，要做好以下几个方面：一是组织教师培训，确保每位教师都能理解相关要求；二是完善园内制度，将政策要求转化为具体的管理措施；三是加强家园沟通，帮助家长理解我们的教育理念和实践；四是注重过程评估，及时调整改进工作方法。`
    })
  }
  
  // 国际视角
  if (country && country !== '中国') {
    comments.push({
      role: AI_ROLES[4],
      content: `从${country}的案例来看，这反映了全球幼儿教育的共同趋势。不同国家有不同的文化背景和教育传统，但让孩子健康快乐成长是共同的目标。我们可以借鉴其中的有益经验，同时也要注意本土化改造，使其适应中国的国情和文化。全球视野下的幼儿教育交流与合作，有助于推动我们教育质量的提升。`
    })
  }
  
  return comments
}

function ArticleDetail() {
  const { id } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [comments, setComments] = useState([])

  useEffect(() => {
    fetch(`${API}/articles/${id}`)
      .then(res => res.json())
      .then(data => {
        setArticle(data)
        if (data) {
          setComments(generateComments(data))
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const handleLike = () => {
    fetch(`${API}/articles/${id}/like`, { method: 'POST' })
      .then(() => {
        setArticle(prev => ({ ...prev, likes: (prev.likes || 0) + 1 }))
      })
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) return (
    <div className="detail-page">
      <div className="detail-nav">
        <Link to="/" className="back-link">← 返回</Link>
      </div>
      <div className="loading"><div className="loading-spinner"></div></div>
    </div>
  )
  
  if (!article) return (
    <div className="detail-page">
      <div className="detail-nav">
        <Link to="/" className="back-link">← 返回</Link>
      </div>
      <div style={{textAlign: 'center', marginTop: '100px'}}>
        <h2>文章不存在</h2>
        <Link to="/" className="btn-primary" style={{marginTop: '20px', display: 'inline-block'}}>返回首页</Link>
      </div>
    </div>
  )

  return (
    <div className="detail-page">
      <div className="detail-nav">
        <Link to="/" className="back-link">← 返回首页</Link>
      </div>
      
      {/* 文章头部 */}
      <header className="detail-header">
        {article.country && article.country !== '中国' && (
          <span className="article-country-tag">{article.country}</span>
        )}
        <span className="detail-category">{article.category}</span>
        <h1 className="detail-title">{article.title}</h1>
        <div className="detail-meta">
          <span>来源: {article.source || article.author}</span>
          <span>{formatDate(article.createdAt)}</span>
          {article.translated && <span className="translated-badge">已翻译</span>}
        </div>
      </header>

      {/* 原文内容 */}
      <article className="detail-content">
        <div className="content-label">原文内容</div>
        {article.content.split('\n').map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      {/* AI解读区 */}
      <section className="ai-comments-section">
        <div className="content-label">AI多视角解读</div>
        <p className="comments-intro">
          以下评论由AI根据文章内容，从不同角色视角生成，仅供参考讨论
        </p>
        
        <div className="comments-list">
          {comments.map((comment, index) => (
            <div 
              key={index} 
              className="comment-card"
              style={{
                borderLeft: `4px solid ${comment.role.style.borderColor}`,
                background: comment.role.style.bgColor
              }}
            >
              <div className="comment-header">
                <div className="comment-author">
                  <span className="comment-name">{comment.role.name}</span>
                  <span className="comment-title">{comment.role.title}</span>
                </div>
              </div>
              <div className="comment-content">{comment.content}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 底部操作 */}
      <div className="detail-footer">
        <div className="detail-stats">
          <span>阅读 {article.views || 0}</span>
          <button className="like-btn" onClick={handleLike}>
            赞 {article.likes || 0}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ArticleDetail
