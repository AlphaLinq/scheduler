import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { demos } from '../demos'

export default function Navbar() {
  const [expanded, setExpanded] = useState(false)
  const { pathname } = useLocation()
  const demo = demos[pathname.split('/')[1]]
  return <header>
    <title>{demo ? demo.title + ' · Scheduler' : 'Scheduler'}</title>
    <nav aria-label="Main" onKeyDown={e => { if (e.key === 'Escape') setExpanded(false) }}>
      <Link to="/" className="brand" onClick={() => setExpanded(false)}>
        <img src="/scheduler.svg" width="32" height="32" alt="" />Scheduler
      </Link>
      <button className="menu" aria-expanded={expanded} aria-controls="links"
        onClick={() => setExpanded(!expanded)}>Menu {expanded ? '−' : '+'}</button>
      <div id="links" className={expanded ? 'open' : ''}>
        <NavLink to="/" end onClick={() => setExpanded(false)}>Home</NavLink>
        {Object.entries(demos).map(([id, item]) =>
          <NavLink key={id} to={'/' + id} onClick={() => setExpanded(false)}>{item.title}</NavLink>)}
      </div>
    </nav>
  </header>
}
