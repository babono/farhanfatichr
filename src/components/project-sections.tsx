import Link from "next/link";
import type { CSSProperties } from "react";
import type { CaseStudySection, Media, Project } from "@/content/types";
import { Container, Eyebrow } from "./container";
import { Caption, MediaFrame, MediaRow, sizesFor } from "./media-frame";
import { RichText } from "./rich-text";

export function ProjectIntro({ project }: { project: Project }) {
  return (
    <section className="flex flex-col gap-10 pt-10 md:pt-[66px]">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <p className="text-[12px] leading-[20px] font-semibold tracking-label whitespace-pre-wrap text-muted uppercase md:text-[14px]">
              {`Selected work  /  ${project.number}  /  ${project.category}`}
            </p>
            <h1
              className="display-76 leading-[1.21] font-bold tracking-display whitespace-pre-line text-ink uppercase"
              style={project.displayTitleSize ? { fontSize: displaySize(project.displayTitleSize) } : undefined}
            >
              {project.displayTitle}
            </h1>
            <p className="max-w-[690px] text-[17px] leading-[1.55] text-muted md:text-[20px]">{project.intro}</p>
          </div>
          <dl className="flex shrink-0 flex-col gap-[17px] rounded-[8px] bg-chip p-6 font-semibold lg:w-[282px]">
            {project.facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-0.5">
                <dt className="text-[11px] leading-4 tracking-label text-muted uppercase">{fact.label}</dt>
                <dd className="text-[16px] leading-6 text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
      {project.featured.map((images, i) => (
        <Container key={i}>
          <Featured images={images} priority={i === 0} />
        </Container>
      ))}
    </section>
  );
}

/** Same fluid scale as the `display-*` utility, for a size chosen in Notion. */
const displaySize = (px: number) => `clamp(${px * 0.5}px, ${(px * 100) / 1440}vw, ${px}px)`;

/** Large grey frame holding one full-width artwork, or several side by side. */
function Featured({ images, priority }: { images: Media[]; priority: boolean }) {
  if (images.length === 1) {
    return (
      <div className="overflow-hidden rounded-[10px] bg-feature">
        <MediaFrame media={images[0]} radius={0} background="" priority={priority} />
      </div>
    );
  }
  const totalRatio = images.reduce((sum, media) => sum + media.width / media.height, 0);
  return (
    <div className="flex flex-col gap-3 rounded-[10px] bg-feature p-3 sm:flex-row sm:items-start md:gap-[22px] md:px-6 md:py-8">
      {images.map((media, i) => {
        const ratio = media.width / media.height;
        return (
          <div
            key={media.src}
            className="min-w-0 sm:[flex:var(--grow)_1_0%]"
            style={{ "--grow": ratio / totalRatio } as CSSProperties}
          >
            <MediaFrame
              media={media}
              radius={5}
              background=""
              sizes={sizesFor((1120 * ratio) / totalRatio)}
              priority={priority && i === 0}
            />
          </div>
        );
      })}
    </div>
  );
}

/** Width of an image beside the copy: fits a 480px square in the design. */
const asideWidth = (media: Media) => Math.round(Math.min(480, (480 * media.width) / media.height));

function SectionBlock({ section }: { section: CaseStudySection }) {
  const body = section.body.length ? (
    <RichText
      paragraphs={section.body}
      className="min-w-0 text-[16px] leading-[28px] text-muted md:text-[17px]"
    />
  ) : null;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-[7px]">
        <Eyebrow className="leading-[19px]">{section.eyebrow}</Eyebrow>
        <h2 className="display-46 leading-[1.26] font-bold tracking-display text-ink uppercase">{section.title}</h2>
      </div>

      {section.aside ? (
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
          <div className="w-full max-w-[670px] min-w-0 lg:flex-1">{body}</div>
          <figure
            className="flex w-full shrink-0 flex-col gap-[11px]"
            style={{ maxWidth: asideWidth(section.aside) }}
          >
            <MediaFrame media={section.aside} background="" sizes={sizesFor(asideWidth(section.aside))} />
            {section.aside.caption ? <Caption>{section.aside.caption}</Caption> : null}
          </figure>
        </div>
      ) : body ? (
        <div className="max-w-[768px]">{body}</div>
      ) : null}

      {section.rows.map((row, i) => (
        <MediaRow key={i} items={row} />
      ))}
    </section>
  );
}

export function CaseStudy({ project }: { project: Project }) {
  return (
    <Container>
      <div className="flex flex-col gap-14 pt-16 pb-16 md:gap-[72px] md:pt-20 md:pb-[88px]">
        {project.sections.map((section) => (
          <SectionBlock key={section.title} section={section} />
        ))}
      </div>
    </Container>
  );
}

export function NextProject({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="group block bg-primary">
      <Container>
        <div className="flex items-center justify-between gap-6 py-[43px]">
          <div className="flex flex-col gap-2.5">
            <p className="text-[13px] leading-[19px] font-semibold tracking-label whitespace-pre text-on-primary-muted uppercase">
              {`Next project  /  ${project.number}`}
            </p>
            <p className="text-[26px] leading-[1.3] font-bold tracking-display text-white uppercase md:text-[37px]">
              {project.title}
            </p>
          </div>
          <span
            aria-hidden
            className="text-[42px] leading-[52px] text-on-primary-muted transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </div>
      </Container>
    </Link>
  );
}
