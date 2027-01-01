// The brand kit: what the page shows and what agents read come from here.
import { type Lang, site } from '../kernel/site.ts'

export type BrandPart =
  'marks' | 'assistant' | 'colors' | 'letters' | 'materials' | 'voice' | 'motion' | 'studio' | 'maidaf'
type Words = Record<Lang, string>
/** A sign to download. `sits` is a person cut at the bottom: the picture stands on the edge. */
export interface Mark {
  name: Words
  use: Words
  file: string
  type: string
  w: number
  h: number
  sits?: boolean
  /** The same picture, larger, for the download. */ full?: string
  /** The width in pixels of that picture, when `w` is not it. */ real?: number
  /** A light copy, for the page. */ see?: string
}
const pose = (name: string) => ({
  file: `/images/brand/assistant/${name}.png`,
  see: `/images/brand/assistant/${name}.webp`,
  full: `/images/brand/assistant/large/${name}.webp`,
  real: 4096,
  w: 800,
  h: 896,
  type: 'PNG',
})
export const brand = {
  marks: [
    {
      name: { en: 'The two rings', fr: 'Les deux anneaux' },
      use: {
        en: 'A person and an agent, linked. The short signature, on any calm background.',
        fr: 'Une personne et un agent, liés. La signature courte, sur tout fond calme.',
      },
      file: '/images/brand/rings.svg',
      w: 44,
      h: 28,
      type: 'SVG',
    },
    {
      name: { en: 'The icon', fr: "L'icône" },
      use: {
        en: 'The portrait on orange and blue. For profiles, apps and favicons.',
        fr: 'Le portrait sur orange et bleu. Pour les profils, les applications et les favicons.',
      },
      file: '/images/favicons/icon-512.png',
      full: '/images/brand/icon-2048.webp',
      real: 2048,
      w: 512,
      h: 512,
      type: 'PNG',
    },
    {
      name: { en: 'The portrait', fr: 'Le portrait' },
      use: { en: 'For an article, a talk or a programme.', fr: 'Pour un article, une conférence ou un programme.' },
      file: '/images/moncef.webp',
      sits: true,
      w: 986,
      h: 1120,
      type: 'WebP',
    },
  ] as Mark[],
  assistant: [
    {
      name: { en: 'At rest', fr: 'Au repos' },
      use: { en: 'Calm and curious. It waits for you.', fr: 'Calme et curieux. Il vous attend.' },
      ...pose('calm'),
    },
    {
      name: { en: 'Thinking', fr: 'Il réfléchit' },
      use: { en: 'It looks for the answer.', fr: 'Il cherche la réponse.' },
      ...pose('think'),
    },
    {
      name: { en: 'Speaking', fr: 'Il parle' },
      use: { en: 'Its lips follow the text.', fr: 'Ses lèvres suivent le texte.' },
      ...pose('talk'),
    },
    {
      name: { en: 'Happy', fr: 'Content' },
      use: { en: 'Good news, or a tickle.', fr: 'Une bonne nouvelle, ou une chatouille.' },
      ...pose('laugh'),
    },
    {
      name: { en: 'Hello', fr: 'Bonjour' },
      use: { en: 'A wink and a wave.', fr: "Un clin d'œil et un signe de la main." },
      ...pose('wink'),
    },
    {
      name: { en: 'Asleep', fr: 'Endormi' },
      use: { en: 'Nobody moved for a while.', fr: "Personne n'a bougé depuis un moment." },
      ...pose('sleep'),
    },
  ] as Mark[],
  colors: [
    {
      hex: '#ff6900',
      name: { en: 'Orange', fr: 'Orange' },
      use: { en: 'The person: needs, choices, actions', fr: 'La personne : besoins, choix, actions' },
      ink: '#1a0a00',
    },
    {
      hex: '#2b7fff',
      name: { en: 'Blue', fr: 'Bleu' },
      use: { en: 'The agent: work that is automatic', fr: "L'agent : le travail automatique" },
      ink: '#000a1f',
    },
    {
      hex: '#020618',
      name: { en: 'Ink', fr: 'Encre' },
      use: { en: 'Text, and the main button', fr: 'Le texte, et le bouton principal' },
      ink: '#ffffff',
    },
    {
      hex: '#e9f1fa',
      name: { en: 'Morning sky', fr: 'Ciel du matin' },
      use: { en: 'The background by day', fr: 'Le fond, le jour' },
      ink: '#020618',
    },
  ] satisfies { hex: string; name: Words; use: Words; ink: string }[],
  letters: [
    {
      name: 'Mona Sans',
      family: 'var(--font-sans)',
      use: { en: 'The person speaks: titles and text', fr: 'La personne parle : titres et textes' },
      to: 'https://github.com/github/mona-sans',
    },
    {
      name: 'Hubot Sans',
      family: 'var(--font-agent)',
      use: { en: 'The agent speaks: what it says and does', fr: "L'agent parle : ce qu'il dit et ce qu'il fait" },
      to: 'https://github.com/github/hubot-sans',
    },
    {
      name: 'Geist Mono',
      family: 'var(--font-mono)',
      use: { en: 'Code and commands', fr: 'Le code et les commandes' },
      to: 'https://github.com/vercel/geist-font',
    },
  ] satisfies { name: string; family: string; use: Words; to: string }[],
  materials: [
    {
      id: 'glass',
      name: { en: 'Glass', fr: 'Verre' },
      use: {
        en: 'A drop of colour behind a frosted plate. The default.',
        fr: 'Une goutte de couleur derrière une plaque givrée. Le choix par défaut.',
      },
    },
    {
      id: 'soft',
      name: { en: 'Soft', fr: 'Relief' },
      use: {
        en: 'One single material, moulded by light and shadow.',
        fr: "Une seule matière, modelée par la lumière et l'ombre.",
      },
    },
    {
      id: 'matte',
      name: { en: 'Matte', fr: 'Mat' },
      use: {
        en: 'Paper and ink: a line, a flat shadow, no effect.',
        fr: "Du papier et de l'encre : un trait, une ombre plate, aucun effet.",
      },
    },
  ] satisfies { id: 'glass' | 'soft' | 'matte'; name: Words; use: Words }[],
  voice: [
    {
      yes: {
        en: 'We looked for the slowest step, then removed it.',
        fr: "On a cherché l'étape la plus lente, puis on l'a supprimée.",
      },
      no: { en: 'A 10x productivity revolution.', fr: 'Une révolution de productivité x10.' },
      why: { en: 'Say what changed, without showing off', fr: 'Dire ce qui a changé, sans se vanter' },
    },
    {
      yes: { en: 'Agents help the team. People decide.', fr: "Les agents aident l'équipe. Les personnes décident." },
      no: { en: 'One person can replace a whole team.', fr: 'Une seule personne remplace toute une équipe.' },
      why: { en: 'Never sell a dream', fr: 'Ne jamais vendre du rêve' },
    },
    {
      yes: { en: 'Your order is ready when you arrive.', fr: 'Votre commande est prête quand vous arrivez.' },
      no: { en: 'An event-driven order pipeline.', fr: 'Un pipeline de commandes orienté événements.' },
      why: { en: 'Start from the customer, then the technique', fr: 'Partir du client, puis de la technique' },
    },
  ] satisfies { yes: Words; no: Words; why: Words }[],
  maidaf: [
    {
      name: { en: 'The logo', fr: 'Le logo' },
      use: {
        en: 'The mark and the name. On white, or on a light background.',
        fr: 'Le signe et le nom. Sur du blanc, ou sur un fond clair.',
      },
      file: '/images/brand/maidaf/logo.svg',
      w: 253.8,
      h: 64,
      type: 'SVG',
    },
    {
      name: { en: 'The logo, in white', fr: 'Le logo, en blanc' },
      use: { en: 'The same one, on a dark background.', fr: 'Le même, sur un fond sombre.' },
      file: '/images/brand/maidaf/logo-white.svg',
      w: 253.8,
      h: 64,
      type: 'SVG',
    },
    {
      name: { en: 'The icon', fr: "L'icône" },
      use: { en: 'For apps, profiles and favicons.', fr: 'Pour les applications, les profils et les favicons.' },
      file: '/images/brand/maidaf/icon.svg',
      w: 64,
      h: 64,
      type: 'SVG',
    },
    {
      name: { en: 'The mark', fr: 'Le signe' },
      use: {
        en: 'An M, and a coral dot. When the name is already written next to it.',
        fr: 'Un M et un point corail. Quand le nom est déjà écrit à côté.',
      },
      file: '/images/brand/maidaf/mark.svg',
      w: 52,
      h: 48,
      type: 'SVG',
    },
    {
      name: { en: 'The mark, in white', fr: 'Le signe, en blanc' },
      use: { en: 'On blue, or on a photo.', fr: 'Sur du bleu, ou sur une photo.' },
      file: '/images/brand/maidaf/mark-white.svg',
      w: 52,
      h: 48,
      type: 'SVG',
    },
    {
      name: { en: 'The mark, one ink', fr: 'Le signe, une encre' },
      use: {
        en: 'For a stamp, an engraving or a black and white print.',
        fr: 'Pour un tampon, une gravure ou une impression en noir et blanc.',
      },
      file: '/images/brand/maidaf/mark-mono.svg',
      w: 52,
      h: 48,
      type: 'SVG',
    },
  ] as Mark[],
  maidafColors: [
    { hex: '#2433ff', name: { en: 'Blue', fr: 'Bleu' }, ink: '#ffffff' },
    { hex: '#ff5d3b', name: { en: 'Coral', fr: 'Corail' }, ink: '#0b1033' },
    { hex: '#9cf0c4', name: { en: 'Mint', fr: 'Menthe' }, ink: '#0b1033' },
    { hex: '#0b1033', name: { en: 'Navy', fr: 'Marine' }, ink: '#ffffff' },
  ] satisfies { hex: string; name: Words; ink: string }[],
  motion: [
    {
      name: { en: 'The fusion', fr: 'La fusion' },
      use: {
        en: 'The page falls apart into points, a face appears, and the person and the agent become one.',
        fr: "La page tombe en points, un visage apparaît, et la personne et l'agent ne font plus qu'un.",
      },
      file: { en: '/videos/fusion-en.mp4', fr: '/videos/fusion-fr.mp4' },
      poster: { en: '/videos/fusion-en.webp', fr: '/videos/fusion-fr.webp' },
    },
    {
      name: { en: 'The end of the road', fr: 'Le bout de la route' },
      use: {
        en: 'A career as a road, and what may come next, written in the sky.',
        fr: 'Un parcours comme une route, et la suite possible, écrite dans le ciel.',
      },
      file: { en: '/videos/road-en.mp4', fr: '/videos/road-fr.mp4' },
      poster: { en: '/videos/road-en.webp', fr: '/videos/road-fr.webp' },
    },
  ] satisfies { name: Words; use: Words; file: Words; poster: Words }[],
}
export const brandText = {
  en: {
    download: 'Download',
    ground: 'Background',
    none: 'None',
    duo: 'Orange and blue',
    own: 'Your colour',
    size: 'Width',
    format: 'File',
    soft: 'Larger than the photo: it will look a little soft.',
    failed: 'This file could not be drawn. Try again.',
    copy: 'Copy',
    copied: 'Copied',
    sample: 'Build what matters',
    yes: 'We write',
    no: 'We avoid',
    apply: 'Try it on this page',
    host: 'Symbiose is half person, half agent: orange for the choices, blue for the automatic work. It is the assistant of the site. Touch its eyes, its head or its hands. Each expression can be downloaded.',
    touch: 'Touch Symbiose',
    company:
      'The software company of Moncef AOUDIA, in Lille. Its own colours and its own letters, Bricolage Grotesque.',
    open: 'Make the MAIDAF files',
    shape: 'Buttons are capsules, panels are rounded. Never a square corner.',
  },
  fr: {
    download: 'Télécharger',
    ground: 'Arrière-plan',
    none: 'Aucun',
    duo: 'Orange et bleu',
    own: 'Votre couleur',
    size: 'Largeur',
    format: 'Fichier',
    soft: 'Plus grand que la photo : elle sera un peu moins nette.',
    failed: "Ce fichier n'a pas pu être dessiné. Réessayez.",
    copy: 'Copier',
    copied: 'Copié',
    sample: "Bâtir l'essentiel",
    yes: 'On écrit',
    no: 'On évite',
    apply: 'Essayer sur cette page',
    host: "Symbiose est moitié personne, moitié agent : l'orange pour les choix, le bleu pour le travail automatique. C'est l'assistant du site. Touchez ses yeux, sa tête ou ses mains. Chaque expression se télécharge.",
    touch: 'Toucher Symbiose',
    company:
      'La société de logiciel de Moncef AOUDIA, à Lille. Ses propres couleurs et sa propre police, Bricolage Grotesque.',
    open: 'Créer les fichiers MAIDAF',
    shape: 'Les boutons sont des capsules, les panneaux sont arrondis. Jamais de coin carré.',
  },
}
/** The sizes of the studio. With a source, the size is the one the network asks for; without, it is the one in common use. `max` is a weight in bytes, `safe` the middle part that every screen shows, `photo` the place that the profile picture hides, about: x, y and radius, in widths and heights of the picture.
 * An icon can be a full square without transparency (`solid`), leave room for the mask of the phone (`pad`), or be the subject alone (`layer`). */
export type StudioKind = 'banner' | 'icon' | 'wall' | 'sign'
export interface Format {
  id: string
  group: string
  name: Words | string
  icon: string
  w: number
  h: number
  pad?: number
  solid?: boolean
  layer?: boolean
  max?: number
  source?: string
  safe?: [number, number]
  photo?: [number, number, number]
}
const IN = 'https://www.linkedin.com/help/linkedin/answer'
const YT = 'https://support.google.com/youtube/answer/10456525'
const FB = 'https://www.facebook.com/help/125379114252045'
const MA = 'https://docs.joinmastodon.org/user/profile/'
export const formats: Record<StudioKind, Format[]> = {
  sign: [
    { group: 'work', id: 'square', name: { en: 'Square', fr: 'Carré' }, icon: 'i-lucide-square', w: 1080, h: 1080 },
    {
      group: 'work',
      id: 'slide',
      name: { en: 'Slide', fr: 'Diapositive' },
      icon: 'i-lucide-presentation',
      w: 1920,
      h: 1080,
    },
    {
      group: 'work',
      id: 'strip',
      name: { en: 'Strip', fr: 'Bandeau' },
      icon: 'i-lucide-rectangle-horizontal',
      w: 1600,
      h: 500,
    },
    {
      group: 'work',
      id: 'sticker',
      name: { en: 'Sticker', fr: 'Autocollant' },
      icon: 'i-lucide-sticker',
      w: 512,
      h: 512,
    },
  ],
  banner: [
    {
      group: 'net',
      id: 'linkedin',
      name: { en: 'LinkedIn, profile', fr: 'LinkedIn, profil' },
      icon: 'i-simple-icons-linkedin',
      w: 1584,
      h: 396,
      max: 8e6,
      source: `${IN}/a568217`,
      photo: [0.131, 0.909, 0.101],
    },
    {
      group: 'net',
      id: 'linkedin-page',
      name: { en: 'LinkedIn, company', fr: 'LinkedIn, entreprise' },
      icon: 'i-simple-icons-linkedin',
      w: 1512,
      h: 256,
      max: 3e6,
      source: `${IN}/a563309`,
      photo: [0.09, 1, 0.06],
    },
    { group: 'net', id: 'x', name: 'X', icon: 'i-simple-icons-x', w: 1500, h: 500, max: 2e6, photo: [0.138, 1, 0.112] },
    {
      group: 'net',
      id: 'youtube',
      name: 'YouTube',
      icon: 'i-simple-icons-youtube',
      w: 2560,
      h: 1440,
      max: 6e6,
      source: YT,
      safe: [1235 / 2048, 338 / 1152],
    },
    {
      group: 'net',
      id: 'github',
      name: { en: 'GitHub, project', fr: 'GitHub, projet' },
      icon: 'i-simple-icons-github',
      w: 1280,
      h: 640,
      max: 1e6,
      source:
        'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview',
    },
    {
      group: 'net',
      id: 'facebook',
      name: 'Facebook',
      icon: 'i-simple-icons-facebook',
      w: 851,
      h: 315,
      max: 1e5,
      source: FB,
      photo: [0.13, 1, 0.11],
    },
    {
      group: 'net',
      id: 'mastodon',
      name: 'Mastodon',
      icon: 'i-simple-icons-mastodon',
      w: 1500,
      h: 500,
      max: 2e6,
      source: MA,
      photo: [0.1, 1, 0.08],
    },
    {
      group: 'net',
      id: 'bluesky',
      name: 'Bluesky',
      icon: 'i-simple-icons-bluesky',
      w: 1500,
      h: 500,
      max: 1e6,
      photo: [0.1, 1, 0.08],
    },
    {
      group: 'net',
      id: 'link',
      name: { en: 'Shared link', fr: 'Lien partagé' },
      icon: 'i-lucide-link',
      w: 1200,
      h: 630,
      max: 5e6,
    },
    {
      group: 'net',
      id: 'instagram',
      name: { en: 'Instagram, square', fr: 'Instagram, carré' },
      icon: 'i-simple-icons-instagram',
      w: 1080,
      h: 1080,
      max: 8e6,
    },
    {
      group: 'net',
      id: 'instagram-tall',
      name: { en: 'Instagram, portrait', fr: 'Instagram, portrait' },
      icon: 'i-simple-icons-instagram',
      w: 1080,
      h: 1350,
      max: 8e6,
    },
    {
      group: 'net',
      id: 'story',
      name: 'Story',
      icon: 'i-lucide-smartphone',
      w: 1080,
      h: 1920,
      max: 8e6,
      safe: [0.88, 0.72],
    },
    {
      group: 'work',
      id: 'slide',
      name: { en: 'Slide, video background', fr: 'Diapositive, fond de visio' },
      icon: 'i-lucide-presentation',
      w: 1920,
      h: 1080,
    },
    {
      group: 'work',
      id: 'mail',
      name: { en: 'E-mail signature', fr: 'Signature e-mail' },
      icon: 'i-lucide-mail',
      w: 1200,
      h: 400,
      max: 1e6,
    },
    {
      group: 'work',
      id: 'card',
      name: { en: 'Business card, 85 × 55 mm', fr: 'Carte de visite, 85 × 55 mm' },
      icon: 'i-lucide-contact',
      w: 1004,
      h: 650,
    },
    {
      group: 'work',
      id: 'poster',
      name: { en: 'Poster, A4', fr: 'Affiche, A4' },
      icon: 'i-lucide-file-image',
      w: 2480,
      h: 3508,
    },
  ],
  icon: [
    {
      group: 'net',
      id: 'linkedin',
      name: { en: 'LinkedIn, logo', fr: 'LinkedIn, logo' },
      icon: 'i-simple-icons-linkedin',
      w: 400,
      h: 400,
      max: 3e6,
      source: `${IN}/a563309`,
    },
    { group: 'net', id: 'x', name: 'X', icon: 'i-simple-icons-x', w: 400, h: 400, max: 2e6 },
    { group: 'net', id: 'github', name: 'GitHub', icon: 'i-simple-icons-github', w: 500, h: 500, max: 1e6 },
    { group: 'net', id: 'youtube', name: 'YouTube', icon: 'i-simple-icons-youtube', w: 800, h: 800, max: 15e6 },
    { group: 'net', id: 'facebook', name: 'Facebook', icon: 'i-simple-icons-facebook', w: 320, h: 320, source: FB },
    {
      group: 'net',
      id: 'mastodon',
      name: 'Mastodon',
      icon: 'i-simple-icons-mastodon',
      w: 400,
      h: 400,
      max: 2e6,
      source: MA,
    },
    { group: 'net', id: 'instagram', name: 'Instagram', icon: 'i-simple-icons-instagram', w: 320, h: 320 },
    ...[16, 32, 48].map((w) => ({
      group: 'web',
      id: `favicon-${w}`,
      name: 'Favicon',
      icon: 'i-lucide-globe',
      w,
      h: w,
    })),
    ...[192, 512].map((w) => ({
      group: 'web',
      id: `icon-${w}`,
      name: { en: 'Installed site', fr: 'Site installé' },
      icon: 'i-lucide-app-window',
      w,
      h: w,
    })),
    {
      group: 'web',
      id: 'maskable-512',
      name: { en: 'Installed site, cut by the phone', fr: 'Site installé, découpé par le téléphone' },
      icon: 'i-lucide-app-window',
      w: 512,
      h: 512,
      solid: true,
      pad: 0.78,
    },
    ...(
      [
        [1024, 'App Store'],
        [180, 'iPhone'],
        [167, 'iPad Pro'],
        [152, 'iPad'],
        [120, { en: 'iPhone, small', fr: 'iPhone, petit' }],
      ] as const
    ).map(([w, name]) => ({
      group: 'apple',
      id: `apple-${w}`,
      name,
      icon: 'i-simple-icons-apple',
      w,
      h: w,
      solid: true,
    })),
    {
      group: 'android',
      id: 'play-512',
      name: 'Google Play',
      icon: 'i-simple-icons-googleplay',
      w: 512,
      h: 512,
      solid: true,
    },
    {
      group: 'android',
      id: 'adaptive-432',
      name: { en: 'Front layer', fr: 'Calque avant' },
      icon: 'i-simple-icons-android',
      w: 432,
      h: 432,
      layer: true,
      pad: 0.6,
    },
    ...[192, 144, 96, 72, 48].map((w) => ({
      group: 'android',
      id: `android-${w}`,
      name: 'Android',
      icon: 'i-simple-icons-android',
      w,
      h: w,
    })),
    ...[256, 150, 44].map((w) => ({
      group: 'windows',
      id: `windows-${w}`,
      name: 'Windows',
      icon: 'i-lucide-monitor',
      w,
      h: w,
    })),
  ],
  wall: [
    {
      group: 'phone',
      id: 'iphone-large',
      name: 'iPhone Pro Max',
      icon: 'i-simple-icons-apple',
      w: 1320,
      h: 2868,
      max: 8e6,
    },
    { group: 'phone', id: 'iphone', name: 'iPhone', icon: 'i-simple-icons-apple', w: 1206, h: 2622, max: 8e6 },
    { group: 'phone', id: 'android', name: 'Android', icon: 'i-simple-icons-android', w: 1440, h: 3120, max: 8e6 },
    { group: 'phone', id: 'watch', name: { en: 'Watch', fr: 'Montre' }, icon: 'i-lucide-watch', w: 416, h: 496 },
    { group: 'tablet', id: 'ipad', name: 'iPad', icon: 'i-lucide-tablet', w: 2064, h: 2752, max: 8e6 },
    {
      group: 'tablet',
      id: 'tablet',
      name: { en: 'Tablet, wide', fr: 'Tablette, en largeur' },
      icon: 'i-lucide-tablet',
      w: 2560,
      h: 1600,
      max: 8e6,
    },
    {
      group: 'computer',
      id: 'laptop',
      name: { en: 'Laptop', fr: 'Ordinateur portable' },
      icon: 'i-lucide-laptop',
      w: 3024,
      h: 1964,
      max: 8e6,
    },
    {
      group: 'computer',
      id: 'desktop',
      name: { en: 'Screen', fr: 'Écran' },
      icon: 'i-lucide-monitor',
      w: 2560,
      h: 1440,
      max: 8e6,
    },
    {
      group: 'computer',
      id: 'desktop-4k',
      name: { en: 'Screen, 4K', fr: 'Écran, 4K' },
      icon: 'i-lucide-monitor',
      w: 3840,
      h: 2160,
      max: 8e6,
    },
  ],
}
export const formatName = (one: Format, lang: Lang) => (typeof one.name === 'string' ? one.name : one.name[lang])
/** A coherent dress for a drawing, made from the palettes above. The words keep a contrast of 4.5 on each of its colours: `scripts/studio-editor.test.mjs` checks it. */
export interface Theme {
  id: string
  name: Words
  /** The ground, then the two colours of its pattern. */
  colors: readonly [string, string, string]
  ink: string
  soft: string
  /** What stands out: a stroke, a tile. */
  accent: string
  key: string
  keyInk: string
  dark: boolean
}
const LIGHT = { ink: '#020618', soft: '#243049', key: '#020618', keyInk: '#ffffff', dark: false }
const DARK = { ink: '#ffffff', soft: '#dfe7fb', key: '#ffffff', keyInk: '#020618', dark: true }
const NAVY_INK = { ink: '#0b1033', soft: '#24304a', key: '#0b1033', keyInk: '#ffffff', dark: false }
export const themes: readonly Theme[] = [
  {
    id: 'morning',
    name: { en: 'Morning', fr: 'Matin' },
    colors: ['#e9f1fa', '#c9deff', '#ffd9bd'],
    accent: '#2b7fff',
    ...LIGHT,
  },
  { id: 'duo', name: { en: 'Duo', fr: 'Duo' }, colors: ['#ffd9bd', '#ffb78a', '#c9deff'], accent: '#2b7fff', ...LIGHT },
  {
    id: 'person',
    name: { en: 'Person', fr: 'Personne' },
    colors: ['#ff8a3a', '#ffb067', '#ff7a1f'],
    accent: '#ffffff',
    ...LIGHT,
    soft: '#1c1206',
  },
  {
    id: 'agent',
    name: { en: 'Agent', fr: 'Agent' },
    colors: ['#1d4ed8', '#1a3fae', '#2458e6'],
    accent: '#ff8a3a',
    ...DARK,
  },
  {
    id: 'ink',
    name: { en: 'Ink', fr: 'Encre' },
    colors: ['#020618', '#10266b', '#5a2a08'],
    accent: '#ff6900',
    ...DARK,
  },
  {
    id: 'cobalt',
    name: { en: 'Cobalt', fr: 'Cobalt' },
    colors: ['#2433ff', '#1822cc', '#3a48ff'],
    accent: '#9cf0c4',
    ...DARK,
    key: '#ff5d3b',
    keyInk: '#0b1033',
  },
  {
    id: 'navy',
    name: { en: 'Navy', fr: 'Marine' },
    colors: ['#0b1033', '#1822cc', '#3a1630'],
    accent: '#9cf0c4',
    ...DARK,
    key: '#ff5d3b',
    keyInk: '#0b1033',
  },
  {
    id: 'coral',
    name: { en: 'Coral', fr: 'Corail' },
    colors: ['#ff7a5c', '#ffb39f', '#ff8f75'],
    accent: '#ffffff',
    ...NAVY_INK,
    soft: '#141a3d',
  },
  {
    id: 'mint',
    name: { en: 'Mint', fr: 'Menthe' },
    colors: ['#9cf0c4', '#79dba9', '#d6fbe7'],
    accent: '#2433ff',
    ...NAVY_INK,
  },
  {
    id: 'paper',
    name: { en: 'Paper', fr: 'Papier' },
    colors: ['#f4f5ff', '#d6dbff', '#ffe3dc'],
    accent: '#2433ff',
    ...NAVY_INK,
  },
]
export const patterns = ['plain', 'fade', 'glow', 'dots', 'waves', 'grid', 'rings'] as const
export type Pattern = (typeof patterns)[number]
/** The words of the editor: what a person adds on a drawing, and what they do with it. */
export const editorText = {
  en: {
    title: 'Editor',
    hint: 'Touch something on the picture: drag it, pull a corner, turn it with the round handle. With two fingers, pinch and turn.',
    keys: 'Keyboard: arrows move, + and − resize, [ and ] turn, Delete removes, Ctrl Z goes back.',
    board: 'Picture to edit',
    private:
      'Your photos stay in your browser. Nothing is sent, and the file you take has none of their hidden data, such as the place.',
    photo: 'Photo',
    text: 'Text',
    sign: 'Sign',
    shape: 'Shape',
    drop: 'Drop your photo here',
    badPhoto: 'This file cannot be read as a picture. Try a JPG, a PNG or a WebP.',
    undo: 'Undo',
    redo: 'Redo',
    restart: 'Start again',
    layers: 'Layers',
    empty: 'Choose a layer to change it.',
    names: { art: 'The drawing', words: 'Your words', photo: 'Photo', text: 'Text', sign: 'Sign', shape: 'Shape' },
    subject: 'The subject',
    shapes: { disc: 'Disc', ring: 'Ring', tile: 'Tile', capsule: 'Capsule' },
    newText: 'Your text',
    size: 'Size',
    turn: 'Rotation',
    opacity: 'Opacity',
    corner: 'Rounding',
    up: 'Bring forward',
    down: 'Send back',
    hide: 'Hide',
    show: 'Show',
    copy: 'Duplicate',
    remove: 'Remove',
    flip: 'Mirror',
    middle: 'Center',
    upright: 'Back to its place',
    cover: 'Fill the background',
    crop: 'Cut a square',
    effect: 'Colours of the photo',
    effects: { none: 'Its own', mono: 'Black and white', duo: 'The theme' },
    color: 'Colour',
    own: 'Your colour',
    themes: 'Theme',
    themesNote: 'Made from the two palettes. The background, the words, the button and the light follow.',
    ownTheme: 'By the light',
    ownTint: 'By the colour',
    noTheme: 'No background',
    customTheme: 'Your colour',
    pickSign: 'Sign to edit',
    edit: 'Edit',
    pattern: 'Background',
    patterns: {
      plain: 'Plain',
      fade: 'Fade',
      glow: 'Glow',
      dots: 'Dots',
      waves: 'Waves',
      grid: 'Grid',
      rings: 'Rings',
    },
    corners: 'Resize',
    handle: 'Turn',
  },
  fr: {
    title: 'Éditeur',
    hint: "Touchez un élément de l'image : glissez-le, tirez un coin, tournez-le avec la poignée ronde. À deux doigts, pincez et tournez.",
    keys: 'Clavier : les flèches déplacent, + et − redimensionnent, [ et ] tournent, Suppr retire, Ctrl Z revient en arrière.',
    board: 'Image à modifier',
    private:
      "Vos photos restent dans votre navigateur. Rien n'est envoyé, et le fichier que vous prenez ne contient aucune de leurs données cachées, comme le lieu.",
    photo: 'Photo',
    text: 'Texte',
    sign: 'Signe',
    shape: 'Forme',
    drop: 'Déposez votre photo ici',
    badPhoto: 'Ce fichier ne se lit pas comme une image. Essayez un JPG, un PNG ou un WebP.',
    undo: 'Annuler',
    redo: 'Rétablir',
    restart: 'Recommencer',
    layers: 'Calques',
    empty: 'Choisissez un calque pour le modifier.',
    names: { art: 'Le dessin', words: 'Votre accroche', photo: 'Photo', text: 'Texte', sign: 'Signe', shape: 'Forme' },
    subject: 'Le sujet',
    shapes: { disc: 'Disque', ring: 'Anneau', tile: 'Tuile', capsule: 'Capsule' },
    newText: 'Votre texte',
    size: 'Taille',
    turn: 'Rotation',
    opacity: 'Opacité',
    corner: 'Arrondi',
    up: 'Mettre devant',
    down: 'Mettre derrière',
    hide: 'Masquer',
    show: 'Afficher',
    copy: 'Dupliquer',
    remove: 'Retirer',
    flip: 'Miroir',
    middle: 'Centrer',
    upright: 'Remettre à sa place',
    cover: 'Remplir le fond',
    crop: 'Couper en carré',
    effect: 'Couleurs de la photo',
    effects: { none: 'Les siennes', mono: 'Noir et blanc', duo: 'Le thème' },
    color: 'Couleur',
    own: 'Votre couleur',
    themes: 'Thème',
    themesNote: 'Composés avec les deux palettes. Le fond, les mots, le bouton et la lumière suivent.',
    ownTheme: 'Selon la lumière',
    ownTint: 'Selon la couleur',
    noTheme: 'Sans fond',
    customTheme: 'Votre couleur',
    pickSign: 'Signe à modifier',
    edit: 'Modifier',
    pattern: 'Fond',
    patterns: {
      plain: 'Uni',
      fade: 'Dégradé',
      glow: 'Lueurs',
      dots: 'Points',
      waves: 'Vagues',
      grid: 'Grille',
      rings: 'Anneaux',
    },
    corners: 'Redimensionner',
    handle: 'Tourner',
  },
}
export const studioText = {
  en: {
    intro:
      'Banners, icons, wallpapers and signs, for Moncef AOUDIA and for MAIDAF. Choose a theme, move what you want, add your photo, then take one file, or everything in one ZIP. All of it is drawn in your browser.',
    kinds: { banner: 'Banner', icon: 'Icon', wall: 'Wallpaper', sign: 'Sign' },
    owner: 'Brand',
    groups: {
      net: 'Networks',
      work: 'Work and print',
      web: 'Websites',
      apple: 'iPhone and iPad',
      android: 'Android',
      windows: 'Windows',
      phone: 'Phone and watch',
      tablet: 'Tablet',
      computer: 'Computer',
    },
    art: 'Drawing',
    arts: {
      mark: 'The mark',
      lines: 'The waves',
      tiles: 'The tiles',
      arcs: 'The arcs',
      bars: 'The bars',
      dots: 'The dots',
      window: 'The window',
      plain: 'Words only',
    },
    tint: 'Colour',
    tints: { blue: 'Blue', navy: 'Navy', light: 'Light', mint: 'Mint' },
    file: 'File',
    withWords: 'Write the words on it',
    vector: 'SVG keeps its sharpness at any size.',
    letters:
      'In the SVG, the words stay sharp and can be changed; the 3D scene is a picture. Social networks ask for a PNG or a JPG.',
    packs: {
      title: 'Every size, in one click',
      icon: 'Ready for Xcode, Android Studio, a website and Windows: the right names, the right folders, and the files that go with them.',
      other: 'One ZIP, with a folder for each use.',
      all: 'All the platforms',
      kinds: {
        banner: 'All the banners',
        icon: 'Icons for the networks and the web',
        wall: 'All the wallpapers',
        sign: 'This sign, every size',
      },
    },
    zipBrand: 'Everything for',
    zipAll: 'Everything, both brands',
    progress: (done: number, all: number) => `${done} of ${all}`,
    maidaf: {
      titles: [
        'Software that ships, and stays understandable.',
        'Your code stays yours.',
        'Let us talk about your project.',
      ],
      line: 'MAIDAF, a software company in Lille',
      calls: ['maidaf.com', 'Tell us about your project'],
    },
    scene: 'Scene',
    size: 'Size',
    words: 'Your words',
    titleNote: 'Write your own sentence. Enter starts a new line; without it, the sentence is cut for you.',
    ideas: 'Or start from one of these',
    reset: 'Back to the words of the scene',
    look: 'Light and material',
    mood: 'Symbiose',
    subject: 'Subject',
    ground: 'Background',
    shape: 'Shape',
    scenes: {
      loop: {
        name: 'The loop',
        title: 'People imagine.\nAgents speed up.',
        line: 'Moncef AOUDIA, AI-boosted tech lead',
      },
      door: { name: 'The door', title: 'The door is open.', line: 'A project, a team, an idea?' },
      city: { name: 'The city', title: 'Systems you\ncan count on.', line: 'Moncef AOUDIA, AI-boosted tech lead' },
      duo: { name: 'The duo', title: 'Build what matters\nwith AI.', line: 'Moncef AOUDIA and Symbiose' },
      orbit: { name: 'The orbit', title: 'A question?\nAsk Symbiose.', line: 'The assistant of maoudia.com' },
      shy: { name: 'The shy one', title: 'Moncef\nAOUDIA', line: 'AI-boosted tech lead' },
      steps: { name: 'The steps', title: 'One step\nat a time.', line: 'Small releases, real progress' },
      cubes: { name: 'The blocks', title: 'Piece by piece,\nwell built.', line: 'Simple parts that fit together' },
      network: { name: 'The network', title: 'Everything\nconnects.', line: 'People, tools and agents' },
      wave: { name: 'The wave', title: 'Calm,\neven when it moves.', line: 'Moncef AOUDIA, AI-boosted tech lead' },
      screen: { name: 'The screen', title: 'From the idea\nto the screen.', line: 'Design, build, put online' },
      rings: { name: 'The rings', title: 'A person\nand an agent.', line: 'Moncef AOUDIA and Symbiose' },
    },
    calls: [
      'Visit maoudia.com',
      'Write to me on maoudia.com',
      'Talk to Symbiose on maoudia.com',
      'Tell me about your idea',
    ],
    noCall: 'No button',
    title: 'Headline',
    line: 'Line under it',
    call: 'Button',
    subjects: { symbiose: 'Symbiose', portrait: 'Portrait', rings: 'Rings' },
    grounds: { duo: 'Orange and blue', sky: 'Sky', none: 'None' },
    shapes: { square: 'Square', round: 'Rounded', circle: 'Circle' },
    shapeNote: 'Most networks cut the picture themselves: keep the square for them.',
    custom: 'Your size',
    width: 'Width',
    height: 'Height',
    guides: 'Show what the network hides',
    room: 'Keep the place of the profile picture free',
    official: 'Size given by the network',
    common: 'Size in common use',
    surprise: 'Surprise me',
    take: 'Download',
    flawed: 'A file could not be drawn. Try again.',
    busy: 'Drawing…',
    preview: 'Preview',
    failed: 'This browser cannot draw the scenes in 3D.',
  },
  fr: {
    intro:
      "Des bannières, des icônes, des fonds d'écran et des signes, pour Moncef AOUDIA et pour MAIDAF. Choisissez un thème, déplacez ce que vous voulez, ajoutez votre photo, puis prenez un fichier, ou tout dans un seul ZIP. Tout est dessiné dans votre navigateur.",
    kinds: { banner: 'Bannière', icon: 'Icône', wall: "Fond d'écran", sign: 'Signe' },
    owner: 'Marque',
    groups: {
      net: 'Réseaux',
      work: 'Travail et impression',
      web: 'Sites web',
      apple: 'iPhone et iPad',
      android: 'Android',
      windows: 'Windows',
      phone: 'Téléphone et montre',
      tablet: 'Tablette',
      computer: 'Ordinateur',
    },
    art: 'Dessin',
    arts: {
      mark: 'Le signe',
      lines: 'Les vagues',
      tiles: 'Les tuiles',
      arcs: 'Les arcs',
      bars: 'Les barres',
      dots: 'Les points',
      window: 'La fenêtre',
      plain: 'Des mots seuls',
    },
    tint: 'Couleur',
    tints: { blue: 'Bleu', navy: 'Marine', light: 'Clair', mint: 'Menthe' },
    file: 'Fichier',
    withWords: 'Écrire les mots dessus',
    vector: 'Le SVG reste net à toutes les tailles.',
    letters:
      'Dans le SVG, les mots restent nets et modifiables ; la scène 3D est une image. Les réseaux demandent un PNG ou un JPG.',
    packs: {
      title: 'Toutes les tailles, en un clic',
      icon: 'Prêt pour Xcode, Android Studio, un site web et Windows : les bons noms, les bons dossiers, et les fichiers qui vont avec.',
      other: 'Un seul ZIP, avec un dossier par usage.',
      all: 'Toutes les plateformes',
      kinds: {
        banner: 'Toutes les bannières',
        icon: 'Icônes pour les réseaux et le web',
        wall: "Tous les fonds d'écran",
        sign: 'Ce signe, toutes les tailles',
      },
    },
    zipBrand: 'Tout pour',
    zipAll: 'Tout, pour les deux marques',
    progress: (done: number, all: number) => `${done} sur ${all}`,
    maidaf: {
      titles: [
        'Des logiciels livrés, et qui restent compréhensibles.',
        'Votre code reste à vous.',
        'Parlons de votre projet.',
      ],
      line: 'MAIDAF, société de logiciel à Lille',
      calls: ['maidaf.com', 'Parlez-nous de votre projet'],
    },
    scene: 'Scène',
    size: 'Taille',
    words: 'Votre accroche',
    titleNote: 'Écrivez votre phrase. Entrée passe à la ligne ; sinon, la phrase se coupe toute seule au bon endroit.',
    ideas: "Ou partez d'une de celles-ci",
    reset: 'Reprendre les mots de la scène',
    look: 'Lumière et matière',
    mood: 'Symbiose',
    subject: 'Sujet',
    ground: 'Fond',
    shape: 'Forme',
    scenes: {
      loop: {
        name: 'La boucle',
        title: "L'humain imagine.\nLes agents accélèrent.",
        line: "Moncef AOUDIA, tech lead boosté à l'IA",
      },
      door: { name: 'La porte', title: 'La porte\nest ouverte.', line: 'Un projet, une équipe, une idée ?' },
      city: {
        name: 'La ville',
        title: 'Des systèmes\nsur lesquels compter.',
        line: "Moncef AOUDIA, tech lead boosté à l'IA",
      },
      duo: { name: 'Le duo', title: "Bâtir l'essentiel\navec l'IA.", line: 'Moncef AOUDIA et Symbiose' },
      orbit: { name: "L'orbite", title: 'Une question ?\nSymbiose répond.', line: "L'assistant de maoudia.com" },
      shy: { name: 'Le timide', title: 'Moncef\nAOUDIA', line: "Tech lead boosté à l'IA" },
      steps: { name: 'Les marches', title: "Un pas\naprès l'autre.", line: 'De petites livraisons, de vrais progrès' },
      cubes: {
        name: 'Les blocs',
        title: 'Pièce par pièce,\nbien assemblé.',
        line: 'Des éléments simples qui vont ensemble',
      },
      network: { name: 'Le réseau', title: 'Tout se relie.', line: 'Des personnes, des outils et des agents' },
      wave: {
        name: 'La vague',
        title: 'Du calme,\nmême quand ça bouge.',
        line: "Moncef AOUDIA, tech lead boosté à l'IA",
      },
      screen: { name: "L'écran", title: "De l'idée\nà l'écran.", line: 'Concevoir, construire, mettre en ligne' },
      rings: { name: 'Les anneaux', title: 'Une personne\net un agent.', line: 'Moncef AOUDIA et Symbiose' },
    },
    calls: [
      'Visitez maoudia.com',
      'Écrivez-moi sur maoudia.com',
      'Parlez à Symbiose sur maoudia.com',
      'Parlons de votre idée',
    ],
    noCall: 'Sans bouton',
    title: "Phrase d'accroche",
    line: 'Ligne du dessous',
    call: 'Bouton',
    subjects: { symbiose: 'Symbiose', portrait: 'Portrait', rings: 'Anneaux' },
    grounds: { duo: 'Orange et bleu', sky: 'Ciel', none: 'Aucun' },
    shapes: { square: 'Carré', round: 'Arrondi', circle: 'Cercle' },
    shapeNote: "La plupart des réseaux découpent l'image eux-mêmes : gardez le carré pour eux.",
    custom: 'Votre taille',
    width: 'Largeur',
    height: 'Hauteur',
    guides: 'Montrer ce que le réseau cache',
    room: 'Laisser libre la place de la photo de profil',
    official: 'Taille donnée par le réseau',
    common: "Taille d'usage",
    surprise: 'Surprenez-moi',
    take: 'Télécharger',
    flawed: "Un fichier n'a pas pu être dessiné. Réessayez.",
    busy: 'Dessin en cours…',
    preview: 'Aperçu',
    failed: 'Ce navigateur ne peut pas dessiner les scènes en 3D.',
  },
}
export function brandMarkdown(part: BrandPart, lang: Lang) {
  const t = brandText[lang]
  if (part === 'colors')
    return brand.colors.map((one) => `- ${one.name[lang]} \`${one.hex}\`: ${one.use[lang]}`).join('\n')
  if (part === 'letters') return brand.letters.map((one) => `- [${one.name}](${one.to}): ${one.use[lang]}`).join('\n')
  if (part === 'materials')
    return `${brand.materials.map((one) => `- ${one.name[lang]}: ${one.use[lang]}`).join('\n')}\n\n${t.shape}`
  if (part === 'voice')
    return brand.voice
      .map((one) => `- ${one.why[lang]}. ${t.yes}: "${one.yes[lang]}" ${t.no}: "${one.no[lang]}"`)
      .join('\n')
  if (part === 'studio')
    return `${studioText[lang].intro}\n\n${(['banner', 'icon', 'wall', 'sign'] as const).map((kind) => `${studioText[lang].kinds[kind]}:\n\n${formats[kind].map((one) => `- ${formatName(one, lang)}: ${one.w} × ${one.h}${one.source ? ` ([source](${one.source}))` : ''}`).join('\n')}`).join('\n\n')}`
  if (part === 'maidaf')
    return `${t.company}\n\n${brand.maidaf.map((one) => `- [${one.name[lang]}](${site.url}${one.file}): ${one.use[lang]}`).join('\n')}\n\n${brand.maidafColors.map((one) => `- ${one.name[lang]} \`${one.hex}\``).join('\n')}`
  return (
    (part === 'assistant' ? `${t.host}\n\n` : '') +
    brand[part]
      .map(
        (one) =>
          `- [${one.name[lang]}](${site.url}${typeof one.file === 'string' ? one.file : one.file[lang]}): ${one.use[lang]}`,
      )
      .join('\n')
  )
}
