export interface FaqItem {
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    question: "What kind of companies does FutureStack work with?",
    answer:
      "We work with startups, established businesses, NGOs and government institutions — anyone building or scaling a digital product, at any stage.",
  },
  {
    question: "How long does a typical project take?",
    answer:
      "Timelines depend on scope, but most MVPs launch in 6–12 weeks, while larger enterprise systems typically run 3–6 months. We agree on milestones upfront so you always know where things stand.",
  },
  {
    question: "Do you provide support after launch?",
    answer:
      "Yes. Every project includes a maintenance option — monitoring, updates, bug fixes and scaling support — so your product keeps running smoothly after we ship.",
  },
  {
    question: "Can you work with our existing systems?",
    answer:
      "Absolutely. We regularly integrate with existing codebases, databases and third-party APIs, and can modernize legacy systems without disrupting your operations.",
  },
  {
    question: "What technologies do you build with?",
    answer:
      "We choose the right tool for the job — commonly React, Next.js, Flutter, Node.js, Laravel and Python, backed by PostgreSQL, MongoDB, Firebase or Supabase, deployed on AWS, Azure or Kubernetes.",
  },
  {
    question: "How do you handle confidentiality?",
    answer:
      "Every engagement starts with an NDA if required. Your ideas, data and codebase remain fully confidential and owned by you.",
  },
];
