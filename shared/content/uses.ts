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
export const apps: App[] = [
  {
    group: 'ai',
    name: 'Claude',
    to: 'https://claude.com/',
    role: {
      en: 'Thinks a problem through, reads long documents',
      fr: 'Pour réfléchir à un problème et lire de longs documents',
    },
  },
  {
    group: 'ai',
    name: 'Claude Code',
    to: 'https://claude.com/product/claude-code',
    role: { en: 'Coding agent, in the terminal', fr: 'Agent de code, dans le terminal' },
  },
  {
    group: 'ai',
    name: 'OpenCode',
    to: 'https://opencode.ai/',
    role: {
      en: 'Open source coding agent, with the model of your choice',
      fr: 'Agent de code open source, avec le modèle de son choix',
    },
  },
  {
    group: 'ai',
    name: 'T3 Code',
    to: 'https://t3.codes/',
    role: {
      en: 'Runs several coding agents side by side, each on its branch',
      fr: 'Mène plusieurs agents de code côte à côte, chacun sur sa branche',
    },
  },
  {
    group: 'ai',
    name: 'GitHub Copilot app',
    to: 'https://github.com/github/app',
    role: { en: 'Follows agents from a ticket to a pull request', fr: 'Suit des agents, du ticket à la pull request' },
  },
  {
    group: 'ai',
    name: 'Skills',
    to: 'https://agentskills.io/',
    role: {
      en: 'What an agent has to know before a task, written once',
      fr: "Ce qu'un agent doit savoir avant une tâche, écrit une fois",
    },
    icon: 'i-lucide-book-open-check',
  },
  {
    group: 'ai',
    name: 'MCP',
    to: 'https://modelcontextprotocol.io/',
    role: { en: 'Give an agent access to a tool, with limits', fr: 'Ouvrent un outil à un agent, avec des limites' },
  },
  {
    group: 'ai',
    name: 'oMLX',
    to: 'https://omlx.ai/',
    role: { en: 'Runs open models on a Mac', fr: 'Fait tourner des modèles ouverts sur un Mac' },
  },
  {
    group: 'ai',
    name: 'LM Studio',
    to: 'https://lmstudio.ai/',
    role: { en: 'Finds, tries and serves local models', fr: 'Trouve, essaie et sert des modèles locaux' },
  },
  {
    group: 'ai',
    name: 'Unsloth Studio',
    to: 'https://unsloth.ai/docs/new/studio',
    role: {
      en: 'Runs open models and trains them on your examples',
      fr: 'Fait tourner des modèles ouverts et les entraîne sur ses exemples',
    },
  },
  {
    group: 'ai',
    name: 'LMKit Studio',
    to: 'https://github.com/maoudia/litertlm-tools',
    role: { en: 'My own app for local models', fr: 'Ma propre application pour les modèles locaux' },
  },
  {
    group: 'code',
    name: 'IntelliJ IDEA',
    to: 'https://www.jetbrains.com/idea/',
    role: { en: 'Java and Kotlin', fr: 'Java et Kotlin' },
  },
  {
    group: 'code',
    name: 'Visual Studio Code',
    to: 'https://code.visualstudio.com/',
    role: { en: 'Everything else', fr: 'Tout le reste' },
  },
  {
    group: 'code',
    name: 'Android Studio',
    to: 'https://developer.android.com/studio',
    role: { en: 'Android', fr: 'Android' },
  },
  {
    group: 'code',
    name: 'Toolbox App',
    to: 'https://www.jetbrains.com/toolbox-app/',
    role: { en: 'Installs and updates the JetBrains IDEs', fr: 'Installe et met à jour les IDE JetBrains' },
  },
  {
    group: 'code',
    name: 'Git',
    to: 'https://git-scm.com/',
    role: { en: 'Version control', fr: 'Gestion de versions' },
  },
  {
    group: 'code',
    name: 'GitKraken',
    to: 'https://www.gitkraken.com/',
    role: { en: 'Git, with a graph you can see', fr: "Git, avec un graphe que l'on voit" },
  },
  {
    group: 'code',
    name: 'Docker',
    to: 'https://www.docker.com/',
    role: { en: 'Builds and runs containers', fr: 'Construit et lance des conteneurs' },
  },
  {
    group: 'code',
    name: 'Portainer',
    to: 'https://www.portainer.io/',
    role: { en: 'Shows and manages the containers at home', fr: 'Montre et gère les conteneurs de la maison' },
  },
  {
    group: 'code',
    name: 'Oh My Zsh',
    to: 'https://ohmyz.sh/',
    role: { en: 'Manages the zsh configuration', fr: 'Gère la configuration de zsh' },
  },
  {
    group: 'code',
    name: 'Windows Terminal',
    to: 'https://github.com/microsoft/terminal',
    role: { en: 'Terminal on Windows', fr: 'Terminal sous Windows' },
  },
  {
    group: 'code',
    name: 'Deepin Terminal',
    to: 'https://www.deepin.org/en/original/deepin-terminal/',
    role: { en: 'Terminal on Linux', fr: 'Terminal sous Linux' },
  },
  {
    group: 'code',
    name: 'Hugo',
    to: 'https://gohugo.io/',
    role: {
      en: 'Static sites. It built this one until 2026',
      fr: "Sites statiques. Il a construit celui-ci jusqu'en 2026",
    },
  },
  {
    group: 'code',
    name: 'Asciidoctor',
    to: 'https://asciidoctor.org/',
    role: { en: 'Turns AsciiDoc into pages and documents', fr: 'Transforme AsciiDoc en pages et en documents' },
  },
  {
    group: 'data',
    name: 'Bruno',
    to: 'https://www.usebruno.com/',
    role: { en: 'HTTP requests as files, in the repository', fr: 'Des requêtes HTTP en fichiers, dans le dépôt' },
  },
  {
    group: 'data',
    name: 'Postman',
    to: 'https://www.postman.com/',
    role: { en: 'Tries and documents HTTP APIs', fr: 'Essaie et documente les API HTTP' },
  },
  {
    group: 'data',
    name: 'Altair',
    to: 'https://altairgraphql.dev/',
    role: { en: 'Tries GraphQL APIs', fr: 'Essaie les API GraphQL' },
  },
  {
    group: 'data',
    name: 'HeidiSQL',
    to: 'https://www.heidisql.com/',
    role: { en: 'Manages MySQL and its forks', fr: 'Administre MySQL et ses dérivés' },
  },
  {
    group: 'data',
    name: 'NoSQLBooster',
    to: 'https://nosqlbooster.com/',
    role: { en: 'Explores MongoDB', fr: 'Explore MongoDB' },
  },
  {
    group: 'data',
    name: 'VisualVM',
    to: 'https://visualvm.github.io/',
    role: { en: 'Shows what a JVM is doing', fr: 'Montre ce que fait une JVM' },
  },
  {
    group: 'data',
    name: 'Lighthouse',
    to: 'https://developer.chrome.com/docs/lighthouse/',
    role: { en: 'Measures the quality of a page', fr: "Mesure la qualité d'une page" },
  },
  {
    group: 'data',
    name: 'Diagrams.net',
    to: 'https://www.drawio.com/',
    role: { en: 'Draws diagrams', fr: 'Dessine des diagrammes' },
  },
  {
    group: 'daily',
    name: 'Brave',
    to: 'https://brave.com/',
    role: { en: 'Browser that blocks trackers', fr: 'Navigateur qui bloque les traqueurs' },
  },
  {
    group: 'daily',
    name: 'Nextcloud',
    to: 'https://nextcloud.com/',
    role: {
      en: 'Files, calendar and contacts, on my own server',
      fr: 'Fichiers, agenda et contacts, sur mon propre serveur',
    },
  },
  {
    group: 'daily',
    name: 'Plex',
    to: 'https://www.plex.tv/',
    role: { en: 'Films and music, on every screen at home', fr: 'Films et musique, sur tous les écrans de la maison' },
  },
  {
    group: 'daily',
    name: 'Joplin',
    to: 'https://joplinapp.org/',
    role: { en: 'Notes in Markdown', fr: 'Notes en Markdown' },
  },
  {
    group: 'daily',
    name: 'KeePassXC',
    to: 'https://keepassxc.org/',
    role: { en: 'Passwords, in a local file', fr: 'Mots de passe, dans un fichier local' },
  },
  {
    group: 'daily',
    name: 'Syncthing',
    to: 'https://syncthing.net/',
    role: { en: 'Synchronises files between my machines', fr: 'Synchronise les fichiers entre mes machines' },
  },
  {
    group: 'daily',
    name: 'Focus To-Do',
    to: 'https://www.focustodo.cn/',
    role: { en: 'Tasks and Pomodoro timer', fr: 'Tâches et minuteur Pomodoro' },
  },
  {
    group: 'daily',
    name: 'Calibre',
    to: 'https://calibre-ebook.com/',
    role: { en: 'Sorts e-books', fr: 'Range les livres électroniques' },
  },
  {
    group: 'daily',
    name: 'FileZilla',
    to: 'https://filezilla-project.org/',
    role: { en: 'Transfers files over FTP', fr: 'Transfère des fichiers en FTP' },
  },
  {
    group: 'daily',
    name: 'mRemoteNG',
    to: 'https://mremoteng.org/',
    role: { en: 'Remote connections, in tabs', fr: 'Connexions distantes, en onglets' },
  },
  {
    group: 'online',
    name: 'GitHub',
    to: 'https://github.com/',
    role: { en: 'Code, reviews and issues', fr: 'Code, relectures et tickets' },
  },
  {
    group: 'online',
    name: 'GitHub Actions',
    to: 'https://github.com/features/actions',
    role: { en: 'Builds, tests and publishes', fr: 'Construit, teste et publie' },
  },
  {
    group: 'online',
    name: 'GitLab',
    to: 'https://gitlab.com/',
    role: { en: 'Code and pipelines', fr: 'Code et pipelines' },
  },
  {
    group: 'online',
    name: 'Cloudflare',
    to: 'https://www.cloudflare.com/',
    role: { en: 'Hosts this site, close to its readers', fr: 'Héberge ce site, près de ses lecteurs' },
  },
  {
    group: 'online',
    name: 'Algolia',
    to: 'https://www.algolia.com/',
    role: { en: 'The search of this site', fr: 'La recherche de ce site' },
  },
  {
    group: 'online',
    name: 'Giscus',
    to: 'https://giscus.app/',
    role: { en: 'Comments, in GitHub Discussions', fr: 'Commentaires, dans GitHub Discussions' },
  },
  {
    group: 'online',
    name: 'Elastic Stack',
    to: 'https://www.elastic.co/elastic-stack/',
    role: { en: 'Searches in logs', fr: 'Recherche dans les logs' },
  },
  {
    group: 'online',
    name: 'Kong',
    to: 'https://konghq.com/',
    role: { en: 'API gateway', fr: "Passerelle d'API" },
  },
  {
    group: 'online',
    name: 'Consul',
    to: 'https://www.consul.io/',
    role: { en: 'Finds and links services', fr: 'Trouve et relie les services' },
  },
  {
    group: 'online',
    name: 'Microcks',
    to: 'https://microcks.io/',
    role: { en: 'Turns an API contract into a mock', fr: "Transforme un contrat d'API en simulation" },
  },
  {
    group: 'online',
    name: 'Apicurio',
    to: 'https://www.apicur.io/',
    role: { en: 'Designs APIs', fr: 'Conçoit des API' },
  },
  {
    group: 'online',
    name: 'Jira',
    to: 'https://www.atlassian.com/software/jira',
    role: { en: 'Tickets', fr: 'Tickets' },
  },
  {
    group: 'online',
    name: 'WakaTime',
    to: 'https://wakatime.com/',
    role: { en: 'Shows where coding time goes', fr: 'Montre où passe le temps de code' },
  },
  {
    group: 'online',
    name: 'Rainbow',
    to: 'https://www.openrainbow.com/',
    role: { en: 'Calls and messages', fr: 'Appels et messages' },
  },
  {
    group: 'online',
    name: 'Domain.com',
    to: 'https://domain.com/',
    role: { en: 'Domain names', fr: 'Noms de domaine' },
  },
]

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
