let context: AudioContext | undefined

/** Shared context. Call from a click: browsers keep it suspended otherwise. */
export function getAudioContext() {
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

export function playChime() {
  const ctx = getAudioContext()
  ;[660, 880].forEach((frequency, i) => {
    const start = ctx.currentTime + i * 0.25
    const oscillator = new OscillatorNode(ctx, { frequency })
    const gain = new GainNode(ctx, { gain: 0 })
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.2, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.8)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.8)
  })
}
