import { renderShareCard, shareParams } from "./share-card";

export const alt = "Project from the portfolio of Farhan Fatich Ridwan, illustrator";
export const size = { width: 1200, height: 600 };
export const contentType = "image/png";

export const generateStaticParams = shareParams;

export default function Image({ params }: { params: Promise<{ slug: string }> }) {
  return renderShareCard(params);
}
