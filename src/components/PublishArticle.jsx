import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Send, Image } from 'lucide-react'

function PublishArticle() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: '新闻',
    cover: ''
  })
  const [submitting, setSubmitting] = useState(false)

  const categories = ['新闻', '政策', '研究', '案例']

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!form.title.trim() || !form.content.trim()) {
      alert('请填写标题和内容')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('http://localhost:3002/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          author: 'EEIS编辑',
          authorId: 'editor'
        })
      })
      
      const article = await res.json()
      navigate(`/article/${article.id}`)
    } catch (e) {
      alert('发布失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="publish-page">
      <div className="publish-nav">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> 返回
        </Link>
        <h2>发布文章</h2>
      </div>

      <form className="publish-form" onSubmit={handleSubmit}>
        {/* 标题 */}
        <div className="form-group">
          <input
            type="text"
            placeholder="文章标题"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="form-input title-input"
            maxLength={100}
          />
        </div>

        {/* 分类 */}
        <div className="form-group">
          <div className="category-tabs">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                className={`category-tab ${form.category === cat ? 'active' : ''}`}
                onClick={() => setForm({ ...form, category: cat })}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 封面图 */}
        <div className="form-group">
          <div className="cover-input">
            <Image size={20} />
            <input
              type="text"
              placeholder="封面图片URL（可选）"
              value={form.cover}
              onChange={(e) => setForm({ ...form, cover: e.target.value })}
              className="form-input"
            />
          </div>
          {form.cover && (
            <div className="cover-preview">
              <img src={form.cover} alt="预览" />
            </div>
          )}
        </div>

        {/* 内容 */}
        <div className="form-group">
          <textarea
            placeholder="文章内容（支持Markdown格式）&#10;&#10;例如：&#10;# 标题&#10;## 副标题&#10;**粗体**&#10;&#10;- 列表项1&#10;- 列表项2"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="form-input content-input"
            rows={20}
          />
        </div>

        {/* 提交 */}
        <div className="form-actions">
          <button 
            type="submit" 
            className="submit-btn"
            disabled={submitting}
          >
            <Send size={16} />
            {submitting ? '发布中...' : '发布文章'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PublishArticle
