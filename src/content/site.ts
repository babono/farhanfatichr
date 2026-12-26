export const site = {
  name: "Farhan Fatich Ridwan",
  location: "Based in Java, ID",
  footerLocation: "Java, Indonesia",
  resume: "/farhan-fatich-ridwan-cv.pdf",
  description:
    "Illustrator based in Java with 5+ years and 200+ projects, from apparel and merch to digital products.",

  intro: {
    greeting: "Hey, I’m Farhan",
    headlineAccent: "Illustrator",
    headline: ["With a product", "designer's mind"],
    body: "Illustrator based in Java with 5+ years and 200+ projects, from apparel and merch to digital products. I turn ideas into visuals that tell a story and work in the real world.",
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
      "I'm Farhan Fatich Ridwan, an illustrator based in Java. For over five years, I've created vector illustration, pop art, and fantasy artwork for clients in Indonesia and abroad.",
      "With a degree in graphic design from Universitas Brawijaya and hands-on experience in UI/UX at Apple Developer Academy, I don't just make images that look good. I make visuals that tell a story and work in real products.",
    ],
    stats: [
      { value: "5+", label: "Years of experience" },
      { value: "200+", label: "Projects delivered" },
    ],
  },

  allWork: {
    eyebrow: "Portfolio",
    title: "All work",
  },

  aboutPage: {
    eyebrow: "About me",
    title: "Farhan",
    role: "Illustrator & Visual Designer based in Indonesia.",
    bio: "I create illustrations and visual designs that bring ideas to life. My work combines visual storytelling, creative exploration, and graphic design to make ideas tangible.",
    snapshotLabel: "Career snapshot",
    stats: [
      { value: "5+", label: "Years of experience" },
      { value: "200+", label: "Projects completed" },
    ],
    portraitLabel: "Farhan Fatich Ridwan",
    experienceLabel: "Experience",
    // `bulleted: false` shows the highlights as paragraphs instead of a list.
    experience: [
      {
        role: "Illustrator",
        organization: "Freelance",
        dates: "Sep 2021 – Present",
        location: "Indonesia · Remote",
        highlights: [
          "Completed 200+ projects worldwide.",
          "Adapted to multiple illustration styles and collaborated with clients on concept development.",
        ],
      },
      {
        role: "Visual Designer",
        organization: "Apple Developer Academy @ BINUS, Bali · Apprenticeship",
        dates: "Feb 2026 – Dec 2026",
        location: "Bali, Indonesia · On-site",
        bulleted: false,
        highlights: [
          "Worked as the graphic designer on a six-person team for Kotek, an iPhone and iPad app paired with a custom ESP32 sensor kit that helps young Balinese people practice the gangsa.",
          "Kotek was one of 3 out of 41 projects from the Bali academy selected for the Indonesia Graduate Showcase 2026 in Jakarta. It was featured by IDN Times, Uzone, and kumparan.",
        ],
      },
      {
        role: "Illustrator & Asset Designer",
        organization: "Rexgraphic Studio · Freelance",
        dates: "Oct 2025 – Feb 2026",
        location: "East Java, Indonesia · Hybrid",
        highlights: [
          "Finalized illustration assets for multi-platform applications.",
          "Contributed to the development of 150+ digital brushes.",
        ],
      },
      {
        role: "Illustrator",
        organization: "Dotstruction Studio · Internship",
        dates: "Aug 2024 – Jan 2025",
        location: "Malang Regency, East Java, Indonesia · On-site",
        highlights: [
          "Researched visual references and developed illustration concepts.",
          "Produced 30+ illustrations under studio review.",
        ],
      },
    ],
    resume: {
      title: "Want more details?",
      body: "View my full resume for complete work history and qualifications.",
      action: "Download CV",
    },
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
