// Three ways to work, from no AI to a software factory. The hero, the guide, the third game and the MCP server share this file.
import type { Lang } from '../kernel/site.ts'

export const LEVELS = ['hand', 'boosted', 'fusion'] as const
export type Level = (typeof LEVELS)[number]
export interface Need {
  clear: boolean
  checkable: boolean
  often: boolean
  costly: boolean
}
export type Reason = 'noCheck' | 'risky' | 'costly' | 'unclear' | 'once' | 'ready'

/** Which way of working fits a need, and the first reason that decides it. */
export function assessNeed({ clear, checkable, often, costly }: Need): { level: Level; reason: Reason } {
  if (!checkable) return { level: 'hand', reason: 'noCheck' }
  if (costly && !clear) return { level: 'hand', reason: 'risky' }
  if (costly) return { level: 'boosted', reason: 'costly' }
  if (!clear) return { level: 'boosted', reason: 'unclear' }
  if (!often) return { level: 'boosted', reason: 'once' }
  return { level: 'fusion', reason: 'ready' }
}

type Who = 'person' | 'both' | 'agent'
/** Who does each step of the lifecycle, by level: hand, boosted, fusion. */
const WHO: [Who, Who, Who][] = [
  ['person', 'person', 'person'],
  ['person', 'both', 'both'],
  ['person', 'person', 'both'],
  ['person', 'both', 'agent'],
  ['person', 'both', 'agent'],
  ['person', 'both', 'agent'],
  ['person', 'person', 'agent'],
  ['person', 'both', 'both'],
]
export const whoDoes = (level: Level) => WHO.map((step) => step[LEVELS.indexOf(level)]!)

const en = {
  title: 'Three ways to work. Your need decides',
  text: 'One company can use all three at the same time. The skill is to know which one fits, and to move a task from one to the next only when it is safe.',
  pick: 'Way of working',
  who: { person: 'A person', both: 'Together', agent: 'Agents' },
  steps: ['Need', 'Specification', 'Architecture', 'Build', 'Test', 'Secure', 'Release', 'Run and learn'],
  levels: {
    hand: {
      name: 'Craft',
      short: 'No AI',
      line: 'People do it all, from the idea to production.',
      text: 'People do every step. It is slower, and it is the right choice when nobody can check the answer, or when a mistake costs too much and the need is still vague.',
    },
    boosted: {
      name: 'Boosted',
      short: 'A person with AI',
      line: 'An agent works beside the person, who leads.',
      text: 'Agents draft the specification, write code and look for faults. A person makes the choices and reads every change. This fits most teams today.',
    },
    fusion: {
      name: 'Fusion',
      short: 'Software factory',
      line: 'Agents carry the work. The person keeps the need and the rules.',
      text: 'Agents take a reviewed specification all the way to a tested release. People set the need, the rules and the limits, and can stop the line at any time. It takes strong tests and a fast way back.',
    },
  },
  checkTitle: 'Which one fits your need?',
  checkText: 'Think of one task your team does, and answer four questions.',
  questions: {
    clear: 'Is the expected result clear?',
    checkable: 'Can a test or a person check it?',
    often: 'Does it come back often?',
    costly: 'Does a mistake cost a lot?',
  },
  fits: 'What I would start with',
  reasons: {
    noCheck: 'Nobody could tell if the answer is right, so an agent would only be wrong faster.',
    risky: 'A mistake costs a lot and the need is still vague. People clarify it first.',
    costly: 'The result can be checked, but a mistake is expensive: a person reads every change.',
    unclear: 'The need is still open. An agent helps to explore, and a person chooses.',
    once: 'It is a one-off. Building a full line for it would cost more than it saves.',
    ready: 'Clear, checkable, frequent and safe: agents can run it, inside limits that people set.',
  } as Record<Reason, string>,
  limits:
    'A first direction from four questions, not an audit. The rest depends on your data, your team and your rules.',
}
const fr: typeof en = {
  title: 'Trois façons de travailler. Votre besoin décide',
  text: "Une même entreprise peut utiliser les trois en même temps. L'essentiel, c'est de reconnaître celle qui convient, et de faire passer une tâche à la suivante seulement quand c'est sûr.",
  pick: 'Façon de travailler',
  who: { person: 'Une personne', both: 'Ensemble', agent: 'Des agents' },
  steps: [
    'Besoin',
    'Spécification',
    'Architecture',
    'Construction',
    'Tests',
    'Sécurité',
    'Livraison',
    'Production et retours',
  ],
  levels: {
    hand: {
      name: 'Savoir-faire',
      short: 'Sans IA',
      line: "Les humains font tout, de l'idée à la production.",
      text: "Des personnes font chaque étape. C'est plus lent, et c'est le bon choix quand personne ne peut vérifier la réponse, ou quand une erreur coûte trop cher et que le besoin reste flou.",
    },
    boosted: {
      name: 'Boosté',
      short: "Une personne avec l'IA",
      line: 'Un agent travaille à côté de la personne, qui mène.',
      text: "Des agents préparent la spécification, écrivent du code et cherchent les défauts. Une personne fait les choix et lit chaque changement. C'est ce qui convient à la plupart des équipes aujourd'hui.",
    },
    fusion: {
      name: 'Fusion',
      short: 'Software factory',
      line: 'Les agents portent le travail. La personne garde le besoin et les règles.',
      text: "Des agents mènent une spécification relue jusqu'à une version testée et livrée. Des personnes fixent le besoin, les règles et les limites, et peuvent arrêter la chaîne à tout moment. Il faut des tests solides et un retour arrière rapide.",
    },
  },
  checkTitle: 'Laquelle convient à votre besoin ?',
  checkText: 'Pensez à une tâche de votre équipe, et répondez à quatre questions.',
  questions: {
    clear: 'Le résultat attendu est-il clair ?',
    checkable: 'Un test ou une personne peut-il le vérifier ?',
    often: 'Revient-elle souvent ?',
    costly: 'Une erreur coûte-t-elle cher ?',
  },
  fits: 'Par quoi commencer',
  reasons: {
    noCheck: 'Personne ne pourrait dire si la réponse est juste : un agent se tromperait seulement plus vite.',
    risky: "Une erreur coûte cher et le besoin est encore flou. Des personnes le clarifient d'abord.",
    costly: 'Le résultat se vérifie, mais une erreur coûte cher : une personne lit chaque changement.',
    unclear: 'Le besoin reste ouvert. Un agent aide à explorer, une personne choisit.',
    once: "C'est une tâche unique. Construire une chaîne complète coûterait plus que le temps gagné.",
    ready:
      'Clair, vérifiable, fréquent et sans danger : des agents peuvent le faire, dans des limites fixées par des personnes.',
  },
  limits:
    'Une première direction en quatre questions, pas un audit. Le reste dépend de vos données, de votre équipe et de vos règles.',
}
export const method: Record<Lang, typeof en> = { en, fr }

/** The guide, written out for agents. */
export function methodMarkdown(lang: Lang) {
  const m = method[lang]
  return LEVELS.map(
    (level) =>
      `**${m.levels[level].name}** (${m.levels[level].short}). ${m.levels[level].text}\n\n${whoDoes(level)
        .map((who, i) => `- ${m.steps[i]}: ${m.who[who]}`)
        .join('\n')}`,
  ).join('\n\n')
}
