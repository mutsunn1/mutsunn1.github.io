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
  schema: z
    .object({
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
      /** 是否包含由大语言模型（LLM）生成的内容 */
      aiGenerated: z.boolean().default(false),
      /** 生成本文所使用的具体模型名称（aiGenerated 为 true 时必填） */
      aiModel: z.string().optional(),
    })
    .refine((data) => !data.aiGenerated || Boolean(data.aiModel?.trim()), {
      message: 'aiGenerated 为 true 时，必须通过 aiModel 标注具体模型名称',
      path: ['aiModel'],
    })
    .refine(
      (data) => !data.aiGenerated || data.tags.includes('AI生成'),
      {
        message: 'aiGenerated 为 true 时，tags 必须包含 "AI生成" 标签',
        path: ['tags'],
      }
    ),
});

export const collections = { blog };
