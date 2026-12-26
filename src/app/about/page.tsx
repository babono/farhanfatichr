import type { Metadata } from "next";
import { AboutPage } from "@/components/about-page";
import { Contact } from "@/components/home-sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.aboutPage.role} ${site.aboutPage.bio}`,
};

export default function About() {
  return (
    <>
      <SiteHeader current="about" />
      <main>
        <AboutPage />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
