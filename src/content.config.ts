import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const programs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/programs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    version: z.string(),
    category: z.string(),
    platforms: z.array(z.string()).optional().default([]),
    license: z.string().optional().default('Gratuito'),
    fileSize: z.string().optional(),
    developer: z.string().optional(),
    officialUrl: z.string().optional(),
    cover: z.string().optional(),
    // URL del video de YouTube (obligatorio). Se embebe en la página sin reproducción automática.
    videoUrl: z
      .string()
      .min(1, 'El video de YouTube es obligatorio')
      .refine(
        (url) => {
          try {
            const u = new URL(url);
            const host = u.hostname.replace(/^www\./, '');
            return (
              host === 'youtube.com' ||
              host === 'm.youtube.com' ||
              host === 'youtube-nocookie.com' ||
              host === 'youtu.be'
            );
          } catch {
            return false;
          }
        },
        { message: 'Debe ser una URL válida de YouTube (youtube.com o youtu.be)' }
      ),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    featured: z.boolean().optional().default(false),
    draft: z.boolean().optional().default(false),
    downloads: z
      .array(
        z.object({
          label: z.string(),
          url: z.string(),
          platform: z.string().optional(),
          checksum: z.string().optional(),
        })
      )
      .optional()
      .default([]),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { programs, pages };
