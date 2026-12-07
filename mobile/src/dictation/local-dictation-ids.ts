// Dictations recorded on the phone; the desktop never heard of them, so they must never get a desktop cancel.
const localDictationIds = new Set<string>()

export function markLocalDictation(dictationId: string): void {
  localDictationIds.add(dictationId)
}

export function isLocalDictation(dictationId: string | null | undefined): boolean {
  return Boolean(dictationId && localDictationIds.has(dictationId))
}
