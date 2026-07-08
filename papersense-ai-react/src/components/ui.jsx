import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex items-start justify-between gap-6 mb-8">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-bold tracking-wider uppercase text-primary mb-1.5">{eyebrow}</div>
        )}
        <h1 className="font-display font-bold text-[26px] text-ink leading-tight">{title}</h1>
        {description && <p className="text-[14px] text-ink-soft mt-2 max-w-2xl leading-relaxed">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <div className={`bg-surface rounded-2xl border border-line shadow-card ${className}`} {...props}>
      {children}
    </div>
  );
}

export function Badge({ tone = 'primary', children, className = '' }) {
  const tones = {
    primary: 'bg-primary-soft text-primary-dark',
    success: 'bg-success-soft text-success-ink',
    review: 'bg-review-soft text-review-ink',
    danger: 'bg-danger-soft text-danger-ink',
    lilac: 'bg-lilac-soft text-ink',
    neutral: 'bg-bg text-ink-soft border border-line',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-dark shadow-pop',
    secondary: 'bg-primary-faint text-primary-dark hover:bg-primary-soft border border-primary-soft',
    ghost: 'text-ink-soft hover:bg-bg',
    success: 'bg-success text-white hover:bg-success-ink shadow-stamp',
    outline: 'bg-white text-ink border border-line hover:border-primary/40',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-[12.5px]',
    md: 'px-4 py-2.5 text-[13.5px]',
    lg: 'px-5 py-3 text-[14.5px]',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function StageFooterNav({ backTo, backLabel, nextTo, nextLabel, onNext, nextDisabled, disabledHint }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between mt-10 pt-6 border-t border-line">
      <div>
        {backTo && (
          <Button variant="ghost" onClick={() => navigate(backTo)}>
            &larr; {backLabel || 'Kembali'}
          </Button>
        )}
      </div>
      <div className="flex flex-col items-end gap-1.5">
        {nextDisabled && disabledHint && (
          <span className="text-[12px] text-review-ink font-medium">{disabledHint}</span>
        )}
        {nextTo && (
          <Button
            disabled={nextDisabled}
            onClick={() => {
              if (onNext) onNext();
              navigate(nextTo);
            }}
          >
            {nextLabel || 'Lanjut'} <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-primary-faint flex items-center justify-center mb-4">
          <Icon size={24} className="text-primary" />
        </div>
      )}
      <h3 className="font-display font-semibold text-[16px] text-ink mb-1.5">{title}</h3>
      {description && <p className="text-[13.5px] text-ink-soft max-w-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
