import React, { useEffect, useState } from 'react';
import { Code2, Cpu, Globe, GraduationCap, Layers, ShieldCheck, Terminal } from 'lucide-react';

export function NovaByteLogo({ className = '', iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="7" className="fill-[#2563EB]" />
        <path
          d="M9 22V10L16 18.5L23 10V22"
          stroke="white"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 22H12.5M19.5 22H23"
          stroke="#93C5FD"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {!iconOnly && (
        <span className="font-display text-lg font-bold tracking-tight text-[#0B1D33] dark:text-white whitespace-nowrap">
          NovaByte
        </span>
      )}
    </span>
  );
}

export function SafeMediaImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'NovaByte Engineering',
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1D33] via-[#102946] to-[#1E3A5F] text-[#A8B8CC] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 text-[#3B82F6] mb-2" />
        <span className="text-xs font-medium tracking-wide text-white/80 line-clamp-2 max-w-[220px]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      loading="lazy"
      className={className}
    />
  );
}

export function ServiceIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'Globe':
      return <Globe className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    default:
      return <Code2 className={className} />;
  }
}

export function StatusIndicator({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  let tone = 'text-[#526477] dark:text-[#A8B8CC]';
  if (['completed', 'approved', 'published', 'active', 'converted', 'verified', 'public'].includes(normalized)) {
    tone = 'text-[#14532D] dark:text-emerald-400';
  } else if (['in progress', 'under review', 'pending_review', 'pending', 'awaiting review', 'in discussion', 'scheduled'].includes(normalized)) {
    tone = 'text-[#2563EB] dark:text-[#60A5FA]';
  } else if (['delayed', 'suspended', 'deactivated', 'rejected', 'cancelled', 'changes_requested', 'revoked'].includes(normalized)) {
    tone = 'text-rose-700 dark:text-rose-400';
  }

  return (
    <span className={`font-mono text-xs font-medium whitespace-nowrap ${tone}`}>
      {status}
    </span>
  );
}

export function SeoHead({
  title,
  description,
  jsonLd,
}: {
  title: string;
  description?: string;
  jsonLd?: Record<string, unknown>;
}) {
  useEffect(() => {
    document.title = title;
    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const existingScript = document.getElementById('novabyte-jsonld');
    if (existingScript) existingScript.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = 'novabyte-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, jsonLd]);

  return null;
}
