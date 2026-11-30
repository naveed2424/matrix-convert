import React, { useState } from 'react';
import { Share2, Link2, Check } from 'lucide-react';

interface SocialShareBarProps {
  url: string;
  title: string;
  description: string;
  className?: string;
}

const XBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedInBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const FacebookBrandIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export const SocialShareBar: React.FC<SocialShareBarProps> = ({
  url,
  title,
  description,
  className = ''
}) => {
  const [copied, setCopied] = useState(false);

  const shareSummary = `${title} — ${description}`;
  const xText =
    shareSummary.length > 220 ? `${shareSummary.slice(0, 217).trimEnd()}...` : shareSummary;

  const xShareHref = `https://x.com/intent/tweet?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(url)}`;
  const linkedInShareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const facebookShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(shareSummary)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied in sandboxed context; fail silently
    }
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role="group"
      aria-label={`Share ${title}`}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 mr-1">
        <Share2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>Share:</span>
      </span>

      <a
        href={xShareHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${title} on X`}
        title={`Share ${title} on X`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:border-slate-900 dark:hover:border-white hover:text-slate-950 dark:hover:text-white transition-colors"
      >
        <XBrandIcon className="w-3.5 h-3.5" />
        <span>X</span>
      </a>

      <a
        href={linkedInShareHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${title} on LinkedIn`}
        title={`Share ${title} on LinkedIn`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:border-[#0A66C2] hover:text-[#0A66C2] dark:hover:text-sky-400 transition-colors"
      >
        <LinkedInBrandIcon className="w-3.5 h-3.5 text-[#0A66C2] dark:text-sky-400" />
        <span>LinkedIn</span>
      </a>

      <a
        href={facebookShareHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${title} on Facebook`}
        title={`Share ${title} on Facebook`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:border-[#1877F2] hover:text-[#1877F2] dark:hover:text-blue-400 transition-colors"
      >
        <FacebookBrandIcon className="w-3.5 h-3.5 text-[#1877F2] dark:text-blue-400" />
        <span>Facebook</span>
      </a>

      <button
        type="button"
        onClick={handleCopyLink}
        aria-label={`Copy link for ${title}`}
        title={`Copy link for ${title}`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" />
            <span>Copy Link</span>
          </>
        )}
      </button>
    </div>
  );
};
