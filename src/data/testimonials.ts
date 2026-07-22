export interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  initials: string;
}

export const testimonials: Testimonial[] = [
  {
    name: "Amina Kessy",
    role: "CEO",
    company: "Nova Retail Group",
    quote:
      "FutureStack didn't just build our platform — they understood our business and shaped a product that actually moved our numbers. The team felt like an extension of ours.",
    rating: 5,
    initials: "AK",
  },
  {
    name: "David Mwangi",
    role: "CTO",
    company: "Horizon Health",
    quote:
      "The level of engineering rigor was on par with teams I've worked with at much larger companies. Clean architecture, real communication, on-time delivery.",
    rating: 5,
    initials: "DM",
  },
  {
    name: "Sarah Chen",
    role: "Founder",
    company: "Wayfare Logistics",
    quote:
      "From idea to launch in under three months. FutureStack's process is transparent, fast and genuinely collaborative — exactly what a startup needs.",
    rating: 5,
    initials: "SC",
  },
  {
    name: "Joseph Otieno",
    role: "Director of IT",
    company: "Ministry of Digital Affairs",
    quote:
      "Security, scalability and reliability were non-negotiable for us. FutureStack delivered on every requirement without compromise.",
    rating: 5,
    initials: "JO",
  },
];
