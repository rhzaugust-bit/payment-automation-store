import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

export interface CourseContent {
  slug: string;
  title: string;
  category: string;
  level: string;
  duration: string;
  updatedAt: string;
  html: string;
}

const COURSES_DIR = path.join(process.cwd(), 'content', 'courses');

export async function getCourseContent(slug: string): Promise<CourseContent | null> {
  try {
    const filePath = path.join(COURSES_DIR, `${slug}.mdx`);
    const file = await fs.readFile(filePath, 'utf8');
    const { content, data } = matter(file);

    const processed = await remark().use(html).process(content);
    return {
      slug,
      title: data.title as string,
      category: data.category as string,
      level: data.level as string,
      duration: data.duration as string,
      updatedAt: data.updatedAt as string,
      html: processed.toString()
    };
  } catch (error) {
    console.error(`Failed to load course content for ${slug}`, error);
    return null;
  }
}
