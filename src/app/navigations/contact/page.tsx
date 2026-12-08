"use client";

import { useState } from "react";
import Navbar from "../../app/components/navbar";
import Footer from "../../app/components/footer";
import { Icon } from "@iconify/react";
import { pageContainer } from "../../app/components/marketing/SectionHeading";
import {
  LEGAL_BUSINESS_NAME,
  REGISTERED_ADDRESS,
  SUPPORT_EMAIL,
  SUPPORT_PHONE_PK,
  SUPPORT_PHONE_US,
} from "@/app/utils/site";
import {
  Button,
  Card,
  Input,
  Select,
  Textarea,
  type SelectOption,
} from "@/app/app/components/ui";

const CONTACT_SUBJECTS: SelectOption[] = [
  { value: "General Inquiry", label: "General Inquiry" },
  { value: "Technical Support", label: "Technical Support" },
  { value: "Bug Report", label: "Bug Report / Issue" },
  { value: "Feature Request", label: "Feature Request" },
  { value: "Partnership", label: "Partnership" },
  { value: "Billing", label: "Billing & Subscription" },
  { value: "Other", label: "Other" },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Build mailto link with form data
    const mailtoSubject = encodeURIComponent(
      formData.subject || "Contact from Website",
    );
    const mailtoBody = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`,
    );
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;
    setSubmitted(true);
  };

  const details = [
    {
      icon: "solar:letter-linear",
      label: "Email",
      value: SUPPORT_EMAIL,
      href: `mailto:${SUPPORT_EMAIL}`,
    },
    {
      icon: "solar:phone-linear",
      label: "Phone, Pakistan",
      value: SUPPORT_PHONE_PK.display,
      href: `tel:${SUPPORT_PHONE_PK.tel}`,
    },
    {
      icon: "solar:phone-linear",
      label: "Phone, United States",
      value: SUPPORT_PHONE_US.display,
      href: `tel:${SUPPORT_PHONE_US.tel}`,
    },
    {
      icon: "mdi:instagram",
      label: "Instagram",
      value: "@gosnaptap",
      href: "https://www.instagram.com/gosnaptap/",
    },
  ];

  return (
    <div className="min-h-screen bg-surface-card text-content">
      <Navbar />

      {/* Two columns, the way most product sites lay out contact: who to
          reach and how on the left, the form on the right. It was a centred
          header over four stacked cards, each an icon in a tinted square. */}
      <main className={`${pageContainer} pb-20 pt-28 sm:pt-36`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand-text">Contact</p>
            <h1 className="text-4xl font-semibold tracking-tight text-content sm:text-5xl">
              Talk to us.
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-content-muted">
              Questions about a plan, help with scanning, or a bigger catalogue
              in mind. Write, call, or use the form.
            </p>

            <ul className="mt-10 divide-y divide-surface-line border-y border-surface-line">
              {details.map((d) => (
                <li key={d.label}>
                  <a
                    href={d.href}
                    {...(d.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                    className="group flex items-center gap-4 py-4"
                  >
                    <Icon icon={d.icon} width={20} className="shrink-0 text-content-subtle" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-content-muted">{d.label}</span>
                      <span className="block font-medium text-content group-hover:text-brand-text">
                        {d.value}
                      </span>
                    </span>
                    <Icon
                      icon="solar:arrow-right-linear"
                      width={18}
                      className="text-content-subtle transition-transform group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-8 text-sm text-content-muted">
              <p className="font-medium text-content">{LEGAL_BUSINESS_NAME}</p>
              <p className="mt-1 leading-relaxed">{REGISTERED_ADDRESS}</p>
              <p className="mt-3 text-content-subtle">Support hours: Mon–Sat, 10:00–19:00 PKT</p>
            </div>
          </div>

          <Card variant="raised" padding="none" className="h-fit p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center" aria-live="polite">
                <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-success-subtle text-success">
                  <Icon icon="solar:check-circle-bold" width={28} />
                </div>
                <h2 className="text-xl font-semibold text-content">Your email app should be open</h2>
                <p className="mx-auto mt-2 max-w-sm text-content-muted">
                  The message is filled in and ready to send. If nothing opened,
                  write to us at{" "}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-brand-text hover:underline">
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
                <Button variant="secondary" size="md" className="mt-6" onClick={() => setSubmitted(false)}>
                  Write another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-xl font-semibold text-content">Send a message</h2>
                  {/* Honest about the mechanism: this is a mailto, so the
                      button used to say "Send Message" and then open a mail
                      app instead of sending anything. */}
                  <p className="mt-1 text-sm text-content-muted">
                    This opens your email app with the message filled in.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    label="Name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                  />
                  <Input
                    label="Email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <Select
                  label="Topic"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Choose a topic"
                  options={CONTACT_SUBJECTS}
                />

                <Textarea
                  label="Message"
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How can we help?"
                />

                <Button type="submit" fullWidth>
                  <Icon icon="solar:letter-linear" width={18} />
                  Open in email app
                </Button>
              </form>
            )}
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
