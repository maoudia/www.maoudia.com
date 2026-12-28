// The words of the transfer between Alice and Bob.
import type { Lang } from '../../../shared/kernel/site.ts'

const en = {
  from: 'From Alice',
  to: 'To Bob',
  amount: 'Amount',
  coins: 'coins',
  sign: 'Sign and send',
  cheat: 'Change 25 to 2,500 on the way',
  again: 'Start again',
  signature: 'Signature',
  print: 'Fingerprint',
  none: 'not signed yet',
  ok: (n: number) => `${n} machines checked the signature: valid`,
  bad: 'Refused at once: the signature does not match this amount',
  wait: 'Alice signs with her private key. It never leaves her device.',
  block: 'Block',
  added: 'Written for good',
  map: 'A network of machines that check the transaction',
  bob: 'Bob received 25 coins',
  kept: 'Alice keeps her coins',
}
const fr: typeof en = {
  from: "D'Alice",
  to: 'À Bob',
  amount: 'Montant',
  coins: 'jetons',
  sign: 'Signer et envoyer',
  cheat: 'Changer 25 en 2 500 en route',
  again: 'Recommencer',
  signature: 'Signature',
  print: 'Empreinte',
  none: 'pas encore signée',
  ok: (n) => `${n} machines ont vérifié la signature : valide`,
  bad: 'Refusée tout de suite : la signature ne correspond pas à ce montant',
  wait: 'Alice signe avec sa clé privée. Elle ne quitte jamais son appareil.',
  block: 'Bloc',
  added: 'Écrit pour de bon',
  map: 'Un réseau de machines qui vérifient la transaction',
  bob: 'Bob a reçu 25 jetons',
  kept: 'Alice garde ses jetons',
}
export const chainText: Record<Lang, typeof en> = { en, fr }
