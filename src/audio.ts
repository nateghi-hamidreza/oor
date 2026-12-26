export const SAMPLE_RATE = 16_000

export async function readSamples(url: string): Promise<Float32Array> {
  const response = await fetch(url)
  const bytes = await response.arrayBuffer()
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE)
  const audio = await context.decodeAudioData(bytes)

  return mixToMono(audio)
}

function mixToMono(audio: AudioBuffer): Float32Array {
  const mono = new Float32Array(audio.length)

  for (let channel = 0; channel < audio.numberOfChannels; channel++) {
    const samples = audio.getChannelData(channel)
    for (let i = 0; i < samples.length; i++) {
      mono[i] += samples[i] / audio.numberOfChannels
    }
  }

  return mono
}
