import type { Metadata } from "next";
import { Contact } from "@/components/home-sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { WorkArchive } from "@/components/work-archive";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "All work",
  description: "Every illustration project by Farhan Fatich Ridwan, from character design to books and games.",
};

export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <>
      <SiteHeader current="work" />
      <main>
        <WorkArchive projects={projects} />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
