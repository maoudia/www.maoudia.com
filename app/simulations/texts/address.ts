// The words of the address game.
import type { Lang } from '../../../shared/kernel/site.ts'

const en = {
  pick: 'What the customer typed',
  found: 'What the site understood',
  ref: 'Reference',
  sure: 'Sure at',
  fixed: 'corrected',
  ask: 'Four networks asked at the same time',
  offers: 'What the customer sees',
  none: 'Nothing on the screen yet',
  first: (s: string) => `First offer after ${s} s`,
  again: 'Play again',
  down: 'The radio network does not answer',
  wait: 'Wait for every answer before showing',
  yes: 'Available',
  no: 'Not here',
  lost: 'No answer: stopped after 2 s',
  upTo: 'up to',
  parts: { number: 'Number', street: 'Street', place: 'Place', zip: 'Postcode', city: 'City' },
  nets: { box: '4G box', fibre: 'Fibre', radio: 'Radio', satellite: 'Satellite' },
  lesson: {
    wait: 'One slow network, and the customer looks at an empty page.',
    flow: 'Each offer shows as soon as its network answers.',
  },
}
const fr: typeof en = {
  pick: 'Ce que le client a écrit',
  found: 'Ce que le site a compris',
  ref: 'Référence',
  sure: 'Sûr à',
  fixed: 'corrigé',
  ask: 'Quatre réseaux interrogés en même temps',
  offers: 'Ce que voit le client',
  none: "Rien à l'écran pour l'instant",
  first: (s) => `Première offre après ${s} s`,
  again: 'Rejouer',
  down: 'Le réseau radio ne répond pas',
  wait: "Attendre toutes les réponses avant d'afficher",
  yes: 'Disponible',
  no: 'Pas ici',
  lost: 'Pas de réponse : arrêt après 2 s',
  upTo: "jusqu'à",
  parts: { number: 'Numéro', street: 'Rue', place: 'Lieu-dit', zip: 'Code postal', city: 'Ville' },
  nets: { box: 'Box 4G', fibre: 'Fibre', radio: 'Radio', satellite: 'Satellite' },
  lesson: {
    wait: 'Un seul réseau lent, et le client regarde une page vide.',
    flow: 'Chaque offre apparaît dès que son réseau a répondu.',
  },
}
export const addressText: Record<Lang, typeof en> = { en, fr }
