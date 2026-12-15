export type Mood = 'sad' | 'neutral' | 'content' | 'happy'

/** `ratio` is done / total for today; null when nothing is scheduled. */
export function getMood(ratio: number | null): Mood {
  if (ratio === null) return 'neutral'
  if (ratio <= 0) return 'sad'
  if (ratio < 0.5) return 'neutral'
  if (ratio < 1) return 'content'
  return 'happy'
}
