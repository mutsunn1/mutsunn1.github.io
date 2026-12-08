import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const COVER_THEMES = [
  'terracotta',
  'cobalt',
  'sage',
  'amber',
  'slate',
  'plum',
] as const;

export type CoverTheme = (typeof COVER_THEMES)[number];

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default('随笔'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    coverTheme: z.enum(COVER_THEMES).default('terracotta'),
    coverSubtitle: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
