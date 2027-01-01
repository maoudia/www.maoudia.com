import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: [
        { include: 'en/**/*.md', prefix: '/' },
        { include: 'fr/**/*.md', prefix: '/fr' },
      ],
      schema: z.object({
        date: z.string().optional(),
        updated: z.string().optional(),
        tags: z.array(z.string()).optional(),
        cover: z
          .enum([
            'tree',
            'swap',
            'queue',
            'error',
            'enrich',
            'gate',
            'readers',
            'pipeline',
            'paths',
            'shield',
            'rack',
            'compose',
            'wheel',
            'teams',
            'levels',
          ])
          .optional(),
        translation: z.string().optional(),
        minutes: z.number().optional(),
        rawbody: z.string(),
      }),
    }),
    // One file per role. It feeds the game, the timeline, resume.json and the agents. The file number gives the order.
    journey: defineCollection({
      type: 'page',
      source: 'journey/**/*.md',
      schema: z.object({
        company: z.string(),
        start: z.string(),
        end: z.string().optional(),
        /** What stands on the island of this role in the game. */
        world: z.enum(['fiber', 'chain', 'office', 'store', 'team', 'board', 'local', 'page']),
        /** What the role taught, in the words of a client, with its part of the brain and one sentence of proof. */
        brings: z.array(
          z.object({
            name: z.string(),
            lobe: z.enum(['value', 'people', 'agile', 'agents', 'code', 'data', 'platform']),
            proof: z.string(),
          }),
        ),
        stack: z.array(z.string()),
        summary: z.string(),
        rawbody: z.string(),
      }),
    }),
  },
})
