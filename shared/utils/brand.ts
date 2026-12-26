// The brand kit: what the page shows and what agents read come from here.
export type BrandPart = 'marks' | 'assistant' | 'colors' | 'letters' | 'materials' | 'voice' | 'motion'
type Words = Record<Lang, string>
export const brand = {
  marks: [
    { name: { en: 'The two rings', fr: 'Les deux anneaux' }, use: { en: 'A person and an agent, linked. The short signature, on any calm background.', fr: "Une personne et un agent, liés. La signature courte, sur tout fond calme." }, file: '/images/brand/rings.svg', type: 'SVG' },
    { name: { en: 'The icon', fr: "L'icône" }, use: { en: 'The portrait on orange and blue. For profiles, apps and favicons.', fr: 'Le portrait sur orange et bleu. Pour les profils, les applications et les favicons.' }, file: '/images/favicons/icon-512.png', type: 'PNG' },
    { name: { en: 'The portrait', fr: 'Le portrait' }, use: { en: 'For an article, a talk or a programme.', fr: 'Pour un article, une conférence ou un programme.' }, file: '/images/moncef.webp', type: 'WebP' },
  ] satisfies { name: Words, use: Words, file: string, type: string }[],
  assistant: [
    { name: { en: 'At rest', fr: "Au repos" }, use: { en: 'Calm and curious. It waits for you.', fr: "Calme et curieux. Il vous attend." }, file: '/images/brand/assistant/calm.png' },
    { name: { en: 'Thinking', fr: "Il réfléchit" }, use: { en: 'It looks for the answer.', fr: "Il cherche la réponse." }, file: '/images/brand/assistant/think.png' },
    { name: { en: 'Speaking', fr: "Il parle" }, use: { en: 'Its lips follow the text.', fr: "Ses lèvres suivent le texte." }, file: '/images/brand/assistant/talk.png' },
    { name: { en: 'Happy', fr: "Content" }, use: { en: 'Good news, or a tickle.', fr: "Une bonne nouvelle, ou une chatouille." }, file: '/images/brand/assistant/laugh.png' },
    { name: { en: 'Hello', fr: "Bonjour" }, use: { en: 'A wink and a wave.', fr: "Un clin d'œil et un signe de la main." }, file: '/images/brand/assistant/wink.png' },
    { name: { en: 'Asleep', fr: "Endormi" }, use: { en: 'Nobody moved for a while.', fr: "Personne n'a bougé depuis un moment." }, file: '/images/brand/assistant/sleep.png' },
  ] satisfies { name: Words, use: Words, file: string }[],
  colors: [
    { hex: '#ff6900', name: { en: 'Orange', fr: 'Orange' }, use: { en: 'The person: needs, choices, actions', fr: 'La personne : besoins, choix, actions' }, ink: '#1a0a00' },
    { hex: '#2b7fff', name: { en: 'Blue', fr: 'Bleu' }, use: { en: 'The agent: work that is automatic', fr: 'L\'agent : le travail automatique' }, ink: '#000a1f' },
    { hex: '#020618', name: { en: 'Ink', fr: 'Encre' }, use: { en: 'Text, and the main button', fr: 'Le texte, et le bouton principal' }, ink: '#ffffff' },
    { hex: '#e9f1fa', name: { en: 'Morning sky', fr: 'Ciel du matin' }, use: { en: 'The background by day', fr: 'Le fond, le jour' }, ink: '#020618' },
  ] satisfies { hex: string, name: Words, use: Words, ink: string }[],
  letters: [
    { name: 'Mona Sans', family: 'var(--font-sans)', use: { en: 'The person speaks: titles and text', fr: 'La personne parle : titres et textes' }, to: 'https://github.com/github/mona-sans' },
    { name: 'Hubot Sans', family: 'var(--font-agent)', use: { en: 'The agent speaks: what it says and does', fr: "L'agent parle : ce qu'il dit et ce qu'il fait" }, to: 'https://github.com/github/hubot-sans' },
    { name: 'Geist Mono', family: 'var(--font-mono)', use: { en: 'Code and commands', fr: 'Le code et les commandes' }, to: 'https://github.com/vercel/geist-font' },
  ] satisfies { name: string, family: string, use: Words, to: string }[],
  materials: [
    { id: 'glass', name: { en: 'Glass', fr: 'Verre' }, use: { en: 'A drop of colour behind a frosted plate. The default.', fr: 'Une goutte de couleur derrière une plaque givrée. Le choix par défaut.' } },
    { id: 'soft', name: { en: 'Soft', fr: 'Relief' }, use: { en: 'One single material, moulded by light and shadow.', fr: "Une seule matière, modelée par la lumière et l'ombre." } },
    { id: 'matte', name: { en: 'Matte', fr: 'Mat' }, use: { en: 'Paper and ink: a line, a flat shadow, no effect.', fr: 'Du papier et de l\'encre : un trait, une ombre plate, aucun effet.' } },
  ] satisfies { id: 'glass' | 'soft' | 'matte', name: Words, use: Words }[],
  voice: [
    { yes: { en: 'We looked for the slowest step, then removed it.', fr: "On a cherché l'étape la plus lente, puis on l'a supprimée." }, no: { en: 'A 10x productivity revolution.', fr: 'Une révolution de productivité x10.' }, why: { en: 'Say what changed, without showing off', fr: 'Dire ce qui a changé, sans se vanter' } },
    { yes: { en: 'Agents help the team. People decide.', fr: "Les agents aident l'équipe. Les personnes décident." }, no: { en: 'One person can replace a whole team.', fr: 'Une seule personne remplace toute une équipe.' }, why: { en: 'Never sell a dream', fr: 'Ne jamais vendre du rêve' } },
    { yes: { en: 'Your prices are ready before the shop opens.', fr: "Vos prix sont prêts avant l'ouverture du magasin." }, no: { en: 'An event-driven pricing pipeline.', fr: 'Un pipeline de pricing orienté événements.' }, why: { en: 'Start from the customer, then the technique', fr: 'Partir du client, puis de la technique' } },
  ] satisfies { yes: Words, no: Words, why: Words }[],
  motion: [
    { name: { en: 'The fusion', fr: 'La fusion' }, use: { en: 'The page falls apart into points, a face appears, and the person and the agent become one.', fr: 'La page tombe en points, un visage apparaît, et la personne et l\'agent ne font plus qu\'un.' }, file: '/videos/fusion.mp4', poster: '/videos/fusion.webp' },
    { name: { en: 'The end of the road', fr: 'Le bout de la route' }, use: { en: 'A career as a road, and what may come next, written in the sky.', fr: 'Un parcours comme une route, et la suite possible, écrite dans le ciel.' }, file: '/videos/road.mp4', poster: '/videos/road.webp' },
  ] satisfies { name: Words, use: Words, file: string, poster: string }[],
}
export const brandText = {
  en: { download: 'Download', copy: 'Copy', copied: 'Copied', sample: 'Build what matters', yes: 'We write', no: 'We avoid', apply: 'Try it on this page', host: 'Symbiose is half person, half agent: orange for the choices, blue for the automatic work. It is the assistant of the site. Touch its eyes, its head or its hands. Each expression can be downloaded.', touch: 'Touch Symbiose', shape: 'Buttons are capsules, panels are rounded. Never a square corner.' },
  fr: { download: 'Télécharger', copy: 'Copier', copied: 'Copié', sample: "Bâtir l'essentiel", yes: 'On écrit', no: 'On évite', apply: 'Essayer sur cette page', host: "Symbiose est moitié personne, moitié agent : l'orange pour les choix, le bleu pour le travail automatique. C'est l'assistant du site. Touchez ses yeux, sa tête ou ses mains. Chaque expression se télécharge.", touch: 'Toucher Symbiose', shape: 'Les boutons sont des capsules, les panneaux sont arrondis. Jamais de coin carré.' },
}
export function brandMarkdown(part: BrandPart, lang: Lang) {
  const t = brandText[lang]
  if (part === 'colors') return brand.colors.map((one) => `- ${one.name[lang]} \`${one.hex}\`: ${one.use[lang]}`).join('\n')
  if (part === 'letters') return brand.letters.map((one) => `- [${one.name}](${one.to}): ${one.use[lang]}`).join('\n')
  if (part === 'materials') return `${brand.materials.map((one) => `- ${one.name[lang]}: ${one.use[lang]}`).join('\n')}\n\n${t.shape}`
  if (part === 'voice') return brand.voice.map((one) => `- ${one.why[lang]}. ${t.yes}: "${one.yes[lang]}" ${t.no}: "${one.no[lang]}"`).join('\n')
  return (part === 'assistant' ? `${t.host}\n\n` : '') + brand[part].map((one) => `- [${one.name[lang]}](${site.url}${one.file}): ${one.use[lang]}`).join('\n')
}
