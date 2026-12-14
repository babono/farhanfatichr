import type { Paragraph } from "@/content/types";

/** Renders Notion-style paragraphs: spans with bold/italic/link, "\n" as a line break. */
export function RichText({
  paragraphs,
  className = "",
}: {
  paragraphs: Paragraph[];
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-[31px] ${className}`}>
      {paragraphs.map((spans, i) => (
        <p key={i} className="whitespace-pre-line">
          {spans.map((span, j) => {
            let node: React.ReactNode = span.text;
            if (span.href) {
              node = (
                <a
                  href={span.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                >
                  {node}
                </a>
              );
            }
            if (span.italic) node = <em>{node}</em>;
            if (span.bold) node = <strong className="font-bold">{node}</strong>;
            return <span key={j}>{node}</span>;
          })}
        </p>
      ))}
    </div>
  );
}
