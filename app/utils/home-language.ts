export const LANG_KEY = 'lang'

/**
 * Whether the English home page gives way to the French one. A choice comes before the browser.
 * A link followed inside the site keeps its own language.
 */
export function wantsFrench(chosen: string | null, languages: readonly string[], insideSite: boolean) {
  if (insideSite) return false
  if (chosen) return chosen === 'fr'
  return /^fr\b/i.test(languages.find((one) => /^(fr|en)\b/i.test(one)) ?? '')
}

/** Runs before the first paint. Only the home page moves: a shared address opens in its own language. */
export const homeLanguageScript = `if(location.pathname==='/'){let c=null;try{c=localStorage.getItem('${LANG_KEY}')}catch{}if((${wantsFrench.toString()})(c,navigator.languages,document.referrer.startsWith(location.origin+'/')))location.replace('/fr/'+location.search+location.hash)}`
