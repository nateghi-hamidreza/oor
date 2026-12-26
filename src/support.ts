// Our language model needs a graphics chip that can use 16-bit numbers.
export async function canRunLanguageModel(): Promise<boolean> {
  try {
    const adapter = await navigator.gpu?.requestAdapter()
    return adapter?.features.has('shader-f16') ?? false
  } catch {
    return false
  }
}
