/** Which languages a cloud dictation expects; 'auto' lets the provider detect them. */
export type CloudDictationLanguage = 'auto' | 'nl+en' | 'en+nl'

export const CLOUD_DICTATION_LANGUAGES: readonly CloudDictationLanguage[] = [
  'auto',
  'nl+en',
  'en+nl'
]

/** ISO 639-1 codes, the expected main language first; null for auto-detect. */
export function cloudDictationLanguageCodes(language: CloudDictationLanguage): string[] | null {
  return language === 'auto' ? null : language.split('+')
}
