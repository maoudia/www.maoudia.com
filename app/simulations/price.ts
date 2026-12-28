// One product sold for one month. The numbers are made up, the reaction of the customers is real.
import type { Lang } from '../../shared/kernel/site.ts'

const TODAY_VOLUME = 420
const RIVAL_PRICE = 79
export const PRICE_TODAY = 89
export const PRICE_FROM = 45
export const PRICE_TO = 145
/** Every price the slider can reach. */
export const pricesToTry = Array.from({ length: PRICE_TO - PRICE_FROM + 1 }, (_, i) => PRICE_FROM + i)

/** Sales and profit of one month at one price: each euro more loses a share of the customers, faster when a rival is cheaper. */
export function sell(price: number, cost: number, rival = false) {
  const kept = Math.exp(-(price - PRICE_TODAY) / 30)
  const left = rival && price > RIVAL_PRICE ? Math.exp(-(price - RIVAL_PRICE) / 22) : 1
  const volume = Math.round(TODAY_VOLUME * kept * left)
  return { volume, profit: Math.round((price - cost) * volume) }
}
/** The price that brings the most money. */
export const bestPrice = (cost: number, rival: boolean) =>
  pricesToTry.reduce((best, price) => (sell(price, cost, rival).profit > sell(best, cost, rival).profit ? price : best))
/** What to say about a price. One euro around the best one is still the best one. */
export function judgePrice(price: number, cost: number, best: number) {
  if (price < cost) return 'red'
  if (Math.abs(price - best) <= 1) return 'best'
  return price < best ? 'low' : 'high'
}

/** Numbers and whole euros, as each language writes them. */
export function priceFormat(lang: Lang) {
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB'
  const count = (value: number) => new Intl.NumberFormat(locale).format(value)
  const euro = (value: number, signed = false) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
      signDisplay: signed ? 'exceptZero' : 'auto',
    }).format(value)
  return { count, euro }
}
