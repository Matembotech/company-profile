"use client";

import { useState } from "react";
import { MessageCircle, MessageSquare } from "lucide-react";

import {
  buildSmsLink,
  buildWhatsAppLink,
} from "@/lib/admin/contact-links";

type ContactActionsProps = {
  phone: string | null;
  customerName: string;
};

export default function ContactActions({
  phone,
  customerName,
}: ContactActionsProps) {
  const [greeting, setGreeting] = useState(
    `Hello ${customerName}, thank you for contacting MatemboTech. How can we help with your project?`,
  );
  const whatsappHref = buildWhatsAppLink(phone, greeting);
  const smsHref = buildSmsLink(phone);

  return (
    <section
      aria-labelledby="contact-actions-heading"
      className="rounded-lg border border-[#e7e5e4] bg-white p-5 sm:p-6"
    >
      <div>
        <h2
          id="contact-actions-heading"
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]"
        >
          Contact customer
        </h2>
        {whatsappHref && smsHref ? (
          <p className="mt-1.5 text-sm text-[#475569]">
            Choose an app to prepare a message. Nothing is sent automatically.
          </p>
        ) : (
          <p role="status" className="mt-1.5 text-sm text-[#b91c1c]">
            Contact actions are unavailable because this inquiry has no valid
            Tanzanian mobile number.
          </p>
        )}
      </div>

      {whatsappHref && smsHref ? (
        <>
          <label
            htmlFor="whatsapp-greeting"
            className="mb-1.5 mt-4 block text-sm font-medium text-[#0f172a]"
          >
            WhatsApp greeting (optional)
          </label>
          <textarea
            id="whatsapp-greeting"
            value={greeting}
            onChange={(event) => setGreeting(event.target.value)}
            rows={3}
            className="min-h-24 w-full resize-y rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base leading-6 text-[#0f172a] outline-none focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 sm:text-sm"
          />

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-[#128c4a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0f753e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128c4a]"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Open WhatsApp
            </a>
            <a
              href={smsHref}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-[#d6d3d1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f172a] hover:border-[#0057FF] hover:text-[#0057FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF]"
            >
              <MessageSquare size={16} aria-hidden="true" />
              Open SMS
            </a>
          </div>

          <p className="mt-3 text-xs text-[#64748b]">
            WhatsApp may not be available for this number. Review your message
            and send it manually in the selected app.
          </p>
        </>
      ) : null}
    </section>
  );
}
