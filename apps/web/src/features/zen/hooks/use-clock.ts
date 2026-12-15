import { useEffect, useState } from 'react'

/** Current time, refreshed right after each second boundary. */
export function useClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const schedule = () => {
      timer = setTimeout(
        () => {
          setNow(new Date())
          schedule()
        },
        1000 - (Date.now() % 1000),
      )
    }
    schedule()
    return () => clearTimeout(timer)
  }, [])

  return now
}
