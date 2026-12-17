// Orthographic model diagrams. Each model has its own horizontal and depth axes.
function projection(x0, y0, dx, dy, depthX, depthY) {
  return (x, y, z = 0) => [x0 + x * dx + y * depthX, y0 + x * dy + y * depthY - z]
}

const ice = ['#e9f4ff', '#85bbff', '#afdaff']
const blue = ['#68b3ff', '#2464d7', '#4794ec']
const gold = ['#ffda78', '#ff963e', '#ffb64c']
const navy = ['#2556c1', '#163c9d', '#1d4ab1']

function Solid({ at, x, y, z, width, depth, height, paint, outline = '#153f9e' }) {
  const corner = h => [at(x,y,h), at(x+width,y,h), at(x+width,y+depth,h), at(x,y+depth,h)]
  const top = corner(z + height)
  const base = corner(z)
  return <g stroke={outline} strokeWidth="1.15" strokeLinejoin="round">
    <polygon points={[top[0],top[3],base[3],base[0]].join(' ')} fill={paint[1]}/>
    <polygon points={[top[3],top[2],base[2],base[3]].join(' ')} fill={paint[2]}/>
    <polygon points={top.join(' ')} fill={paint[0]}/>
  </g>
}

function Note({ point: [x,y], name, offset = -20 }) {
  return <g className="bp-note">
    <polyline points={[[x,y],[x+10,y],[x+25,y+offset],[555,y+offset]].join(' ')}
      stroke="currentColor" strokeWidth="1.4" fill="none" />
    <circle cx={x} cy={y} r="3.5" fill="currentColor"/>
    <text x="566" y={y+offset+6} fill="currentColor">{name}</text>
  </g>
}

const rooms = [
  [[1,2,0,1,1],[0,1,0,2,3]],
  [[2,0,1,3,0],[1,2,1,0,1]],
  [[0,1,2,0,1],[2,0,3,1,0]],
]

function Timetable({ labels }) {
  const at = projection(54, 411, 58, -26, 73, 33)
  return <>
    {[[0,0],[0,2],[5,0],[5,2]].map(([x,y]) =>
      <polyline key={x+'-'+y} points={[at(x,y,-14),at(x,y,275)].join(' ')} className="bp-guide"/>)}
    {rooms.map((rows,i) => {
      const z = i * 120
      return <g key={z}>
        <Solid at={at} x={0} y={0} z={z} width={5} depth={2} height={7} paint={navy} outline="#b4d7ff"/>
        {rows.map((row,y) => row.map((tile,index) => {
          const x = row.length - index - 1
          return <g key={x}>
            <polygon points={[at(x,y,z+7),at(x+1,y,z+7),at(x+1,y+1,z+7),at(x,y+1,z+7)].join(' ')}
              stroke="#b1d6ff" strokeWidth="1" fill="none"/>
            {tile > 0 && <Solid at={at} x={x+.045} y={y+.045} z={z+7} width={.91} depth={.91}
              height={tile === 3 ? 26 : 15} paint={[null, ice, blue, gold][tile]}/>}
          </g>
        }))}
        {labels && <Note point={at(5,2,z+4)} name={['Room C','Room B','Room A'][i]}/>}
      </g>
    })}
  </>
}

function Computers({ labels }) {
  const at = projection(48, 320, 66, -31, 92, 46)
  const stacks = [5,2,6,3,4,3,5,4,2,6]
  return <>
    <Solid at={at} x={0} y={0} z={-8} width={5} depth={2} height={8} paint={navy} outline="#b4d7ff"/>
    {stacks.map((n,i) => {
      const x = 4 - i%5 + .09
      const y = Math.floor(i/5) + .13
      return <g key={i}>
        {Array.from({ length:n }, (_,j) => {
          const z = j * 23
          return <g key={j}>
            <Solid at={at} x={x} y={y} z={z} width={.82} depth={.74} height={21}
              paint={j === 5 || (i === 6 && j === 4) ? gold : j%3 === 0 ? blue : ice}/>
            <circle cx={at(x,y+.12,z+11)[0]} cy={at(x,y+.12,z+11)[1]} r="2.6" fill="#103589"/>
            <polyline points={[at(x,y+.3,z+11),at(x,y+.64,z+11)].join(' ')} stroke="#103589" strokeWidth="3"/>
          </g>
        })}
      </g>
    })}
    {labels && <>
      <Note point={at(4.91,.87,106)} name="Process"/>
      <Note point={at(4.62,1.87,14)} name="Host" offset={20}/>
    </>}
  </>
}

const circuits = [
  [[1,2],[2,2],[2,0],[0,0],[0,3]],
  [[4,1],[5,0],[7,1],[7,3],[6,3]],
  [[6,4],[8,5],[8,7],[6,7],[5,6]],
  [[3,5],[4,7],[2,7],[1,6],[1,4]],
]
function Routes({ labels }) {
  const at = projection(48, 276, 30, -16, 30, 16)
  const hub = [4,3.5]
  return <>
    <Solid at={at} x={0} y={0} z={-9} width={8} depth={7} height={9} paint={navy} outline="#c1dcff"/>
    {Array.from({length:56}, (_,i) => {
      const x = 7-i%8, y = Math.floor(i/8)
      const h = (x*7 + y*11) % 9
      return <Solid key={i} at={at} x={x+.09} y={y+.09} z={0} width={.82} depth={.82}
        height={h > 6 && x !== 4 ? h*7 : 3} paint={h > 6 ? blue : navy} outline="#92c6ff"/>
    })}
    {circuits.map((stops,i) => {
      const color = ['#ffcd56','#effaff','#79ffdf','#ffab80'][i]
      const path = [hub,...stops,hub].map(([x,y]) => at(x,y,45)).join(' ')
      return <g key={i}>
        <polyline points={path} fill="none" stroke="#113ca4" strokeWidth="9" strokeLinejoin="round"/>
        <polyline points={path} fill="none" stroke={color} strokeWidth="5" strokeLinejoin="round"/>
        {stops.map(([x,y]) => <circle key={x+'-'+y} cx={at(x,y)[0]} cy={at(x,y,45)[1]} r="7" stroke="#16368a" strokeWidth="3" fill={color}/>)}
      </g>
    })}
    <Solid at={at} x={3.68} y={3.18} z={39} width={.64} depth={.64} height={26} paint={gold}/>
    {labels && <>
      <Note point={at(...hub,68)} name="Depot" offset={-102}/>
      <Note point={at(8,7,45)} name="Stop"/>
    </>}
  </>
}

const illustrations = { timetable: Timetable, cloudbalance: Computers, vehiclerouting: Routes }

export default function Drawing({ id, labels }) {
  const Illustration = illustrations[id]
  return <div className="bp-drawing">
    <svg viewBox="0 0 660 520" aria-hidden="true">
      <Illustration labels={labels}/>
    </svg>
  </div>
}
