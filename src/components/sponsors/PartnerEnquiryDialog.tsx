import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Info, Mail, Send } from 'lucide-react';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { EVENT } from '@/config/event';
import { SPONSORSHIP_ENQUIRY } from '@/config/sponsors';
import { ACCESS } from '@/config/visit';

export interface PartnerEnquiryDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Reusable sponsorship enquiry modal.
 * Uses a verified endpoint or official email if configured; otherwise avoids
 * fabricating contact details and provides a one-click formatted brief copy.
 */
export function PartnerEnquiryDialog({ open, onClose }: PartnerEnquiryDialogProps) {
  const [org, setOrg] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState<string>(SPONSORSHIP_ENQUIRY.tiers[0]);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyFallback, setCopyFallback] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const officialEmail =
    SPONSORSHIP_ENQUIRY.contactEmail ??
    ACCESS.contactEmail ??
    (EVENT.contact && /^[^\s@]+@[^\s@]+$/.test(EVENT.contact) ? EVENT.contact : null);

  const brief = [
    `Partnership Enquiry — ${EVENT.name}`,
    `Organization: ${org.trim() || '(not specified)'}`,
    `Contact Person: ${name.trim() || '(not specified)'}`,
    `Reply Email: ${email.trim() || '(not specified)'}`,
    `Proposed Category: ${tier}`,
    `Message: ${message.trim() || '(no message entered)'}`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setCopyFallback(false);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1400);
    } catch {
      setCopyFallback(true);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setStatusMessage(null);
    setValidationError(false);

    if (!org.trim() || !name.trim() || !email.trim()) {
      setValidationError(true);
      setStatusMessage('Please fill in your organization, name, and reply email.');
      return;
    }

    if (SPONSORSHIP_ENQUIRY.endpointUrl) {
      setSubmitting(true);
      try {
        const res = await fetch(SPONSORSHIP_ENQUIRY.endpointUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: EVENT.name,
            organization: org.trim(),
            name: name.trim(),
            email: email.trim(),
            tier,
            message: message.trim(),
          }),
        });
        if (!res.ok) throw new Error('Request failed');
        setStatusMessage('Enquiry submitted. Thank you for reaching out.');
        setOrg('');
        setName('');
        setEmail('');
        setMessage('');
      } catch {
        setStatusMessage(
          'Unable to send online right now. Please copy the formatted brief below.',
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (officialEmail) {
      const subject = encodeURIComponent(`${EVENT.name} — Partnership Enquiry (${tier})`);
      const body = encodeURIComponent(brief);
      window.location.href = `mailto:${officialEmail}?subject=${subject}&body=${body}`;
      setStatusMessage('Opening your default email client with the prepared enquiry.');
      return;
    }

    await handleCopy();
    setStatusMessage(
      'No live partnership email or backend endpoint is connected yet. Your enquiry brief has been prepared for copying.',
    );
  };

  return (
    <AccessibleDialog
      open={open}
      title="Become a Partner"
      eyebrow={`Partnership Enquiry · ${EVENT.name}`}
      closeLabel="Close partnership enquiry dialog"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] sm:min-h-[42px] w-full sm:w-auto px-4 border border-navy/25 bg-white text-navy hover:border-navy active:scale-[0.985] active:duration-[90ms] font-semibold text-[0.875rem] cursor-pointer transition-[border-color,transform] duration-[var(--duration-button)]"
          >
            {copied ? <Check size={15} className="text-navy" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span aria-live="polite">{copied ? 'Brief Copied' : 'Copy Enquiry Brief'}</span>
          </button>

          <button
            type="submit"
            form="partner-enquiry-form"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] sm:min-h-[42px] w-full sm:w-auto px-5 bg-orange text-navy hover:bg-[#E67700] active:scale-[0.985] active:duration-[90ms] border border-orange font-semibold text-[0.875rem] cursor-pointer disabled:opacity-60 transition-[background-color,transform] duration-[var(--duration-button)]"
          >
            {SPONSORSHIP_ENQUIRY.endpointUrl ? (
              <Send size={15} aria-hidden="true" />
            ) : (
              <Mail size={15} aria-hidden="true" />
            )}
            <span>
              {SPONSORSHIP_ENQUIRY.endpointUrl
                ? submitting
                  ? 'Sending…'
                  : 'Submit Enquiry'
                : officialEmail
                  ? 'Open Email Draft'
                  : 'Prepare Enquiry Brief'}
            </span>
          </button>
        </div>
      }
    >
      <form id="partner-enquiry-form" onSubmit={handleSubmit} className="flex flex-col gap-4 p-1">
        {!SPONSORSHIP_ENQUIRY.endpointUrl && !officialEmail && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 border border-navy/16 bg-ivory-subtle text-slate-ink text-[0.8125rem] leading-snug"
          >
            <Info size={15} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
            <span>{SPONSORSHIP_ENQUIRY.pendingNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 text-[0.875rem] sm:text-[0.8125rem] font-semibold text-navy">
            Organization
            <input
              name="organization"
              type="text"
              autoComplete="organization"
              enterKeyHint="next"
              aria-invalid={validationError && !org.trim() ? 'true' : undefined}
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="Organization name"
              required
              className="min-h-[48px] sm:min-h-[44px] px-3.5 sm:px-3 border border-navy/22 bg-white text-navy font-normal text-base sm:text-[0.9375rem] transition-[border-color,box-shadow] duration-[180ms] ease-[var(--ease-standard)] focus:outline-2 focus:outline-orange focus:border-navy"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[0.875rem] sm:text-[0.8125rem] font-semibold text-navy">
            Contact Name
            <input
              name="name"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              aria-invalid={validationError && !name.trim() ? 'true' : undefined}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
              className="min-h-[48px] sm:min-h-[44px] px-3.5 sm:px-3 border border-navy/22 bg-white text-navy font-normal text-base sm:text-[0.9375rem] transition-[border-color,box-shadow] duration-[180ms] ease-[var(--ease-standard)] focus:outline-2 focus:outline-orange focus:border-navy"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5 text-[0.875rem] sm:text-[0.8125rem] font-semibold text-navy">
            Email Address
            <input
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              enterKeyHint="next"
              aria-invalid={validationError && !email.trim() ? 'true' : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.org"
              required
              className="min-h-[48px] sm:min-h-[44px] px-3.5 sm:px-3 border border-navy/22 bg-white text-navy font-normal text-base sm:text-[0.9375rem] transition-[border-color,box-shadow] duration-[180ms] ease-[var(--ease-standard)] focus:outline-2 focus:outline-orange focus:border-navy"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[0.875rem] sm:text-[0.8125rem] font-semibold text-navy">
            Proposed Category
            <select
              name="tier"
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="min-h-[48px] sm:min-h-[44px] px-3.5 sm:px-3 border border-navy/22 bg-white text-navy font-normal text-base sm:text-[0.9375rem] transition-[border-color,box-shadow] duration-[180ms] ease-[var(--ease-standard)] focus:outline-2 focus:outline-orange focus:border-navy"
            >
              {SPONSORSHIP_ENQUIRY.tiers.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-[0.875rem] sm:text-[0.8125rem] font-semibold text-navy">
          Notes &amp; Interest
          <textarea
            name="message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share how your organization would like to collaborate with RRGI TECHEXPO."
            className="min-h-[120px] p-3.5 sm:p-3 border border-navy/22 bg-white text-navy font-normal text-base sm:text-[0.9375rem] resize-y transition-[border-color,box-shadow] duration-[180ms] ease-[var(--ease-standard)] focus:outline-2 focus:outline-orange focus:border-navy"
          />
        </label>

        {statusMessage && (
          <p role="status" aria-live="polite" className="m-0 text-[0.8125rem] font-medium text-navy">
            {statusMessage}
          </p>
        )}

        {copyFallback && (
          <textarea
            readOnly
            rows={5}
            value={brief}
            aria-label="Formatted partnership enquiry brief"
            onFocus={(e) => e.target.select()}
            className="p-3 border border-navy/25 bg-ivory-subtle font-mono text-[0.75rem] text-navy"
          />
        )}
      </form>
    </AccessibleDialog>
  );
}
