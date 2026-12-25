// Four small models of the systems of this career. The numbers, names and addresses are made up, the rules are real.
export type Tone = 'ok' | 'bad' | 'wait'
/** One message: from an actor, to an actor, what it says, why, and the facts that change. */
export type Step = [from: number, to: number, say: string, why: string, tone?: Tone, facts?: Record<number, [string, Tone?]>]
export interface Story { actors: { icon: string, name: string }[], facts: { name: string, start: string }[], cases: { name: string, icon: string, steps: Step[] }[] }

const en = {
  note: 'Simplified models with made-up numbers and addresses.', role: 'Read about this role', real: 'In a real system',
  play: 'Play', pause: 'Pause', again: 'Play again', steps: 'Steps',
  list: [
    { id: 'price', icon: 'i-lucide-tags', name: 'Prices and profit', where: 'Pricing platforms, ADEO', role: 'tech-lead', ask: 'A cordless drill at €89. Should its price change?', text: 'Move the price, and see at once what the shop wins or loses each month.', lesson: 'The best price is rarely the highest one. A simulation shows it before the customers do.', points: ['Thousands of products, not one', 'Cost, transport, taxes and supplier rebates in each margin', 'The result while the buyer waits, not the next day'] },
    { id: 'payment', icon: 'i-lucide-credit-card', name: 'Payments', where: 'Payment platform, Nordnet', role: 'nordnet', ask: 'What happens after you click “Pay”?', text: 'A drill at €89 on a web shop. Follow the money, then try what goes wrong in real life.', lesson: 'The shop never sees the card, never trusts the browser, and never charges twice.', points: ['One key per purchase: ten clicks, one payment', 'The bank tells the shop directly, with a signed message', 'Every evening, the shop and the bank compare their accounts'] },
    { id: 'chain', icon: 'i-lucide-waypoints', name: 'Crypto', where: 'Blockchain, Massa Labs', role: 'massa', ask: 'Alice sends 25 coins to Bob. Who checks, without a bank?', text: 'Sign the transaction and send it. Then try to change the amount on the way.', lesson: 'Nobody has to be trusted. Anyone can check the signature, and one changed digit breaks it.', points: ['The signature is real: your browser makes the key and checks it', 'Each block holds the fingerprint of the one before', 'Thousands of machines keep the same list, with no owner'] },
    { id: 'order', icon: 'i-lucide-package-check', name: 'Orders', where: 'Order execution', role: '', ask: 'Who owns the drill, and when is the money taken?', text: 'The same purchase on the web and at the till does not run in the same order.', lesson: 'Money, stock, parcel and ownership move at different times. Executing an order is keeping the four in agreement.', points: ['Money is reserved at the order, and taken when the parcel leaves', 'Each step is written down, so a crash resumes where it stopped', 'Web and shops share one stock, and one rule for ownership'] },
  ],
  price: { price: 'Selling price', cost: 'Cost', volume: 'Sold per month', profit: 'Profit per month', loss: 'Loss per month', best: 'This is the best price.', low: 'Too low: many sales, little left on each.', high: 'Too high: more on each sale, and fewer customers.', red: 'Below its cost: each sale loses money.', chart: 'Profit for each price: green above zero, red below', today: 'Today', versus: 'compared with today', one: 'In one sale', left: 'Left for the shop', lost: 'Lost', rival: 'A competitor sells it for €79', target: 'Go to the best price', perMonth: 'per month' },
  chain: { from: 'From Alice', to: 'To Bob', amount: 'Amount', coins: 'coins', sign: 'Sign and send', cheat: 'Change 25 to 2,500 on the way', again: 'Start again', signature: 'Signature', print: 'Fingerprint', none: 'not signed yet', ok: (n: number) => `${n} machines checked the signature: valid`, bad: 'Refused at once: the signature does not match this amount', wait: 'Alice signs with her private key. It never leaves her device.', block: 'Block', added: 'Written for good', map: 'A network of machines that check the transaction', bob: 'Bob received 25 coins', kept: 'Alice keeps her coins' },
  payment: {
    actors: [{ icon: 'i-lucide-smartphone', name: 'You' }, { icon: 'i-lucide-store', name: 'Shop' }, { icon: 'i-lucide-shield-check', name: 'Payment service' }, { icon: 'i-lucide-landmark', name: 'Your bank' }],
    facts: [{ name: 'Payment', start: 'None' }, { name: 'Your account', start: '€0.00' }, { name: 'Order', start: 'Basket' }],
    cases: [
      { name: 'All goes well', icon: 'i-lucide-circle-check', steps: [
        [0, 1, 'You click “Pay €89.00”', 'The shop creates the payment with a unique key: pay_7F3A.', 'wait', { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] }],
        [0, 2, 'You type your card on the secure page', 'The number goes to the payment service. The shop never sees it.'],
        [2, 3, 'Is there €89.00, and is it really you?', 'Your bank asks you to approve on your phone.', 'wait', { 0: ['To approve', 'wait'] }],
        [3, 2, 'Approved: €89.00 is reserved', 'The money is held, not taken yet.', 'ok', { 0: ['Authorised', 'ok'], 1: ['€89.00 held', 'wait'] }],
        [2, 1, 'Signed message: pay_7F3A is authorised', 'The shop checks the signature, then confirms the order.', 'ok', { 2: ['Confirmed', 'ok'] }],
        [1, 2, 'The parcel leaves: take the money', 'The capture. A cancelled order stops before this step.', 'ok', { 0: ['Captured', 'ok'], 1: ['-€89.00', 'ok'] }],
      ] },
      { name: 'You click twice', icon: 'i-lucide-mouse-pointer-click', steps: [
        [0, 1, 'You click “Pay €89.00”', 'The shop creates the payment with a unique key: pay_7F3A.', 'wait', { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] }],
        [1, 0, 'The answer is lost', 'The network drops. The page seems frozen.', 'bad'],
        [0, 1, 'You click again', 'The same basket, so the same key: pay_7F3A.', 'wait'],
        [1, 0, 'This payment already exists', 'The shop gives back the first one. It does not create a second.', 'ok'],
        [3, 2, 'Approved: €89.00 is reserved', 'Once. Without the key, it would be €178.00.', 'ok', { 0: ['Authorised once', 'ok'], 1: ['€89.00 held', 'wait'] }],
        [2, 1, 'Signed message: pay_7F3A is authorised', 'One order, one payment, one receipt.', 'ok', { 2: ['Confirmed', 'ok'] }],
      ] },
      { name: 'You close the page', icon: 'i-lucide-wifi-off', steps: [
        [0, 1, 'You click “Pay €89.00”', 'The shop creates the payment with a unique key: pay_7F3A.', 'wait', { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] }],
        [3, 2, 'Approved: €89.00 is reserved', 'You approved on your phone.', 'ok', { 0: ['Authorised', 'ok'], 1: ['€89.00 held', 'wait'] }],
        [2, 0, 'Back to the shop', 'Your battery is dead. The shop page never opens.', 'bad'],
        [2, 1, 'Signed message: pay_7F3A is authorised', 'The payment service talks to the shop directly, and tries again until it gets an answer.', 'ok', { 2: ['Confirmed', 'ok'] }],
        [1, 0, 'Your receipt arrives by email', 'The order never depended on your browser.', 'ok'],
      ] },
      { name: 'The card is refused', icon: 'i-lucide-credit-card', steps: [
        [0, 1, 'You click “Pay €89.00”', 'The shop creates the payment with a unique key: pay_7F3A.', 'wait', { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] }],
        [2, 3, 'Is there €89.00, and is it really you?', 'The bank looks at the account.', 'wait'],
        [3, 2, 'Refused: limit reached', 'Nothing is held on the account.', 'bad', { 0: ['Refused', 'bad'] }],
        [1, 0, 'Try another card', 'The basket is kept, and the reason is written in plain words.', 'wait', { 2: ['Basket kept', 'wait'] }],
        [0, 2, 'Second card', 'A new try on the same purchase.', 'wait'],
        [2, 1, 'Signed message: authorised', 'One order in the end, and the refusal stays in the log.', 'ok', { 0: ['Authorised', 'ok'], 1: ['€89.00 held', 'wait'], 2: ['Confirmed', 'ok'] }],
      ] },
    ],
  } as Story,
  order: {
    actors: [{ icon: 'i-lucide-user-round', name: 'Customer' }, { icon: 'i-lucide-workflow', name: 'Execution' }, { icon: 'i-lucide-landmark', name: 'Bank' }, { icon: 'i-lucide-warehouse', name: 'Stock' }, { icon: 'i-lucide-truck', name: 'Transport' }],
    facts: [{ name: 'Money', start: 'Nothing' }, { name: 'Stock', start: '12 on the shelf' }, { name: 'Parcel', start: 'None' }, { name: 'Owner', start: 'The shop' }],
    cases: [
      { name: 'On the web', icon: 'i-lucide-globe', steps: [
        [0, 1, 'Order W-10482: a drill at €89', 'It is written down before anything else happens.', 'wait'],
        [1, 2, 'Reserve €89 on the card', 'An authorisation: the money is held, not taken.', 'wait', { 0: ['€89 held', 'wait'] }],
        [1, 3, 'Keep one drill for this order', 'Nobody else can buy that one now.', 'wait', { 1: ['1 reserved, 11 free', 'wait'] }],
        [3, 1, 'Picked, scanned, packed', 'The scan proves that the right product is in the box.', 'ok', { 1: ['1 packed, 11 free', 'ok'] }],
        [1, 4, 'Create the shipment', 'A label, a tracking number: TRK-0042-FAKE.', 'wait', { 2: ['Label created', 'wait'] }],
        [4, 1, 'The carrier has the parcel', 'It left the warehouse.', 'ok', { 1: ['11 on the shelf', 'ok'], 2: ['On its way', 'ok'] }],
        [1, 2, 'Capture the €89', 'Now, and not before: the goods have left.', 'ok', { 0: ['€89 captured', 'ok'] }],
        [4, 0, 'Delivered: the drill is yours', 'In this example, ownership moves at delivery. The terms of sale decide.', 'ok', { 2: ['Delivered', 'ok'], 3: ['The customer', 'ok'] }],
      ] },
      { name: 'At the till', icon: 'i-lucide-store', steps: [
        [0, 1, 'The drill is scanned at the till', 'The customer already has it in hand.', 'wait'],
        [1, 2, 'Pay €89', 'Authorised and captured in one go: no need to wait.', 'ok', { 0: ['€89 captured', 'ok'] }],
        [1, 0, 'Receipt: the drill is yours', 'Ownership moves right away, at the till.', 'ok', { 3: ['The customer', 'ok'] }],
        [1, 3, 'One less on the shelf', 'The web shop sees it at once, and does not sell a drill that is gone.', 'ok', { 1: ['11 on the shelf', 'ok'], 2: ['Not needed', 'ok'] }],
      ] },
      { name: 'One item is missing', icon: 'i-lucide-package-x', steps: [
        [0, 1, 'Order W-10483: a drill at €89, screws at €12', 'Two items, one payment.', 'wait'],
        [1, 2, 'Reserve €101 on the card', 'The money is held, not taken.', 'wait', { 0: ['€101 held', 'wait'] }],
        [3, 1, 'The screws are not on the shelf', 'The system said 1, the shelf says 0. It happens every day.', 'bad', { 1: ['Drill packed, screws missing', 'bad'] }],
        [1, 0, 'We send the drill, and cancel the screws', 'The customer knows before the parcel leaves.', 'wait'],
        [1, 4, 'Ship the drill alone', 'The shipment holds what is really in the box.', 'ok', { 2: ['On its way', 'ok'] }],
        [1, 2, 'Capture €89, free €12', 'Only what was sent is paid. No refund to wait for.', 'ok', { 0: ['€89 captured, €12 freed', 'ok'] }],
        [4, 0, 'Delivered: the drill is yours', 'The screws were never sold.', 'ok', { 2: ['Delivered', 'ok'], 3: ['Drill: the customer', 'ok'] }],
      ] },
    ],
  } as Story,
}
const fr: typeof en = {
  note: 'Des modèles simplifiés, avec des chiffres et des adresses inventés.', role: 'Lire cette mission', real: 'Dans un vrai système',
  play: 'Lancer', pause: 'Pause', again: 'Revoir', steps: 'Étapes',
  list: [
    { id: 'price', icon: 'i-lucide-tags', name: 'Prix et profits', where: 'Plateformes de prix, ADEO', role: 'tech-lead', ask: 'Une perceuse à 89 €. Faut-il changer son prix ?', text: 'Bougez le prix, et voyez tout de suite ce que le magasin gagne ou perd chaque mois.', lesson: 'Le meilleur prix est rarement le plus haut. Une simulation le montre avant les clients.', points: ['Des milliers de produits, pas un seul', 'Coût, transport, taxes et remises fournisseur dans chaque marge', "Le résultat pendant que l'acheteur attend, pas le lendemain"] },
    { id: 'payment', icon: 'i-lucide-credit-card', name: 'Paiements', where: 'Plateforme de paiement, Nordnet', role: 'nordnet', ask: 'Que se passe-t-il quand on clique sur « Payer » ?', text: "Une perceuse à 89 € sur un site web. Suivez l'argent, puis essayez ce qui tourne mal dans la vraie vie.", lesson: 'La boutique ne voit jamais la carte, ne croit jamais le navigateur, et ne débite jamais deux fois.', points: ['Une clé par achat : dix clics, un seul paiement', 'La banque prévient la boutique en direct, par un message signé', 'Chaque soir, la boutique et la banque comparent leurs comptes'] },
    { id: 'chain', icon: 'i-lucide-waypoints', name: 'Crypto', where: 'Blockchain, Massa Labs', role: 'massa', ask: 'Alice envoie 25 jetons à Bob. Qui vérifie, sans banque ?', text: 'Signez la transaction et envoyez-la. Puis essayez de changer le montant en route.', lesson: "Personne n'a besoin de faire confiance. Chacun peut vérifier la signature, et un seul chiffre changé la casse.", points: ['La signature est vraie : votre navigateur crée la clé et la vérifie', "Chaque bloc contient l'empreinte du bloc précédent", 'Des milliers de machines gardent la même liste, sans propriétaire'] },
    { id: 'order', icon: 'i-lucide-package-check', name: 'Commandes', where: 'Exécution de commandes', role: '', ask: "À qui est la perceuse, et quand l'argent est-il pris ?", text: 'Le même achat sur le web et en caisse ne se déroule pas dans le même ordre.', lesson: "L'argent, le stock, le colis et la propriété bougent à des moments différents. Exécuter une commande, c'est garder les quatre d'accord.", points: ["L'argent est réservé à la commande, et pris quand le colis part", "Chaque étape est écrite : après une panne, on reprend où on s'était arrêté", 'Le web et les magasins partagent un stock, et une règle de propriété'] },
  ],
  price: { price: 'Prix de vente', cost: 'Coût', volume: 'Ventes par mois', profit: 'Profit par mois', loss: 'Perte par mois', best: "C'est le meilleur prix.", low: 'Trop bas : beaucoup de ventes, peu de reste sur chacune.', high: 'Trop haut : plus sur chaque vente, et moins de clients.', red: "En dessous du coût : chaque vente perd de l'argent.", chart: 'Profit pour chaque prix : vert au-dessus de zéro, rouge en dessous', today: "Aujourd'hui", versus: "par rapport à aujourd'hui", one: 'Dans une vente', left: 'Reste au magasin', lost: 'Perdu', rival: 'Un concurrent la vend 79 €', target: 'Aller au meilleur prix', perMonth: 'par mois' },
  chain: { from: "D'Alice", to: 'À Bob', amount: 'Montant', coins: 'jetons', sign: 'Signer et envoyer', cheat: 'Changer 25 en 2 500 en route', again: 'Recommencer', signature: 'Signature', print: 'Empreinte', none: 'pas encore signée', ok: (n) => `${n} machines ont vérifié la signature : valide`, bad: 'Refusée tout de suite : la signature ne correspond pas à ce montant', wait: 'Alice signe avec sa clé privée. Elle ne quitte jamais son appareil.', block: 'Bloc', added: 'Écrit pour de bon', map: 'Un réseau de machines qui vérifient la transaction', bob: 'Bob a reçu 25 jetons', kept: 'Alice garde ses jetons' },
  payment: {
    actors: [{ icon: 'i-lucide-smartphone', name: 'Vous' }, { icon: 'i-lucide-store', name: 'Boutique' }, { icon: 'i-lucide-shield-check', name: 'Service de paiement' }, { icon: 'i-lucide-landmark', name: 'Votre banque' }],
    facts: [{ name: 'Paiement', start: 'Aucun' }, { name: 'Votre compte', start: '0,00 €' }, { name: 'Commande', start: 'Panier' }],
    cases: [
      { name: 'Tout va bien', icon: 'i-lucide-circle-check', steps: [
        [0, 1, 'Vous cliquez sur « Payer 89,00 € »', 'La boutique crée le paiement avec une clé unique : pay_7F3A.', 'wait', { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] }],
        [0, 2, 'Vous tapez votre carte sur la page sécurisée', 'Le numéro va au service de paiement. La boutique ne le voit jamais.'],
        [2, 3, 'Y a-t-il 89,00 €, et est-ce bien vous ?', 'Votre banque vous demande de valider sur votre téléphone.', 'wait', { 0: ['À valider', 'wait'] }],
        [3, 2, 'Accepté : 89,00 € sont réservés', "L'argent est bloqué, pas encore pris.", 'ok', { 0: ['Autorisé', 'ok'], 1: ['89,00 € réservés', 'wait'] }],
        [2, 1, 'Message signé : pay_7F3A est autorisé', 'La boutique vérifie la signature, puis confirme la commande.', 'ok', { 2: ['Confirmée', 'ok'] }],
        [1, 2, "Le colis part : prendre l'argent", "La capture. Une commande annulée s'arrête avant cette étape.", 'ok', { 0: ['Capturé', 'ok'], 1: ['-89,00 €', 'ok'] }],
      ] },
      { name: 'Vous cliquez deux fois', icon: 'i-lucide-mouse-pointer-click', steps: [
        [0, 1, 'Vous cliquez sur « Payer 89,00 € »', 'La boutique crée le paiement avec une clé unique : pay_7F3A.', 'wait', { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] }],
        [1, 0, 'La réponse se perd', 'Le réseau coupe. La page semble figée.', 'bad'],
        [0, 1, 'Vous recliquez', 'Le même panier, donc la même clé : pay_7F3A.', 'wait'],
        [1, 0, 'Ce paiement existe déjà', "La boutique rend le premier. Elle n'en crée pas un deuxième.", 'ok'],
        [3, 2, 'Accepté : 89,00 € sont réservés', 'Une seule fois. Sans la clé, ce serait 178,00 €.', 'ok', { 0: ['Autorisé une fois', 'ok'], 1: ['89,00 € réservés', 'wait'] }],
        [2, 1, 'Message signé : pay_7F3A est autorisé', 'Une commande, un paiement, un reçu.', 'ok', { 2: ['Confirmée', 'ok'] }],
      ] },
      { name: 'Vous fermez la page', icon: 'i-lucide-wifi-off', steps: [
        [0, 1, 'Vous cliquez sur « Payer 89,00 € »', 'La boutique crée le paiement avec une clé unique : pay_7F3A.', 'wait', { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] }],
        [3, 2, 'Accepté : 89,00 € sont réservés', 'Vous avez validé sur votre téléphone.', 'ok', { 0: ['Autorisé', 'ok'], 1: ['89,00 € réservés', 'wait'] }],
        [2, 0, 'Retour vers la boutique', "Plus de batterie. La page de la boutique ne s'ouvre jamais.", 'bad'],
        [2, 1, 'Message signé : pay_7F3A est autorisé', "Le service de paiement parle à la boutique en direct, et réessaie jusqu'à obtenir une réponse.", 'ok', { 2: ['Confirmée', 'ok'] }],
        [1, 0, 'Votre reçu arrive par email', "La commande n'a jamais dépendu de votre navigateur.", 'ok'],
      ] },
      { name: 'La carte est refusée', icon: 'i-lucide-credit-card', steps: [
        [0, 1, 'Vous cliquez sur « Payer 89,00 € »', 'La boutique crée le paiement avec une clé unique : pay_7F3A.', 'wait', { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] }],
        [2, 3, 'Y a-t-il 89,00 €, et est-ce bien vous ?', 'La banque regarde le compte.', 'wait'],
        [3, 2, 'Refusé : plafond atteint', "Rien n'est réservé sur le compte.", 'bad', { 0: ['Refusé', 'bad'] }],
        [1, 0, 'Essayez une autre carte', 'Le panier est gardé, et la raison est écrite en clair.', 'wait', { 2: ['Panier gardé', 'wait'] }],
        [0, 2, 'Deuxième carte', 'Un nouvel essai sur le même achat.', 'wait'],
        [2, 1, 'Message signé : autorisé', 'Une seule commande au final, et le refus reste dans le journal.', 'ok', { 0: ['Autorisé', 'ok'], 1: ['89,00 € réservés', 'wait'], 2: ['Confirmée', 'ok'] }],
      ] },
    ],
  },
  order: {
    actors: [{ icon: 'i-lucide-user-round', name: 'Client' }, { icon: 'i-lucide-workflow', name: 'Exécution' }, { icon: 'i-lucide-landmark', name: 'Banque' }, { icon: 'i-lucide-warehouse', name: 'Stock' }, { icon: 'i-lucide-truck', name: 'Transport' }],
    facts: [{ name: 'Argent', start: 'Rien' }, { name: 'Stock', start: '12 en rayon' }, { name: 'Colis', start: 'Aucun' }, { name: 'Propriétaire', start: 'Le magasin' }],
    cases: [
      { name: 'Sur le web', icon: 'i-lucide-globe', steps: [
        [0, 1, 'Commande W-10482 : une perceuse à 89 €', 'Elle est écrite avant toute autre chose.', 'wait'],
        [1, 2, 'Réserver 89 € sur la carte', "Une autorisation : l'argent est bloqué, pas pris.", 'wait', { 0: ['89 € réservés', 'wait'] }],
        [1, 3, 'Garder une perceuse pour cette commande', "Personne d'autre ne peut acheter celle-là.", 'wait', { 1: ['1 réservée, 11 libres', 'wait'] }],
        [3, 1, 'Prélevée, scannée, emballée', 'Le scan prouve que le bon produit est dans la boîte.', 'ok', { 1: ['1 emballée, 11 libres', 'ok'] }],
        [1, 4, "Créer l'envoi", 'Une étiquette, un numéro de suivi : TRK-0042-FAKE.', 'wait', { 2: ['Étiquette créée', 'wait'] }],
        [4, 1, 'Le transporteur a le colis', "Il a quitté l'entrepôt.", 'ok', { 1: ['11 en rayon', 'ok'], 2: ['En route', 'ok'] }],
        [1, 2, 'Capturer les 89 €', 'Maintenant, et pas avant : la marchandise est partie.', 'ok', { 0: ['89 € capturés', 'ok'] }],
        [4, 0, 'Livrée : la perceuse est à vous', "Dans cet exemple, la propriété passe à la livraison. Ce sont les conditions de vente qui le fixent.", 'ok', { 2: ['Livré', 'ok'], 3: ['Le client', 'ok'] }],
      ] },
      { name: 'En caisse', icon: 'i-lucide-store', steps: [
        [0, 1, 'La perceuse est scannée en caisse', "Le client l'a déjà en main.", 'wait'],
        [1, 2, 'Payer 89 €', "Autorisés et capturés d'un seul coup : rien à attendre.", 'ok', { 0: ['89 € capturés', 'ok'] }],
        [1, 0, 'Ticket : la perceuse est à vous', 'La propriété passe tout de suite, en caisse.', 'ok', { 3: ['Le client', 'ok'] }],
        [1, 3, 'Une de moins en rayon', 'Le site web le voit aussitôt, et ne vend pas une perceuse déjà partie.', 'ok', { 1: ['11 en rayon', 'ok'], 2: ['Pas besoin', 'ok'] }],
      ] },
      { name: 'Il manque un article', icon: 'i-lucide-package-x', steps: [
        [0, 1, 'Commande W-10483 : une perceuse à 89 €, des vis à 12 €', 'Deux articles, un paiement.', 'wait'],
        [1, 2, 'Réserver 101 € sur la carte', "L'argent est bloqué, pas pris.", 'wait', { 0: ['101 € réservés', 'wait'] }],
        [3, 1, 'Les vis ne sont pas en rayon', 'Le système disait 1, le rayon dit 0. Ça arrive tous les jours.', 'bad', { 1: ['Perceuse prête, vis absentes', 'bad'] }],
        [1, 0, 'On envoie la perceuse, on annule les vis', 'Le client le sait avant le départ du colis.', 'wait'],
        [1, 4, 'Expédier la perceuse seule', "L'envoi contient ce qui est vraiment dans la boîte.", 'ok', { 2: ['En route', 'ok'] }],
        [1, 2, 'Capturer 89 €, libérer 12 €', "Seul ce qui part est payé. Pas de remboursement à attendre.", 'ok', { 0: ['89 € capturés, 12 € libérés', 'ok'] }],
        [4, 0, 'Livrée : la perceuse est à vous', "Les vis n'ont jamais été vendues.", 'ok', { 2: ['Livré', 'ok'], 3: ['Perceuse : le client', 'ok'] }],
      ] },
    ],
  },
}
export const labs: Record<Lang, typeof en> = { en, fr }

/** Sales and profit of one month at one price: each euro more loses a share of the customers, faster when a rival is cheaper. */
export function sell(price: number, cost: number, rival = false) {
  const volume = Math.round(420 * Math.exp(-(price - 89) / 30) * (rival && price > 79 ? Math.exp(-(price - 79) / 22) : 1))
  return { volume, profit: Math.round((price - cost) * volume) }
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
/** The machines a message reaches at each hop. */
export function spread(network: Machine[], from: number) {
  const seen = new Set([from]), hops = [[from]]
  for (let last = hops[0]!; last.length; last = hops.at(-1)!) {
    const next = [...new Set(last.flatMap((i) => network[i]!.near))].filter((i) => !seen.has(i))
    next.forEach((i) => seen.add(i)); hops.push(next)
  }
  return hops.slice(0, -1)
}
