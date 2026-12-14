import { cacheLife } from "next/cache";
import type { Project } from "@/content/types";
import { fetchProjects } from "./notion";

/**
 * Single entry point for project content, read from the Notion database.
 * Cached for an hour, so edits in Notion show up on the site within the hour.
 */
export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  return fetchProjects();
}

export async function getProject(slug: string): Promise<Project | undefined> {
  const all = await getProjects();
  return all.find((project) => project.slug === slug);
}

/** The project that follows `slug`, wrapping around to the first. */
export async function getNextProject(slug: string): Promise<Project | undefined> {
  const all = await getProjects();
  const index = all.findIndex((project) => project.slug === slug);
  if (index === -1 || all.length < 2) return undefined;
  return all[(index + 1) % all.length];
}
