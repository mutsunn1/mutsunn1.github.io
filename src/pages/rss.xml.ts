import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../site.config';
import { getPublishedPosts } from '../utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => {
      const aiPrefix =
        post.data.aiGenerated && post.data.aiModel
          ? `[AI 生成 · ${post.data.aiModel}] `
          : '';
      const extraCategories =
        post.data.aiGenerated && post.data.aiModel
          ? [`Model: ${post.data.aiModel}`]
          : [];
      return {
        title: post.data.title,
        pubDate: post.data.pubDate,
        description: `${aiPrefix}${post.data.description}`,
        categories: [post.data.category, ...post.data.tags, ...extraCategories],
        link: `/posts/${post.id}/`,
      };
    }),
    customData: `<language>${SITE.lang}</language>`,
  });
}
