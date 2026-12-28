import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: 'How are prices on HalfMind calculated?',
    answer:
      'Every paid app plan is compared against its stated official monthly US retail price and listed at exactly 50% off. Items from the uploaded PKR catalog also show their converted 2× USD reference rate side by side.',
  },
  {
    question: 'Do all apps include multiple subscription plans?',
    answer:
      'Yes. Every app in the directory includes multi-tier plans (such as Free, Starter, Creator, Pro, or Team tiers) that you can inspect, compare side by side, and add individually to your cart.',
  },
  {
    question: 'How does checkout and payment verification work?',
    answer:
      'Orders are paid via the listed Payoneer payment link or scannable QR code. After submitting your Payoneer transaction ID, each order stays marked Pending verification until payment is confirmed.',
  },
  {
    question: 'Can I compare AI apps and export pricing data?',
    answer:
      'Yes. You can compare up to four AI apps side by side including all plans, bookmark favorites in your browser, and export full pricing tables or orders to CSV.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="border-t border-[#E5E5E2] bg-white"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#5F6168]">
              Questions &amp; Answers
            </p>
            <h2
              id="faq-heading"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#0E0E10] sm:text-3xl"
            >
              Frequently asked questions
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B4D54]">
              Quick details on how our 50%-off pricing, multi-tier plans, and
              Payoneer checkout verification work.
            </p>
          </div>

          <div className="divide-y divide-[#E5E5E2] border-y border-[#E5E5E2] lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer group"
                  >
                    <span className="text-sm font-semibold text-[#0E0E10] group-hover:text-[#1D4ED8] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#5F6168] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 pr-8 text-sm leading-relaxed text-[#4B4D54]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
