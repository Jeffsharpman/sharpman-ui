import { Plus } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./ui/accordion";
import { useState } from "react";
// import { Calendar } from "./ui/calender";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";

const faqs = [
  {
    id: "faq-1",
    question: "What services do you offer?",
    answer:
      "We build modern websites, web applications, e-commerce platforms, dashboards, and custom digital solutions tailored to your business.",
  },
  {
    id: "faq-2",
    question: "How long does a project take?",
    answer:
      "Project timelines depend on the scope and complexity. Most websites take between 2–6 weeks, while larger applications may require more time.",
  },
  {
    id: "faq-3",
    question: "Do you provide ongoing support?",
    answer:
      "Yes. We offer maintenance, bug fixes, performance optimization, and feature updates after your project is launched.",
  },
  {
    id: "faq-4",
    question: "Can you redesign an existing website?",
    answer:
      "Absolutely. We can modernize your current website, improve performance, and enhance the overall user experience.",
  },
];

const Faq = () => {
  // const [date, setDate] = useState<Date | undefined>(new Date());
    const [isOpen, setIsOpen] = useState(false);


  return (
    <section className="mx-auto max-w-3xl py-16">
      {/* <Calendar mode="single" selected={date} onSelect={setDate} /> */}
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
        <p className="mt-2 text-gray-500">
          Everything you need to know about our services.
        </p>
      </div>

      <Accordion type="single" collapsible className="space-y-4">
        {faqs.map((faq) => (
          <AccordionItem
            key={faq.id}
            value={faq.id}
            className="rounded-xl border border-slate-800 bg-slate-900 px-4 text-white"
          >
            <AccordionTrigger
              icon={<Plus className="h-5 w-5 text-indigo-400" />}
              iconClassName="transition-transform duration-300 data-[state=open]:rotate-45"
              className="py-5 text-left font-semibold text-indigo-300 hover:no-underline"
            >
              {faq.question}
            </AccordionTrigger>

            <AccordionContent className="pb-5 text-slate-300">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-[350px]">
        <CollapsibleTrigger className="rounded border px-3 py-1.5 text-sm">
          {isOpen ? "Close Details" : "Show Details"}
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 rounded-md border p-4 text-sm text-muted-foreground">
          Here are additional details that were previously hidden!
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
};

export default Faq;
