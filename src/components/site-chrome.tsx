import Link from "next/link";
import { site } from "@/content/site";
import { Container, Rule } from "./container";

type Section = "work" | "about";

const navLinks: { label: string; href: string; section?: Section }[] = [
  { label: "Work", href: "/work", section: "work" },
  { label: "About", href: "/about", section: "about" },
  { label: "Resume", href: site.resume },
];

/** Site header: name, page links (the current one highlighted), location. */
export function SiteHeader({ current }: { current?: Section }) {
  return (
    <header>
      <Container>
        <div className="flex items-center justify-between gap-6 py-[19px]">
          <Link href="/" className="text-[15px] leading-[1.45] font-semibold text-ink">
            {site.name}
          </Link>
          <nav aria-label="Main" className="flex gap-5 text-[14px] leading-[1.45] font-semibold sm:gap-8">
            {navLinks.map((link) =>
              link.section ? (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={link.section === current ? "page" : undefined}
                  className={`transition-colors hover:text-link ${link.section === current ? "text-link" : "text-ink"}`}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink transition-colors hover:text-link"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>
          <p className="hidden text-[12px] leading-[1.45] font-semibold tracking-label text-muted uppercase md:block">
            {site.location}
          </p>
        </div>
        <Rule />
      </Container>
    </header>
  );
}

/** Project page header: name and a link back to the full work list. */
export function ProjectHeader() {
  return (
    <header className="bg-nav">
      <Container>
        <div className="flex items-center justify-between py-[19px]">
          <Link href="/" className="text-[15px] leading-[22px] font-semibold text-ink">
            {site.name}
          </Link>
          <Link
            href="/work"
            className="text-[13px] leading-[20px] font-semibold tracking-label whitespace-pre text-muted uppercase transition-colors hover:text-ink"
          >
            {"←  All work"}
          </Link>
        </div>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <Container>
        <div className="flex items-center justify-between gap-4 py-6 font-semibold uppercase">
          <p className="text-[12px] leading-[1.45] tracking-label text-ink">{site.name}</p>
          <p className="text-[11px] leading-[1.45] tracking-label text-muted">{site.footerLocation}</p>
        </div>
      </Container>
    </footer>
  );
}
