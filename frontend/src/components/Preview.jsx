const colors = ['#08766b', '#6457b8', '#e3a243', '#75c5b5']
const schedule = [[0,0,3,4],[1,4,0,2],[3,2,4,3],[4,1,1,0],[0,3,2,4]]
const paths = [
  [[144,88],[106,68],[80,30],[36,54],[53,106],[144,88]],
  [[144,88],[176,32],[245,46],[257,92],[144,88]],
  [[144,88],[107,135],[175,150],[229,126],[198,98],[144,88]],
]

export default function Preview({ id }) {
  return <svg className={'preview ' + id} viewBox="0 0 288 180" aria-hidden="true">
    {id === 'timetable' && <>
      <rect x="28" y="24" width="232" height="132" rx="9" fill="white" />
      {[0,1,2,3,4].map(i => <g key={i} transform={`translate(${42 + i*42},36)`}>
        <rect width="24" height="5" rx="2.5" fill="#b5cec9" />
        {[0,1,2,3].map(j => <rect key={j} y={16+j*24} width="36" height="19" rx="4"
          fill={colors[schedule[i][j]] ?? '#eef4f3'}/>)}
      </g>)}
    </>}
    {id === 'cloudbalance' && [7,4,6,3,5,7,5].map((n,i) =>
      <g key={i} transform={`translate(${33+i*33},24)`}>
        <rect width="24" height="132" rx="6" fill="white"/>
        {Array.from({ length:n }, (_,j) =>
          <rect key={j} x="4" y={115-j*16} width="16" height="12" rx="2" fill={colors[[1,3,0,1,0,2,1][i]]}/>)}
      </g>)}
    {id === 'vehiclerouting' && <>
      {paths.map((path,i) => <g key={i} stroke={colors[i]} strokeWidth="3" strokeLinejoin="round">
        <polyline points={path.join(' ')} fill="none"/>
        {path.slice(1,-1).map(([x,y]) => <circle key={x} cx={x} cy={y} r="5" fill="white"/>)}
      </g>)}
      <rect x="135" y="79" width="18" height="18" rx="4" fill="#173548" stroke="white" strokeWidth="3"/>
    </>}
  </svg>
}
