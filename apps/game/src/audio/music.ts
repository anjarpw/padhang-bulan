/**
 * Music that loops with no gap. It is decoded whole and looped by Web Audio, because an <audio> element pauses for
 * a moment every time it starts over.
 */
export class Music {
  private context: AudioContext | null = null
  private asked = false
  private readonly url: string
  private readonly volume: number

  constructor(url: string, volume: number) {
    this.url = url
    this.volume = volume
  }

  /** Starts it, or goes on from where it was paused. Browsers allow this only once the player has pressed something. */
  play(): void {
    if (typeof AudioContext === 'undefined') return // no sound here, as in the tests
    this.context ??= new AudioContext()
    if (this.context.state !== 'running') void this.context.resume()
    if (this.asked) return
    this.asked = true
    this.load(this.context).catch((e) => console.warn(`The music ${this.url} can't be played`, e))
  }

  pause(): void {
    void this.context?.suspend()
  }

  private async load(context: AudioContext): Promise<void> {
    const response = await fetch(this.url)
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
    const source = context.createBufferSource()
    source.buffer = await context.decodeAudioData(await response.arrayBuffer())
    source.loop = true
    const gain = context.createGain()
    gain.gain.value = this.volume
    source.connect(gain).connect(context.destination)
    source.start()
  }
}
