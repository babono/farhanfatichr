import Link from "next/link";
import { site } from "@/content/site";
import type { Project } from "@/content/types";
import { Container, Eyebrow } from "./container";
import { MediaFrame, sizesFor } from "./media-frame";

/** Cover crop for the grid: 540 × 302.4 in the design. */
const COVER_ASPECT = "540 / 302.4";

function WorkCard({ project, priority }: { project: Project; priority: boolean }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex flex-col gap-[18px] rounded-[18px] bg-card p-4 transition-colors hover:bg-[#f4f1e6] md:min-h-[512px]"
    >
      <div className="overflow-hidden rounded-[12px]">
        <MediaFrame
          media={project.cover}
          aspect={COVER_ASPECT}
          radius={12}
          background="bg-white"
          priority={priority}
          sizes={sizesFor(540)}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
        />
      </div>
      <div className="flex flex-col items-start gap-2.5 px-2">
        <p className="text-[12px] leading-[1.45] font-semibold tracking-label text-muted uppercase">
          {project.number} / {project.category}
        </p>
        <h2 className="text-[26px] leading-[1.08] font-bold tracking-display text-ink uppercase">{project.title}</h2>
        <p className="text-[16px] leading-[1.45] text-muted">{project.summary}</p>
        <ul className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-2xl bg-card px-3 py-1 text-[10px] leading-[1.45] font-semibold tracking-label text-muted uppercase"
            >
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

/** Every published project, two to a row. */
export function WorkArchive({ projects }: { projects: Project[] }) {
  const { allWork } = site;
  return (
    <section aria-labelledby="all-work-title">
      <Container>
        <div className="flex flex-col gap-6 pt-10 pb-12 md:pt-12 md:pb-[78px]">
          <div className="flex flex-col gap-[9px] pb-2">
            <Eyebrow>{allWork.eyebrow}</Eyebrow>
            <h1
              id="all-work-title"
              className="display-69 leading-[1.08] font-bold tracking-display text-ink uppercase"
            >
              {allWork.title}
            </h1>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((project, i) => (
              <WorkCard key={project.slug} project={project} priority={i < 2} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
