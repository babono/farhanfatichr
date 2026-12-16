import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseStudy, NextProject, ProjectIntro } from "@/components/project-sections";
import { ProjectHeader } from "@/components/site-chrome";
import { getNextProject, getProject, getProjects } from "@/lib/content";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  const title = `${project.title} · Farhan Fatich Ridwan`;
  return {
    title: project.title,
    description: project.intro,
    // The share image comes from opengraph-image.tsx / twitter-image.tsx next to this page.
    openGraph: { title, description: project.intro },
    twitter: { card: "summary_large_image", title, description: project.intro },
  };
}

export default function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  // The header is shared by every project, so it shows instantly on navigation
  // while the project itself streams in.
  return (
    <>
      <ProjectHeader />
      <Suspense fallback={<main className="min-h-screen bg-white" />}>
        <ProjectContent params={params} />
      </Suspense>
    </>
  );
}

async function ProjectContent({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const [project, next] = await Promise.all([getProject(slug), getNextProject(slug)]);
  if (!project) notFound();

  return (
    <>
      <main className="bg-white">
        <ProjectIntro project={project} />
        <CaseStudy project={project} />
      </main>
      {next ? <NextProject project={next} /> : null}
    </>
  );
}
