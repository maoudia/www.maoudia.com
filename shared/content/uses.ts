// What stands on the desk, the computers and the software: the source of the "Uses" page, for people and for agents.
import type { Lang } from '../kernel/site.ts'

type Words = Record<Lang, string>
export interface Gear {
  id: string
  name: string
  icon: string
  role: Words
  to?: string
}
export const gear: Gear[] = [
  {
    id: 'monitor',
    name: 'Samsung U32J592UQU',
    icon: 'i-lucide-monitor',
    role: { en: 'Monitor, 32 inches in 4K', fr: 'Écran, 32 pouces en 4K' },
    to: 'https://www.samsung.com/au/monitors/high-resolution/uhd-monitor-with-1-billion-colors-32-inch-lu32j590uqexxy',
  },
  {
    id: 'laptop',
    name: 'MacBook Pro 14"',
    icon: 'i-lucide-laptop',
    role: { en: 'Main computer', fr: 'Ordinateur principal' },
  },
  {
    id: 'keyboard',
    name: 'Corsair K55',
    icon: 'i-lucide-keyboard',
    role: { en: 'Keyboard', fr: 'Clavier' },
    to: 'https://www.corsair.com/us/en/Categories/Products/Gaming-Keyboards/Standard-Gaming-Keyboards/K55-RGB-PRO-Gaming-Keyboard/p/CH-9226765-NA',
  },
  {
    id: 'mouse',
    name: 'Logitech MX Vertical',
    icon: 'i-lucide-mouse',
    role: { en: 'Mouse, held like a handshake', fr: 'Souris, tenue comme une poignée de main' },
    to: 'https://www.logitech.com/en-us/products/mice/mx-vertical-ergonomic-mouse.910-005447.html',
  },
  {
    id: 'speakers',
    name: 'Harman Kardon SoundSticks II',
    icon: 'i-lucide-speaker',
    role: { en: 'Speakers', fr: 'Haut-parleurs' },
  },
  {
    id: 'headphones',
    name: 'Sony WH-1000XM4',
    icon: 'i-lucide-headphones',
    role: { en: 'Headphones, to concentrate', fr: 'Casque, pour se concentrer' },
    to: 'https://www.sony.com/et/electronics/headband-headphones/wh-1000xm4',
  },
  {
    id: 'headset',
    name: 'SteelSeries Arctis 7',
    icon: 'i-lucide-headset',
    role: { en: 'Headset with a microphone', fr: 'Casque avec micro' },
    to: 'https://steelseries.com/gaming-headsets/arctis-7',
  },
  {
    id: 'stand',
    name: 'Neetto HS908',
    icon: 'i-lucide-git-commit-vertical',
    role: { en: 'Headphones stand', fr: 'Support de casque' },
    to: 'https://www.amazon.com/Headphones-Headsets-Sennheiser-Audio-Technica-Display/dp/B07LGY5RSG',
  },
  {
    id: 'hub',
    name: 'Excuty hub',
    icon: 'i-lucide-usb',
    role: { en: 'Docking station', fr: "Station d'accueil" },
    to: 'https://www.amazon.fr/Excuty-Ports-Reader-MacBook-Devices/dp/B07M7DNB85',
  },
  {
    id: 'phone',
    name: 'OnePlus 6T',
    icon: 'i-lucide-smartphone',
    role: { en: 'Phone', fr: 'Téléphone' },
    to: 'https://www.oneplus.com/6t',
  },
  {
    id: 'reader',
    name: 'Kindle Paperwhite',
    icon: 'i-lucide-book-open',
    role: { en: 'E-reader', fr: 'Liseuse' },
    to: 'https://www.amazon.com/Amazon-Kindle-Paperwhite-6-Inch-4GB-eReader/dp/B00OQVZDJM',
  },
  {
    id: 'router',
    name: 'Google Wifi',
    icon: 'i-lucide-router',
    role: { en: 'Router', fr: 'Routeur' },
    to: 'https://store.google.com/product/google_wifi_2nd_gen',
  },
  {
    id: 'desk',
    name: 'DlandHome',
    icon: 'i-lucide-move-vertical',
    role: { en: 'Sit-stand desk', fr: 'Bureau assis-debout' },
    to: 'https://www.amazon.com/DlandHome-Sit-Stand-Height-Adjustable-Standing-Workstation/dp/B07XRG56T3/',
  },
  {
    id: 'chair',
    name: 'Vertagear PL6000',
    icon: 'i-lucide-armchair',
    role: { en: 'Chair', fr: 'Chaise' },
    to: 'https://www.vertagear.com/products/pl6000-gaming-chair?variant=24979802757',
  },
  { id: 'bag', name: 'Bobby Hero', icon: 'i-lucide-backpack', role: { en: 'Backpack', fr: 'Sac à dos' } },
]

export interface Machine {
  name: string
  logo: string
  cpu: string
  memory: string
  disk: string
  os: string
  graphics: string
  screen: string
  shell: string
  terminal: string
  more?: string
}
export const machines: Machine[] = [
  {
    name: 'MacBook Pro 14" 2021',
    logo: 'apple',
    cpu: 'Apple M1 Pro',
    memory: '16 GB',
    disk: '512 GB',
    os: 'macOS 14.1',
    graphics: 'Apple M1 Pro',
    screen: '1512 x 982',
    shell: 'zsh 5.9',
    terminal: 'Warp',
  },
  {
    name: 'Dell XPS 15 9570',
    logo: 'ubuntu',
    cpu: 'Intel i7-8750H',
    memory: '16 GB',
    disk: '475 GB',
    os: 'Ubuntu 20.04.2 LTS',
    graphics: 'NVIDIA GTX 1050 Ti, Intel UHD 630',
    screen: '1920 x 1080',
    shell: 'zsh 5.8',
    terminal: 'deepin-terminal',
    more: 'Plasma, KWin, WhiteSur, Hack 11',
  },
  {
    name: 'Dell Latitude 7400',
    logo: 'windows',
    cpu: 'Intel i7-8665U',
    memory: '32 GB',
    disk: '475 GB',
    os: 'Windows 10 Enterprise',
    graphics: 'Intel UHD 620',
    screen: '1920 x 1080',
    shell: 'PowerShell',
    terminal: 'Windows Terminal',
  },
]

export interface App {
  name: string
  group: 'ai' | 'code' | 'data' | 'daily' | 'online'
  icon?: string
  to: string
  role: Words
}
const app = (group: App['group'], name: string, to: string, en: string, fr: string, icon?: string): App => ({
  group,
  name,
  to,
  role: { en, fr },
  icon,
})
export const apps: App[] = [
  app(
    'ai',
    'Claude',
    'https://claude.com/',
    'Thinks a problem through, reads long documents',
    'Pour réfléchir à un problème et lire de longs documents',
  ),
  app(
    'ai',
    'Claude Code',
    'https://claude.com/product/claude-code',
    'Coding agent, in the terminal',
    'Agent de code, dans le terminal',
  ),
  app(
    'ai',
    'OpenCode',
    'https://opencode.ai/',
    'Open source coding agent, with the model of your choice',
    'Agent de code open source, avec le modèle de son choix',
  ),
  app(
    'ai',
    'T3 Code',
    'https://t3.codes/',
    'Runs several coding agents side by side, each on its branch',
    'Mène plusieurs agents de code côte à côte, chacun sur sa branche',
  ),
  app(
    'ai',
    'GitHub Copilot app',
    'https://github.com/github/app',
    'Follows agents from a ticket to a pull request',
    'Suit des agents, du ticket à la pull request',
  ),
  app(
    'ai',
    'Skills',
    'https://agentskills.io/',
    'What an agent has to know before a task, written once',
    'Ce qu’un agent doit savoir avant une tâche, écrit une fois',
    'i-lucide-book-open-check',
  ),
  app(
    'ai',
    'MCP',
    'https://modelcontextprotocol.io/',
    'Give an agent access to a tool, with limits',
    'Ouvrent un outil à un agent, avec des limites',
  ),
  app('ai', 'oMLX', 'https://omlx.ai/', 'Runs open models on a Mac', 'Fait tourner des modèles ouverts sur un Mac'),
  app(
    'ai',
    'LM Studio',
    'https://lmstudio.ai/',
    'Finds, tries and serves local models',
    'Trouve, essaie et sert des modèles locaux',
  ),
  app(
    'ai',
    'Unsloth Studio',
    'https://unsloth.ai/docs/new/studio',
    'Runs open models and trains them on your examples',
    'Fait tourner des modèles ouverts et les entraîne sur ses exemples',
  ),
  app(
    'ai',
    'LMKit Studio',
    'https://github.com/maoudia/litertlm-tools',
    'My own app for local models',
    'Ma propre application pour les modèles locaux',
  ),
  app('code', 'IntelliJ IDEA', 'https://www.jetbrains.com/idea/', 'Java and Kotlin', 'Java et Kotlin'),
  app('code', 'Visual Studio Code', 'https://code.visualstudio.com/', 'Everything else', 'Tout le reste'),
  app('code', 'Android Studio', 'https://developer.android.com/studio', 'Android', 'Android'),
  app(
    'code',
    'Toolbox App',
    'https://www.jetbrains.com/toolbox-app/',
    'Installs and updates the JetBrains IDEs',
    'Installe et met à jour les IDE JetBrains',
  ),
  app('code', 'Git', 'https://git-scm.com/', 'Version control', 'Gestion de versions'),
  app(
    'code',
    'GitKraken',
    'https://www.gitkraken.com/',
    'Git, with a graph you can see',
    'Git, avec un graphe que l’on voit',
  ),
  app('code', 'Docker', 'https://www.docker.com/', 'Builds and runs containers', 'Construit et lance des conteneurs'),
  app(
    'code',
    'Portainer',
    'https://www.portainer.io/',
    'Shows and manages the containers at home',
    'Montre et gère les conteneurs de la maison',
  ),
  app('code', 'Oh My Zsh', 'https://ohmyz.sh/', 'Manages the zsh configuration', 'Gère la configuration de zsh'),
  app(
    'code',
    'Windows Terminal',
    'https://github.com/microsoft/terminal',
    'Terminal on Windows',
    'Terminal sous Windows',
  ),
  app(
    'code',
    'Deepin Terminal',
    'https://www.deepin.org/en/original/deepin-terminal/',
    'Terminal on Linux',
    'Terminal sous Linux',
  ),
  app(
    'code',
    'Hugo',
    'https://gohugo.io/',
    'Static sites. It built this one until 2026',
    'Sites statiques. Il a construit celui-ci jusqu’en 2026',
  ),
  app(
    'code',
    'Asciidoctor',
    'https://asciidoctor.org/',
    'Turns AsciiDoc into pages and documents',
    'Transforme AsciiDoc en pages et en documents',
  ),
  app(
    'data',
    'Bruno',
    'https://www.usebruno.com/',
    'HTTP requests as files, in the repository',
    'Des requêtes HTTP en fichiers, dans le dépôt',
  ),
  app(
    'data',
    'Postman',
    'https://www.postman.com/',
    'Tries and documents HTTP APIs',
    'Essaie et documente les API HTTP',
  ),
  app('data', 'Altair', 'https://altairgraphql.dev/', 'Tries GraphQL APIs', 'Essaie les API GraphQL'),
  app(
    'data',
    'HeidiSQL',
    'https://www.heidisql.com/',
    'Manages MySQL and its forks',
    'Administre MySQL et ses dérivés',
  ),
  app('data', 'NoSQLBooster', 'https://nosqlbooster.com/', 'Explores MongoDB', 'Explore MongoDB'),
  app('data', 'VisualVM', 'https://visualvm.github.io/', 'Shows what a JVM is doing', 'Montre ce que fait une JVM'),
  app(
    'data',
    'Lighthouse',
    'https://developer.chrome.com/docs/lighthouse/',
    'Measures the quality of a page',
    'Mesure la qualité d’une page',
  ),
  app('data', 'Diagrams.net', 'https://www.drawio.com/', 'Draws diagrams', 'Dessine des diagrammes'),
  app('daily', 'Brave', 'https://brave.com/', 'Browser that blocks trackers', 'Navigateur qui bloque les traqueurs'),
  app(
    'daily',
    'Nextcloud',
    'https://nextcloud.com/',
    'Files, calendar and contacts, on my own server',
    'Fichiers, agenda et contacts, sur mon propre serveur',
  ),
  app(
    'daily',
    'Plex',
    'https://www.plex.tv/',
    'Films and music, on every screen at home',
    'Films et musique, sur tous les écrans de la maison',
  ),
  app('daily', 'Joplin', 'https://joplinapp.org/', 'Notes in Markdown', 'Notes en Markdown'),
  app(
    'daily',
    'KeePassXC',
    'https://keepassxc.org/',
    'Passwords, in a local file',
    'Mots de passe, dans un fichier local',
  ),
  app(
    'daily',
    'Syncthing',
    'https://syncthing.net/',
    'Synchronises files between my machines',
    'Synchronise les fichiers entre mes machines',
  ),
  app('daily', 'Focus To-Do', 'https://www.focustodo.cn/', 'Tasks and Pomodoro timer', 'Tâches et minuteur Pomodoro'),
  app('daily', 'Calibre', 'https://calibre-ebook.com/', 'Sorts e-books', 'Range les livres électroniques'),
  app(
    'daily',
    'FileZilla',
    'https://filezilla-project.org/',
    'Transfers files over FTP',
    'Transfère des fichiers en FTP',
  ),
  app(
    'daily',
    'mRemoteNG',
    'https://mremoteng.org/',
    'Remote connections, in tabs',
    'Connexions distantes, en onglets',
  ),
  app('online', 'GitHub', 'https://github.com/', 'Code, reviews and issues', 'Code, relectures et tickets'),
  app(
    'online',
    'GitHub Actions',
    'https://github.com/features/actions',
    'Builds, tests and publishes',
    'Construit, teste et publie',
  ),
  app('online', 'GitLab', 'https://gitlab.com/', 'Code and pipelines', 'Code et pipelines'),
  app(
    'online',
    'Cloudflare',
    'https://www.cloudflare.com/',
    'Hosts this site, close to its readers',
    'Héberge ce site, près de ses lecteurs',
  ),
  app('online', 'Algolia', 'https://www.algolia.com/', 'The search of this site', 'La recherche de ce site'),
  app(
    'online',
    'Giscus',
    'https://giscus.app/',
    'Comments, in GitHub Discussions',
    'Commentaires, dans GitHub Discussions',
  ),
  app(
    'online',
    'Elastic Stack',
    'https://www.elastic.co/elastic-stack/',
    'Searches in logs',
    'Recherche dans les logs',
  ),
  app('online', 'Kong', 'https://konghq.com/', 'API gateway', 'Passerelle d’API'),
  app('online', 'Consul', 'https://www.consul.io/', 'Finds and links services', 'Trouve et relie les services'),
  app(
    'online',
    'Microcks',
    'https://microcks.io/',
    'Turns an API contract into a mock',
    'Transforme un contrat d’API en simulation',
  ),
  app('online', 'Apicurio', 'https://www.apicur.io/', 'Designs APIs', 'Conçoit des API'),
  app('online', 'Jira', 'https://www.atlassian.com/software/jira', 'Tickets', 'Tickets'),
  app(
    'online',
    'WakaTime',
    'https://wakatime.com/',
    'Shows where coding time goes',
    'Montre où passe le temps de code',
  ),
  app('online', 'Rainbow', 'https://www.openrainbow.com/', 'Calls and messages', 'Appels et messages'),
  app('online', 'Domain.com', 'https://domain.com/', 'Domain names', 'Noms de domaine'),
].map((one) => ({ ...one, role: { en: one.role.en, fr: one.role.fr.replaceAll('’', "'") } }))

export const usesText = {
  en: {
    sit: 'Sit',
    stand: 'Stand',
    hint: 'Drag to look around, touch an object to know it',
    scene: 'The desk, in 3D',
    things: 'On and around the desk',
    open: 'See the product',
    all: 'All',
    daily: 'Every day',
    before: 'Before',
    specs: {
      os: 'System',
      cpu: 'Processor',
      memory: 'Memory',
      disk: 'Disk',
      graphics: 'Graphics',
      screen: 'Screen',
      shell: 'Shell',
      terminal: 'Terminal',
      more: 'Desktop',
    },
    about: 'About this computer',
    pick: 'Choose a computer',
    groups: {
      ai: 'Agents and AI',
      code: 'Write code',
      data: 'APIs, data and diagnosis',
      daily: 'Daily life',
      online: 'Online services',
    },
    visit: 'Open the site',
  },
  fr: {
    sit: 'Assis',
    stand: 'Debout',
    hint: 'Glissez pour regarder autour, touchez un objet pour le connaître',
    scene: 'Le bureau, en 3D',
    things: 'Sur le bureau et autour',
    open: 'Voir le produit',
    all: 'Tout',
    daily: 'Tous les jours',
    before: 'Avant',
    specs: {
      os: 'Système',
      cpu: 'Processeur',
      memory: 'Mémoire',
      disk: 'Disque',
      graphics: 'Graphisme',
      screen: 'Écran',
      shell: 'Shell',
      terminal: 'Terminal',
      more: 'Environnement',
    },
    about: 'À propos de cet ordinateur',
    pick: 'Choisir un ordinateur',
    groups: {
      ai: 'Agents et IA',
      code: 'Écrire du code',
      data: 'API, données et diagnostic',
      daily: 'Au quotidien',
      online: 'Services en ligne',
    },
    visit: 'Ouvrir le site',
  },
}
const units = (value: string, lang: Lang) => (lang === 'fr' ? value.replace('GB', 'Go') : value)
export const spec = (machine: Machine, lang: Lang) =>
  (Object.keys(usesText.en.specs) as (keyof typeof usesText.en.specs)[]).flatMap((key) =>
    machine[key] ? [{ key, name: usesText[lang].specs[key], value: units(machine[key], lang) }] : [],
  )

export const gearMarkdown = (lang: Lang) =>
  gear.map((one) => `- ${one.to ? `[${one.name}](${one.to})` : one.name}: ${one.role[lang]}`).join('\n')
export const machinesMarkdown = (lang: Lang) =>
  machines
    .map(
      (one) =>
        `### ${one.name}\n\n${spec(one, lang)
          .map(({ name, value }) => `- ${name}: ${value}`)
          .join('\n')}`,
    )
    .join('\n\n')
export const appsMarkdown = (lang: Lang) =>
  (Object.keys(usesText.en.groups) as App['group'][])
    .map(
      (group) =>
        `### ${usesText[lang].groups[group]}\n\n${apps
          .filter((one) => one.group === group)
          .map((one) => `- [${one.name}](${one.to}): ${one.role[lang]}`)
          .join('\n')}`,
    )
    .join('\n\n')
