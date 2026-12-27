// The words of components that only one page uses. Kept apart, so that the home page does not load them.
import type { Lang } from './site.ts'

/** One tool call of the MCP example. `ask` stops for a person, `bad` shows what went wrong. */
interface Call { tool: string, input: string, result: string, ask?: string, bad?: boolean }

const en = {
  mcp: {
    request: 'Order 1042 arrived late. Refund it.', tools: 'What the agent can call', approve: 'Approve the refund', decline: 'Decline',
    yes: 'Refunded. The approval is recorded with your name.', no: 'Declined. No money moved, and the agent knows why it stopped.',
    note: 'An example with made-up data. The orange box is yours to answer.',
    task: {
      tab: 'Designed for the task', tools: ['find_order', 'propose_refund'], sum: 'Two calls. A person decided before any money moved.',
      calls: [
        { tool: 'find_order', input: 'order: 1042', result: 'Delivered 6 days late. Paid €59.00. Can be refunded until 8 January.' },
        { tool: 'propose_refund', input: 'order: 1042, reason: "late"', result: 'Waiting for a person.', ask: 'Refund €59.00 to the card used for order 1042?' },
      ] as Call[],
    },
    api: {
      tab: 'API copied as it is', tools: ['get_order', 'list_orders', 'update_order', 'get_shipment', 'list_shipments', 'list_payments', 'get_customer', 'create_refund'], sum: 'Five calls, one error, one guess. Nobody was asked.',
      calls: [
        { tool: 'get_order', input: 'id: 1042', result: '86 fields. Among them: status 3, with no explanation.' },
        { tool: 'get_shipment', input: 'order_id: 1042', result: 'Error 400: bad request.', bad: true },
        { tool: 'list_shipments', input: '', result: '50 shipments on this page. The right one is on the second page.' },
        { tool: 'list_payments', input: 'order_id: 1042', result: 'Two payments. The agent guesses which one to refund.' },
        { tool: 'create_refund', input: 'payment: "P-2", amount: 5900', result: 'Done. The money has left, and nobody checked.', bad: true },
      ] as Call[],
    },
  },
  mind: {
    label: 'What do you need?', go: 'Light it up', hint: 'Drag to turn, pinch or use + to zoom. Pick a neuron, or write what you need.', areas: 'Parts of the brain', tools: 'Tools', again: 'Clear',
    ideas: ['Deliver value without stopping the business', 'Mentor developers in an agile team', 'MCP agents my team can trust'],
    lobes: { code: 'Languages and frameworks', data: 'Data and messages', platform: 'Platforms and operations', agents: 'Agents and AI', value: 'Value delivered', people: 'People', agile: 'Agility and delivery' },
    about: { value: 'Start from what should change for the customer, ship it, and check that it works.', people: 'A good team ends up not needing its lead for everything.', agile: 'Small steps, short feedback, written specifications, and releases that need no hand.', agents: 'Agents carry the work. People keep the need and the rules.', code: 'The language follows the problem, and the team that will maintain it.', data: 'Data that arrives once, in order, and that can be found again.', platform: 'What happens after the release counts as much as the release.' }, neurons: 'neurons light up', none: 'No neuron answers these words. Name a technology or a strength.',
    missing: 'Not on this site', contact: 'Prepare a message about this need', all: 'Every neuron, as a list', roles: 'Roles, in order', source: 'Each link comes from a role published on this site. The year is the first use, in a role or on a project.',
  },
  team: {
    title: 'Agents are fast. Three safeguards make them reliable',
    alt: 'Five agents send changes to production through three safeguards. Circles are sound changes, squares are faults.',
    agents: 'Agents', agentsText: 'They write fast, and make mistakes', production: 'Production', shipped: 'sound', broken: 'faulty',
    gates: [{ name: 'Clear tools', text: 'Fewer mistakes to begin with' }, { name: 'Tests', text: 'Faults go back to the agent' }, { name: 'A person', text: 'Decides what ships' }],
    all: 'With the three safeguards, almost no fault reaches production. Switch one off.',
    missing: ['Without clear tools, agents make more mistakes, and the tests work harder.', 'Without tests, a person has to find every fault alone.', 'Without a person, what the tests miss goes straight to your users.'],
    two: 'One safeguard cannot hold everything. Faults get through.', none: 'Nothing stops a fault now. Speed alone only ships mistakes sooner.',
    note: 'A simulation with made-up rates. Putting these safeguards in place is my job.',
  },
  journey: {
    title: 'Roll through my career', text: 'From a fiber provider to a team of agents. Collect what each step taught, and open the last gate.',
    play: 'Play', watch: 'Just watch', start: 'Start', next: 'Next', open: 'Open the gate', skills: 'strengths', helpers: '3 agents joined you', more: 'Read about this role', stops: 'Stops of the journey',
    help: 'Game: arrow keys to roll, space to jump. The same content is in the list of roles on the Journey page.', keys: 'Arrow keys to roll, space to jump. Or drag.', touch: 'Drag to roll.',
    gateTitle: 'The agents wait for you', gateText: 'They collected the work. Opening the gate is a decision, so it stays with a person.',
    doneTitle: 'The next stop could be yours', doneText: 'I listen first. Then we find the simplest thing that helps your customers. Shall we talk about it?', face: 'Touch Symbiose', call: 'Write to Moncef', me: 'Contact me', pokes: { eyes: 'Hey, my eyes!', mouth: 'Yes, I talk a lot.', top: 'That feels nice.', side: 'Again?', hands: 'Hello, I am Symbiose! Shall we build something?' }, sky: ['Shall we build', 'it together?'], encore: 'More fireworks', none: 'Your browser cannot draw this game. The roles are listed on the Journey page.',
  },
  library: {
    title: 'My library', text: 'The books I recommend. Open a subject, or walk around them in three dimensions.', hint: 'Drag to turn. Click a book.', all: 'All of them, as a list', subjects: 'Subjects', previous: 'Previous book', next: 'Next book',
    alt: (count: number) => `${count} books in three dimensions. The list below has the same books.`,
    view: 'How to look at the books', views: [{ label: 'Accordion', value: 'fold' }, { label: 'Bookcase', value: 'shelf' }, { label: 'Constellations', value: 'galaxy' }, { label: 'DNA', value: 'helix' }],
  },
  languages: [
    { code: 'fr', name: 'French', level: 'Native language', uses: ['Everyday work with teams and users', 'Half of this site'], to: '/fr/blog/', read: 'Read the articles in French' },
    { code: 'en', name: 'English', level: 'Upper intermediate', uses: ['Developer relations at Massa Labs', 'Articles, documentation and code'], to: '/blog/', read: 'Read the articles in English' },
  ] as { code: Lang, name: string, level: string, uses: string[], to: string, read: string }[],
  education: [
    { logo: 'lille', name: "Master's degree in computer science, E-Services", where: 'Université de Lille, with honours', when: '2017 to 2018' },
    { logo: 'littoral', name: "Bachelor's degree in computer science", where: "Université du Littoral Côte d'Opale, Calais", when: '2014 to 2015' },
    { logo: 'devfest-lille', name: 'DevFest Lille', where: 'Member of the talk selection committee', when: '2024' },
    { logo: 'axa', name: 'Kotlin talks inside companies', where: 'PremedIT and AXA', when: '2019' },
  ] as { logo: string, name: string, where: string, when: string }[],
}
const fr: typeof en = {
  mcp: {
    request: 'La commande 1042 est arrivée en retard. Rembourse-la.', tools: "Ce que l'agent peut appeler", approve: 'Approuver le remboursement', decline: 'Refuser',
    yes: "Remboursé. L'accord est enregistré à votre nom.", no: "Refusé. Aucun argent n'est parti, et l'agent sait pourquoi il s'est arrêté.",
    note: "Un exemple avec des données inventées. C'est à vous de répondre dans le cadre orange.",
    task: {
      tab: 'Conçu pour la tâche', tools: ['find_order', 'propose_refund'], sum: "Deux appels. Une personne a décidé avant que l'argent parte.",
      calls: [
        { tool: 'find_order', input: 'order: 1042', result: "Livrée avec 6 jours de retard. Payée 59,00 €. Remboursable jusqu'au 8 janvier." },
        { tool: 'propose_refund', input: 'order: 1042, reason: "late"', result: 'En attente d\'une personne.', ask: 'Rembourser 59,00 € sur la carte utilisée pour la commande 1042 ?' },
      ],
    },
    api: {
      tab: 'API recopiée', tools: ['get_order', 'list_orders', 'update_order', 'get_shipment', 'list_shipments', 'list_payments', 'get_customer', 'create_refund'], sum: "Cinq appels, une erreur, un choix au hasard. Personne n'a été consulté.",
      calls: [
        { tool: 'get_order', input: 'id: 1042', result: '86 champs. Parmi eux : statut 3, sans explication.' },
        { tool: 'get_shipment', input: 'order_id: 1042', result: 'Erreur 400 : requête invalide.', bad: true },
        { tool: 'list_shipments', input: '', result: '50 livraisons sur cette page. La bonne est sur la deuxième.' },
        { tool: 'list_payments', input: 'order_id: 1042', result: "Deux paiements. L'agent devine lequel rembourser." },
        { tool: 'create_refund', input: 'payment: "P-2", amount: 5900', result: "C'est fait. L'argent est parti, et personne n'a vérifié.", bad: true },
      ],
    },
  },
  mind: {
    label: 'De quoi avez-vous besoin ?', go: 'Allumer', hint: 'Glissez pour tourner, pincez ou utilisez + pour zoomer. Touchez un neurone, ou écrivez votre besoin.', areas: 'Parties du cerveau', tools: 'Outils', again: 'Effacer',
    ideas: ['Livrer de la valeur sans arrêter le métier', 'Accompagner des développeurs dans une équipe agile', 'Des agents MCP fiables pour mon équipe'],
    lobes: { code: 'Langages et frameworks', data: 'Données et messages', platform: 'Plateformes et exploitation', agents: 'Agents et IA', value: 'Valeur livrée', people: 'Humain', agile: 'Agilité et livraison' },
    about: { value: 'Partir de ce qui doit changer pour le client, le livrer, et vérifier que ça marche.', people: 'Une bonne équipe finit par ne plus avoir besoin de son lead pour tout.', agile: 'De petits pas, des retours rapides, des spécifications écrites et des livraisons sans intervention.', agents: 'Les agents portent le travail. Les personnes gardent le besoin et les règles.', code: 'Le langage suit le problème, et l\'équipe qui le maintiendra.', data: 'Des données qui arrivent une fois, dans l\'ordre, et qu\'on retrouve.', platform: 'Ce qui se passe après la livraison compte autant que la livraison.' }, neurons: 'neurones s\'allument', none: 'Aucun neurone ne répond à ces mots. Nommez une technologie ou une qualité.',
    missing: 'Absent de ce site', contact: 'Préparer un message sur ce besoin', all: 'Tous les neurones, en liste', roles: 'Les rôles, dans l\'ordre', source: 'Chaque lien vient d\'un rôle publié sur ce site. L\'année est celle du premier usage, en mission ou sur un projet.',
  },
  team: {
    title: 'Les agents vont vite. Trois garde-fous les rendent fiables',
    alt: 'Cinq agents envoient des changements en production à travers trois garde-fous. Les cercles sont des changements sains, les carrés des défauts.',
    agents: 'Agents', agentsText: 'Ils écrivent vite, et se trompent', production: 'Production', shipped: 'sains', broken: 'défectueux',
    gates: [{ name: 'Outils clairs', text: "Moins d'erreurs au départ" }, { name: 'Tests', text: "Les défauts reviennent à l'agent" }, { name: 'Une personne', text: 'Décide ce qui part' }],
    all: 'Avec les trois garde-fous, presque aucun défaut n\'arrive en production. Coupez-en un.',
    missing: ['Sans outils clairs, les agents se trompent plus, et les tests ont plus de travail.', 'Sans tests, une personne doit trouver chaque défaut seule.', 'Sans personne, ce que les tests ratent arrive directement chez vos utilisateurs.'],
    two: 'Un seul garde-fou ne peut pas tout retenir. Des défauts passent.', none: "Plus rien n'arrête un défaut. La vitesse seule livre les erreurs plus tôt.",
    note: 'Une simulation avec des taux inventés. Mettre ces garde-fous en place, c\'est mon métier.',
  },
  journey: {
    title: 'Parcourez ma carrière en roulant', text: "D'un fournisseur de fibre à une équipe d'agents. Ramassez ce que chaque étape a apporté, et ouvrez la dernière porte.",
    play: 'Jouer', watch: 'Regarder', start: 'Départ', next: 'Suite', open: 'Ouvrir la porte', skills: 'atouts', helpers: '3 agents vous ont rejoint', more: 'Lire ce rôle', stops: 'Étapes du parcours',
    help: 'Jeu : flèches pour rouler, espace pour sauter. Le même contenu est dans la liste des rôles de la page Parcours.', keys: 'Flèches pour rouler, espace pour sauter. Ou glissez.', touch: 'Glissez pour rouler.',
    gateTitle: 'Les agents vous attendent', gateText: "Ils ont ramassé le travail. Ouvrir la porte est une décision : elle revient à une personne.",
    doneTitle: "La prochaine étape, c'est peut-être vous", doneText: "J'écoute d'abord. Ensuite, on cherche ensemble le plus simple qui aide vos clients. On en parle ?", face: 'Toucher Symbiose', call: 'Écrire à Moncef', me: 'Me contacter', pokes: { eyes: 'Hé, mes yeux !', mouth: 'Oui, je parle beaucoup.', top: 'Ça fait du bien.', side: 'Encore ?', hands: 'Moi, c\'est Symbiose. On construit quelque chose ?' }, sky: ['On le construit', 'ensemble ?'], encore: "Encore un feu d'artifice", none: 'Votre navigateur ne peut pas afficher ce jeu. Les rôles sont listés sur la page Parcours.',
  },
  library: {
    title: 'Ma bibliothèque', text: 'Les livres que je recommande. Ouvrez un sujet, ou promenez-vous autour en trois dimensions.', hint: 'Glissez pour tourner. Cliquez sur un livre.', all: 'Tous les livres, en liste', subjects: 'Sujets', previous: 'Livre précédent', next: 'Livre suivant',
    alt: (count: number) => `${count} livres en trois dimensions. La liste en dessous contient les mêmes livres.`,
    view: 'Façon de voir les livres', views: [{ label: 'Accordéon', value: 'fold' }, { label: 'Bibliothèque', value: 'shelf' }, { label: 'Constellations', value: 'galaxy' }, { label: 'ADN', value: 'helix' }],
  },
  languages: [
    { code: 'fr', name: 'Français', level: 'Langue maternelle', uses: ['Le quotidien avec les équipes et les utilisateurs', 'La moitié de ce site'], to: '/fr/blog/', read: 'Lire les articles en français' },
    { code: 'en', name: 'Anglais', level: 'Intermédiaire supérieur', uses: ['Relations développeurs chez Massa Labs', 'Articles, documentation et code'], to: '/blog/', read: 'Lire les articles en anglais' },
  ],
  education: [
    { logo: 'lille', name: 'Master en informatique, E-Services', where: 'Université de Lille, mention bien', when: '2017 à 2018' },
    { logo: 'littoral', name: 'Licence en informatique', where: "Université du Littoral Côte d'Opale, Calais", when: '2014 à 2015' },
    { logo: 'devfest-lille', name: 'DevFest Lille', where: 'Membre du comité de sélection des conférences', when: '2024' },
    { logo: 'axa', name: 'Présentations de Kotlin en entreprise', where: 'PremedIT et AXA', when: '2019' },
  ],
}
export const pageText = { en, fr }

export const educationMarkdown = (lang: Lang) => pageText[lang].education.map((one) => `- **${one.name}**, ${one.where}, ${one.when}`).join('\n')
export const languagesMarkdown = (lang: Lang) => pageText[lang].languages.map((one) => `- **${one.name}**, ${one.level.toLowerCase()}: ${one.uses.join(', ').toLowerCase().replace('massa labs', 'Massa Labs')}`).join('\n')
