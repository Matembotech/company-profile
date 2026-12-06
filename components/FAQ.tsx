"use client";
import { useState } from "react";
import Image from "next/image";
import { Plus, Minus } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "How customized are the automation systems you build?",
    answer:
      "Every system we build is 100% tailored to your specific workflows and business needs. We don't believe in one-size-fits-all solutions; we dive deep into your processes to ensure the automation delivers maximum value.",
  },
  {
    question: "How long does a full system take to build?",
    answer:
      "Timeline varies depending on complexity. A standard automation agent can take 2-4 weeks, while a more comprehensive full-scale digital transformation system might take 2-4 months from initial discovery to final deployment.",
  },
  {
    question: "Can you support us after the system goes live?",
    answer:
      "Absolutely. We offer ongoing maintenance and optimization packages to ensure your systems remain efficient, secure, and up-to-date with the latest technological advancements.",
  },
  {
    question: "What if we do not know what we need yet?",
    answer:
      "That's perfectly fine! We offer discovery workshops where our experts analyze your current operations and identify the highest-impact opportunities for AI and automation.",
  },
  {
    question: "Do you work with any specific industries?",
    answer:
      "While we have extensive experience in logistics, e-commerce, and healthcare, our core expertise in AI and automation is applicable across virtually any sector looking to improve efficiency.",
  },
  {
    question: "How do you ensure data security?",
    answer:
      "Security is built into our development lifecycle from day one. We implement enterprise-grade encryption, secure API integrations, and follow industry best practices like SOC2 and GDPR compliance where applicable.",
  },
  {
    question: "Can I integrate AI agents into my existing software?",
    answer:
      "Yes, our agents are designed to be highly interoperable. We specialize in building custom APIs and connectors that allow our AI solutions to talk seamlessly with your current ERP, CRM, or custom-built software.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:flex-row lg:gap-12 lg:px-8 lg:py-20"
    >
      {/* Left Side: Image */}
      <div className="relative min-h-[260px] w-full overflow-hidden rounded-2xl border border-border shadow-soft sm:min-h-[340px] lg:w-1/2 lg:min-h-[420px]">
        <Image
          src="/faqimages.jpg"
          alt="FAQ illustration"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/35 to-transparent" />
        <div className="absolute bottom-6 left-5 right-5 sm:bottom-10 sm:left-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
            Need Help?
            <br />
            Start Here...
          </h2>
        </div>
      </div>

      {/* Right Side: Accordion */}
      <div className="flex w-full flex-col gap-4 lg:w-1/2">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">
          Common Questions
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 sm:mb-6">
          Frequently Asked Questions
        </h2>

        <div className="flex flex-col gap-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="overflow-hidden bg-surface border border-border rounded-xl shadow-soft"
            >
              <button
                onClick={() => toggleAccordion(index)}
                className="flex min-h-11 w-full items-center justify-between p-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted sm:p-5 sm:text-base"
                aria-expanded={openIndex === index}
              >
                <span className="text-foreground pr-4">{faq.question}</span>
                {openIndex === index ? (
                  <Minus className="w-5 h-5 flex-shrink-0 text-accent" />
                ) : (
                  <Plus className="w-5 h-5 flex-shrink-0 text-muted" />
                )}
              </button>

              {openIndex === index && (
                <div className="px-5 pb-5 text-muted-strong text-sm leading-relaxed">
                  <hr className="w-full border-border mb-3" />
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
