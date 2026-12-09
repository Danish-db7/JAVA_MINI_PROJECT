import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes } from 'react';
import { AlertCircle, Minus, Plus } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'destructive';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const base =
    'inline-flex h-10 items-center justify-center rounded-lg px-4 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-white hover:bg-primary-dark',
    secondary: 'bg-white text-body border border-line hover:bg-app hover:text-ink',
    destructive: 'border border-danger text-danger bg-white hover:bg-danger-bg',
  };
  return <button className={`${base} ${styles[variant]} ${className}`} {...props} />;
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helper?: string;
  error?: string | null;
  prefix?: string;
}

export function Field({ label, helper, error, prefix, className = '', ...props }: FieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-ink">{label}</label>
      <div
        className={`flex h-10 items-center overflow-hidden rounded-lg border bg-white transition-shadow ${
          error
            ? 'border-danger'
            : 'border-line focus-within:border-primary focus-within:shadow-[0_0_0_2px_#4F46E5]'
        }`}
      >
        {prefix && <span className="pl-3 text-[14px] text-muted">{prefix}</span>}
        <input
          className={`h-full w-full border-0 px-3 text-[14px] text-ink outline-none placeholder:text-muted ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1.5 flex items-center gap-1 text-[12px] text-danger">
          <AlertCircle size={14} strokeWidth={1.5} /> {error}
        </p>
      ) : helper ? (
        <p className="mt-1.5 text-[12px] text-muted">{helper}</p>
      ) : null}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export function Select({ label, className = '', children, ...props }: SelectProps) {
  const select = (
    <select
      className={`h-10 rounded-lg border border-line bg-white px-3 text-[14px] text-body outline-none focus:border-primary focus:shadow-[0_0_0_2px_#4F46E5] ${className}`}
      {...props}
    >
      {children}
    </select>
  );
  if (!label) return select;
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-ink">{label}</label>
      {select}
    </div>
  );
}

interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
}

export function Stepper({ value, min = 1, max = 365, onChange }: StepperProps) {
  return (
    <div className="flex h-10 w-36 items-center rounded-lg border border-line bg-white">
      <button
        type="button"
        aria-label="Decrease"
        className="flex h-full w-10 items-center justify-center text-body hover:text-ink disabled:opacity-30"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={16} strokeWidth={1.5} />
      </button>
      <div className="tnum flex h-full flex-1 items-center justify-center border-x border-line text-[14px] font-medium text-ink">
        {value}
      </div>
      <button
        type="button"
        aria-label="Increase"
        className="flex h-full w-10 items-center justify-center text-body hover:text-ink disabled:opacity-30"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}

type BadgeTone = 'success' | 'danger' | 'info';

export function StatusBadge({ tone, label }: { tone: BadgeTone; label: string }) {
  const tones: Record<BadgeTone, string> = {
    success: 'bg-success-bg text-success',
    danger: 'bg-danger-bg text-danger',
    info: 'bg-info-bg text-info',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${tones[tone]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-card border border-line bg-white shadow-card ${className}`}>
      {children}
    </div>
  );
}
