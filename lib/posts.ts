import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type Category = "Macro" | "Earnings" | "Fixed Income";

export interface PostMeta {
  slug: string;
  title: string;
  author: string;
  date: string;
  category: Category;
  excerpt: string;
}

export interface Post extends PostMeta {
  contentHtml: string;
}

function readMeta(filename: string): PostMeta {
  const slug = filename.replace(/\.md$/, "");
  const fullPath = path.join(POSTS_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data } = matter(raw);
  return {
    slug,
    title: data.title as string,
    author: data.author as string,
    date: data.date as string,
    category: data.category as Category,
    excerpt: data.excerpt as string,
  };
}

export function getAllPosts(): PostMeta[] {
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"));

  return files
    .map(readMeta)
    .sort((a, b) => (a.date < b.date ? 1 : -1)); // newest first
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const fullPath = path.join(POSTS_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);

  const processed = await remark().use(remarkHtml, { sanitize: false }).process(content);
  const contentHtml = processed.toString();

  return {
    slug,
    title: data.title as string,
    author: data.author as string,
    date: data.date as string,
    category: data.category as Category,
    excerpt: data.excerpt as string,
    contentHtml,
  };
}
