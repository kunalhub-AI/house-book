import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Send,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from '../components/Reveal';
import { submitInquiryRequest } from '../services/propertyApi';

const offices = [
  {
    city: 'New York Flagship',
    address: '450 Park Avenue, Suite 2100, New York, NY 10022',
    phone: '+1 (212) 555-0190',
    email: 'newyork@estately.com',
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM EST',
  },
  {
    city: 'Beverly Hills Studio',
    address: '9440 Santa Monica Blvd, Beverly Hills, CA 90210',
    phone: '+1 (310) 555-0194',
    email: 'losangeles@estately.com',
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM PST',
  },
  {
    city: 'San Francisco Atelier',
    address: '2100 Fillmore Street, San Francisco, CA 94115',
    phone: '+1 (415) 555-0172',
    email: 'sanfrancisco@estately.com',
    hours: 'Mon – Fri · 9:00 AM – 6:00 PM PST',
  },
  {
    city: 'Miami Beach Gallery',
    address: '100 South Pointe Drive, Miami Beach, FL 33139',
    phone: '+1 (305) 555-0183',
    email: 'miami@estately.com',
    hours: 'Mon – Sat · 9:30 AM – 6:00 PM EST',
  },
];

const faqs = [
  {
    question: 'How do I schedule a private viewing for a residence?',
    answer:
      'Every property page includes an interactive Schedule a Visit tab in the listing advisor panel. Simply select your preferred date and light window, or reach out directly through this contact form for multi-property itineraries.',
  },
  {
    question: 'Does ESTATELY represent off-market architectural homes?',
    answer:
      'Yes. Approximately 30% of our private client transactions involve discreet off-market residences shared exclusively with registered clients after an initial consultation.',
  },
  {
    question: 'How does ESTATELY verify property listings and pricing?',
    answer:
      'Each listing undergoes an in-person architectural review, title and disclosure check, and comparative market valuation before appearing on our platform.',
  },
  {
    question: 'Can I list my home or commercial space with ESTATELY?',
    answer:
      'Absolutely. Click "List Your Property" in the navigation bar to submit your property overview, or connect directly with our seller advisory team to arrange architectural photography and valuation.',
  },
];

export const ContactPage: React.FC = () => {
  const { addToast } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    inquiryType: 'Buying a Residence',
    office: 'New York Flagship',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      addToast('Please provide your name and email address', 'info');
      return;
    }
    try {
      await submitInquiryRequest({
        inquiryType: 'contact',
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        office: form.office,
        message: `[${form.inquiryType}] ${form.message.trim()}`,
      });
      setSubmitted(true);
      addToast('Your advisory inquiry has been saved and routed to our team', 'success');
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Unable to submit inquiry right now',
        'info'
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-alabaster pt-28 pb-24 lg:pt-32 lg:pb-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Page Header */}
        <div className="max-w-3xl border-b border-hairline pb-10">
          <p className="editorial-eyebrow text-forest mb-3">Private Client Contact</p>
          <h1 className="font-display text-4xl font-normal tracking-editorial text-obsidian sm:text-5xl">
            Let&apos;s Begin a Conversation.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-stone">
            Whether you are searching for a remarkable residence, considering a private sale,
            or requesting an architectural consultation, our advisory team responds with
            discretion and care.
          </p>
        </div>

        {/* Main Split: Inquiry Form + Flagship Offices */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-hairline bg-white p-7 sm:p-9 shadow-editorial">
              <h2 className="font-display text-2xl font-medium text-obsidian">
                Send an Advisory Inquiry
              </h2>
              <p className="mt-1.5 text-sm text-stone">
                A dedicated senior specialist will respond within one business day.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-sm border border-forest/25 bg-forest-muted p-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-forest" strokeWidth={1.6} />
                  <h3 className="mt-4 font-display text-2xl font-medium text-obsidian">
                    Thank You, {form.fullName}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone">
                    Your inquiry regarding <span className="font-medium text-obsidian">{form.inquiryType}</span> has been routed to our{' '}
                    <span className="font-medium text-obsidian">{form.office}</span> team.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        fullName: '',
                        email: '',
                        phone: '',
                        inquiryType: 'Buying a Residence',
                        office: 'New York Flagship',
                        message: '',
                      });
                    }}
                    className="mt-6 rounded-sm border border-forest px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest hover:text-white transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, fullName: e.target.value }))
                        }
                        placeholder="Clara Lindqvist"
                        className="w-full rounded-sm border border-hairline bg-alabaster px-4 py-3 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="clara@domain.com"
                        className="w-full rounded-sm border border-hairline bg-alabaster px-4 py-3 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        placeholder="+1 (212) 555-0100"
                        className="w-full rounded-sm border border-hairline bg-alabaster px-4 py-3 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-inquiry"
                        className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                      >
                        Inquiry Type
                      </label>
                      <select
                        id="contact-inquiry"
                        value={form.inquiryType}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, inquiryType: e.target.value }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-4 py-3 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        <option>Buying a Residence</option>
                        <option>Selling / Valuation</option>
                        <option>Curated Rentals</option>
                        <option>Commercial &amp; Investment</option>
                        <option>Off-Market Private Search</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-office"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Preferred Advisory Office
                    </label>
                    <select
                      id="contact-office"
                      value={form.office}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, office: e.target.value }))
                      }
                      className="w-full rounded-sm border border-hairline bg-alabaster px-4 py-3 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                    >
                      {offices.map((o) => (
                        <option key={o.city}>{o.city}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      How Can We Assist You?
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, message: e.target.value }))
                      }
                      placeholder="Share your preferred neighborhoods, architectural preferences, timeline, or property details..."
                      className="w-full rounded-sm border border-hairline bg-alabaster px-4 py-3 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-sm bg-forest px-8 py-4 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
                  >
                    <Send className="h-4 w-4" strokeWidth={1.7} />
                    <span>Submit Inquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Flagship Offices */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="editorial-eyebrow text-forest mb-2">Global Presence</p>
              <h2 className="font-display text-2xl font-medium text-obsidian">
                Our Advisory Studios
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {offices.map((office) => (
                <div
                  key={office.city}
                  className="rounded-sm border border-hairline bg-white p-5 transition-colors hover:border-forest/40"
                >
                  <h3 className="font-display text-lg font-medium text-obsidian">
                    {office.city}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs text-stone">
                    <li className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                      <span>{office.address}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-forest" />
                      <a
                        href={`tel:${office.phone}`}
                        className="hover:text-forest tabular-nums-clean"
                      >
                        {office.phone}
                      </a>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-forest" />
                      <a href={`mailto:${office.email}`} className="hover:text-forest">
                        {office.email}
                      </a>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-forest" />
                      <span>{office.hours}</span>
                    </li>
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <Reveal className="mt-24 border-t border-hairline pt-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="editorial-eyebrow text-forest mb-3">Common Questions</p>
              <h2 className="font-display text-3xl font-normal tracking-editorial text-obsidian">
                Client Advisory FAQ
              </h2>
            </div>
            <div className="lg:col-span-8 divide-y divide-hairline rounded-sm border border-hairline bg-white">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question} className="px-6 py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="font-display text-base font-medium text-obsidian">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-forest transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="mt-3 pr-8 text-sm leading-relaxed text-stone">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </motion.div>
  );
};
