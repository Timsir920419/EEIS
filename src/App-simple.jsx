import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './index.css'
import './App.css'

function App() {
  console.log('App rendering...')
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/article/:id" element={<div>文章详情页</div>} />
        <Route path="/publish" element={<div>发布页面</div>} />
      </Routes>
    </BrowserRouter>
  )
}

function HomePage() {
  return (
    <div className="app">
      {/* 导航栏 */}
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
          <Link to="/publish" className="nav-publish">
            发布文章
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title animate-fade-in-up">
            早教情报站
          </h1>
          <p className="hero-subtitle animate-fade-in-up delay-200">
            Early Education Intelligence Station
          </p>
          <p className="hero-desc animate-fade-in-up delay-400">
            全球幼儿教育信息聚合平台
          </p>
          <div className="hero-cta animate-fade-in-up delay-600">
            <a href="#articles" className="btn-primary">开始探索</a>
          </div>
        </div>
      </section>

      {/* 文章列表 */}
      <section id="articles" className="section">
        <div className="section-content">
          <h2 className="section-title">
            <span className="section-label">●</span>
            最新文章
          </h2>
          <p className="section-desc">实时更新幼儿教育动态</p>
          
          {/* 简单的文章列表 */}
          <div className="article-list" style={{marginTop: '32px'}}>
            <div style={{
              background: '#1d1d1f',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <h3 style={{fontSize: '20px', marginBottom: '12px'}}>教育部发布学前教育新政策</h3>
              <p style={{color: '#86868b'}}>教育部发布学前教育新政策</p>
              <Link to="/article/1" className="btn-primary" style={{display: 'inline-block', marginTop: '16px'}}>
                查看详情
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo-text">EEIS</span>
            <p>早教情报站</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 EEIS. 保留所有权利。</p>
        </div>
      </footer>
    </div>
  )
}

export default App
