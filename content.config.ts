import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    content: defineCollection({
      type: 'page',
      source: [{ include: 'en/**/*.md', prefix: '/' }, { include: 'fr/**/*.md', prefix: '/fr' }],
      schema: z.object({
        date: z.string().optional(),
        updated: z.string().optional(),
        tags: z.array(z.string()).optional(),
        cover: z.enum(['tree', 'swap', 'queue', 'error', 'enrich', 'gate']).optional(),
        translation: z.string().optional(),
        minutes: z.number().optional(),
        rawbody: z.string(),
      }),
    }),
  },
})
