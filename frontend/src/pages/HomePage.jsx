import { Link } from 'react-router-dom'
import { demos } from '../demos'
import Preview from '../components/Preview'

export default function HomePage() {
  return <main className="home">
    <h1>Choose a planning problem</h1>
    <p>Run an OptaPlanner demo and explore how each solution improves.</p>
    <div className="examples">
      {Object.entries(demos).map(([id, demo]) =>
        <Link key={id} to={'/' + id} className="example">
          <Preview id={id}/>
          <h2>{demo.title}</h2>
          <p>{demo.description}</p>
          <div><strong>Open demo</strong><small>{demo.seconds} s limit</small></div>
        </Link>)}
    </div>
    <Link to="/timetable?view=blueprint" className="open-blueprint">Try Blueprint view</Link>
  </main>
}
