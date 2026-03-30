import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Eye, Heart } from 'lucide-react'

function ArticleList({ category }) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchArticles()
  }, [category])

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const url = category 
        ? `http://localhost:3002/api/articles?category=${category}`
        : 'http://localhost:3002/api/articles'
      const res = await fetch(url)
      const data = await res.json()
      setArticles(data.data || [])
    } catch (e) {
      console.error('获取文章失败:', e)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const getCategoryColor = (cat) => {
    const colors = {
      '新闻': '#2997ff',
      '政策': '#bf5af2',
      '研究': '#30d158',
      '案例': '#ff9f0a'
    }
    return colors[cat] || '#86868b'
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (articles.length === 0) {
    return <div className="empty">暂无文章</div>
  }

  return (
    <div className="article-list">
      {articles.map((article, index) => (
        <Link 
          key={article.id} 
          to={`/article/${article.id}`}
          className="article-card"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          {article.cover && (
            <div className="article-cover">
              <img src={article.cover} alt={article.title} />
            </div>
          )}
          <div className="article-info">
            <div className="article-meta">
              <span 
                className="article-category"
                style={{ color: getCategoryColor(article.category) }}
              >
                {article.category}
              </span>
              <span className="article-date">
                <Clock size={14} />
                {formatDate(article.createdAt)}
              </span>
            </div>
            <h3 className="article-title">{article.title}</h3>
            <p className="article-author">by {article.author}</p>
            <div className="article-stats">
              <span><Eye size={14} /> {article.views || 0}</span>
              <span><Heart size={14} /> {article.likes || 0}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default ArticleList
