import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

function Header() {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className="nav" style={{ 
      background: scrolled ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.95)',
      boxShadow: scrolled ? '0 2px 20px rgba(0, 0, 0, 0.06)' : 'none'
    }}>
      <div className="nav-content">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">🌸</span>
          <span className="logo-text">EEIS</span>
        </Link>
        
        <div className="nav-links">
          <Link to="/">首页</Link>
          <Link to="/publish">发布</Link>
        </div>

        <Link to="/publish" className="nav-publish">
          发布文章
        </Link>
      </div>
    </nav>
  )
}

export default Header
