import { useEffect, useRef, useState } from 'react'

export default function useLiveSolve(path) {
  const [iterations, setIterations] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [finalSolution, setFinalSolution] = useState(null)
  const [status, setStatus] = useState('Ready')
  const [error, setError] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const active = useRef(null)

  useEffect(() => () => active.current?.dispose(), [])

  function generate(seconds) {
    active.current?.dispose()
    setIterations([])
    setSelectedIndex(null)
    setFinalSolution(null)
    setError(null)
    setStatus('Live')
    setElapsed(0)

    const start = performance.now()
    const tick = () => setElapsed(performance.now() - start)
    const timer = setInterval(tick, 200)
    const source = new EventSource(path + '?timeLimit=' + seconds)
    const run = {
      dispose() {
        clearInterval(timer)
        source.close()
        active.current = null
      },
      finish(state, message = null) {
        if (active.current !== run) return
        run.dispose()
        tick()
        setStatus(state)
        setError(message)
      },
    }
    active.current = run

    function listen(name, handle) {
      source.addEventListener(name, event => {
        if (active.current !== run) return
        try {
          handle(JSON.parse(event.data))
        } catch {
          run.finish('Failed', 'The solver sent an unreadable response. Try generating again.')
        }
      })
    }

    listen('iteration', iteration => setIterations(history => [...history, iteration]))
    listen('complete', result => {
      setFinalSolution(result.finalSolution)
      setIterations(result.iterations)
      run.finish('Completed')
    })
    listen('solve-error', result => run.finish('Failed', result.message))
    source.onerror = () => run.finish('Failed', 'Cannot reach the solver. It may be busy. Try again shortly.')
  }

  function goToIteration(index) {
    if (index >= 0 && index < iterations.length) setSelectedIndex(index)
  }

  const currentIndex = selectedIndex ?? iterations.length - 1
  const solution = selectedIndex === null && finalSolution
    ? finalSolution
    : iterations[currentIndex]?.solution

  return {
    solution, iterations, currentIndex, status, elapsed, error, generate, goToIteration,
    solving: status === 'Live', reviewing: selectedIndex !== null,
    stop: () => active.current?.finish('Stopped'),
    follow: () => setSelectedIndex(null),
  }
}
