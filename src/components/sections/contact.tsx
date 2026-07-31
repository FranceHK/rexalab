"use client";

import { useActionState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { WhatsappIcon } from "@/components/ui/social-icons";
import { submitLead, type LeadState } from "@/app/actions";

const PROJECT_TYPES = [
  "Software Development",
  "Mobile Apps",
  "Cloud Solutions",
  "Artificial Intelligence",
  "Other",
];

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="mt-1 text-xs text-red-500">{messages[0]}</p>;
}

export function Contact() {
  const [state, formAction, pending] = useActionState<LeadState, FormData>(
    submitLead,
    undefined
  );

  return (
    <Section id="contact">
      <div className="mx-auto max-w-7xl px-6">
        <div
          data-reveal="up"
          className="glass grid grid-cols-1 gap-10 rounded-3xl p-8 sm:p-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Let&apos;s talk about your project
            </h2>
            <p className="mt-4 max-w-sm text-foreground/60">
              Tell us what you&apos;re building and we&apos;ll get back to you
              within one business day.
            </p>

            <div className="mt-8 flex flex-col gap-4 text-sm text-foreground/70">
              <a href="mailto:francehk23@gmail.com" className="flex items-center gap-3 hover:text-foreground">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail className="h-4 w-4" />
                </span>
                francehk23@gmail.com
              </a>
              <a href="tel:+255713150407" className="flex items-center gap-3 hover:text-foreground">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone className="h-4 w-4" />
                </span>
                +255 713 150 407
              </a>
              <a
                href="https://wa.me/255713150407"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:text-foreground"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <WhatsappIcon className="h-4 w-4" />
                </span>
                Chat on WhatsApp
              </a>
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <MapPin className="h-4 w-4" />
                </span>
                Mbeya, Tanzania
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            {state?.success ? (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-primary/20 bg-primary/5 p-10 text-center">
                <h3 className="text-xl font-semibold">Thanks — message sent!</h3>
                <p className="mt-2 max-w-sm text-sm text-foreground/60">
                  We&apos;ve received your message and will get back to you
                  within one business day.
                </p>
              </div>
            ) : (
              <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  name="company_website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-sm font-medium">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    className="h-11 rounded-xl border border-foreground/15 bg-transparent px-4 text-sm outline-none placeholder:text-foreground/40 focus:border-primary/50"
                  />
                  <FieldError messages={state?.fieldErrors?.name} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="h-11 rounded-xl border border-foreground/15 bg-transparent px-4 text-sm outline-none placeholder:text-foreground/40 focus:border-primary/50"
                  />
                  <FieldError messages={state?.fieldErrors?.email} />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone" className="text-sm font-medium">
                    Phone <span className="text-foreground/40">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    className="h-11 rounded-xl border border-foreground/15 bg-transparent px-4 text-sm outline-none placeholder:text-foreground/40 focus:border-primary/50"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="company" className="text-sm font-medium">
                    Company <span className="text-foreground/40">(optional)</span>
                  </label>
                  <input
                    id="company"
                    name="company"
                    className="h-11 rounded-xl border border-foreground/15 bg-transparent px-4 text-sm outline-none placeholder:text-foreground/40 focus:border-primary/50"
                  />
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="project_type" className="text-sm font-medium">
                    Project type <span className="text-foreground/40">(optional)</span>
                  </label>
                  <select
                    id="project_type"
                    name="project_type"
                    defaultValue=""
                    className="h-11 rounded-xl border border-foreground/15 bg-transparent px-4 text-sm outline-none focus:border-primary/50"
                  >
                    <option value="">Select a project type</option>
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label htmlFor="message" className="text-sm font-medium">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    placeholder="Tell us about your project…"
                    className="rounded-xl border border-foreground/15 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-foreground/40 focus:border-primary/50"
                  />
                  <FieldError messages={state?.fieldErrors?.message} />
                </div>

                {state?.error && (
                  <p className="text-sm text-red-500 sm:col-span-2">{state.error}</p>
                )}

                <Button type="submit" disabled={pending} className="sm:col-span-2 justify-center">
                  {pending ? "Sending…" : "Send message"}
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
