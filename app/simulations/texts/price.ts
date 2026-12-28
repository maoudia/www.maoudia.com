// The words of the price game.
import type { Lang } from '../../../shared/kernel/site.ts'

const en = {
  price: 'Selling price',
  cost: 'Cost',
  volume: 'Sold per month',
  profit: 'Profit per month',
  loss: 'Loss per month',
  best: 'This is the best price.',
  low: 'Too low: many sales, little left on each.',
  high: 'Too high: more on each sale, and fewer customers.',
  red: 'Below its cost: each sale loses money.',
  chart: 'Profit for each price: green above zero, red below',
  today: 'Today',
  versus: 'compared with today',
  one: 'In one sale',
  left: 'Left for the shop',
  lost: 'Lost',
  rival: 'A competitor sells it for €79',
  target: 'Go to the best price',
  perMonth: 'per month',
}
const fr: typeof en = {
  price: 'Prix de vente',
  cost: 'Coût',
  volume: 'Ventes par mois',
  profit: 'Profit par mois',
  loss: 'Perte par mois',
  best: "C'est le meilleur prix.",
  low: 'Trop bas : beaucoup de ventes, peu de reste sur chacune.',
  high: 'Trop haut : plus sur chaque vente, et moins de clients.',
  red: "En dessous du coût : chaque vente perd de l'argent.",
  chart: 'Profit pour chaque prix : vert au-dessus de zéro, rouge en dessous',
  today: "Aujourd'hui",
  versus: "par rapport à aujourd'hui",
  one: 'Dans une vente',
  left: 'Reste au magasin',
  lost: 'Perdu',
  rival: 'Un concurrent la vend 79 €',
  target: 'Aller au meilleur prix',
  perMonth: 'par mois',
}
export const priceText: Record<Lang, typeof en> = { en, fr }
