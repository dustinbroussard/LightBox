import React, { useState } from 'react';
import { ChevronDown, ChevronRight, HelpCircle, RotateCcw, X } from 'lucide-react';
import { GUIDE_ENTRIES } from '../../data/reference-guide/guideEntries';
import type { ComplexityMode, OptionMeta } from '../../types/lightbox';

export function isModeAtLeast(mode: ComplexityMode, min?: ComplexityMode): boolean {
  if (!min || min === 'beginner') return true;
  if (min === 'advanced') return mode === 'advanced' || mode === 'expert';
  return mode === 'expert';
}

export function filterByComplexity(
  options: OptionMeta[],
  mode: ComplexityMode
): OptionMeta[] {
  return options.filter((o) => isModeAtLeast(mode, o.minLevel));
}

export const GuideInlineButton: React.FC<{
  guideId?: string;
  onOpenGuideSection?: (guideId: string) => void;
}> = ({ guideId, onOpenGuideSection }) => {
  const [open, setOpen] = useState(false);
  if (!guideId) return null;
  const entry = GUIDE_ENTRIES.find((g) => g.id === guideId);
  if (!entry) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Explain ${entry.term}`}
        title={`Learn about ${entry.term}`}
        className="inline-flex h-5 w-5 items-center justify-center rounded text-[var(--studio-muted)] transition-colors hover:text-[var(--studio-accent)] focus-visible:outline-2 focus-visible:outline-[var(--studio-accent)]"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`guide-modal-${entry.id}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-[var(--studio-border)] bg-[var(--studio-surface)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--studio-border)] pb-3">
              <div>
                <div className="text-xs font-medium text-[var(--studio-accent)]">
                  {entry.category}
                </div>
                <h3
                  id={`guide-modal-${entry.id}`}
                  className="mt-0.5 text-base font-semibold text-[var(--studio-text)]"
                >
                  {entry.term}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close explanation"
                className="rounded p-1 text-[var(--studio-muted)] hover:bg-[var(--studio-surface-2)] hover:text-[var(--studio-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
                  What it is
                </div>
                <p className="mt-1 text-[var(--studio-text)]">{entry.plainExplanation}</p>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
                  Visual effect
                </div>
                <p className="mt-1 text-[var(--studio-text)]">{entry.visualEffect}</p>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
                  When to use it
                </div>
                <p className="mt-1 text-[var(--studio-text)]">{entry.whenToUse}</p>
              </div>
              <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
                  Example prompt phrasing
                </div>
                <p className="mt-1 font-mono-studio text-xs text-[var(--studio-accent)]">
                  &ldquo;{entry.exampleFragment}&rdquo;
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--studio-border)] pt-3">
              {onOpenGuideSection && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenGuideSection(entry.id);
                  }}
                  className="rounded-md border border-[var(--studio-border)] px-3 py-1.5 text-xs font-medium text-[var(--studio-text)] hover:border-[var(--studio-accent)]"
                >
                  Open in Guide
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md bg-[var(--studio-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--studio-accent-contrast)]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const SectionHeader: React.FC<{
  title: string;
  description?: string;
  onReset?: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, description, onReset, rightSlot }) => (
  <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-3 border-b border-[var(--studio-border)] pb-3 mb-5">
    <div className="min-w-0 flex-1">
      <h2 className="text-lg font-semibold tracking-tight text-[var(--studio-text)]">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-[var(--studio-muted)]">{description}</p>
      )}
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {rightSlot}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-2.5 py-1.5 text-xs font-medium text-[var(--studio-muted)] transition-colors hover:border-[var(--studio-accent)] hover:text-[var(--studio-text)] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Section</span>
        </button>
      )}
    </div>
  </div>
);

export const FieldWrapper: React.FC<{
  label: string;
  hint?: string;
  guideId?: string;
  onOpenGuideSection?: (guideId: string) => void;
  children: React.ReactNode;
}> = ({ label, hint, guideId, onOpenGuideSection, children }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
        {label}
      </label>
      <GuideInlineButton guideId={guideId} onOpenGuideSection={onOpenGuideSection} />
    </div>
    {children}
    {hint && <p className="text-xs leading-relaxed text-[var(--studio-muted)]">{hint}</p>}
  </div>
);

export const SelectField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: OptionMeta[];
  hint?: string;
  guideId?: string;
  noPreferenceLabel?: string;
  onOpenGuideSection?: (guideId: string) => void;
}> = ({
  label,
  value,
  onChange,
  options,
  hint,
  guideId,
  noPreferenceLabel = 'No preference',
  onOpenGuideSection,
}) => (
  <FieldWrapper
    label={label}
    hint={hint}
    guideId={guideId}
    onOpenGuideSection={onOpenGuideSection}
  >
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)] transition-colors focus:border-[var(--studio-accent)] focus:outline-none"
    >
      <option value="">{noPreferenceLabel}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </FieldWrapper>
);

export const TextField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  guideId?: string;
  onOpenGuideSection?: (guideId: string) => void;
}> = ({ label, value, onChange, placeholder, hint, guideId, onOpenGuideSection }) => (
  <FieldWrapper
    label={label}
    hint={hint}
    guideId={guideId}
    onOpenGuideSection={onOpenGuideSection}
  >
    <input
      type="text"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-accent)] focus:outline-none"
    />
  </FieldWrapper>
);

export const TextAreaField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
  guideId?: string;
  onOpenGuideSection?: (guideId: string) => void;
}> = ({
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 3,
  guideId,
  onOpenGuideSection,
}) => (
  <FieldWrapper
    label={label}
    hint={hint}
    guideId={guideId}
    onOpenGuideSection={onOpenGuideSection}
  >
    <textarea
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-accent)] focus:outline-none resize-y"
    />
  </FieldWrapper>
);

export const MultiSelectButtons: React.FC<{
  label: string;
  selected: string[];
  onChange: (values: string[]) => void;
  options: OptionMeta[];
  hint?: string;
  guideId?: string;
  onOpenGuideSection?: (guideId: string) => void;
}> = ({ label, selected, onChange, options, hint, guideId, onOpenGuideSection }) => {
  const toggle = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((x) => x !== val));
    } else {
      onChange([...selected, val]);
    }
  };
  return (
    <FieldWrapper
      label={label}
      hint={hint}
      guideId={guideId}
      onOpenGuideSection={onOpenGuideSection}
    >
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => toggle(opt.value)}
              aria-pressed={active}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-[var(--studio-accent)] bg-[var(--studio-accent)]/15 text-[var(--studio-accent)]'
                  : 'border-[var(--studio-border)] bg-[var(--studio-surface-2)] text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </FieldWrapper>
  );
};

export const ToggleControl: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3.5 py-2.5">
    <div className="min-w-0 flex-1">
      <div className="text-sm font-medium text-[var(--studio-text)]">{label}</div>
      {description && (
        <div className="mt-0.5 text-xs text-[var(--studio-muted)]">{description}</div>
      )}
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-1 h-4 w-4 shrink-0 accent-[var(--studio-accent)]"
    />
  </label>
);

export const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}> = ({ label, value, min, max, step = 1, unit = '', onChange }) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <span className="font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
        {label}
      </span>
      <span className="font-mono-studio font-medium text-[var(--studio-text)]">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[var(--studio-accent)]"
    />
  </div>
);

export const ExpandablePanel: React.FC<{
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, subtitle, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface)]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--studio-surface-2)]/60"
      >
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-[var(--studio-text)]">{title}</div>
          {subtitle && (
            <div className="text-xs text-[var(--studio-muted)]">{subtitle}</div>
          )}
        </div>
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--studio-muted)]" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--studio-muted)]" />
        )}
      </button>
      {open && (
        <div className="border-t border-[var(--studio-border)] p-4 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
};

const QUICK_COLOR_SWATCHES = [
  '#1f2937',
  '#b45309',
  '#0f766e',
  '#be123c',
  '#d4af37',
  '#f3e8d2',
  '#3b82f6',
  '#111827',
];

export const ColorPickerField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}> = ({ label, value, onChange, placeholder = 'e.g. warm amber or #d97706' }) => {
  const hexValue = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#b45309';
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--studio-muted)]">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color wheel`}
          value={hexValue}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-10 shrink-0 cursor-pointer rounded border border-[var(--studio-border)] bg-[var(--studio-surface-2)] p-0.5"
        />
        <input
          type="text"
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-md border border-[var(--studio-border)] bg-[var(--studio-surface-2)] px-3 py-2 text-sm text-[var(--studio-text)] placeholder:text-[var(--studio-muted)]/60 focus:border-[var(--studio-accent)] focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
            className="rounded border border-[var(--studio-border)] px-2 py-1.5 text-xs text-[var(--studio-muted)] hover:text-[var(--studio-text)]"
          >
            Clear
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5 pt-0.5">
        {QUICK_COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            onClick={() => onChange(swatch)}
            aria-label={`Set ${label} to ${swatch}`}
            className="h-4 w-4 rounded border border-[var(--studio-border)] transition-transform hover:scale-110"
            style={{ backgroundColor: swatch }}
          />
        ))}
      </div>
    </div>
  );
};
