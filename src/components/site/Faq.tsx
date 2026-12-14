import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { SectionLabel } from "./Logo";
import { indexStyle, Words } from "./Motion";
import { Reveal } from "./Reveal";

const QUESTIONS = [
  {
    q: "How long does it take to set up?",
    a: "A few minutes. Sign up, type in your services and prices, pick your colour, then paste one line of code into your website.",
  },
  {
    q: "Do I need a website?",
    a: "No. Every panel also has its own direct link, so you can share it in a message, on social media or on a flyer.",
  },
  {
    q: "Can customers pay online?",
    a: "Right now customers lock in their quote and pay cash on the day. Card payment is on the way.",
  },
  {
    q: "Where do my quote requests go?",
    a: "Straight into your inbox on the dashboard, with the customer's name, phone, postcode and the jobs they picked. You can message them on WhatsApp in one click.",
  },
  {
    q: "Will it match my brand?",
    a: "Yes. You choose the colour, the headline and the wording on the button, and the whole panel follows.",
  },
  {
    q: "What does it cost?",
    a: "£49 a month after a 14-day free trial.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="wire border-t border-border bg-card/40 py-24">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-2">
        <div>
          <SectionLabel number="06">Questions</SectionLabel>
          <Reveal>
            <h2 className="font-serif text-4xl leading-tight md:text-6xl">
              <Words text="Quick answers before you flip the switch." />
            </h2>
          </Reveal>
        </div>
        <Reveal delay={160}>
          <Accordion type="single" collapsible className="border-t border-border">
            {QUESTIONS.map((item, i) => (
              <AccordionItem
                key={item.q}
                value={item.q}
                style={indexStyle(i)}
                className="faq-item stagger-item border-border"
              >
                <AccordionTrigger className="gap-4 py-5 font-display text-base uppercase tracking-wide hover:text-primary hover:no-underline data-[state=open]:text-primary">
                  <span className="flex items-center gap-4">
                    <span className="font-mono text-[10px] text-primary">0{i + 1}</span>
                    {item.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="max-w-lg pl-8 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
