import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { toast } from 'sonner';

export function ContactInquiryForm({ defaultService = 'Web Development' }: { defaultService?: string }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(defaultService);
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share a brief description of your project (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          serviceInterest,
          budget,
          message,
          website,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit inquiry');
      setSubmitted(true);
      toast.success('Inquiry submitted. Our team will respond shortly.');
      setFullName('');
      setEmail('');
      setPhone('');
      setBudget('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Submission failed');
      toast.error(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#14532D]/10 dark:bg-emerald-500/15 text-[#14532D] dark:text-emerald-400 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-display text-xl font-bold text-[#0B1D33] dark:text-white">
          Inquiry Received
        </h3>
        <p className="text-sm text-[#526477] dark:text-[#A8B8CC] max-w-md mx-auto">
          Thank you for reaching out to CodaByte Technologies. An engineering lead will review your brief and follow up via email or WhatsApp.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-blue-500/25 hover:bg-slate-50 dark:hover:bg-[#071426] transition-colors"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-blue-500/20 bg-white dark:bg-[#0B1D33] space-y-5"
    >
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Adaeze Okonkwo"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm text-[#0B1D33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm text-[#0B1D33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1.5">
            Phone / WhatsApp Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 ..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm text-[#0B1D33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1.5">
            Service Interested In *
          </label>
          <select
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm text-[#0B1D33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="Web Development">Web Development</option>
            <option value="Python Development & Automation">Python Development &amp; Automation</option>
            <option value="Cybersecurity Solutions">Cybersecurity Solutions</option>
            <option value="Technology Training & Mentorship">Technology Training &amp; Mentorship</option>
            <option value="Investor / Strategic Partnership">Investor / Strategic Partnership</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1.5">
          Estimated Project Budget (Optional)
        </label>
        <select
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm text-[#0B1D33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="">Prefer to discuss during discovery</option>
          <option value="Under $2,000">Under $2,000</option>
          <option value="$2,000 – $5,000">$2,000 – $5,000</option>
          <option value="$5,000 – $15,000">$5,000 – $15,000</option>
          <option value="$15,000+">$15,000+</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#526477] dark:text-[#A8B8CC] mb-1.5">
          Project Details &amp; Goals *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you want to build, automate, secure, or learn..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-blue-500/20 bg-[#F5F8FC] dark:bg-[#071426] text-sm text-[#0B1D33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
      </div>

      {error && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
      >
        <Send className="w-4 h-4" />
        {submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}
      </button>
    </form>
  );
}
