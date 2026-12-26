import Image from "next/image";
import { site } from "@/content/site";
import { Container, Eyebrow } from "./container";

const label = "text-[12px] leading-[1.45] font-semibold tracking-label text-muted uppercase";

function Profile() {
  const { aboutPage: about, intro } = site;
  return (
    <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-[52px]">
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <Eyebrow>{about.eyebrow}</Eyebrow>
        <h1 className="display-72 leading-[1.05] font-bold tracking-display text-ink uppercase">{about.title}</h1>
        <p className="text-[16px] leading-[1.45] text-muted">{about.role}</p>
        <p className="max-w-[560px] text-[16px] leading-[1.45] text-muted">{about.bio}</p>
        <div className="flex max-w-[560px] flex-col gap-3 pt-2.5">
          <h2 className={label}>{about.snapshotLabel}</h2>
          <dl className="flex gap-3 text-ink">
            {about.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex min-h-[110px] flex-1 flex-col-reverse justify-end gap-[5px] rounded-xl bg-highlight p-4"
              >
                <dt className="text-[11px] leading-[1.45] font-semibold tracking-label uppercase">{stat.label}</dt>
                <dd className="text-[38px] leading-[1.08] font-bold tracking-display">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <figure className="flex w-full flex-col gap-2.5 rounded-[14px] bg-chip p-3 lg:w-[448px] lg:shrink-0">
        <figcaption className={label}>{about.portraitLabel}</figcaption>
        <div className="relative aspect-[424/360] w-full overflow-hidden rounded-lg">
          <Image
            src={intro.portrait.src}
            alt={intro.portrait.alt}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 424px"
            className="object-cover"
          />
        </div>
      </figure>
    </div>
  );
}

function Experience() {
  const { aboutPage: about } = site;
  return (
    <section aria-labelledby="experience-title" className="flex flex-col gap-[18px] rounded-[18px] border border-chip p-5 md:p-6">
      <h2 id="experience-title" className={label}>
        {about.experienceLabel}
      </h2>
      <ol className="flex flex-col">
        {about.experience.map((job, i) => (
          <li
            key={`${job.role}-${job.organization}`}
            className={`flex flex-col gap-3 ${i > 0 ? "mt-[18px] border-t border-card pt-[18px]" : ""}`}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex min-w-0 flex-1 flex-col gap-1 text-ink">
                <h3 className="text-[20px] leading-6 font-bold">{job.role}</h3>
                <p className="text-[14px] leading-5 font-semibold">{job.organization}</p>
              </div>
              <div className="flex flex-col gap-1 text-[13px] leading-[18px] text-muted sm:w-[360px] sm:shrink-0 sm:text-right">
                <p>{job.dates}</p>
                <p>{job.location}</p>
              </div>
            </div>
            {"bulleted" in job && job.bulleted === false ? (
              <div className="flex max-w-[820px] flex-col gap-[5px] text-[15px] leading-[22px] text-copy">
                {job.highlights.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            ) : (
              <ul className="flex max-w-[820px] flex-col gap-[5px] leading-[22px] text-copy">
                {job.highlights.map((text) => (
                  <li key={text} className="flex items-start gap-2">
                    <span aria-hidden className="text-[14px]">
                      •
                    </span>
                    <span className="min-w-0 flex-1 text-[15px]">{text}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Resume() {
  const { resume } = site.aboutPage;
  return (
    <div className="flex flex-col gap-5 rounded-[18px] border border-chip px-5 py-6 sm:flex-row sm:items-center sm:gap-6 md:px-7">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <span className="flex size-[22px] shrink-0 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny static icon */}
          <img src="/images/download-file.svg" alt="" width={14.3917} height={18.0583} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
          <h2 className="text-[19px] leading-[1.08] font-bold tracking-display text-ink uppercase">{resume.title}</h2>
          <p className="text-[14px] leading-[1.45] text-muted">{resume.body}</p>
        </div>
      </div>
      <a
        href={site.resume}
        download="Farhan_Fatich_Ridwan_CV.pdf"
        className="self-start rounded-md bg-chip px-4 py-2.5 text-[14px] leading-[1.45] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-rule sm:self-auto"
      >
        [{resume.action}]
      </a>
    </div>
  );
}

export function AboutPage() {
  return (
    <section>
      <Container>
        <div className="flex flex-col gap-6 py-12 md:py-[66px]">
          <Profile />
          <Experience />
          <Resume />
        </div>
      </Container>
    </section>
  );
}
