export const site = {
  name: "Farhan Fatich Ridwan",
  location: "Based in Bali, ID",
  footerLocation: "Bali, Indonesia",
  description:
    "Illustrator based in Bali with 5+ years and 200+ projects, from apparel and merch to digital products.",

  intro: {
    greeting: "Hey, I’m Farhan",
    headlineAccent: "Illustrator",
    headline: ["With a product", "designer's mind"],
    body: "Illustrator based in Bali with 5+ years and 200+ projects, from apparel and merch to digital products. I turn ideas into visuals that tell a story and work in the real world.",
    cta: "Explore my work",
    portrait: {
      src: "/images/home/portrait.webp",
      alt: "Portrait of Farhan Fatich Ridwan in front of an orange and blue striped background",
      label: "Portrait / 01",
      caption: "Farhan Fatich Ridwan",
      captionRight: "Illustration & design",
    },
  },

  capabilities: {
    eyebrow: "01 / Capabilities",
    title: "What I bring",
    body: "From the first sketch to final artwork, I adapt my style to the story and the medium.",
    // Rotation (deg) and bounding height (px) match the hand-placed stickers in the design.
    left: [
      { label: "Product illustration", rotate: -7, height: 50 },
      { label: "Visual storytelling", rotate: 5, height: 45 },
      { label: "Illustration styles", rotate: -4, height: 42 },
    ],
    right: [
      { label: "Apparel & merch", rotate: 7, height: 48 },
      { label: "Graphic design", rotate: -5, height: 43 },
      { label: "Editorial illustration", rotate: 4, height: 43 },
    ],
  },

  work: {
    eyebrow: "02 / Portfolio",
    title: "Selected work",
    viewAll: "View all work",
  },

  about: {
    eyebrow: "03 / About",
    title: "A little about me",
    body: [
      "I'm Farhan Fatich Ridwan, an illustrator based in Bali. For over five years, I've created vector illustration, pop art, and fantasy artwork for clients in Indonesia and abroad.",
      "With a degree in graphic design from Universitas Brawijaya and hands-on experience in UI/UX at Apple Developer Academy, I don't just make images that look good. I make visuals that tell a story and work in real products.",
    ],
    stats: [
      { value: "5+", label: "Years of experience" },
      { value: "200+", label: "Projects delivered" },
    ],
  },

  contact: {
    eyebrow: "04 / Contact",
    title: ["Let’s make", "something."],
    body: "Need artwork for a project? Tell me what you’re working on.",
    channels: [
      {
        label: "Email",
        value: "fatichridwan@gmail.com",
        href: "mailto:fatichridwan@gmail.com",
      },
      {
        label: "Instagram",
        value: "@barakudavector",
        href: "https://www.instagram.com/barakudavector",
      },
      {
        label: "LinkedIn",
        value: "linkedin.com/in/farhan-fatich",
        href: "https://www.linkedin.com/in/farhan-fatich",
      },
    ],
  },
} as const;
