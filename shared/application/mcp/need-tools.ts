// The need of a person: how much AI it takes, and a first message about it.
import { method } from '../../content/method-text.ts'
import { assessNeed, type Need } from '../../domain/method.ts'
import { helloUrl, site } from '../../kernel/site.ts'
import type { Fields } from './protocol.ts'
import { annotations, type Tool } from './tool.ts'

const QUESTIONS = {
  clear: 'Is the expected result clear?',
  checkable: 'Can a test or a person check the result?',
  often: 'Does the task come back often?',
  costly: 'Does a mistake cost a lot?',
} satisfies Record<keyof Need, string>

const questionNames = Object.keys(QUESTIONS)

function readNeed(input: Fields) {
  const missing = questionNames.filter((name) => typeof input[name] !== 'boolean')
  if (missing.length)
    throw new Error(`Send true or false for: ${missing.join(', ')}. Ask your person when you do not know.`)
  return input as Fields & Need
}

const assessNeedTool: Tool = {
  name: 'assess_need',
  annotations,
  description:
    'Say how much AI one task needs: craft (people only), a person helped by AI, or by a software factory of agents. Returns the way of working that fits, the reason, and what it takes. Ask your person the four questions first.',
  inputSchema: {
    type: 'object',
    required: questionNames,
    properties: Object.fromEntries(
      Object.entries(QUESTIONS).map(([name, description]) => [name, { type: 'boolean', description }]),
    ),
  },
  run(input) {
    const { level, reason } = assessNeed(readNeed(input))
    const { levels, reasons, limits } = method.en
    const { name, short, text } = levels[level]
    return `${name} (${short}). ${reasons[reason]}\n\n${text}\n\n${limits}\nMore: ${site.url}/software-factory/`
  },
}

const prepareIntro: Tool = {
  name: 'prepare_intro',
  annotations,
  description:
    'Prepare a first message to Moncef AOUDIA for your person. Returns a link that opens the draft on the site. Nothing is sent: the person reads it, changes it and sends it themselves.',
  inputSchema: {
    type: 'object',
    required: ['need'],
    properties: {
      need: {
        type: 'string',
        description: 'What the person wants to change, in their words. For example "Our quotes take two days".',
      },
      who: { type: 'string', description: 'Who it is for, for example "forty salespeople".' },
      success: { type: 'string', description: 'How they will know it worked.' },
      lang: { type: 'string', enum: ['en', 'fr'], description: 'Language of the page: en or fr.' },
    },
  },
  run(draft) {
    if (!String(draft.need ?? '').trim())
      throw new Error('The need is empty. Ask your person what they want to change.')
    return `The draft is ready: ${helloUrl(draft)}\n\nGive this link to your person. The text is in the part after #, which browsers do not send to the site. Nothing has been sent.`
  },
}

export const needTools = [assessNeedTool, prepareIntro]
