// Four small models of the systems of this career. The numbers are made up, the rules are real.
const en = {
  note: 'Simplified models with made-up numbers.', role: 'Read about this role',
  list: [
    { id: 'price', icon: 'i-lucide-tags', name: 'Prices and profit', where: 'Pricing platforms, ADEO', role: 'tech-lead', ask: 'Which price earns the most?', text: 'Move the price. The margin always rises, the profit does not.', lesson: 'The best price is rarely the highest one. A simulation shows it before the customers do.' },
    { id: 'payment', icon: 'i-lucide-credit-card', name: 'Payments', where: 'Payment platform, Nordnet', role: 'nordnet', ask: 'The page hangs. You click again. Do you pay twice?', text: 'Click “Pay” several times, with and without the key.', lesson: 'The same key on each try: the system knows it is one purchase, however many times you click.' },
    { id: 'chain', icon: 'i-lucide-waypoints', name: 'Crypto', where: 'Blockchain, Massa Labs', role: 'massa', ask: 'How many machines can fail before the network stops?', text: 'Click machines to switch them off, then send a transaction from the orange one.', lesson: 'No machine is special. The message finds another way, until the network is cut in two.' },
    { id: 'order', icon: 'i-lucide-package-check', name: 'Orders', where: 'Order execution', role: '', ask: 'The server dies in the middle of an order. Then what?', text: 'Start the order, and pull the plug whenever you like.', lesson: 'Each step is written down before the next one starts, so the order goes on where it stopped.' },
  ],
  price: { price: 'Price', cost: 'Cost', margin: 'Margin', volume: 'Units sold', profit: 'Profit', best: 'You found the best price.', low: 'Too low: many sales, little left on each.', high: 'Too high: a fine margin, and fewer customers.', chart: 'Profit for each price' },
  payment: { pay: 'Pay €59.00', key: 'One key per purchase', lost: 'The answer was lost on the way', charged: 'Card charged', same: 'Same key: the first receipt comes back', total: 'Taken from the card', once: 'Paid once.', twice: (n: number) => `Paid ${n} times.`, wait: 'Nothing paid yet', reset: 'Start again' },
  chain: { send: 'Send a transaction', cut: 'Switch 4 off at random', reset: 'All back on', reached: (n: number, all: number) => `${n} of ${all} machines have it`, map: 'A network of machines. The buttons below do the same as a click on a machine.' },
  order: { start: 'Place the order', kill: 'Pull the plug', restart: 'Restart', log: 'Write each step down', steps: ['Received', 'Price checked', 'Card charged', 'Prepared', 'Confirmed'], down: 'The server is off', done: 'Order complete, each step once.', twice: 'Order complete, but the card was charged twice.', again: 'Another order' },
}
const fr: typeof en = {
  note: 'Des modèles simplifiés, avec des chiffres inventés.', role: 'Lire cette mission',
  list: [
    { id: 'price', icon: 'i-lucide-tags', name: 'Prix et profits', where: 'Plateformes de prix, ADEO', role: 'tech-lead', ask: 'Quel prix rapporte le plus ?', text: 'Bougez le prix. La marge monte toujours, le profit non.', lesson: 'Le meilleur prix est rarement le plus haut. Une simulation le montre avant les clients.' },
    { id: 'payment', icon: 'i-lucide-credit-card', name: 'Paiements', where: 'Plateforme de paiement, Nordnet', role: 'nordnet', ask: 'La page se fige. Vous recliquez. Payez-vous deux fois ?', text: 'Cliquez plusieurs fois sur « Payer », avec et sans la clé.', lesson: "La même clé à chaque essai : le système sait que c'est un seul achat, quel que soit le nombre de clics." },
    { id: 'chain', icon: 'i-lucide-waypoints', name: 'Crypto', where: 'Blockchain, Massa Labs', role: 'massa', ask: "Combien de machines peuvent tomber avant que le réseau s'arrête ?", text: "Cliquez sur des machines pour les éteindre, puis envoyez une transaction depuis l'orange.", lesson: "Aucune machine n'est spéciale. Le message trouve un autre chemin, tant que le réseau n'est pas coupé en deux." },
    { id: 'order', icon: 'i-lucide-package-check', name: 'Commandes', where: 'Exécution de commandes', role: '', ask: "Le serveur s'éteint au milieu d'une commande. Et après ?", text: 'Lancez la commande, et débranchez quand vous voulez.', lesson: "Chaque étape est écrite avant de passer à la suivante : la commande reprend là où elle s'était arrêtée." },
  ],
  price: { price: 'Prix', cost: 'Coût', margin: 'Marge', volume: 'Ventes', profit: 'Profit', best: 'Vous avez trouvé le meilleur prix.', low: 'Trop bas : beaucoup de ventes, peu de reste sur chacune.', high: 'Trop haut : une belle marge, et moins de clients.', chart: 'Profit pour chaque prix' },
  payment: { pay: 'Payer 59,00 €', key: 'Une clé par achat', lost: "La réponse s'est perdue en route", charged: 'Carte débitée', same: 'Même clé : le premier reçu revient', total: 'Débité de la carte', once: 'Payé une fois.', twice: (n) => `Payé ${n} fois.`, wait: 'Rien de payé pour le moment', reset: 'Recommencer' },
  chain: { send: 'Envoyer une transaction', cut: 'En éteindre 4 au hasard', reset: 'Tout rallumer', reached: (n, all) => `${n} machines sur ${all} l'ont reçue`, map: 'Un réseau de machines. Les boutons en dessous font la même chose que cliquer sur une machine.' },
  order: { start: 'Passer la commande', kill: 'Débrancher', restart: 'Redémarrer', log: 'Écrire chaque étape', steps: ['Reçue', 'Prix vérifié', 'Carte débitée', 'Préparée', 'Confirmée'], down: 'Le serveur est éteint', done: 'Commande terminée, chaque étape une seule fois.', twice: 'Commande terminée, mais la carte a été débitée deux fois.', again: 'Une autre commande' },
}
export const labs: Record<Lang, typeof en> = { en, fr }

/** Sales and profit at one price: each euro more loses a share of the customers. */
export function sell(price: number, cost: number) {
  const volume = Math.round(1200 * Math.exp(-(price - 15) / 11))
  return { volume, margin: price ? (price - cost) / price : 0, profit: Math.round((price - cost) * volume) }
}

export interface Machine { x: number, y: number, near: number[] }
/** The same network for everyone: each machine knows its closest neighbours. */
export function createNetwork(count = 34): Machine[] {
  const machines: Machine[] = Array.from({ length: count }, (_, i) => {
    const turn = i * 2.39996, far = Math.sqrt((i + 0.5) / count)
    return { x: 300 + Math.cos(turn) * far * 270, y: 170 + Math.sin(turn) * far * 145, near: [] }
  })
  machines.forEach((one, i) => {
    const closest = machines.map((other, j) => ({ j, far: Math.hypot(one.x - other.x, one.y - other.y) })).filter(({ j }) => j !== i).sort((a, b) => a.far - b.far).slice(0, 3)
    for (const { j } of closest) { if (!one.near.includes(j)) one.near.push(j); if (!machines[j]!.near.includes(i)) machines[j]!.near.push(i) }
  })
  return machines
}
/** The machines a message reaches at each hop, without the ones that are off. */
export function spread(network: Machine[], from: number, off: ReadonlySet<number>) {
  const seen = new Set([from]), hops = [[from]]
  for (let last = hops[0]!; last.length; last = hops.at(-1)!) {
    const next = [...new Set(last.flatMap((i) => network[i]!.near))].filter((i) => !seen.has(i) && !off.has(i))
    next.forEach((i) => seen.add(i)); hops.push(next)
  }
  return hops.slice(0, -1)
}
