import { About, Capabilities, Contact, Intro, SelectedWork } from "@/components/home-sections";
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
        <About />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
