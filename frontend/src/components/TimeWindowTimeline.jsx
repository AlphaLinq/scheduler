function TimeWindowTimeline({ customers }) {
  if (!customers || customers.length === 0) return null

  // Find the max time for scaling
  const allTimes = customers.flatMap(c => [c.readyTime, c.dueTime, c.serviceStartTime].filter(t => t != null))
  const maxTime = Math.max(...allTimes, 240)

  const toPercent = (time) => (time / maxTime) * 100

  return (
    <div className="cloudbalance-section">
      <h3>Time Windows</h3>
      <div className="time-window-container">
        {customers.map(customer => {
          const ready = customer.readyTime ?? 0
          const due = customer.dueTime ?? maxTime
          const serviceStart = customer.serviceStartTime

          const windowLeft = toPercent(ready)
          const windowWidth = toPercent(due) - toPercent(ready)
          const startPct = serviceStart != null ? toPercent(serviceStart) : null
          const isLate = serviceStart != null && customer.dueTime != null && serviceStart > due

          return (
            <div key={customer.id} className="time-window-row">
              <span className="time-window-label">{customer.name}</span>
              <div className="time-window-bar-track">
                <div
                  className="time-window-bar"
                  style={{
                    left: `${windowLeft}%`,
                    width: `${windowWidth}%`,
                    backgroundColor: '#9faadd'
                  }}
                />
                {startPct != null && (
                  <div
                    className="time-window-marker"
                    style={{
                      left: `${Math.min(startPct, 100)}%`,
                      backgroundColor: isLate ? '#ad263b' : '#00685e'
                    }}
                    title={`Service starts: ${serviceStart} min ${isLate ? '(LATE)' : '(on time)'}`}
                  />
                )}
              </div>
              <span style={{ minWidth: '80px', fontSize: '12px', color: '#666' }}>
                {ready}–{due} min {isLate ? "(late)" : ""}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TimeWindowTimeline
