import type { ComponentProps } from "react";

/** Page gutter: 136px on each side at 1440 wide, giving a 1168px content column. */
export function Container({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-[1440px] px-6 md:px-12 xl:px-[136px] ${className}`}
      {...props}
    />
  );
}

export function Rule({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`h-px w-full bg-rule ${className}`} />;
}

/** Small uppercase label above section titles, e.g. "02 / PORTFOLIO". */
export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-[13px] leading-[1.45] font-semibold tracking-label whitespace-pre text-muted uppercase ${className}`}
    >
      {children}
    </p>
  );
}
