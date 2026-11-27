import {
  NavItem,
  PersonalInfo,
  Project,
  SkillCategory,
  SocialLink,
} from "@/types/portfolio";

export const personalInfo: PersonalInfo = {
  name: "Borshon Roy",
  title: "Full-Stack Web Developer",
  eyebrow: "FULL-STACK DEVELOPER",
  headline: "Turning ideas into digital experiences.",
  supportingText:
    "I'm a full-stack web developer building modern, scalable, and user-focused web applications, from intuitive interfaces to reliable backends.",
  bioParagraphs: [
    "I am an emerging web developer driven by the craft of turning concepts into intuitive digital interfaces. With a strong commitment to clean code, semantic structure, and accessible user experiences, I focus on building responsive web applications that feel natural to use.",
    "My current focus is on deepening my modern frontend and full-stack capabilities with TypeScript, Next.js (App Router), and Tailwind CSS. I prioritize thoughtful problem-solving, continuous learning, and crafting details that bridge visual design with robust code.",
  ],
  email: "borshonroy73@gmail.com",
  location: "Bangladesh",
  isAvailableForWork: true,
  resumeUrl: "/resume/Borshon_Roy_Web_Developer_Intern_Resume.pdf",
  phone: "+880 1540-600072",
  whatsapp: "+880 1311-950753",
};

export const navItems: NavItem[] = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export const socialLinks: SocialLink[] = [
  {
    platform: "GitHub",
    url: "https://github.com/borshon07",
    iconName: "github",
    isPlaceholder: false,
  },
  {
    platform: "LinkedIn",
    url: "https://www.linkedin.com/in/borshon-roy09/",
    iconName: "linkedin",
    isPlaceholder: false,
  },
  {
    platform: "Email",
    url: "mailto:borshonroy73@gmail.com",
    iconName: "mail",
    isPlaceholder: false,
  },
];

export const skillCategories: SkillCategory[] = [
  {
    category: "Frontend Development",
    description:
      "Creating responsive, modern, and user-focused web experiences.",
    skills: [
      { name: "React", level: "Active" },
      { name: "Next.js", level: "Active" },
      { name: "JavaScript (ES6+)", level: "Active" },
      { name: "TypeScript", level: "Active" },
      { name: "Tailwind CSS", level: "Active" },
      { name: "Responsive Web Development", level: "Active" },
    ],
  },
  {
    category: "Backend Development",
    description:
      "Building server-side applications, backend logic, and secure authentication systems.",
    skills: [
      { name: "Node.js", level: "Active" },
      { name: "Express.js", level: "Active" },
      { name: "Better Auth", level: "Active" },
      { name: "REST API Integration", level: "Active" },
    ],
  },
  {
    category: "Database & API Engineering",
    description:
      "Designing structured data models and reliable communication between application layers.",
    skills: [
      { name: "MongoDB", level: "Active" },
      { name: "Mongoose", level: "Active" },
      { name: "API Design", level: "Active" },
      { name: "Database Design", level: "Active" },
      { name: "Client-Server Architecture", level: "Active" },
    ],
  },
  {
    category: "Software Engineering",
    description:
      "Applying problem-solving skills and modern development practices to build practical applications.",
    skills: [
      { name: "Full-Stack Application Development", level: "Active" },
      { name: "AI Mindset & Engineering", level: "Active" },
      { name: "Product Development", level: "Active" },
      { name: "Problem Solving", level: "Active" },
    ],
  },
  {
    category: "Tools & Workflow",
    description:
      "Using development tools to manage code and maintain efficient workflows.",
    skills: [
      { name: "Git", level: "Active" },
      { name: "GitHub", level: "Active" },
    ],
  },
];

export const projects: Project[] = [
  {
    id: "bazardor-market-tracker",
    title: "বাজার দর (BazarDor)",
    eyebrow: "Full-Stack Next.js 16 App",
    tagline:
      "Today's grocery market prices in Bangladesh at a glance with daily change tickers.",
    description:
      "A Bangla grocery market tracker built with Next.js 16 App Router, TypeScript, and Better Auth. Features an infinite scrolling price ticker, top price risers and fallers, category browsing, and bazar-wise price comparisons connected to MongoDB.",
    technologies: [
      "Next.js 16",
      "TypeScript",
      "Tailwind CSS",
      "HeroUI",
      "Better Auth",
      "MongoDB",
    ],
    githubUrl: "https://github.com/borshon07/BazarDor-web-B14-Ass-07",
    liveUrl: "https://bazar-dor-web-b14-ass-07.vercel.app/",
    image: "/projects/bazardor.png", // screenshot rakhar por uncomment koro
    challenges: [
      "Setting up authentication with Better Auth in the Next.js App Router and keeping server and client session handling clear.",
      "Designing MongoDB data for products, categories and bazar-wise prices so daily changes could be compared quickly.",
      "Building a smooth infinite price ticker and risers/fallers lists without hurting performance.",
    ],
    improvements: [
      "Add price history charts for each product.",
      "Let users set price alerts for the items they follow.",
      "Add an admin dashboard for managing prices and categories.",
    ],
    featured: true,
    year: "2026",
    aspect: "wide",
  },
   {
    id: "booknook",
    title: "Booknook",
    eyebrow: "Full-Stack Web Application",
    tagline: "A modern book platform to discover, browse and manage books.",
    description:
      "A full-stack book platform with a separate client and server. Users can explore books and interact with a REST API backend. (TODO: nijer moto kore real feature gulo likho)",
    technologies: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
    githubUrl: "https://github.com/borshon07/B-14-A08-Booknood-Client",
    serverUrl: "https://github.com/borshon07/B-14-A08-Booknood-Sever",
    liveUrl: "https://a08-booknood-client.vercel.app",
    image: "/projects/booknood.png",
    challenges: [
      "Connecting the client and the separate Express server with a clean REST API.",
      "Designing the MongoDB data model for books and users.",
      "Keeping the UI responsive and the data flow predictable.",
    ],
    improvements: [
      "Add search, filters and pagination.",
      "Add reviews and ratings for books.",
      "Add an admin dashboard for managing books.",
    ],
    featured: true,
    year: "2026",
    aspect: "wide",
  },
  {
    id: "mentorlagbe",
    title: "Mentorlagbe",
    eyebrow: "Full-Stack Mentorship Platform",
    tagline: "A platform that helps learners find and connect with mentors.",
    description:
      "A full-stack mentorship platform with a separate client and server, built to connect learners with mentors. (TODO: nijer moto kore real feature gulo likho)",
    technologies: ["React", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
    githubUrl: "https://github.com/borshon07/Mentorlagbe-client-repo",
    serverUrl: "https://github.com/borshon07/Mentorlagbe-server-repo",
    liveUrl: "https://mentorlagbe-client-rosy.vercel.app",
    image: "/projects/mentorlagbe.png",
    challenges: [
      "Structuring the client and server so both can be deployed and scaled separately.",
      "Designing data models for mentors, learners and their connections.",
      "Handling authentication and protected routes securely.",
    ],
    improvements: [
      "Add booking and scheduling for mentor sessions.",
      "Add real-time chat between mentor and learner.",
      "Add mentor ratings and reviews.",
    ],
    featured: true,
    year: "2026",
    aspect: "square",
  },
];