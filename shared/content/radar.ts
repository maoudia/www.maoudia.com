// The tech radar of Moncef AOUDIA for 2027. The four rings and four quadrants follow the Thoughtworks Technology Radar.
// `tw` is the ring of the same subject in their volume 35 (November 2026), when they have one. One line here is one icon.
import type { Lang } from '../kernel/site.ts'

export const RINGS = ['adopt', 'trial', 'assess', 'caution'] as const
export const QUADRANTS = ['techniques', 'platforms', 'tools', 'languages'] as const
export type Ring = (typeof RINGS)[number]
export type Quadrant = (typeof QUADRANTS)[number]
/** `ai` marks what concerns agents and models: blue on the radar, the rest is orange. `icon` is for what has no product logo in logos.ts. */
export interface Blip {
  name: Record<Lang, string>
  quadrant: Quadrant
  ring: Ring
  ai?: true
  tw?: Ring
  note: Record<Lang, string>
  to?: string
  icon?: string
}

export const radarNames: Record<
  Lang,
  {
    rings: Record<Ring, string>
    ringNotes: Record<Ring, string>
    quadrants: Record<Quadrant, string>
    elsewhere: string
  }
> = {
  en: {
    rings: { adopt: 'Adopt', trial: 'Trial', assess: 'Assess', caution: 'Caution' },
    ringNotes: {
      adopt: 'Used in production, and a first choice',
      trial: 'Used on a real project, worth the risk',
      assess: 'To follow in 2027, not used in depth yet',
      caution: 'Think twice',
    },
    quadrants: {
      techniques: 'Techniques',
      platforms: 'Platforms',
      tools: 'Tools',
      languages: 'Languages and frameworks',
    },
    elsewhere: 'Thoughtworks',
  },
  fr: {
    rings: { adopt: 'Adopter', trial: 'Essayer', assess: 'Évaluer', caution: 'Prudence' },
    ringNotes: {
      adopt: 'Utilisé en production, un premier choix',
      trial: 'Utilisé sur un vrai projet, le risque en vaut la peine',
      assess: 'À suivre en 2027, pas encore pratiqué en profondeur',
      caution: 'À réfléchir à deux fois',
    },
    quadrants: {
      techniques: 'Techniques',
      platforms: 'Plateformes',
      tools: 'Outils',
      languages: 'Langages et frameworks',
    },
    elsewhere: 'Thoughtworks',
  },
}
const same = (name: string) => ({ en: name, fr: name })

export const radar: Blip[] = [
  {
    quadrant: 'techniques',
    ring: 'adopt',
    ai: true,
    icon: 'i-lucide-file-check-2',
    name: { en: 'Specification-driven development', fr: 'Développement guidé par les spécifications' },
    note: {
      en: 'People review the need before agents write any code. Used on RetroBoard, and with a whole team.',
      fr: "Des personnes relisent le besoin avant que les agents n'écrivent le code. Utilisé sur RetroBoard, et avec toute une équipe.",
    },
    to: 'software-factory/',
  },
  {
    quadrant: 'techniques',
    ring: 'adopt',
    icon: 'i-lucide-bug',
    name: { en: 'Mutation testing', fr: 'Tests de mutation' },
    tw: 'adopt',
    note: {
      en: 'Break the code on purpose: a test that stays green is not a test. Essential when agents write the tests too.',
      fr: "Casser le code exprès : un test qui reste vert n'en est pas un. Indispensable quand les agents écrivent aussi les tests.",
    },
  },
  {
    quadrant: 'techniques',
    ring: 'adopt',
    icon: 'i-lucide-scroll-text',
    name: { en: 'Written decisions', fr: 'Décisions écrites' },
    note: {
      en: 'One page with the choice and its reasons. People stop arguing twice, and agents stop undoing it.',
      fr: 'Une page avec le choix et ses raisons. Les gens ne débattent plus deux fois, et les agents ne le défont plus.',
    },
  },
  {
    quadrant: 'techniques',
    ring: 'adopt',
    icon: 'i-lucide-handshake',
    name: { en: 'Contract before code', fr: 'Le contrat avant le code' },
    note: {
      en: 'OpenAPI, Protobuf or GraphQL first. The people on both sides agree before anyone builds.',
      fr: "OpenAPI, Protobuf ou GraphQL d'abord. Les deux côtés s'accordent avant de construire.",
    },
  },
  {
    quadrant: 'techniques',
    ring: 'trial',
    ai: true,
    tw: 'trial',
    icon: 'i-lucide-factory',
    name: { en: 'Unattended agent builds', fr: 'Agents sans surveillance' },
    note: {
      en: 'RetroBoard works this way: a green change ships alone. It takes strong tests and a fast way back.',
      fr: 'RetroBoard fonctionne ainsi : un changement vert part tout seul. Il faut des tests solides et un retour arrière rapide.',
    },
    to: 'software-factory/',
  },
  {
    quadrant: 'techniques',
    ring: 'trial',
    ai: true,
    tw: 'trial',
    icon: 'i-lucide-shield-check',
    name: { en: 'Human control by risk', fr: 'Contrôle humain selon le risque' },
    note: {
      en: 'A person approves what is hard to undo, not everything. LMKit Studio has four levels.',
      fr: 'Une personne approuve ce qui est difficile à défaire, pas tout. LMKit Studio a quatre niveaux.',
    },
  },
  {
    quadrant: 'techniques',
    ring: 'trial',
    ai: true,
    tw: 'trial',
    icon: 'i-lucide-graduation-cap',
    name: { en: 'Shared agent skills', fr: "Skills d'agents partagés" },
    note: {
      en: 'The method of the team in a file that every agent loads, in place of long meetings.',
      fr: "La méthode de l'équipe dans un fichier que chaque agent charge, à la place de longues réunions.",
    },
    to: 'connect/',
  },
  {
    quadrant: 'techniques',
    ring: 'trial',
    icon: 'i-lucide-key-round',
    name: { en: 'Post-quantum encryption', fr: 'Chiffrement post-quantique' },
    note: {
      en: 'For secrets that must last. RetroBoard already exchanges its keys with ML-KEM, next to a classic algorithm.',
      fr: "Pour les secrets qui doivent durer. RetroBoard échange déjà ses clés avec ML-KEM, à côté d'un algorithme classique.",
    },
    to: 'security/',
  },
  {
    quadrant: 'techniques',
    ring: 'trial',
    icon: 'i-lucide-boxes',
    name: { en: 'Modulith first', fr: "Le modulith d'abord" },
    note: {
      en: 'One application with clear modules. A module becomes a service when a real need asks for it.',
      fr: 'Une seule application, des modules clairs. Un module devient un service quand un vrai besoin le demande.',
    },
  },
  {
    quadrant: 'techniques',
    ring: 'assess',
    ai: true,
    icon: 'i-lucide-panels-top-left',
    name: { en: 'Generative UI', fr: 'Generative UI' },
    note: {
      en: 'The screen is composed for the question. Explored on a mission, to be watched for access and trust.',
      fr: "L'écran se compose selon la question. Exploré en mission, à surveiller pour l'accessibilité et la confiance.",
    },
  },
  {
    quadrant: 'techniques',
    ring: 'assess',
    ai: true,
    tw: 'assess',
    icon: 'i-lucide-activity',
    name: { en: 'Agents that see production', fr: 'Agents qui voient la production' },
    note: {
      en: 'Logs and alerts given to the agent that fixes the code. The next step after a good pipeline.',
      fr: "Les journaux et les alertes donnés à l'agent qui corrige. La prochaine étape après un bon pipeline.",
    },
  },
  {
    quadrant: 'techniques',
    ring: 'assess',
    ai: true,
    tw: 'assess',
    icon: 'i-lucide-ruler',
    name: { en: 'Measuring the harness', fr: 'Mesurer le harnais' },
    note: {
      en: 'Know if the instructions and checks around an agent really help, with numbers.',
      fr: "Savoir, chiffres à l'appui, si les consignes et les contrôles autour d'un agent aident vraiment.",
    },
  },
  {
    quadrant: 'techniques',
    ring: 'caution',
    ai: true,
    tw: 'caution',
    icon: 'i-lucide-list-ordered',
    name: { en: 'Counting lines as productivity', fr: 'Compter les lignes produites' },
    note: {
      en: 'Agents make code cheap. Count what changed for customers.',
      fr: 'Les agents rendent le code bon marché. Comptez ce qui a changé pour les clients.',
    },
  },
  {
    quadrant: 'techniques',
    ring: 'caution',
    ai: true,
    tw: 'caution',
    icon: 'i-lucide-stamp',
    name: { en: 'Approving without reading', fr: 'Approuver sans lire' },
    note: {
      en: 'A person who clicks yes a hundred times a day controls nothing.',
      fr: 'Une personne qui clique oui cent fois par jour ne contrôle rien.',
    },
  },
  {
    quadrant: 'techniques',
    ring: 'caution',
    ai: true,
    tw: 'caution',
    icon: 'i-lucide-infinity',
    name: { en: 'Endless agent instructions', fr: 'Consignes sans fin pour les agents' },
    note: {
      en: 'Each new line hides the others. A check that fails says it better.',
      fr: 'Chaque nouvelle ligne cache les autres. Un contrôle qui échoue le dit mieux.',
    },
  },

  {
    quadrant: 'platforms',
    ring: 'adopt',
    name: same('Kubernetes'),
    note: {
      en: 'A test network at Massa Labs, a cluster at home.',
      fr: 'Un réseau de test chez Massa Labs, un cluster à la maison.',
    },
  },
  {
    quadrant: 'platforms',
    ring: 'adopt',
    name: same('Kafka'),
    note: {
      en: 'Events between services. Ordering and replays deserve a design.',
      fr: "Des événements entre services. L'ordre et la relecture méritent une conception.",
    },
  },
  {
    quadrant: 'platforms',
    ring: 'adopt',
    name: same('PostgreSQL'),
    note: {
      en: 'The first answer for data, until a measured need says otherwise.',
      fr: "La première réponse pour les données, tant qu'un besoin mesuré ne dit pas autre chose.",
    },
  },
  {
    quadrant: 'platforms',
    ring: 'trial',
    name: same('Cloudflare Workers'),
    note: {
      en: 'RetroBoard and this site run on it, with no server to look after.',
      fr: 'RetroBoard et ce site tournent dessus, sans serveur à entretenir.',
    },
  },
  {
    quadrant: 'platforms',
    ring: 'trial',
    ai: true,
    name: { en: 'MCP servers', fr: 'Serveurs MCP' },
    note: {
      en: 'Few tools, one per task, and a person approves what matters.',
      fr: "Peu d'outils, un par tâche, et une personne approuve ce qui compte.",
    },
    to: 'agents/',
  },
  {
    quadrant: 'platforms',
    ring: 'assess',
    name: { en: 'Kafka share groups', fr: 'Kafka share groups' },
    tw: 'trial',
    note: {
      en: 'Queues inside Kafka: one broker less to run.',
      fr: 'Des files dans Kafka : un broker de moins à exploiter.',
    },
  },
  {
    quadrant: 'platforms',
    ring: 'assess',
    name: { en: 'Durable execution', fr: 'Exécution durable' },
    tw: 'trial',
    note: {
      en: 'Temporal or Restate: an order that survives a crash, without writing the recovery by hand.',
      fr: 'Temporal ou Restate : une commande qui survit à une panne, sans réécrire soi-même la reprise.',
    },
  },
  {
    quadrant: 'platforms',
    ring: 'caution',
    ai: true,
    icon: 'i-lucide-copy',
    name: { en: 'An API copied into MCP', fr: 'Une API recopiée en MCP' },
    note: {
      en: 'Eighty tools named after endpoints: the agent guesses, and guesses wrong.',
      fr: "Quatre-vingts outils nommés comme les points d'entrée : l'agent devine, et se trompe.",
    },
    to: 'agents/',
  },

  {
    quadrant: 'tools',
    ring: 'adopt',
    name: same('Terraform'),
    note: {
      en: 'The infrastructure in the same review as the code.',
      fr: "L'infrastructure dans la même relecture que le code.",
    },
  },
  {
    quadrant: 'tools',
    ring: 'adopt',
    name: same('Datadog'),
    note: {
      en: 'See the problem before users do, then write the lesson in the code.',
      fr: 'Voir le problème avant les utilisateurs, puis écrire la leçon dans le code.',
    },
  },
  {
    quadrant: 'tools',
    ring: 'adopt',
    name: same('Playwright'),
    note: {
      en: 'Real browsers check RetroBoard and this site at each change.',
      fr: 'De vrais navigateurs vérifient RetroBoard et ce site à chaque changement.',
    },
  },
  {
    quadrant: 'tools',
    ring: 'adopt',
    ai: true,
    tw: 'trial',
    name: same('OpenSpec'),
    note: {
      en: 'Specifications next to the code, readable by people and by agents.',
      fr: 'Des spécifications à côté du code, lisibles par les gens et par les agents.',
    },
    to: 'software-factory/',
  },
  {
    quadrant: 'tools',
    ring: 'trial',
    ai: true,
    tw: 'adopt',
    name: same('OpenCode'),
    note: {
      en: 'An open coding agent, not tied to one model.',
      fr: "Un agent de code ouvert, sans dépendre d'un seul modèle.",
    },
  },
  {
    quadrant: 'tools',
    ring: 'trial',
    icon: 'i-lucide-scan-search',
    name: same('zizmor'),
    tw: 'assess',
    note: {
      en: 'Finds the holes in GitHub Actions workflows. It guards this site.',
      fr: 'Trouve les failles des workflows GitHub Actions. Il garde ce site.',
    },
  },
  {
    quadrant: 'tools',
    ring: 'assess',
    ai: true,
    tw: 'assess',
    icon: 'i-lucide-laptop',
    name: { en: 'Local coding models', fr: 'Modèles de code locaux' },
    note: {
      en: 'Code that must not leave the company. LMKit Studio explores that road.',
      fr: "Pour le code qui ne doit pas quitter l'entreprise. LMKit Studio explore ce chemin.",
    },
    to: 'projects/',
  },

  {
    quadrant: 'languages',
    ring: 'adopt',
    name: same('Java 25'),
    note: {
      en: 'Virtual threads give simple code that holds the load.',
      fr: 'Les threads virtuels : un code simple qui tient la charge.',
    },
  },
  {
    quadrant: 'languages',
    ring: 'adopt',
    name: same('Spring Boot'),
    note: {
      en: 'Nine years of services with it. Boring in the best sense.',
      fr: 'Neuf ans de services avec lui. Sans surprise, au meilleur sens du terme.',
    },
    to: 'blog/',
  },
  {
    quadrant: 'languages',
    ring: 'adopt',
    name: same('Kotlin'),
    note: {
      en: 'Fewer lines, fewer null errors, same platform.',
      fr: "Moins de lignes, moins d'erreurs de null, même plateforme.",
    },
  },
  {
    quadrant: 'languages',
    ring: 'trial',
    name: same('Rust'),
    note: {
      en: 'For a blockchain or a model on a laptop. Its compiler is also a strict reviewer for agents.',
      fr: 'Pour une blockchain ou un modèle sur un portable. Son compilateur est aussi un relecteur strict pour les agents.',
    },
  },
  {
    quadrant: 'languages',
    ring: 'trial',
    name: same('Quarkus'),
    note: {
      en: 'Fast starts and little memory for services that scale up and down.',
      fr: 'Démarrage rapide et peu de mémoire, pour des services qui montent et descendent en charge.',
    },
  },
  {
    quadrant: 'languages',
    ring: 'trial',
    ai: true,
    name: same('WebMCP'),
    note: {
      en: 'A page gives its own tools to the agent of the visitor. RetroBoard has 12, this site has 10.',
      fr: "Une page donne ses propres outils à l'agent du visiteur. RetroBoard en a 12, ce site 10.",
    },
    to: 'connect/',
  },
  {
    quadrant: 'languages',
    ring: 'assess',
    ai: true,
    name: same('MCP Apps'),
    note: {
      en: 'An answer that is a chart or a form, not only text. Worth a look where people decide with figures.',
      fr: "Une réponse qui est un graphique ou un formulaire, pas seulement du texte. À suivre là où l'on décide avec des chiffres.",
    },
  },
]

/** Same radar, as text: for agents. */
export function radarMarkdown(lang: Lang) {
  const n = radarNames[lang]
  return RINGS.map(
    (ring) =>
      `## ${n.rings[ring]}\n\n${n.ringNotes[ring]}.\n\n${radar
        .filter((one) => one.ring === ring)
        .map(
          (one) =>
            `- **${one.name[lang]}** (${n.quadrants[one.quadrant]}${one.tw ? `, ${n.elsewhere} : ${n.rings[one.tw]}`.replace(' :', lang === 'fr' ? ' :' : ':') : ''}): ${one.note[lang]}`,
        )
        .join('\n')}`,
  ).join('\n\n')
}
