/** The client of a mission comes first, then the company that sent me there. */
const COMPANIES = ['nordnet', 'zenika', 'massa', 'adeo', 'maidaf', 'retroboard', 'lmkit', 'maoudia']
export const companyMarks = (role: { title: string; company: string }) =>
  COMPANIES.filter((name) => `${role.title} ${role.company}`.toLowerCase().includes(name))
const NAMES: Record<string, string> = {
  nordnet: 'Nordnet',
  zenika: 'Zenika',
  massa: 'Massa Labs',
  adeo: 'ADEO',
  maidaf: 'MAIDAF',
  retroboard: 'RetroBoard',
  lmkit: 'LMKit Studio',
  maoudia: 'www.maoudia.com',
  lille: 'Université de Lille',
  littoral: "Université du Littoral Côte d'Opale",
  'devfest-lille': 'DevFest Lille',
  axa: 'AXA',
}
/** What a logo says under the mouse. The text beside it already tells a screen reader. */
export const companyName = (mark: string) => NAMES[mark] ?? mark
