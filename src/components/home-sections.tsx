import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import type { Project } from "@/content/types";
import { Container, Eyebrow, Rule } from "./container";
import playgroundPages from "@/content/playground.json";
import { Flipbook } from "./flipbook";
import { MediaFrame } from "./media-frame";

export function Intro() {
  const { intro } = site;
  return (
    <section>
      <Container>
        <div className="flex flex-col gap-12 py-12 md:py-20 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-[644px] flex-col items-start gap-[22px]">
            <p className="rounded-full bg-chip px-4 py-2 text-[12px] leading-[1.45] font-semibold tracking-label text-muted uppercase">
              {intro.greeting}
            </p>
            <h1 className="font-bold leading-[1.06] tracking-display uppercase">
              <span className="block display-68 text-accent">{intro.headlineAccent}</span>
              {intro.headline.map((line) => (
                <span key={line} className="block display-65 text-ink">
                  {line}
                </span>
              ))}
            </h1>
            <p className="max-w-[570px] text-[16px] leading-[1.45] text-muted md:text-[18px]">{intro.body}</p>
            <p className="text-[16px] leading-[1.45] font-bold text-muted md:text-[18px]">{intro.highlight}</p>
            <div className="flex flex-wrap items-center gap-3 leading-[1.45] font-semibold">
              <a
                href="#work"
                className="flex items-center gap-3 rounded-[6px] bg-primary px-[21px] py-3 text-white transition-colors hover:bg-[#5a6acc]"
              >
                <span className="text-[15px]">{intro.cta}</span>
                <span aria-hidden className="text-[16px]">
                  ↓
                </span>
              </a>
              <a
                href={site.resume}
                download="Farhan_Fatich_Ridwan_CV.pdf"
                className="flex items-center gap-3 rounded-[6px] bg-chip px-[21px] py-3 text-ink transition-colors hover:bg-rule"
              >
                <span className="text-[15px]">{intro.resumeCta}</span>
                <span aria-hidden className="text-[16px]">
                  ↓
                </span>
              </a>
            </div>
          </div>

          <figure className="flex w-full max-w-[448px] shrink-0 flex-col gap-2.5 rounded-[14px] bg-chip p-3">
            <p className="text-[12px] leading-[1.45] font-semibold tracking-label text-muted uppercase">
              {intro.portrait.label}
            </p>
            <div className="relative aspect-[424/360] w-full overflow-hidden rounded-[8px]">
              <Image
                src={intro.portrait.src}
                alt={intro.portrait.alt}
                fill
                priority
                sizes="(max-width: 767px) 100vw, 424px"
                className="object-cover"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-4 leading-[1.45] font-semibold uppercase">
              <span className="text-[12px] tracking-label text-ink">{intro.portrait.caption}</span>
              <span className="text-[11px] tracking-label text-muted">{intro.portrait.captionRight}</span>
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}

function Sticker({
  label,
  rotate,
  height,
  order,
}: {
  label: string;
  rotate: number;
  height: number;
  /** Position among all stickers; offsets the float loop so they move out of step. */
  order: number;
}) {
  return (
    <li className="flex items-center justify-center" style={{ minHeight: height }}>
      <span
        className="animate-sticker-float rounded-full bg-highlight px-4 py-2 text-[12px] leading-[1.45] font-semibold whitespace-nowrap text-muted motion-reduce:animate-none"
        style={
          {
            "--r": `${rotate}deg`,
            transform: `rotate(${rotate}deg)`,
            animationDelay: `${-order * 1.1}s`,
            animationDuration: `${4.2 + (order % 3) * 0.6}s`,
          } as React.CSSProperties
        }
      >
        {label}
      </span>
    </li>
  );
}

export function Capabilities() {
  const { capabilities } = site;
  return (
    <section aria-labelledby="capabilities-title">
      <Container>
        <Rule />
        <div className="grid grid-cols-2 gap-8 py-12 md:px-10 md:py-[54px] lg:grid-cols-[228px_1fr_228px] lg:items-center">
          <div className="col-span-2 flex flex-col items-center gap-3 text-center lg:col-span-1 lg:col-start-2 lg:row-start-1">
            <Eyebrow>{capabilities.eyebrow}</Eyebrow>
            <h2
              id="capabilities-title"
              className="display-58 leading-[1.06] font-bold tracking-display text-ink uppercase"
            >
              {capabilities.title}
            </h2>
            <p className="max-w-[360px] text-[16px] leading-[1.45] text-muted">{capabilities.body}</p>
          </div>
          <ul className="flex flex-col items-start gap-4 lg:col-start-1 lg:row-start-1">
            {capabilities.left.map((item, i) => (
              <Sticker key={item.label} {...item} order={i * 2} />
            ))}
          </ul>
          <ul className="flex flex-col items-end gap-4 lg:col-start-3 lg:row-start-1">
            {capabilities.right.map((item, i) => (
              <Sticker key={item.label} {...item} order={i * 2 + 1} />
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex flex-col gap-6 rounded-[18px] bg-card p-4 transition-colors hover:bg-[#f4f1e6] lg:flex-row lg:items-center"
    >
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3.5 lg:pr-3.5 lg:pl-4">
        <p className="text-[12px] leading-[1.45] font-semibold tracking-label text-muted uppercase">
          {project.number} / {project.category}
        </p>
        <h3 className="text-[26px] leading-[1.08] font-bold tracking-display text-ink uppercase md:text-[33px]">
          {project.title}
        </h3>
        <p className="max-w-[350px] text-[16px] leading-[1.45] text-muted">{project.summary}</p>
        <ul className="flex gap-2">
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
      <div className="w-full shrink-0 lg:w-[500px]">
        <MediaFrame
          media={project.cover}
          radius={12}
          background="bg-white"
          sizes="(max-width: 1023px) 100vw, 500px"
          className="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
        />
      </div>
    </Link>
  );
}

/** Projects shown on the home page, first by Order; the rest are on /work. */
const HOME_PROJECTS = 5;

export function SelectedWork({ projects }: { projects: Project[] }) {
  const { work } = site;
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-6">
      <Container>
        <div className="flex flex-col gap-6 py-12 md:py-[78px]">
          <Rule />
          <div className="flex flex-wrap items-end justify-between gap-4 pt-5 pb-2">
            <div className="flex flex-col gap-[9px]">
              <Eyebrow>{work.eyebrow}</Eyebrow>
              <h2
                id="work-title"
                className="display-69 leading-[1.08] font-bold tracking-display text-ink uppercase"
              >
                {work.title}
              </h2>
            </div>
            <Link href="/work" className="text-[16px] leading-[1.45] text-muted transition-colors hover:text-ink">
              {work.viewAll}
            </Link>
          </div>
          {projects.slice(0, HOME_PROJECTS).map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Playground() {
  const { playground } = site;
  return (
    <section id="playground" aria-labelledby="playground-title" className="scroll-mt-6">
      <Container>
        <Rule />
        <div className="flex flex-col items-center gap-10 py-12 md:gap-12 md:px-10 md:pt-[54px] md:pb-[78px]">
          <div className="flex flex-col items-center gap-3 text-center">
            <Eyebrow>{playground.eyebrow}</Eyebrow>
            <h2
              id="playground-title"
              className="display-58 leading-[1.06] font-bold tracking-display text-ink uppercase"
            >
              {playground.title}
            </h2>
            <p className="max-w-[460px] text-[16px] leading-[1.45] text-muted">{playground.body}</p>
          </div>
          <Flipbook pages={playgroundPages} title={playground.bookTitle} />
        </div>
      </Container>
    </section>
  );
}

export function Contact() {
  const { contact } = site;
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-primary">
      <Container>
        <div className="flex flex-col gap-5 py-12 md:py-[66px]">
          <Eyebrow className="text-on-primary">{contact.eyebrow}</Eyebrow>
          <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-4">
              <h2
                id="contact-title"
                className="display-72 leading-[1.05] font-bold tracking-display text-white uppercase"
              >
                {contact.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h2>
              <p className="max-w-[460px] text-[16px] leading-[1.45] text-on-primary">{contact.body}</p>
            </div>
            <ul className="flex w-full flex-col gap-[11px] lg:w-[430px]">
              {contact.channels.map((channel) => (
                <li key={channel.label} className="flex flex-col gap-[11px]">
                  <div aria-hidden className="h-px w-full bg-on-primary-muted" />
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={channel.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group flex items-center justify-between leading-[1.45] font-semibold"
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="text-[10px] tracking-label text-on-primary uppercase">{channel.label}</span>
                      <span className="text-[16px] text-white decoration-1 underline-offset-4 group-hover:underline">
                        {channel.value}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="text-[18px] text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
