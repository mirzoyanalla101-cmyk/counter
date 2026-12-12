import { NavLink, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'

const NAV = [
  ['/typefaces', 'Typefaces'],
  ['/tester', 'Tester'],
  ['/licensing', 'Licensing'],
  ['/custom', 'Custom'],
  ['/journal', 'Journal'],
  ['/about', 'About'],
  ['/search', 'Search'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  return (
    <header className="site-head">
      <div className="wrap">
        <Link to="/" className="logo" aria-label="Counter, home">Counter</Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          Menu
        </button>
        <nav id="site-nav" className="nav" data-open={open} aria-label="Main">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to}>{label}</NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
