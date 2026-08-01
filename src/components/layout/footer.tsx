"use client";

import { Zap, Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  TwitterIcon,
  LinkedinIcon,
  GithubIcon,
  InstagramIcon,
} from "@/components/ui/social-icons";

const footerLinks = {
  Company: [
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Products", href: "/products" },
    { label: "Contact", href: "/contact" },
  ],
  Services: [
    { label: "Software Development", href: "/services" },
    { label: "Mobile Apps", href: "/services" },
    { label: "Cloud Solutions", href: "/services" },
    { label: "Artificial Intelligence", href: "/services" },
  ],
  Products: [
    { label: "AgentHub", href: "/products" },
    { label: "HotspotX", href: "/products" },
    { label: "SafiriCargo", href: "/products" },
    { label: "Rexalab Cloud", href: "/products" },
  ],
  Resources: [
    { label: "Blog", href: "/#blog" },
    { label: "Case Studies", href: "/#case-studies" },
    { label: "Documentation", href: "/#documentation" },
    { label: "Support", href: "/contact" },
  ],
};

const socials = [
  { icon: TwitterIcon, href: "#", label: "Twitter" },
  { icon: LinkedinIcon, href: "#", label: "LinkedIn" },
  { icon: GithubIcon, href: "#", label: "GitHub" },
  { icon: InstagramIcon, href: "#", label: "Instagram" },
];

export function Footer() {
  return (
    <footer className="relative border-t border-foreground/10 bg-foreground/[0.015]">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                <Zap className="h-5 w-5" fill="currentColor" />
              </span>
              Rexalab
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/60">
              Building the Future Through Technology. We design, develop, deploy
              and manage digital solutions for businesses, organizations and
              governments worldwide.
            </p>

            <div className="mt-6 flex flex-col gap-3 text-sm text-foreground/60">
              <a href="mailto:francehk23@gmail.com" className="flex items-center gap-2 hover:text-foreground">
                <Mail className="h-4 w-4 text-primary" /> francehk23@gmail.com
              </a>
              <a href="tel:+255713150407" className="flex items-center gap-2 hover:text-foreground">
                <Phone className="h-4 w-4 text-primary" /> +255 713 150 407
              </a>
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> Mbeya, Tanzania
              </span>
            </div>

            <div className="mt-6 flex items-center gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 text-foreground/60 transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-5">
            {Object.entries(footerLinks).map(([heading, links]) => (
              <div key={heading}>
                <h4 className="text-sm font-semibold text-foreground">{heading}</h4>
                <ul className="mt-4 space-y-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm text-foreground/60 transition-colors hover:text-primary"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-sm font-semibold text-foreground">Stay in the loop</h4>
            <p className="mt-4 text-sm text-foreground/60">
              Product updates and engineering notes, straight to your inbox.
            </p>
            <form className="mt-4 flex items-center gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                required
                placeholder="you@company.com"
                className="h-11 w-full rounded-full border border-foreground/15 bg-transparent px-4 text-sm outline-none placeholder:text-foreground/40 focus:border-primary/50"
              />
              <Button type="submit" size="sm" className="shrink-0 !px-3.5">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-foreground/10 pt-8 text-sm text-foreground/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Rexalab Technologies Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-foreground">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
