// Five small models of the systems of this career. The numbers, names and addresses are made up, the rules are real.
export type Tone = 'ok' | 'bad' | 'wait'
/** One message: from an actor, to an actor, what it says, why, and the facts that change. */
export type Step = [
  from: number,
  to: number,
  say: string,
  why: string,
  tone?: Tone,
  facts?: Record<number, [string, Tone?]>,
]
export interface Story {
  actors: { icon: string; name: string }[]
  facts: { name: string; start: string }[]
  cases: { name: string; icon: string; steps: Step[] }[]
}

const en = {
  note: 'Simplified models with made-up numbers and addresses.',
  role: 'Read about this role',
  real: 'In a real system',
  play: 'Play',
  pause: 'Pause',
  again: 'Play again',
  steps: 'Steps',
  list: [
    {
      id: 'price',
      icon: 'i-lucide-tags',
      name: 'Prices and profit',
      where: 'A shop',
      role: '',
      ask: 'A cordless drill at €89. Should its price change?',
      text: 'Move the price, and see at once what the shop wins or loses each month.',
      lesson: 'The best price is rarely the highest one. A simulation shows it before the customers do.',
      points: [
        'Customers react to a price, and so do the other shops',
        'A small change on one product, a big one on thousands',
        'A simulation costs less than a mistake',
      ],
    },
    {
      id: 'payment',
      icon: 'i-lucide-credit-card',
      name: 'Payments',
      where: 'A subscription',
      role: '',
      ask: 'An internet subscription, paid by card each month. What can go wrong?',
      text: 'You give your card once. Follow the first payment, then the next months, then what happens in real life.',
      lesson: 'The provider never sees the card, never trusts the browser, and never charges twice for one month.',
      points: [
        'One key per invoice: ten tries, one payment',
        'The bank answers the provider directly, with a signed message',
        'Invoices and payments are compared, to find what is missing',
      ],
    },
    {
      id: 'order',
      icon: 'i-lucide-package-check',
      name: 'Orders',
      where: 'Order execution',
      role: '',
      ask: 'When does the drill become yours?',
      text: 'Not at the click, and not always when you pay. Follow the owner, on the web, at the till, and when you change your mind.',
      lesson:
        'Paying is not owning. The transfer of ownership has strict rules: one moment, one proof, one date, and everybody keeps the same one.',
      points: [
        'Before the transfer, a lost or broken product is the problem of the shop',
        'Stock, invoice and accounts change at the date of the transfer, not at the click',
        'A return gives ownership back only once the product has been checked',
        'Each step is written down, so a crash resumes where it stopped',
      ],
    },
    {
      id: 'address',
      icon: 'i-lucide-map-pin-house',
      name: 'Addresses and eligibility',
      where: 'An internet offer',
      role: '',
      ask: 'Which offers can this home get?',
      text: 'Customers type addresses as they speak. Choose one, and watch the site find the real place, then ask four networks at the same time.',
      lesson: 'One clean address, then every network asked at once. The first offers appear before the slowest answer.',
      points: [
        'One address, written one way',
        'A network that does not answer never blocks the others',
        'The offers match the exact home, not the city',
      ],
    },
    {
      id: 'chain',
      icon: 'i-lucide-waypoints',
      name: 'Blockchain',
      where: 'Massa Labs',
      role: 'massa',
      ask: 'Alice sends 25 coins to Bob. Who checks, without a bank?',
      text: 'Sign the transaction and send it. Then try to change the amount on the way.',
      lesson: 'Nobody has to be trusted. Anyone can check the signature, and one changed digit breaks it.',
      points: [
        'The signature is real: your browser makes the key and checks it',
        'Each block holds the fingerprint of the one before',
        'Thousands of machines keep the same list, with no owner',
      ],
    },
  ],
  price: {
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
  },
  chain: {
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
  },
  address: {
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
  },
  payment: {
    actors: [
      { icon: 'i-lucide-smartphone', name: 'You' },
      { icon: 'i-lucide-router', name: 'Internet provider' },
      { icon: 'i-lucide-shield-check', name: 'Payment service' },
      { icon: 'i-lucide-landmark', name: 'Your bank' },
    ],
    facts: [
      { name: 'Payment', start: 'None' },
      { name: 'Your account', start: '€0.00' },
      { name: 'Subscription', start: 'Chosen' },
    ],
    cases: [
      {
        name: 'You subscribe',
        icon: 'i-lucide-pen-line',
        steps: [
          [
            0,
            1,
            'You choose the €29.90 a month offer',
            'The provider creates the payment with a unique key: sub_7F3A.',
            'wait',
            { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] },
          ],
          [
            0,
            2,
            'You type your card on the secure page',
            'The number goes to the payment service. The provider never sees it.',
          ],
          [
            2,
            3,
            'Is it really you, and do you agree to pay each month?',
            'Your bank asks you to approve on your phone, once, for the whole subscription.',
            'wait',
            { 0: ['To approve', 'wait'] },
          ],
          [
            3,
            2,
            'Approved: €29.90, and the next months',
            'Your agreement gets a reference. The next payments will quote it.',
            'ok',
            { 0: ['Paid', 'ok'], 1: ['-€29.90', 'ok'] },
          ],
          [
            2,
            1,
            'Signed message: paid, and a token for this card',
            'The token is useless anywhere else. It is all the provider keeps.',
            'ok',
            { 2: ['Active', 'ok'] },
          ],
          [1, 0, 'Your line opens', 'The contract, the invoice and the payment share one reference.', 'ok'],
        ],
      },
      {
        name: 'Every month',
        icon: 'i-lucide-calendar-sync',
        steps: [
          [
            1,
            1,
            'The invoice of March is ready: €29.90',
            'One key per invoice: sub_7F3A, March. It can only be paid once.',
            'wait',
            { 0: ['March: to take', 'wait'], 2: ['Active', 'ok'] },
          ],
          [1, 2, 'Take €29.90 with the token', 'You are not there, and nobody asks for the card again.', 'wait'],
          [2, 3, '€29.90, with your first agreement', 'The bank finds the agreement you gave the first day.', 'wait'],
          [3, 2, 'Accepted', 'No screen, no code to type.', 'ok', { 0: ['March: paid', 'ok'], 1: ['-€29.90', 'ok'] }],
          [2, 1, 'Signed message: March is paid', 'The invoice is closed, and your line goes on.', 'ok'],
          [
            1,
            2,
            'In the evening, both compare their lists',
            'A payment that is on one side only is found the same day.',
            'ok',
          ],
        ],
      },
      {
        name: 'The card has expired',
        icon: 'i-lucide-credit-card',
        steps: [
          [
            1,
            2,
            'Take €29.90 for April',
            'The same token as each month.',
            'wait',
            { 0: ['April: to take', 'wait'], 2: ['Active', 'ok'] },
          ],
          [3, 2, 'Refused: the card has expired', 'Nothing is taken.', 'bad', { 0: ['April: refused', 'bad'] }],
          [
            1,
            1,
            'Your line stays open',
            'A refused card is not a customer who leaves. A date is set for the next try.',
            'wait',
            { 2: ['Active, card to change', 'wait'] },
          ],
          [1, 0, 'Your card has expired: change it here', 'A clear message, with a link to the secure page.', 'wait'],
          [0, 2, 'You give the new card', 'Your bank asks you to approve again: new card, new agreement.', 'ok'],
          [
            2,
            1,
            'Signed message: April is paid',
            'Once. The refusal stays in the log.',
            'ok',
            { 0: ['April: paid', 'ok'], 1: ['-€29.90', 'ok'], 2: ['Active', 'ok'] },
          ],
        ],
      },
      {
        name: 'You click twice',
        icon: 'i-lucide-mouse-pointer-click',
        steps: [
          [
            0,
            1,
            'You click “Subscribe”',
            'The provider creates the payment with a unique key: sub_7F3A.',
            'wait',
            { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] },
          ],
          [1, 0, 'The answer is lost', 'The network drops. The page seems frozen.', 'bad'],
          [0, 1, 'You click again', 'The same order, so the same key: sub_7F3A.', 'wait'],
          [
            1,
            0,
            'This subscription already exists',
            'The provider gives back the first one. It does not open a second.',
            'ok',
          ],
          [
            3,
            2,
            'Approved: €29.90',
            'Once. Without the key, you would pay two subscriptions every month.',
            'ok',
            { 0: ['Paid once', 'ok'], 1: ['-€29.90', 'ok'] },
          ],
          [
            2,
            1,
            'Signed message: sub_7F3A is paid',
            'One line, one contract, one invoice.',
            'ok',
            { 2: ['Active', 'ok'] },
          ],
        ],
      },
      {
        name: 'You close the page',
        icon: 'i-lucide-wifi-off',
        steps: [
          [
            0,
            1,
            'You click “Subscribe”',
            'The provider creates the payment with a unique key: sub_7F3A.',
            'wait',
            { 0: ['Created', 'wait'], 2: ['Waiting', 'wait'] },
          ],
          [3, 2, 'Approved: €29.90', 'You approved on your phone.', 'ok', { 0: ['Paid', 'ok'], 1: ['-€29.90', 'ok'] }],
          [2, 0, 'Back to the provider', 'Your battery is dead. The page never opens.', 'bad'],
          [
            2,
            1,
            'Signed message: sub_7F3A is paid',
            'The payment service talks to the provider directly, and tries again until it gets an answer.',
            'ok',
            { 2: ['Active', 'ok'] },
          ],
          [1, 0, 'Your contract arrives by email', 'The subscription never depended on your browser.', 'ok'],
        ],
      },
      {
        name: 'At the fuel station',
        icon: 'i-lucide-fuel',
        steps: [
          [
            0,
            1,
            'You choose pump 4 in the app',
            'The station keeps this pump for you.',
            'wait',
            { 0: ['Created', 'wait'], 2: ['Pump 4 kept', 'wait'] },
          ],
          [
            2,
            3,
            'Hold up to €120.00',
            'Nobody knows the final price yet, so a maximum is reserved.',
            'wait',
            { 0: ['To approve', 'wait'] },
          ],
          [
            3,
            2,
            'Approved: €120.00 is held',
            'Held, not taken.',
            'ok',
            { 0: ['Authorised', 'ok'], 1: ['€120.00 held', 'wait'] },
          ],
          [2, 1, 'Signed message: open pump 4', 'No signature, no fuel.', 'ok', { 2: ['Pump 4 open', 'ok'] }],
          [1, 2, 'You took €54.30 of fuel', 'The pump sends the real amount.', 'wait', { 2: ['Pump 4 closed', 'ok'] }],
          [
            2,
            3,
            'Take €54.30, free the rest',
            'The other €65.70 can be spent again.',
            'ok',
            { 0: ['Captured', 'ok'], 1: ['-€54.30', 'ok'] },
          ],
        ],
      },
    ],
  } as Story,
  order: {
    actors: [
      { icon: 'i-lucide-user-round', name: 'Customer' },
      { icon: 'i-lucide-workflow', name: 'Execution' },
      { icon: 'i-lucide-landmark', name: 'Bank' },
      { icon: 'i-lucide-warehouse', name: 'Stock' },
      { icon: 'i-lucide-truck', name: 'Transport' },
    ],
    facts: [
      { name: 'Money', start: 'Nothing' },
      { name: 'Stock', start: '12 on the shelf' },
      { name: 'Parcel', start: 'None' },
      { name: 'Owner', start: 'The shop' },
    ],
    cases: [
      {
        name: 'On the web',
        icon: 'i-lucide-globe',
        steps: [
          [0, 1, 'Order W-10482: a drill at €89', 'It is written down before anything else happens.', 'wait'],
          [
            1,
            2,
            'Reserve €89 on the card',
            'An authorisation: the money is held, not taken.',
            'wait',
            { 0: ['€89 held', 'wait'] },
          ],
          [
            1,
            3,
            'Keep one drill for this order',
            'Nobody else can buy that one now.',
            'wait',
            { 1: ['1 reserved, 11 free', 'wait'] },
          ],
          [
            3,
            1,
            'Picked, scanned, packed',
            'The scan proves that the right product is in the box.',
            'ok',
            { 1: ['1 packed, 11 free', 'ok'] },
          ],
          [
            1,
            4,
            'Create the shipment',
            'A label, a tracking number: TRK-0042-FAKE.',
            'wait',
            { 2: ['Label created', 'wait'] },
          ],
          [
            4,
            1,
            'The carrier has the parcel',
            'It left the warehouse, and still belongs to the shop. Lost on the road, the shop sends another one.',
            'ok',
            { 1: ['11 on the shelf', 'ok'], 2: ['On its way', 'ok'] },
          ],
          [1, 2, 'Capture the €89', 'Now, and not before: the goods have left.', 'ok', { 0: ['€89 captured', 'ok'] }],
          [
            4,
            0,
            'Delivered and signed: the drill is yours',
            'The transfer of ownership, with its proof and its date. Here it is the delivery: the terms of sale decide.',
            'ok',
            { 2: ['Delivered', 'ok'], 3: ['The customer', 'ok'] },
          ],
        ],
      },
      {
        name: 'At the till',
        icon: 'i-lucide-store',
        steps: [
          [0, 1, 'The drill is scanned at the till', 'The customer already has it in hand.', 'wait'],
          [1, 2, 'Pay €89', 'Authorised and captured in one go: no need to wait.', 'ok', { 0: ['€89 captured', 'ok'] }],
          [
            1,
            0,
            'Receipt: the drill is yours',
            'Paid and taken at the same moment: the transfer is immediate, and the receipt is the proof.',
            'ok',
            { 3: ['The customer', 'ok'] },
          ],
          [
            1,
            3,
            'One less on the shelf',
            'The web shop sees it at once, and does not sell a drill that is gone.',
            'ok',
            { 1: ['11 on the shelf', 'ok'], 2: ['Not needed', 'ok'] },
          ],
        ],
      },
      {
        name: 'You send it back',
        icon: 'i-lucide-undo-2',
        steps: [
          [
            0,
            1,
            'You ask to return the drill',
            'It is yours: you signed for it. The request changes nothing yet.',
            'wait',
            {
              0: ['€89 captured', 'ok'],
              1: ['11 on the shelf', 'ok'],
              2: ['Delivered', 'ok'],
              3: ['The customer', 'ok'],
            },
          ],
          [
            1,
            4,
            'Create a return label',
            'Tied to the order, so that the parcel can be recognised.',
            'wait',
            { 2: ['Return label', 'wait'] },
          ],
          [
            4,
            3,
            'The parcel is back',
            'Received, not accepted. It cannot be sold again yet.',
            'wait',
            { 2: ['Received', 'wait'], 1: ['11, and 1 to check', 'wait'] },
          ],
          [
            3,
            1,
            'Checked: complete, not used',
            'Only now does ownership go back, with a date and the name of the control.',
            'ok',
            { 3: ['The shop', 'ok'] },
          ],
          [1, 2, 'Refund €89', 'The refund quotes the first payment.', 'ok', { 0: ['€89 refunded', 'ok'] }],
          [
            1,
            3,
            'Back on the shelf',
            'The drill can be sold again: the shop owns it.',
            'ok',
            { 1: ['12 on the shelf', 'ok'] },
          ],
        ],
      },
      {
        name: 'One item is missing',
        icon: 'i-lucide-package-x',
        steps: [
          [0, 1, 'Order W-10483: a drill at €89, screws at €12', 'Two items, one payment.', 'wait'],
          [1, 2, 'Reserve €101 on the card', 'The money is held, not taken.', 'wait', { 0: ['€101 held', 'wait'] }],
          [
            3,
            1,
            'The screws are not on the shelf',
            'The system said 1, the shelf says 0. It happens every day.',
            'bad',
            { 1: ['Drill packed, screws missing', 'bad'] },
          ],
          [1, 0, 'We send the drill, and cancel the screws', 'The customer knows before the parcel leaves.', 'wait'],
          [
            1,
            4,
            'Ship the drill alone',
            'The shipment holds what is really in the box.',
            'ok',
            { 2: ['On its way', 'ok'] },
          ],
          [
            1,
            2,
            'Capture €89, free €12',
            'Only what was sent is paid. No refund to wait for.',
            'ok',
            { 0: ['€89 captured, €12 freed', 'ok'] },
          ],
          [
            4,
            0,
            'Delivered: the drill is yours',
            'The screws were never sold.',
            'ok',
            { 2: ['Delivered', 'ok'], 3: ['Drill: the customer', 'ok'] },
          ],
        ],
      },
    ],
  } as Story,
}
const fr: typeof en = {
  note: 'Des modèles simplifiés, avec des chiffres et des adresses inventés.',
  role: 'Lire cette mission',
  real: 'Dans un vrai système',
  play: 'Lancer',
  pause: 'Pause',
  again: 'Revoir',
  steps: 'Étapes',
  list: [
    {
      id: 'price',
      icon: 'i-lucide-tags',
      name: 'Prix et profits',
      where: 'Un magasin',
      role: '',
      ask: 'Une perceuse à 89 €. Faut-il changer son prix ?',
      text: 'Bougez le prix, et voyez tout de suite ce que le magasin gagne ou perd chaque mois.',
      lesson: 'Le meilleur prix est rarement le plus haut. Une simulation le montre avant les clients.',
      points: [
        'Les clients réagissent à un prix, et les autres magasins aussi',
        'Un petit changement sur un produit, un grand sur des milliers',
        "Une simulation coûte moins cher qu'une erreur",
      ],
    },
    {
      id: 'payment',
      icon: 'i-lucide-credit-card',
      name: 'Paiements',
      where: 'Un abonnement',
      role: '',
      ask: 'Un abonnement internet, payé par carte chaque mois. Que peut-il arriver ?',
      text: 'Vous donnez votre carte une fois. Suivez le premier paiement, puis les mois suivants, puis ce qui arrive dans la vraie vie.',
      lesson:
        'Le fournisseur ne voit jamais la carte, ne croit jamais le navigateur, et ne débite jamais deux fois le même mois.',
      points: [
        'Une clé par facture : dix essais, un seul paiement',
        'La banque répond au fournisseur en direct, par un message signé',
        'Les factures et les paiements sont comparés, pour trouver ce qui manque',
      ],
    },
    {
      id: 'order',
      icon: 'i-lucide-package-check',
      name: 'Commandes',
      where: 'Exécution de commandes',
      role: '',
      ask: 'Quand la perceuse devient-elle la vôtre ?',
      text: "Pas au clic, et pas toujours au paiement. Suivez le propriétaire, sur le web, en caisse, et quand on change d'avis.",
      lesson:
        "Payer, ce n'est pas encore posséder. Le transfert de propriété a des règles strictes : un seul moment, une preuve, une date, la même pour tous.",
      points: [
        "Avant le transfert, un produit perdu ou cassé reste l'affaire du magasin",
        'Le stock, la facture et la comptabilité changent à la date du transfert, pas au clic',
        'Un retour rend la propriété seulement quand le produit a été contrôlé',
        "Chaque étape est écrite : après une panne, on reprend où on s'était arrêté",
      ],
    },
    {
      id: 'address',
      icon: 'i-lucide-map-pin-house',
      name: 'Adresses et éligibilité',
      where: 'Une offre internet',
      role: '',
      ask: 'Quelles offres pour ce logement ?',
      text: 'Les clients écrivent leur adresse comme ils parlent. Choisissez-en une, et regardez le site retrouver le vrai lieu, puis interroger quatre réseaux en même temps.',
      lesson:
        'Une adresse propre, puis tous les réseaux interrogés en même temps. Les premières offres arrivent avant la réponse la plus lente.',
      points: [
        "Une adresse, écrite d'une seule façon",
        'Un réseau qui ne répond pas ne bloque jamais les autres',
        'Les offres correspondent au logement exact, pas à la ville',
      ],
    },
    {
      id: 'chain',
      icon: 'i-lucide-waypoints',
      name: 'Blockchain',
      where: 'Massa Labs',
      role: 'massa',
      ask: 'Alice envoie 25 jetons à Bob. Qui vérifie, sans banque ?',
      text: 'Signez la transaction et envoyez-la. Puis essayez de changer le montant en route.',
      lesson:
        "Personne n'a besoin de faire confiance. Chacun peut vérifier la signature, et un seul chiffre changé la casse.",
      points: [
        'La signature est vraie : votre navigateur crée la clé et la vérifie',
        "Chaque bloc contient l'empreinte du bloc précédent",
        'Des milliers de machines gardent la même liste, sans propriétaire',
      ],
    },
  ],
  price: {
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
  },
  chain: {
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
  },
  address: {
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
  },
  payment: {
    actors: [
      { icon: 'i-lucide-smartphone', name: 'Vous' },
      { icon: 'i-lucide-router', name: "Fournisseur d'accès" },
      { icon: 'i-lucide-shield-check', name: 'Service de paiement' },
      { icon: 'i-lucide-landmark', name: 'Votre banque' },
    ],
    facts: [
      { name: 'Paiement', start: 'Aucun' },
      { name: 'Votre compte', start: '0,00 €' },
      { name: 'Abonnement', start: 'Choisi' },
    ],
    cases: [
      {
        name: 'Vous vous abonnez',
        icon: 'i-lucide-pen-line',
        steps: [
          [
            0,
            1,
            "Vous choisissez l'offre à 29,90 € par mois",
            'Le fournisseur crée le paiement avec une clé unique : sub_7F3A.',
            'wait',
            { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] },
          ],
          [
            0,
            2,
            'Vous tapez votre carte sur la page sécurisée',
            'Le numéro va au service de paiement. Le fournisseur ne le voit jamais.',
          ],
          [
            2,
            3,
            "Est-ce bien vous, et d'accord pour payer chaque mois ?",
            "Votre banque vous demande de valider sur votre téléphone, une fois, pour tout l'abonnement.",
            'wait',
            { 0: ['À valider', 'wait'] },
          ],
          [
            3,
            2,
            'Accepté : 29,90 €, et les mois suivants',
            'Votre accord reçoit une référence. Les prochains paiements la citeront.',
            'ok',
            { 0: ['Payé', 'ok'], 1: ['-29,90 €', 'ok'] },
          ],
          [
            2,
            1,
            'Message signé : payé, et un jeton pour cette carte',
            "Le jeton ne sert à rien ailleurs. C'est tout ce que le fournisseur garde.",
            'ok',
            { 2: ['Actif', 'ok'] },
          ],
          [1, 0, "Votre ligne s'ouvre", 'Le contrat, la facture et le paiement partagent une référence.', 'ok'],
        ],
      },
      {
        name: 'Chaque mois',
        icon: 'i-lucide-calendar-sync',
        steps: [
          [
            1,
            1,
            'La facture de mars est prête : 29,90 €',
            "Une clé par facture : sub_7F3A, mars. Elle ne peut être payée qu'une fois.",
            'wait',
            { 0: ['Mars : à prélever', 'wait'], 2: ['Actif', 'ok'] },
          ],
          [1, 2, 'Prendre 29,90 € avec le jeton', "Vous n'êtes pas là, et personne ne redemande la carte.", 'wait'],
          [2, 3, '29,90 €, avec votre premier accord', "La banque retrouve l'accord donné le premier jour.", 'wait'],
          [
            3,
            2,
            'Accepté',
            "Pas d'écran, pas de code à taper.",
            'ok',
            { 0: ['Mars : payé', 'ok'], 1: ['-29,90 €', 'ok'] },
          ],
          [2, 1, 'Message signé : mars est payé', 'La facture est soldée, et votre ligne continue.', 'ok'],
          [
            1,
            2,
            'Le soir, les deux comparent leurs listes',
            "Un paiement présent d'un seul côté est trouvé le jour même.",
            'ok',
          ],
        ],
      },
      {
        name: 'La carte a expiré',
        icon: 'i-lucide-credit-card',
        steps: [
          [
            1,
            2,
            'Prendre 29,90 € pour avril',
            'Le même jeton que chaque mois.',
            'wait',
            { 0: ['Avril : à prélever', 'wait'], 2: ['Actif', 'ok'] },
          ],
          [3, 2, 'Refusé : la carte a expiré', "Rien n'est pris.", 'bad', { 0: ['Avril : refusé', 'bad'] }],
          [
            1,
            1,
            'Votre ligne reste ouverte',
            "Une carte refusée n'est pas un client qui part. Une date est fixée pour le prochain essai.",
            'wait',
            { 2: ['Actif, carte à changer', 'wait'] },
          ],
          [
            1,
            0,
            'Votre carte a expiré : changez-la ici',
            'Un message clair, avec un lien vers la page sécurisée.',
            'wait',
          ],
          [
            0,
            2,
            'Vous donnez la nouvelle carte',
            'Votre banque vous demande de valider : nouvelle carte, nouvel accord.',
            'ok',
          ],
          [
            2,
            1,
            'Message signé : avril est payé',
            'Une seule fois. Le refus reste dans le journal.',
            'ok',
            { 0: ['Avril : payé', 'ok'], 1: ['-29,90 €', 'ok'], 2: ['Actif', 'ok'] },
          ],
        ],
      },
      {
        name: 'Vous cliquez deux fois',
        icon: 'i-lucide-mouse-pointer-click',
        steps: [
          [
            0,
            1,
            "Vous cliquez sur « S'abonner »",
            'Le fournisseur crée le paiement avec une clé unique : sub_7F3A.',
            'wait',
            { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] },
          ],
          [1, 0, 'La réponse se perd', 'Le réseau coupe. La page semble figée.', 'bad'],
          [0, 1, 'Vous recliquez', 'La même demande, donc la même clé : sub_7F3A.', 'wait'],
          [1, 0, 'Cet abonnement existe déjà', "Le fournisseur rend le premier. Il n'en ouvre pas un deuxième.", 'ok'],
          [
            3,
            2,
            'Accepté : 29,90 €',
            'Une seule fois. Sans la clé, vous paieriez deux abonnements chaque mois.',
            'ok',
            { 0: ['Payé une fois', 'ok'], 1: ['-29,90 €', 'ok'] },
          ],
          [
            2,
            1,
            'Message signé : sub_7F3A est payé',
            'Une ligne, un contrat, une facture.',
            'ok',
            { 2: ['Actif', 'ok'] },
          ],
        ],
      },
      {
        name: 'Vous fermez la page',
        icon: 'i-lucide-wifi-off',
        steps: [
          [
            0,
            1,
            "Vous cliquez sur « S'abonner »",
            'Le fournisseur crée le paiement avec une clé unique : sub_7F3A.',
            'wait',
            { 0: ['Créé', 'wait'], 2: ['En attente', 'wait'] },
          ],
          [
            3,
            2,
            'Accepté : 29,90 €',
            'Vous avez validé sur votre téléphone.',
            'ok',
            { 0: ['Payé', 'ok'], 1: ['-29,90 €', 'ok'] },
          ],
          [2, 0, 'Retour chez le fournisseur', "Plus de batterie. La page ne s'ouvre jamais.", 'bad'],
          [
            2,
            1,
            'Message signé : sub_7F3A est payé',
            "Le service de paiement parle au fournisseur en direct, et réessaie jusqu'à obtenir une réponse.",
            'ok',
            { 2: ['Actif', 'ok'] },
          ],
          [1, 0, 'Votre contrat arrive par email', "L'abonnement n'a jamais dépendu de votre navigateur.", 'ok'],
        ],
      },
      {
        name: 'À la station-service',
        icon: 'i-lucide-fuel',
        steps: [
          [
            0,
            1,
            "Vous choisissez la pompe 4 dans l'application",
            'La station vous garde cette pompe.',
            'wait',
            { 0: ['Créé', 'wait'], 2: ['Pompe 4 gardée', 'wait'] },
          ],
          [
            2,
            3,
            "Réserver jusqu'à 120,00 €",
            'Personne ne connaît encore le prix final : on réserve un maximum.',
            'wait',
            { 0: ['À valider', 'wait'] },
          ],
          [
            3,
            2,
            'Accepté : 120,00 € sont réservés',
            'Réservés, pas pris.',
            'ok',
            { 0: ['Autorisé', 'ok'], 1: ['120,00 € réservés', 'wait'] },
          ],
          [
            2,
            1,
            'Message signé : ouvrir la pompe 4',
            'Pas de signature, pas de carburant.',
            'ok',
            { 2: ['Pompe 4 ouverte', 'ok'] },
          ],
          [
            1,
            2,
            'Vous avez pris 54,30 € de carburant',
            'La pompe envoie le montant réel.',
            'wait',
            { 2: ['Pompe 4 fermée', 'ok'] },
          ],
          [
            2,
            3,
            'Prendre 54,30 €, libérer le reste',
            'Les 65,70 € restants sont de nouveau disponibles.',
            'ok',
            { 0: ['Capturé', 'ok'], 1: ['-54,30 €', 'ok'] },
          ],
        ],
      },
    ],
  },
  order: {
    actors: [
      { icon: 'i-lucide-user-round', name: 'Client' },
      { icon: 'i-lucide-workflow', name: 'Exécution' },
      { icon: 'i-lucide-landmark', name: 'Banque' },
      { icon: 'i-lucide-warehouse', name: 'Stock' },
      { icon: 'i-lucide-truck', name: 'Transport' },
    ],
    facts: [
      { name: 'Argent', start: 'Rien' },
      { name: 'Stock', start: '12 en rayon' },
      { name: 'Colis', start: 'Aucun' },
      { name: 'Propriétaire', start: 'Le magasin' },
    ],
    cases: [
      {
        name: 'Sur le web',
        icon: 'i-lucide-globe',
        steps: [
          [0, 1, 'Commande W-10482 : une perceuse à 89 €', 'Elle est écrite avant toute autre chose.', 'wait'],
          [
            1,
            2,
            'Réserver 89 € sur la carte',
            "Une autorisation : l'argent est bloqué, pas pris.",
            'wait',
            { 0: ['89 € réservés', 'wait'] },
          ],
          [
            1,
            3,
            'Garder une perceuse pour cette commande',
            "Personne d'autre ne peut acheter celle-là.",
            'wait',
            { 1: ['1 réservée, 11 libres', 'wait'] },
          ],
          [
            3,
            1,
            'Prélevée, scannée, emballée',
            'Le scan prouve que le bon produit est dans la boîte.',
            'ok',
            { 1: ['1 emballée, 11 libres', 'ok'] },
          ],
          [
            1,
            4,
            "Créer l'envoi",
            'Une étiquette, un numéro de suivi : TRK-0042-FAKE.',
            'wait',
            { 2: ['Étiquette créée', 'wait'] },
          ],
          [
            4,
            1,
            'Le transporteur a le colis',
            "Il a quitté l'entrepôt, et il est toujours au magasin. Perdu en route, le magasin en renvoie un.",
            'ok',
            { 1: ['11 en rayon', 'ok'], 2: ['En route', 'ok'] },
          ],
          [
            1,
            2,
            'Capturer les 89 €',
            'Maintenant, et pas avant : la marchandise est partie.',
            'ok',
            { 0: ['89 € capturés', 'ok'] },
          ],
          [
            4,
            0,
            'Livrée et signée : la perceuse est à vous',
            "Le transfert de propriété, avec sa preuve et sa date. Ici, c'est la livraison : les conditions de vente le fixent.",
            'ok',
            { 2: ['Livré', 'ok'], 3: ['Le client', 'ok'] },
          ],
        ],
      },
      {
        name: 'En caisse',
        icon: 'i-lucide-store',
        steps: [
          [0, 1, 'La perceuse est scannée en caisse', "Le client l'a déjà en main.", 'wait'],
          [
            1,
            2,
            'Payer 89 €',
            "Autorisés et capturés d'un seul coup : rien à attendre.",
            'ok',
            { 0: ['89 € capturés', 'ok'] },
          ],
          [
            1,
            0,
            'Ticket : la perceuse est à vous',
            'Payée et emportée au même moment : le transfert est immédiat, et le ticket est la preuve.',
            'ok',
            { 3: ['Le client', 'ok'] },
          ],
          [
            1,
            3,
            'Une de moins en rayon',
            'Le site web le voit aussitôt, et ne vend pas une perceuse déjà partie.',
            'ok',
            { 1: ['11 en rayon', 'ok'], 2: ['Pas besoin', 'ok'] },
          ],
        ],
      },
      {
        name: 'Vous la renvoyez',
        icon: 'i-lucide-undo-2',
        steps: [
          [
            0,
            1,
            'Vous demandez à rendre la perceuse',
            'Elle est à vous : vous avez signé. La demande ne change encore rien.',
            'wait',
            { 0: ['89 € capturés', 'ok'], 1: ['11 en rayon', 'ok'], 2: ['Livré', 'ok'], 3: ['Le client', 'ok'] },
          ],
          [
            1,
            4,
            'Créer une étiquette de retour',
            'Liée à la commande, pour reconnaître le colis.',
            'wait',
            { 2: ['Étiquette retour', 'wait'] },
          ],
          [
            4,
            3,
            'Le colis est revenu',
            'Reçu, pas accepté. Il ne peut pas encore être revendu.',
            'wait',
            { 2: ['Reçu', 'wait'], 1: ['11, et 1 à contrôler', 'wait'] },
          ],
          [
            3,
            1,
            'Contrôlée : complète, non utilisée',
            "C'est seulement maintenant que la propriété revient, avec une date et le nom du contrôle.",
            'ok',
            { 3: ['Le magasin', 'ok'] },
          ],
          [
            1,
            2,
            'Rembourser 89 €',
            'Le remboursement cite le premier paiement.',
            'ok',
            { 0: ['89 € remboursés', 'ok'] },
          ],
          [
            1,
            3,
            'Remise en rayon',
            'La perceuse peut être revendue : elle est au magasin.',
            'ok',
            { 1: ['12 en rayon', 'ok'] },
          ],
        ],
      },
      {
        name: 'Il manque un article',
        icon: 'i-lucide-package-x',
        steps: [
          [0, 1, 'Commande W-10483 : une perceuse à 89 €, des vis à 12 €', 'Deux articles, un paiement.', 'wait'],
          [
            1,
            2,
            'Réserver 101 € sur la carte',
            "L'argent est bloqué, pas pris.",
            'wait',
            { 0: ['101 € réservés', 'wait'] },
          ],
          [
            3,
            1,
            'Les vis ne sont pas en rayon',
            'Le système disait 1, le rayon dit 0. Ça arrive tous les jours.',
            'bad',
            { 1: ['Perceuse prête, vis absentes', 'bad'] },
          ],
          [1, 0, 'On envoie la perceuse, on annule les vis', 'Le client le sait avant le départ du colis.', 'wait'],
          [
            1,
            4,
            'Expédier la perceuse seule',
            "L'envoi contient ce qui est vraiment dans la boîte.",
            'ok',
            { 2: ['En route', 'ok'] },
          ],
          [
            1,
            2,
            'Capturer 89 €, libérer 12 €',
            'Seul ce qui part est payé. Pas de remboursement à attendre.',
            'ok',
            { 0: ['89 € capturés, 12 € libérés', 'ok'] },
          ],
          [
            4,
            0,
            'Livrée : la perceuse est à vous',
            "Les vis n'ont jamais été vendues.",
            'ok',
            { 2: ['Livré', 'ok'], 3: ['Perceuse : le client', 'ok'] },
          ],
        ],
      },
    ],
  },
}
export const labs: Record<Lang, typeof en> = { en, fr }

type Part = 'number' | 'street' | 'place' | 'zip' | 'city'
export type Net = 'box' | 'fibre' | 'radio' | 'satellite'
/** Three addresses as people type them, what they mean, and the speed each network can sell there, in Mb/s. All made up. */
export const homes: {
  typed: string
  ref: string
  sure: number
  parts: { kind: Part; value: string; fixed?: boolean }[]
  speed: Partial<Record<Net, number>>
}[] = [
  {
    typed: '12 b r de la gare 59000 lile',
    ref: '59350_EX12_00012_bis',
    sure: 96,
    parts: [
      { kind: 'number', value: '12 bis', fixed: true },
      { kind: 'street', value: 'Rue de la Gare', fixed: true },
      { kind: 'zip', value: '59000' },
      { kind: 'city', value: 'Lille', fixed: true },
    ],
    speed: { box: 150, fibre: 1000, satellite: 100 },
  },
  {
    typed: 'le bout du monde, chez martin, 29 plouneour',
    ref: '29203_EX07_00001',
    sure: 78,
    parts: [
      { kind: 'place', value: 'Le Bout du Monde' },
      { kind: 'zip', value: '29190', fixed: true },
      { kind: 'city', value: 'Plounéour-Ménez', fixed: true },
    ],
    speed: { radio: 30, satellite: 100 },
  },
  {
    typed: 'Av du parc 3 bat B apt 14 - LYON 69',
    ref: '69383_EX31_00003',
    sure: 91,
    parts: [
      { kind: 'number', value: '3', fixed: true },
      { kind: 'street', value: 'Avenue du Parc', fixed: true },
      { kind: 'zip', value: '69003', fixed: true },
      { kind: 'city', value: 'Lyon' },
    ],
    speed: { box: 200, fibre: 2000, radio: 50, satellite: 100 },
  },
]
/** When each network answers, in seconds. A network that is down is cut at the limit. */
export const ANSWERS: Record<Net, number> = { box: 0.35, fibre: 0.6, radio: 0.9, satellite: 1.3 }
export const CUT = 2
export const answerAt = (net: Net, down: boolean) => (down && net === 'radio' ? CUT : ANSWERS[net])
/** The first moment an offer is on the screen. */
export function firstOffer(home: number, down: boolean, wait: boolean) {
  const nets = Object.keys(ANSWERS) as Net[]
  const able = nets.filter((net) => homes[home]!.speed[net] && !(down && net === 'radio'))
  return Math[wait ? 'max' : 'min'](...(wait ? nets : able).map((net) => answerAt(net, down)))
}

/** Sales and profit of one month at one price: each euro more loses a share of the customers, faster when a rival is cheaper. */
export function sell(price: number, cost: number, rival = false) {
  const volume = Math.round(
    420 * Math.exp(-(price - 89) / 30) * (rival && price > 79 ? Math.exp(-(price - 79) / 22) : 1),
  )
  return { volume, profit: Math.round((price - cost) * volume) }
}

export interface Machine {
  x: number
  y: number
  near: number[]
}
/** The same network for everyone: each machine knows its closest neighbours. */
export function createNetwork(count = 34): Machine[] {
  const machines: Machine[] = Array.from({ length: count }, (_, i) => {
    const turn = i * 2.39996
    const far = Math.sqrt((i + 0.5) / count)
    return { x: 300 + Math.cos(turn) * far * 270, y: 170 + Math.sin(turn) * far * 145, near: [] }
  })
  machines.forEach((one, i) => {
    const closest = machines
      .map((other, j) => ({ j, far: Math.hypot(one.x - other.x, one.y - other.y) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.far - b.far)
      .slice(0, 3)
    for (const { j } of closest) {
      if (!one.near.includes(j)) one.near.push(j)
      if (!machines[j]!.near.includes(i)) machines[j]!.near.push(i)
    }
  })
  return machines
}
/** The machines a message reaches at each hop. */
export function spread(network: Machine[], from: number) {
  const seen = new Set([from])
  const hops = [[from]]
  for (let last = hops[0]!; last.length; last = hops.at(-1)!) {
    const next = [...new Set(last.flatMap((i) => network[i]!.near))].filter((i) => !seen.has(i))
    next.forEach((i) => seen.add(i))
    hops.push(next)
  }
  return hops.slice(0, -1)
}
