// The shelves of /stars/: each theme with its subjects, in the order they are shown. A project is on one shelf only.
interface Shelf {
  icon: string
  en: string
  fr: string
  subjects: Record<string, { en: string; fr: string }>
}
const s = (en: string, fr = en) => ({ en, fr })
export const starThemes = {
  agents: {
    icon: 'i-lucide-bot',
    en: 'Agents and MCP',
    fr: 'Agents et MCP',
    subjects: {
      'agent-coding': s('Coding agents', 'Agents de code'),
      'agent-mcp': s('MCP servers', 'Serveurs MCP'),
      'agent-frameworks': s('Agent frameworks', "Frameworks d'agents"),
      'agent-skills': s('Skills, prompts and specs', 'Skills, prompts et specs'),
    },
  },
  ai: {
    icon: 'i-lucide-sparkles',
    en: 'AI and models',
    fr: 'IA et modèles',
    subjects: {
      'ai-local': s('Run models locally', 'Modèles en local'),
      'ai-chat': s('Assistants and chat', 'Assistants et chat'),
      'ai-rag': s('LLM libraries and RAG', 'Bibliothèques LLM et RAG'),
      'ai-media': s('Image, voice and video', 'Image, voix et vidéo'),
      'ai-ml': s('Machine learning'),
      'ai-models': s('Models and research', 'Modèles et recherche'),
    },
  },
  data: {
    icon: 'i-lucide-database',
    en: 'Data',
    fr: 'Données',
    subjects: {
      'data-sql': s('SQL databases', 'Bases SQL'),
      'data-nosql': s('NoSQL and caches', 'NoSQL et caches'),
      'data-messaging': s('Kafka and messaging', 'Kafka et messages'),
      'data-search': s('Search engines', 'Moteurs de recherche'),
      'data-analytics': s('Analytics and pipelines', 'Analyse et pipelines'),
      'data-access': s('ORM, clients and migrations', 'ORM, clients et migrations'),
    },
  },
  apis: {
    icon: 'i-lucide-plug',
    en: 'APIs',
    fr: 'API',
    subjects: {
      'api-graphql': s('GraphQL'),
      'api-grpc': s('gRPC and Protobuf', 'gRPC et Protobuf'),
      'api-rest': s('REST and OpenAPI', 'REST et OpenAPI'),
      'api-clients': s('API clients and mocks', 'Clients et simulateurs'),
      'api-gateways': s('Gateways and proxies', 'Passerelles et proxys'),
      'api-http': s('HTTP and networking', 'HTTP et réseau'),
    },
  },
  cloud: {
    icon: 'i-lucide-cloud',
    en: 'Cloud and operations',
    fr: 'Cloud et exploitation',
    subjects: {
      'cloud-kubernetes': s('Kubernetes'),
      'cloud-containers': s('Containers', 'Conteneurs'),
      'cloud-ci': s('CI, CD and Git hosting', 'CI, CD et forges Git'),
      'cloud-iac': s('Infrastructure as code'),
      'cloud-observability': s('Logs, metrics and traces', 'Logs, métriques et traces'),
      'cloud-platforms': s('Platforms and deployment', 'Plateformes et déploiement'),
    },
  },
  security: {
    icon: 'i-lucide-shield-check',
    en: 'Security',
    fr: 'Sécurité',
    subjects: {
      'sec-identity': s('Sign-in and identity', 'Connexion et identité'),
      'sec-secrets': s('Passwords and secrets', 'Mots de passe et secrets'),
      'sec-crypto': s('Cryptography', 'Cryptographie'),
      'sec-scan': s('Scanners and pentest', 'Scanners et pentest'),
      'sec-network': s('VPN and private networks', 'VPN et réseaux privés'),
    },
  },
  jvm: {
    icon: 'i-lucide-coffee',
    en: 'Java and Kotlin',
    fr: 'Java et Kotlin',
    subjects: {
      'jvm-spring': s('Spring'),
      'jvm-frameworks': s('Quarkus and other frameworks', 'Quarkus et autres frameworks'),
      'jvm-kotlin': s('Kotlin'),
      'jvm-async': s('Reactive and concurrency', 'Réactif et concurrence'),
      'jvm-libraries': s('Libraries', 'Bibliothèques'),
      'jvm-build': s('JVM, build and Maven', 'JVM, build et Maven'),
    },
  },
  rust: {
    icon: 'i-lucide-cog',
    en: 'Rust',
    fr: 'Rust',
    subjects: {
      'rust-language': s('Language and learning', 'Langage et apprentissage'),
      'rust-web': s('Web and async', 'Web et async'),
      'rust-crates': s('Crates', 'Crates'),
      'rust-cargo': s('Cargo and tooling', 'Cargo et outillage'),
      'rust-gui': s('Interfaces and games', 'Interfaces et jeux'),
      'rust-systems': s('Systems and embedded', 'Système et embarqué'),
    },
  },
  web: {
    icon: 'i-lucide-layout-panel-left',
    en: 'Web and interfaces',
    fr: 'Web et interfaces',
    subjects: {
      'web-frameworks': s('Web frameworks', 'Frameworks web'),
      'web-components': s('Components and design', 'Composants et design'),
      'web-tooling': s('JavaScript and TypeScript', 'JavaScript et TypeScript'),
      'web-graphics': s('Charts, 3D and animation', 'Graphiques, 3D et animation'),
      'web-sites': s('Sites, blogs and CMS', 'Sites, blogs et CMS'),
      'web-desktop': s('Desktop apps with web tools', 'Applications de bureau web'),
    },
  },
  mobile: {
    icon: 'i-lucide-smartphone',
    en: 'Mobile',
    fr: 'Mobile',
    subjects: {
      'mobile-android': s('Android libraries', 'Bibliothèques Android'),
      'mobile-ui': s('Android views and animation', 'Vues et animations Android'),
      'mobile-apps': s('Mobile apps', 'Applications mobiles'),
      'mobile-ios': s('iOS and Swift', 'iOS et Swift'),
      'mobile-cross': s('Flutter and React Native', 'Flutter et React Native'),
      'mobile-tools': s('Mobile tools', 'Outils mobiles'),
    },
  },
  quality: {
    icon: 'i-lucide-flask-conical',
    en: 'Tests and architecture',
    fr: 'Tests et architecture',
    subjects: {
      'quality-tests': s('Test tools', 'Outils de test'),
      'quality-load': s('Load and performance', 'Charge et performance'),
      'quality-lint': s('Linters and code review', 'Linters et revue de code'),
      'quality-architecture': s('Architecture and patterns', 'Architecture et patterns'),
      'quality-resilience': s('Resilience and workflows', 'Résilience et workflows'),
    },
  },
  tools: {
    icon: 'i-lucide-terminal',
    en: 'Developer tools',
    fr: 'Outils de développeur',
    subjects: {
      'tool-terminal': s('Terminals and shells', 'Terminaux et shells'),
      'tool-cli': s('Command line tools', 'Outils en ligne de commande'),
      'tool-git': s('Git'),
      'tool-editors': s('Editors and IDE', 'Éditeurs et IDE'),
      'tool-docs': s('Documents and diagrams', 'Documents et diagrammes'),
      'tool-environments': s('Versions and environments', 'Versions et environnements'),
    },
  },
  apps: {
    icon: 'i-lucide-layout-grid',
    en: 'Apps and home',
    fr: 'Applications et maison',
    subjects: {
      'app-selfhosted': s('Self-hosting', 'Auto-hébergement'),
      'app-home': s('Home automation and IoT', 'Domotique et IoT'),
      'app-media': s('Music, video and photos', 'Musique, vidéo et photos'),
      'app-work': s('Notes and office', 'Notes et bureautique'),
      'app-desktop': s('macOS, Windows and Linux', 'macOS, Windows et Linux'),
      'app-games': s('Games and emulators', 'Jeux et émulateurs'),
      'app-business': s('Business and finance', 'Métier et finance'),
    },
  },
  web3: {
    icon: 'i-lucide-link',
    en: 'Blockchain',
    fr: 'Blockchain',
    subjects: {
      'chain-ethereum': s('Ethereum and contracts', 'Ethereum et contrats'),
      'chain-bitcoin': s('Bitcoin and payments', 'Bitcoin et paiements'),
      'chain-nodes': s('Other chains and nodes', 'Autres chaînes et nœuds'),
      'chain-tools': s('Wallets, trading and tools', 'Portefeuilles, trading et outils'),
    },
  },
  systems: {
    icon: 'i-lucide-cpu',
    en: 'Languages and systems',
    fr: 'Langages et systèmes',
    subjects: {
      'sys-languages': s('Languages and compilers', 'Langages et compilateurs'),
      'sys-os': s('Operating systems', "Systèmes d'exploitation"),
      'sys-wasm': s('WebAssembly'),
      'sys-formats': s('Formats, parsers and algorithms', 'Formats, parseurs et algorithmes'),
      'sys-libraries': s('Python, Go and other libraries', 'Bibliothèques Python, Go et autres'),
      'sys-science': s('Science, maps and hardware', 'Science, cartes et matériel'),
    },
  },
  learn: {
    icon: 'i-lucide-graduation-cap',
    en: 'Learning',
    fr: 'Apprendre',
    subjects: {
      'learn-lists': s('Awesome lists', 'Listes awesome'),
      'learn-courses': s('Courses and tutorials', 'Cours et tutoriels'),
      'learn-books': s('Books and guides', 'Livres et guides'),
      'learn-interviews': s('Interviews and careers', 'Entretiens et carrière'),
      'learn-samples': s('Sample projects', 'Projets exemples'),
    },
  },
} as const satisfies Record<string, Shelf>
export type ThemeId = keyof typeof starThemes
/** Every subject in one line, as the list of projects points to them. */
export const starSubjects = (Object.entries(starThemes) as [ThemeId, Shelf][]).flatMap(([theme, { subjects }]) =>
  Object.entries(subjects).map(([id, name]) => ({ id, theme, ...name })),
)
