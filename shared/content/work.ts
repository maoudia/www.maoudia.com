// The page that sells the work: what a visitor gets, in few words. The page and its Markdown both come from here.
import { text } from './text.ts'
import { type Lang, site } from '../kernel/site.ts'

interface Service {
  icon: string
  name: string
  text: string
  get: string[]
  link?: { to: string; name: string }
}
interface Work {
  title: string
  text: string
  call: string
  see: string
  trust: string
  pickTitle: string
  pickText: string
  offersTitle: string
  offersText: string
  write: string
  offers: { art: 'audit' | 'mcp' | 'workshop'; name: string; text: string; list: Service[] }[]
  promisesTitle: string
  promises: { icon: string; name: string; text: string }[]
  endTitle: string
  endText: string
  mail: string
}
export const work: Record<Lang, Work> = {
  en: {
    title: 'You have a problem. Let us solve it.',
    text: 'A slow system, a product to launch, agents to put to work. For a few days or a few months, you talk directly to the person who does the work.',
    call: 'Tell me about it',
    see: 'See the services',
    trust: 'Nine years in production, for ADEO, Nordnet and Massa Labs',
    pickTitle: 'What is slowing you down?',
    pickText: 'Pick a sentence: you see what you get, before you write anything.',
    offersTitle: 'Three ways to help',
    offersText: 'Open a line to see what is in it.',
    write: 'Write about this',
    offers: [
      {
        art: 'audit',
        name: 'See clearly',
        text: 'A short audit. You leave with evidence, and a list sorted by effect and effort.',
        list: [
          {
            icon: 'i-lucide-drafting-compass',
            name: 'Architecture audit',
            text: 'For a system that slows everyone down, or that will soon carry more.',
            get: ['The system drawn as it is', 'What to change, what to keep'],
          },
          {
            icon: 'i-lucide-gauge',
            name: 'Performance, reliability and cost',
            text: 'For slow answers, incidents that come back, or a cloud bill that grows.',
            get: ['Measures from the browser to the database', 'What each part costs, and what can be switched off'],
          },
          {
            icon: 'i-lucide-shield-check',
            name: 'Security review',
            text: 'To know where a problem could come in. It is a review of design and code, not a penetration test.',
            get: ['Rights, secrets, dependencies and delivery', 'What an agent could be tricked into doing'],
            link: { to: 'blog/quantum-computers-and-agents/', name: 'Two demonstrations' },
          },
          {
            icon: 'i-lucide-scan-search',
            name: 'Readiness for agents',
            text: 'Agents try a few real tasks of your backlog, in one repository.',
            get: ['Where they succeed, where they fail, and why', 'What to fix first'],
          },
          {
            icon: 'i-lucide-scale',
            name: 'Technical due diligence',
            text: 'Before you buy, invest, or take over from a supplier.',
            get: ['The real state of the code and its risks, in plain words', 'What it will take to go on'],
          },
        ],
      },
      {
        art: 'mcp',
        name: 'Build',
        text: 'From the need to production, in your team, with the right share of AI.',
        list: [
          {
            icon: 'i-lucide-compass',
            name: 'Architecture and tech lead',
            text: 'One person who holds the technical side, until production and through the first incidents.',
            get: [
              'A solution designed with you, and written decisions',
              'Reviews, mentoring, tests, delivery and monitoring',
            ],
            link: { to: 'experience/', name: 'What I have done before' },
          },
          {
            icon: 'i-lucide-plug',
            name: 'MCP servers',
            text: 'Your agents use your own systems: orders, tickets, documents.',
            get: [
              'A few clear tools, and the approval of a person when it matters',
              'In the language your team maintains: Java, Kotlin, TypeScript or Rust',
            ],
            link: { to: 'agents/', name: 'How I design them' },
          },
          {
            icon: 'i-lucide-layers',
            name: 'Modernisation of critical code',
            text: 'For an old system that cannot stop.',
            get: ['One part at a time, behind tests', 'New features keep coming out in the meantime'],
          },
          {
            icon: 'i-lucide-factory',
            name: 'Software factory set-up',
            text: 'For a team that uses agents and keeps its standards.',
            get: [
              'Specifications, instructions and fast tests, in your repository',
              'Checks that stop a bad change early',
            ],
            link: { to: 'software-factory/', name: 'The three ways to work' },
          },
        ],
      },
      {
        art: 'workshop',
        name: 'Grow the team',
        text: 'Your people keep the method, and stop needing me.',
        list: [
          {
            icon: 'i-lucide-graduation-cap',
            name: 'Workshops on your own code',
            text: 'Your developers work with agents on real tasks, and learn when to go without.',
            get: ['Explore a module, fix a bug, review an agent', 'A free course in seven labs, to see how I teach'],
            link: { to: 'https://maoudia.github.io/la-brigade-du-code/', name: 'La Brigade du Code' },
          },
          {
            icon: 'i-lucide-calendar-clock',
            name: 'Part-time tech lead',
            text: 'For a solid team that lacks a regular senior eye.',
            get: ['Review of technical choices, and mentoring', 'Someone to call when a decision is stuck'],
          },
          {
            icon: 'i-lucide-messages-square',
            name: 'Advice for decision makers',
            text: 'For managers who hear ten promises about AI each week.',
            get: ['What is real, and what is not yet', 'What to buy, build or wait for'],
          },
        ],
      },
    ],
    promisesTitle: 'What you can count on',
    promises: [
      {
        icon: 'i-lucide-hand',
        name: 'An honest answer',
        text: 'When an agent is the wrong tool for the job, I say so.',
      },
      {
        icon: 'i-lucide-lock-keyhole',
        name: 'Your code stays yours',
        text: 'We agree on which tools may read it before I start.',
      },
      {
        icon: 'i-lucide-key-round',
        name: 'You keep everything',
        text: 'The code, the tests and the documents, with no dependency on me.',
      },
    ],
    endTitle: 'Three lines are enough to start',
    endText: 'Say what you want to change. The first conversation tells us both if I am the right person.',
    mail: 'Send an e-mail',
  },
  fr: {
    title: 'Vous avez un problème. Résolvons-le.',
    text: 'Un système trop lent, un produit à lancer, des agents à mettre au travail. Pour quelques jours ou quelques mois, vous parlez directement à la personne qui fait le travail.',
    call: "Parlez-m'en",
    see: 'Voir les services',
    trust: 'Neuf ans en production, pour ADEO, Nordnet et Massa Labs',
    pickTitle: "Qu'est-ce qui vous freine ?",
    pickText: "Choisissez une phrase : vous voyez ce que vous obtenez, avant d'écrire quoi que ce soit.",
    offersTitle: 'Trois façons de vous aider',
    offersText: "Ouvrez une ligne pour voir ce qu'elle contient.",
    write: 'Écrire à ce sujet',
    offers: [
      {
        art: 'audit',
        name: 'Y voir clair',
        text: 'Un audit court. Vous repartez avec des preuves, et une liste triée par effet et par effort.',
        list: [
          {
            icon: 'i-lucide-drafting-compass',
            name: "Audit d'architecture",
            text: 'Pour un système qui ralentit tout le monde, ou qui va bientôt porter davantage.',
            get: ["Le système dessiné tel qu'il est", "Ce qu'il faut changer, ce qu'il faut garder"],
          },
          {
            icon: 'i-lucide-gauge',
            name: 'Performance, fiabilité et coûts',
            text: 'Pour des réponses lentes, des incidents qui reviennent ou une facture cloud qui monte.',
            get: [
              'Des mesures, du navigateur à la base de données',
              "Ce que coûte chaque partie, et ce qu'on peut éteindre",
            ],
          },
          {
            icon: 'i-lucide-shield-check',
            name: 'Revue de sécurité',
            text: "Pour savoir par où un problème pourrait entrer. C'est une revue de conception et de code, pas un test d'intrusion.",
            get: ['Droits, secrets, dépendances et livraison', "Ce qu'un texte piégé ferait faire à un agent"],
            link: { to: 'blog/ordinateurs-quantiques-et-agents/', name: 'Deux démonstrations' },
          },
          {
            icon: 'i-lucide-scan-search',
            name: 'Maturité pour les agents',
            text: 'Des agents essaient quelques vraies tâches de votre backlog, dans un dépôt.',
            get: ['Où ils réussissent, où ils échouent, et pourquoi', "Ce qu'il faut corriger en premier"],
          },
          {
            icon: 'i-lucide-scale',
            name: 'Audit technique avant investissement',
            text: "Avant un rachat, un investissement ou la reprise d'un prestataire.",
            get: ["L'état réel du code et ses risques, en langage clair", "Ce qu'il faudra pour continuer"],
          },
        ],
      },
      {
        art: 'mcp',
        name: 'Construire',
        text: "Du besoin à la production, dans votre équipe, avec la juste part d'IA.",
        list: [
          {
            icon: 'i-lucide-compass',
            name: 'Architecture et tech lead',
            text: "Une personne qui tient la partie technique, jusqu'à la production et pendant les premiers incidents.",
            get: [
              'Une solution conçue avec vous, et des décisions écrites',
              'Relectures, mentorat, tests, livraison et supervision',
            ],
            link: { to: 'experience/', name: "Ce que j'ai fait avant" },
          },
          {
            icon: 'i-lucide-plug',
            name: 'Serveurs MCP',
            text: 'Vos agents utilisent vos propres systèmes : commandes, tickets, documents.',
            get: [
              "Quelques outils clairs, et l'accord d'une personne quand ça compte",
              'Dans le langage que votre équipe maintient : Java, Kotlin, TypeScript ou Rust',
            ],
            link: { to: 'agents/', name: 'Comment je les conçois' },
          },
          {
            icon: 'i-lucide-layers',
            name: "Modernisation d'un code critique",
            text: "Pour un système ancien qu'on ne peut pas arrêter.",
            get: ['Une partie à la fois, sous tests', 'Les nouveautés continuent de sortir pendant ce temps'],
          },
          {
            icon: 'i-lucide-factory',
            name: "Mise en place d'une software factory",
            text: "Pour une équipe qui utilise des agents et garde son niveau d'exigence.",
            get: [
              'Spécifications, consignes et tests rapides, dans votre dépôt',
              'Des contrôles qui arrêtent tôt un mauvais changement',
            ],
            link: { to: 'software-factory/', name: 'Les trois façons de travailler' },
          },
        ],
      },
      {
        art: 'workshop',
        name: "Faire grandir l'équipe",
        text: 'Vos équipes gardent la méthode, et finissent par se passer de moi.',
        list: [
          {
            icon: 'i-lucide-graduation-cap',
            name: 'Ateliers sur votre propre code',
            text: "Vos développeurs travaillent avec des agents sur de vraies tâches, et apprennent quand s'en passer.",
            get: [
              'Explorer un module, corriger un bug, relire un agent',
              "Une formation gratuite en sept ateliers, pour voir comment j'enseigne",
            ],
            link: { to: 'https://maoudia.github.io/la-brigade-du-code/', name: 'La Brigade du Code' },
          },
          {
            icon: 'i-lucide-calendar-clock',
            name: 'Tech lead à temps partagé',
            text: 'Pour une équipe solide à qui il manque un regard senior régulier.',
            get: ['Revue des choix techniques, et mentorat', 'Une personne à appeler quand une décision coince'],
          },
          {
            icon: 'i-lucide-messages-square',
            name: 'Conseil aux décideurs',
            text: "Pour une direction qui entend dix promesses sur l'IA chaque semaine.",
            get: ["Ce qui est réel, et ce qui ne l'est pas encore", "Ce qu'il faut acheter, construire ou attendre"],
          },
        ],
      },
    ],
    promisesTitle: 'Ce sur quoi vous pouvez compter',
    promises: [
      { icon: 'i-lucide-hand', name: 'Une réponse honnête', text: "Quand un agent n'est pas le bon outil, je le dis." },
      {
        icon: 'i-lucide-lock-keyhole',
        name: 'Votre code reste le vôtre',
        text: 'On décide ensemble quels outils peuvent le lire, avant que je commence.',
      },
      {
        icon: 'i-lucide-key-round',
        name: 'Vous gardez tout',
        text: 'Le code, les tests et les documents, sans dépendre de moi.',
      },
    ],
    endTitle: 'Trois lignes suffisent pour commencer',
    endText:
      'Dites ce que vous voulez changer. Le premier échange nous dit à tous les deux si je suis la bonne personne.',
    mail: 'Envoyer un e-mail',
  },
}
export function workMarkdown(lang: Lang) {
  const w = work[lang];
    const base = lang === 'fr' ? '/fr/' : '/';
    const to = (path: string) => (path.startsWith('http') ? path : base + path)
  return [
    w.text,
    ...w.offers.map((offer) =>
      [
        `## ${offer.name}`,
        offer.text,
        ...offer.list.map(
          (one) =>
            `### ${one.name}\n\n${one.text}\n\n${one.get.map((get) => `- ${get}`).join('\n')}${one.link ? `\n\n[${one.link.name}](${to(one.link.to)})` : ''}`,
        ),
      ].join('\n\n'),
    ),
    `## ${w.promisesTitle}\n\n${w.promises.map((one) => `- **${one.name}**: ${one.text}`).join('\n')}`,
    `## ${text[lang].finder.how}\n\n${text[lang].finder.path.map((step, i) => `${i + 1}. **${step.name}**: ${step.text}`).join('\n')}`,
    `## ${w.endTitle}\n\n${w.endText} [${w.call}](${base}hello/), ${site.email}`,
  ].join('\n\n')
}
