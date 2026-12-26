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
    headline: ["Visual designer"],
    body: "I create illustrations and visual designs that bring ideas to life. From character-driven artwork to graphic design for products and publications, I combine storytelling and visual thinking to create work that connects with its audience.",
    highlight: "5+ years of experience · 200+ projects delivered",
    cta: "Explore my work",
    resumeCta: "Download resume",
    portrait: {
      src: "/images/home/portrait-sunset.webp",
      alt: "Farhan Fatich Ridwan smiling in a cap and vest, with mountains and an orange sunset behind him",
      label: "Portrait / 01",
      caption: "Farhan Fatich Ridwan",
      captionRight: "Illustration & design",
    },
  },

  capabilities: {
    eyebrow: "01 / Capabilities",
    title: "What I bring",
    body: "From the first sketch to final design, I adapt my style to the story and the medium.",
    // Rotation (deg) and bounding height (px) match the hand-placed stickers in the design.
    left: [
      { label: "Character Design", rotate: -7, height: 49 },
      { label: "Vector Illustration", rotate: 5, height: 45 },
      { label: "Illustration styles", rotate: -4, height: 42 },
    ],
    right: [
      { label: "Apparel & merch", rotate: 7, height: 48 },
      { label: "Graphic design", rotate: -5, height: 43 },
      { label: "Visual Storytelling", rotate: 4, height: 43 },
    ],
  },

  work: {
    eyebrow: "02 / Portfolio",
    title: "Selected work",
    viewAll: "View all work",
  },

  playground: {
    eyebrow: "03 / Free space",
    title: "Visual playground",
    body: "An ongoing collection of visual experiments, personal sketches, and ideas explored beyond the brief.",
    bookTitle: "Sketchbook",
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
