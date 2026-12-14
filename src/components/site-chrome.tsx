import Link from "next/link";
import { site } from "@/content/site";
import { Container, Rule } from "./container";

const navLinks = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

/** Home page header: name, section links, location. */
export function SiteHeader() {
  return (
    <header>
      <Container>
        <div className="flex items-center justify-between gap-6 py-[19px]">
          <Link href="/" className="text-[15px] leading-[1.45] font-semibold text-ink">
            {site.name}
          </Link>
          <nav aria-label="Sections" className="flex gap-5 text-[14px] leading-[1.45] font-semibold sm:gap-8">
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-primary ${i === 0 ? "text-muted" : "text-ink"}`}
              >
                {link.label}
              </Link>
            ))}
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

/** Project page header: name and a link back to the selected work list. */
export function ProjectHeader() {
  return (
    <header className="bg-nav">
      <Container>
        <div className="flex items-center justify-between py-[19px]">
          <Link href="/" className="text-[15px] leading-[22px] font-semibold text-ink">
            {site.name}
          </Link>
          <Link
            href="/#work"
            className="text-[13px] leading-[20px] font-semibold tracking-label whitespace-pre text-muted uppercase transition-colors hover:text-ink"
          >
            {"←  Selected work"}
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
