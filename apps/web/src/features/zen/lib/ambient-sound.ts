import { getAudioContext } from './audio'

export const AMBIENT_SOUNDS = ['waves', 'rain', 'brown'] as const
export type AmbientSound = (typeof AMBIENT_SOUNDS)[number]

const LOOP_SECONDS = 10
const CROSSFADE_SECONDS = 0.5

function createNoise(ctx: AudioContext, color: 'white' | 'brown') {
  const length = LOOP_SECONDS * ctx.sampleRate
  const fade = CROSSFADE_SECONDS * ctx.sampleRate
  const samples = new Float32Array(length + fade)
  let last = 0
  for (let i = 0; i < samples.length; i++) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    samples[i] = color === 'brown' ? last * 3.5 : white
  }
  // Blend the extra tail into the head so the loop point doesn't click.
  for (let i = 0; i < fade; i++) {
    const mix = i / fade
    samples[i] = samples[i] * mix + samples[length + i] * (1 - mix)
  }
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  buffer.copyToChannel(samples.subarray(0, length), 0)
  return new AudioBufferSourceNode(ctx, { buffer, loop: true })
}

/**
 * Starts a looping sound and returns its controls.
 * ponytail: synthesized noise, not recordings. To use real ones, decode a file
 * into the AudioBufferSourceNode here; the widget doesn't change.
 */
export function playAmbientSound(sound: AmbientSound) {
  const ctx = getAudioContext()
  const output = new GainNode(ctx, { gain: 0 })
  output.connect(ctx.destination)
  const source = createNoise(ctx, sound === 'rain' ? 'white' : 'brown')
  const started: AudioScheduledSourceNode[] = [source]

  if (sound === 'brown') {
    source.connect(output)
  } else if (sound === 'rain') {
    source
      .connect(new BiquadFilterNode(ctx, { type: 'highpass', frequency: 900 }))
      .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 7000 }))
      .connect(new GainNode(ctx, { gain: 0.2 }))
      .connect(output)
  } else {
    // One swell every ~9s: the LFO moves the gain between 0.15 and 1.05.
    const swell = new GainNode(ctx, { gain: 0.6 })
    const lfo = new OscillatorNode(ctx, { frequency: 0.11 })
    lfo.connect(new GainNode(ctx, { gain: 0.45 })).connect(swell.gain)
    source
      .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1200 }))
      .connect(swell)
      .connect(output)
    started.push(lfo)
  }
  started.forEach((node) => node.start())

  return {
    /** 0 to 100. Ramped, so changes don't click. */
    setVolume: (volume: number) =>
      output.gain.setTargetAtTime((volume / 100) ** 2, ctx.currentTime, 0.05),
    stop: () => {
      output.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
      started.forEach((node) => node.stop(ctx.currentTime + 0.4))
    },
  }
}
