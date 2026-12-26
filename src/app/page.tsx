import { Capabilities, Contact, Intro, Playground, SelectedWork } from "@/components/home-sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getProjects } from "@/lib/content";

export default async function Home() {
  const projects = await getProjects();

  return (
    <>
      <SiteHeader />
      <main>
        <Intro />
        <Capabilities />
        <SelectedWork projects={projects} />
        <Playground />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
