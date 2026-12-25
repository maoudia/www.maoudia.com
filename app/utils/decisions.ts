// The second game: one client situation per role. Simplified on purpose, and not real events.
export interface Choice { text: string, reply: string, value: number, trust: number, pace: number }
export interface Scene { role: string, ask: string, choices: [Choice, Choice, Choice] }
/** A choice helps when it does more good than harm. */
export const helps = ({ value, trust, pace }: Choice) => value + trust + pace > 0

const en: Scene[] = [
  { role: '1.nordnet', ask: 'Some customers cannot pay tonight. A new feature is promised for tomorrow morning.', choices: [
    { text: 'Ship the feature, then look at the payments', reply: 'The feature is live, and nobody can pay for it.', value: -15, trust: -20, pace: 10 },
    { text: 'Hold the feature, find the cause with the team, tell the business when it will be back', reply: 'Payments return, and the business knew at each moment where things stood.', value: 20, trust: 20, pace: -5 },
    { text: 'Rewrite the payment module properly', reply: 'A good idea for another month. Tonight customers are waiting.', value: -10, trust: -10, pace: -20 },
  ] },
  { role: '2.massa', ask: 'An API used by strangers all over the world needs a change that breaks their programs.', choices: [
    { text: 'Add a new version, write how to move, and ask the community first', reply: 'Two remarks from users change the design. Everyone moves without a rush.', value: 15, trust: 20, pace: -5 },
    { text: 'Change it and announce it the same day', reply: 'The network runs, and their programs stop.', value: 5, trust: -25, pace: 10 },
    { text: 'Never change it', reply: 'Nobody complains. Nothing improves either.', value: -15, trust: 0, pace: -10 },
  ] },
  { role: '3.retail', ask: 'Old, critical code slows everyone down. The business still needs its new features.', choices: [
    { text: 'Stop everything for six months and rewrite', reply: 'Six months with nothing to show, and the old bugs come back in new code.', value: -20, trust: -15, pace: -15 },
    { text: 'Leave it alone, it works', reply: 'It works today. Each change takes a little longer than the last.', value: -5, trust: -5, pace: -15 },
    { text: 'Move one part at a time behind tests, starting with what changes most', reply: 'Features keep coming, and the slowest part gets faster first.', value: 15, trust: 10, pace: 15 },
  ] },
  { role: '4.tech-lead', ask: 'An agent wrote 3,000 lines in one day. The team cannot read them all.', choices: [
    { text: 'Merge: the tests are green', reply: 'The agent wrote the tests too. The first fault reaches users.', value: -10, trust: -20, pace: 10 },
    { text: 'Agree on a short specification, cut the change into small parts, let checks do the first pass', reply: 'People read what matters, and the agent does the rest again in an hour.', value: 15, trust: 15, pace: 10 },
    { text: 'Forbid agents', reply: 'Quiet again. The team also loses the help it was starting to master.', value: -5, trust: -10, pace: -15 },
  ] },
  { role: '5.retroboard', ask: 'Agents can now work all night on their own. What do you keep for yourself?', choices: [
    { text: 'The need, the rules and the right to stop the line', reply: 'The line runs, and one person stays responsible for what comes out of it.', value: 20, trust: 15, pace: 15 },
    { text: 'Every line of code, as before', reply: 'By noon the queue is longer than the night before.', value: -5, trust: 5, pace: -20 },
    { text: 'Nothing, the agents know', reply: 'They build fast, and some of it answers a question nobody asked.', value: -20, trust: -15, pace: 15 },
  ] },
]
const fr: Scene[] = [
  { role: '1.nordnet', ask: 'Ce soir, certains clients ne peuvent plus payer. Une nouveauté est promise pour demain matin.', choices: [
    { text: 'Livrer la nouveauté, puis regarder les paiements', reply: 'La nouveauté est en ligne, et personne ne peut la payer.', value: -15, trust: -20, pace: 10 },
    { text: "Retenir la nouveauté, chercher la cause avec l'équipe, dire au métier quand ce sera rétabli", reply: 'Les paiements reviennent, et le métier a su à chaque instant où on en était.', value: 20, trust: 20, pace: -5 },
    { text: 'Réécrire proprement le module de paiement', reply: 'Une bonne idée pour un autre mois. Ce soir, des clients attendent.', value: -10, trust: -10, pace: -20 },
  ] },
  { role: '2.massa', ask: 'Une API utilisée par des inconnus dans le monde entier doit changer, et ce changement casse leurs programmes.', choices: [
    { text: "Ajouter une nouvelle version, expliquer comment migrer, et consulter d'abord la communauté", reply: 'Deux remarques changent la conception. Tout le monde migre sans urgence.', value: 15, trust: 20, pace: -5 },
    { text: "Changer et l'annoncer le jour même", reply: 'Le réseau tourne, et leurs programmes s\'arrêtent.', value: 5, trust: -25, pace: 10 },
    { text: 'Ne jamais la changer', reply: "Personne ne se plaint. Rien ne s'améliore non plus.", value: -15, trust: 0, pace: -10 },
  ] },
  { role: '3.retail', ask: "Un vieux code critique ralentit tout le monde. Le métier attend quand même ses nouveautés.", choices: [
    { text: 'Tout arrêter six mois et réécrire', reply: 'Six mois sans rien montrer, et les anciens bugs reviennent dans un code neuf.', value: -20, trust: -15, pace: -15 },
    { text: 'Ne pas y toucher, il marche', reply: "Il marche aujourd'hui. Chaque changement prend un peu plus de temps que le précédent.", value: -5, trust: -5, pace: -15 },
    { text: 'Déplacer une partie à la fois, sous tests, en commençant par ce qui change le plus', reply: "Les nouveautés continuent d'arriver, et le plus lent s'accélère en premier.", value: 15, trust: 10, pace: 15 },
  ] },
  { role: '4.tech-lead', ask: "Un agent a écrit 3 000 lignes en un jour. L'équipe ne peut pas tout lire.", choices: [
    { text: 'Fusionner : les tests sont verts', reply: "L'agent a aussi écrit les tests. Le premier défaut arrive chez les utilisateurs.", value: -10, trust: -20, pace: 10 },
    { text: "S'accorder sur une courte spécification, découper le changement, laisser les contrôles faire le premier tri", reply: "Les gens lisent ce qui compte, et l'agent refait le reste en une heure.", value: 15, trust: 15, pace: 10 },
    { text: 'Interdire les agents', reply: "Le calme revient. L'équipe perd aussi une aide qu'elle commençait à maîtriser.", value: -5, trust: -10, pace: -15 },
  ] },
  { role: '5.retroboard', ask: 'Les agents peuvent maintenant travailler seuls toute la nuit. Que gardez-vous pour vous ?', choices: [
    { text: "Le besoin, les règles et le droit d'arrêter la chaîne", reply: 'La chaîne tourne, et une personne reste responsable de ce qui en sort.', value: 20, trust: 15, pace: 15 },
    { text: 'Chaque ligne de code, comme avant', reply: "À midi, la file est plus longue que la veille.", value: -5, trust: 5, pace: -20 },
    { text: 'Rien, les agents savent faire', reply: "Ils construisent vite, et une partie répond à une question que personne n'a posée.", value: -20, trust: -15, pace: 15 },
  ] },
]
export const scenes: Record<Lang, Scene[]> = { en, fr }

/** The third game: work from each role, with the four answers that decide how to do it today. */
const jobs: { role: string, en: string, fr: string, need: Need }[] = [
  { role: '1.nordnet', en: 'Connect a payment platform', fr: 'Brancher une plateforme de paiement', need: { clear: true, checkable: true, often: false, costly: true } },
  { role: '2.massa', en: 'Publish the API documentation at each version', fr: "Publier la documentation de l'API à chaque version", need: { clear: true, checkable: true, often: true, costly: false } },
  { role: '2.massa', en: 'Find the right words for a worried community', fr: 'Trouver les mots pour une communauté inquiète', need: { clear: false, checkable: false, often: false, costly: true } },
  { role: '3.retail', en: 'Update the libraries of every service', fr: 'Mettre à jour les bibliothèques de tous les services', need: { clear: true, checkable: true, often: true, costly: false } },
  { role: '3.retail', en: 'Restructure a critical module', fr: 'Restructurer un module critique', need: { clear: true, checkable: true, often: false, costly: true } },
  { role: '4.tech-lead', en: 'Agree with the business on what a good price is', fr: "S'accorder avec le métier sur ce qu'est un bon prix", need: { clear: false, checkable: true, often: false, costly: true } },
  { role: '4.tech-lead', en: 'Explore a new kind of chart for decisions', fr: 'Explorer un nouveau graphique pour décider', need: { clear: false, checkable: true, often: false, costly: false } },
  { role: '5.retroboard', en: 'Add a theme to the board', fr: 'Ajouter un thème au tableau', need: { clear: true, checkable: true, often: true, costly: false } },
]
export const factoryJobs = (lang: Lang) => jobs.map((job) => ({ role: job.role, name: job[lang], need: job.need, ...assessNeed(job.need) }))
