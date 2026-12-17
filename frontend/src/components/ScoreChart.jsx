import { LineChart, ReferenceLine, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function ScoreChart({ iterations, currentIndex, onSelect }) {
  if (!iterations || iterations.length === 0) return <p>No score history available.</p>

  const chartData = iterations.map((iter, index) => ({
    iteration: index + 1,
    hardScore: iter.score?.hardScore ?? 0,
    softScore: iter.score?.softScore ?? 0,
    timeMs: iter.timeMillis
  }))

  return (
    <div className="chart-container">
      <h2>Score progression</h2>
      <p>Select a point or use the slider to review a solution. The vertical line marks your selection.</p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} onClick={state => { if (state?.activeIndex != null) onSelect(Number(state.activeIndex)) }} margin={{ top: 8, right: 16, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="iteration" allowDecimals={false} />
          <YAxis width={52} />
          <ReferenceLine x={currentIndex + 1} stroke="#173548" strokeDasharray="4 3" />
          <Tooltip
            formatter={(value, name) => [value, name === 'Hard Score' ? 'Hard Score' : 'Soft Score']}
            labelFormatter={(label) => {
              const d = chartData[label - 1]
              return d ? `Best solution ${label} (${d.timeMs} ms)` : `Best solution ${label}`
            }}
          />
          <Legend />
          <Line type="monotone" dataKey="hardScore" stroke="#007566" strokeWidth={2} isAnimationActive={false} dot={{ r: 3 }} name="Hard Score" />
          <Line type="monotone" dataKey="softScore" stroke="#5354c1" strokeWidth={2} isAnimationActive={false} dot={{ r: 3 }} name="Soft Score" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default ScoreChart
