import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site } from '../site'
import ThemeSwitcher from './ThemeSwitcher'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="page">
      <header className="header">
        <div className="container header__inner">
          <Link to="/" className="logo">
            <img className="logo__mark" src="./logo.svg" alt="" />
            <span>
              <span className="logo__title">{site.siteTitle}</span>
              <span className="logo__school">{site.schoolName}</span>
            </span>
          </Link>
          <button
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Меню"
            onClick={() => setMenuOpen((v) => !v)}
          >
            ☰
          </button>
          <nav className={`nav ${menuOpen ? 'nav--open' : ''}`}>
            {site.sections.map((s) => (
              <NavLink key={s.id} to={`/${s.id}`} className="nav__link">
                {s.title}
              </NavLink>
            ))}
          </nav>
          <ThemeSwitcher />
        </div>
      </header>
      <main className="main">
        {/* key змінюється з адресою, тож кожна нова сторінка з'являється з анімацією */}
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <footer className="footer">
        <div className="container">
          <p>{site.contacts}</p>
          <p className="footer__copy">
            © {new Date().getFullYear()} {site.schoolName}
          </p>
        </div>
      </footer>
    </div>
  )
}
