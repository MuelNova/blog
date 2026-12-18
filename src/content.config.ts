import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.string()).optional(),
			authors: z.array(z.string()).optional(),
			unlisted: z.boolean().optional(),
			math: z.boolean().optional(),
			category: z.string().optional(),
			heroImage: image().optional(),
			lang: z.enum(['en', 'zh']).optional(),
		}),
});

export const collections = { blog };
