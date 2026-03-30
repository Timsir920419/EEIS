import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import ArticleDetail from './components/ArticleDetail'
import './index.css'
import './App.css'

const API = 'http://localhost:3002/api'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/article/:id" element={<ArticleDetail />} />
        <Route path="/publish" element={<PublishPage />} />
      </Routes>
    </BrowserRouter>
  )
}

// 首页
function HomePage() {
  const [articles, setArticles] = useState({ 新闻: [], 政策: [], 研究: [], 案例: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API}/articles?limit=60`)
      .then(res => res.json())
      .then(data => {
        const all = data.data || []
        setArticles({
          新闻: all.filter(a => a.category === '新闻'),
          政策: all.filter(a => a.category === '政策'),
          研究: all.filter(a => a.category === '研究'),
          案例: all.filter(a => a.category === '案例')
        })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="app">
      <NavBar />
      <HeroSection />
      
      <Section id="news" title="新闻动态" subtitle="实时掌握幼教行业资讯" articles={articles['新闻']} loading={loading} />
      <Section id="policy" title="政策法规" subtitle="及时了解教育政策动向" articles={articles['政策']} loading={loading} dark />
      <Section id="research" title="学术研究" subtitle="探索幼教理论前沿" articles={articles['研究']} loading={loading} />
      <Section id="cases" title="实践案例" subtitle="借鉴优秀办园经验" articles={articles['案例']} loading={loading} dark />

      <Footer />
    </div>
  )
}

function NavBar() {
  return (
    <nav className="nav">
      <div className="nav-content">
        <Link to="/" className="nav-logo">
          <span className="logo-text">EEIS</span>
        </Link>
        <div className="nav-links">
          <a href="#news">新闻</a>
          <a href="#policy">政策</a>
          <a href="#research">研究</a>
          <a href="#cases">案例</a>
        </div>
        <Link to="/publish" className="nav-publish">发布文章</Link>
      </div>
    </nav>
  )
}

function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1 className="hero-title animate-fade-in-up">早教情报站</h1>
        <p className="hero-subtitle animate-fade-in-up delay-200">Early Education Intelligence Station</p>
        <p className="hero-desc animate-fade-in-up delay-400">全球幼儿教育信息聚合平台</p>
        <div className="hero-cta animate-fade-in-up delay-600">
          <a href="#news" className="btn-primary">开始探索</a>
        </div>
      </div>
    </section>
  )
}

function Section({ id, title, subtitle, articles, loading, dark }) {
  return (
    <section id={id} className={`section ${dark ? 'section-dark' : ''}`}>
      <div className="section-content">
        <div className="section-header">
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="section-desc">{subtitle}</p>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="loading-spinner"></div></div>
        ) : articles.length === 0 ? (
          <div className="empty">暂无{title}</div>
        ) : (
          <div className="article-grid">
            {articles.slice(0, 6).map((article, i) => (
              <ArticleCard key={article.id} article={article} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ArticleCard({ article, index }) {
  const formatDate = (date) => date ? new Date(date).toLocaleDateString('zh-CN') : ''

  return (
    <Link 
      to={`/article/${article.id}`}
      className="article-card"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="article-info">
        <div className="article-meta">
          <span className="article-date">{formatDate(article.createdAt)}</span>
          {article.country && article.country !== '中国' && (
            <span className="article-country-tag">🌍 {article.country}</span>
          )}
        </div>
        <h3 className="article-title">{article.title}</h3>
        <p className="article-summary">{article.summary?.substring(0, 80)}...</p>
        <p className="article-source">来源: {article.source || article.author}</p>
      </div>
    </Link>
  )
}

function PublishPage() {
  const [form, setForm] = useState({ title: '', content: '', category: '新闻', source: '', country: '中国' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title || !form.content) {
      alert('请填写标题和内容')
      return
    }
    
    fetch(`${API}/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, author: form.source || 'EEIS编辑', authorId: 'editor' })
    })
    .then(res => res.json())
    .then(() => {
      alert('发布成功！')
      window.location.href = '/'
    })
    .catch(() => alert('发布失败'))
  }

  return (
    <div className="publish-page">
      <div className="publish-nav">
        <Link to="/" className="back-link">← 返回</Link>
        <h2>发布文章</h2>
      </div>
      <form className="publish-form" onSubmit={handleSubmit}>
        <input className="form-input title-input" placeholder="文章标题" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} />
        <div style={{display: 'flex', gap: '16px'}}>
          <input className="form-input" placeholder="来源" value={form.source} onChange={(e) => setForm({...form, source: e.target.value})} style={{flex: 1}} />
          <select className="form-input" value={form.country} onChange={(e) => setForm({...form, country: e.target.value})} style={{width: '150px'}}>
            <option value="中国">中国</option>
            <option value="美国">美国</option>
            <option value="芬兰">芬兰</option>
            <option value="日本">日本</option>
            <option value="英国">英国</option>
            <option value="德国">德国</option>
            <option value="其他">其他</option>
          </select>
        </div>
        <div className="category-tabs">
          {['新闻', '政策', '研究', '案例'].map(cat => (
            <button key={cat} type="button" className={`category-tab ${form.category === cat ? 'active' : ''}`} onClick={() => setForm({...form, category: cat})}>{cat}</button>
          ))}
        </div>
        <textarea className="form-input content-input" placeholder="文章内容" value={form.content} onChange={(e) => setForm({...form, content: e.target.value})} rows={15} />
        <button type="submit" className="submit-btn">发布文章</button>
      </form>
    </div>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <span className="logo-text">EEIS</span>
          <p>早教情报站 · 全球视野</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2024 EEIS. 保留所有权利。</p>
      </div>
    </footer>
  )
}

export default App
