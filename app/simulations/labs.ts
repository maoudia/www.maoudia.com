// Five small models of the systems of this career. The numbers, names and addresses are made up, the rules are real.
import type { Lang } from '../../shared/kernel/site.ts'
import { addressText } from './texts/address.ts'
import { chainText } from './texts/chain.ts'
import { menuText } from './texts/menu.ts'
import { orderEn } from './texts/order-en.ts'
import { orderFr } from './texts/order-fr.ts'
import { paymentEn } from './texts/payment-en.ts'
import { paymentFr } from './texts/payment-fr.ts'
import { priceText } from './texts/price.ts'

const stories = {
  en: { payment: paymentEn, order: orderEn },
  fr: { payment: paymentFr, order: orderFr },
}
const wordsOf = (lang: Lang) => ({
  ...menuText[lang],
  price: priceText[lang],
  chain: chainText[lang],
  address: addressText[lang],
  ...stories[lang],
})
/** What the five systems say, in both languages. The rules are in the files next to this one. */
export const labs = { en: wordsOf('en'), fr: wordsOf('fr') }
