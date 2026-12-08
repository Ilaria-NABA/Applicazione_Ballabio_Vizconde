import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Plus } from 'lucide-react';

interface ImagePlaceholderProps {
  className?: string;
  label?: string;
  aspect?: 'square' | 'video' | 'wide' | 'tall' | 'none';
  roundedClassName?: string;
}

export function WireframeImagePlaceholder({
  className = '',
  label,
  aspect = 'wide',
  roundedClassName = 'rounded-none',
}: ImagePlaceholderProps) {
  const aspectClass =
    aspect === 'none'
      ? ''
      : aspect === 'square'
        ? 'aspect-square'
        : aspect === 'video'
          ? 'aspect-video'
          : aspect === 'tall'
            ? 'aspect-[3/4]'
            : 'h-36 w-full';

  return (
    <div
      className={`relative ${roundedClassName} border border-black bg-white overflow-hidden select-none ${aspectClass} ${className}`}
      aria-label={label ? `Segnaposto immagine: ${label}` : 'Segnaposto immagine'}
    >
      <svg
        className="absolute inset-0 h-full w-full pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line
          x1="0"
          y1="0"
          x2="100"
          y2="100"
          stroke="#000000"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1="100"
          y1="0"
          x2="0"
          y2="100"
          stroke="#000000"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {label && (
        <span className="relative z-10 inline-block bg-white border border-black px-2 py-0.5 text-[11px] font-normal text-black m-2">
          {label}
        </span>
      )}
    </div>
  );
}

interface TextLinesProps {
  lines?: number;
  widths?: string[];
  className?: string;
}

export function WireframeTextLines({
  lines = 2,
  widths = ['w-full', 'w-3/4', 'w-1/2'],
  className = '',
}: TextLinesProps) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-2 border border-black/40 bg-neutral-100 ${widths[idx % widths.length]}`}
        />
      ))}
    </div>
  );
}

interface WireframeBoxProps {
  children: React.ReactNode;
  className?: string;
}

export function WireframeBox({ children, className = '' }: WireframeBoxProps) {
  return <div className={`rounded-none border border-black bg-white p-4 ${className}`}>{children}</div>;
}

interface WireframeRowProps {
  title: string;
  icon?: React.ReactNode;
  trailing?: 'chevron' | 'plus';
  onClick: () => void;
}

export function WireframeRow({
  title,
  icon,
  trailing = 'chevron',
  onClick,
}: WireframeRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full min-h-[56px] rounded-none border border-black bg-white px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {icon && <span className="shrink-0 text-black flex items-center">{icon}</span>}
        <span className="text-sm font-normal text-black truncate">{title}</span>
      </div>
      {trailing === 'plus' ? (
        <Plus className="w-5 h-5 shrink-0 text-black" strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <ChevronRight className="w-5 h-5 shrink-0 text-black" strokeWidth={1.5} aria-hidden="true" />
      )}
    </button>
  );
}

interface WireframeButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  disabled?: boolean;
}

export function WireframeButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
}: WireframeButtonProps) {
  const styles =
    variant === 'primary'
      ? 'bg-black text-white border border-black hover:bg-neutral-800 active:bg-neutral-900'
      : 'bg-white text-black border border-black hover:bg-neutral-100 active:bg-neutral-200';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[44px] rounded-none px-4 py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

interface WireframeInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  type?: string;
  ariaLabel?: string;
}

export function WireframeInput({
  value,
  onChange,
  placeholder = 'Testo segnaposto',
  multiline = false,
  type = 'text',
  ariaLabel,
}: WireframeInputProps) {
  if (multiline) {
    return (
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className="w-full min-h-[72px] rounded-none border border-black bg-white px-3.5 py-3 text-base text-black placeholder:text-neutral-700 focus:outline-none focus:ring-1 focus:ring-black resize-none"
      />
    );
  }

  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel ?? placeholder}
      className="w-full min-h-[52px] rounded-none border border-black bg-white px-3.5 py-3 text-base text-black placeholder:text-neutral-700 focus:outline-none focus:ring-1 focus:ring-black"
    />
  );
}

interface ConfirmationPopupProps {
  open: boolean;
  message: string;
  onComplete: () => void;
  durationMs?: number;
}

export function WireframeConfirmationPopup({
  open,
  message,
  onComplete,
  durationMs = 2400,
}: ConfirmationPopupProps) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      onCompleteRef.current();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [open, durationMs]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={message}
      className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-6"
    >
      <div className="w-[82%] max-w-[290px] rounded-none border border-black bg-white px-6 py-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full border border-black bg-white flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-black" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-black">{message}</p>
      </div>
    </div>
  );
}

export function useWireframeToast() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const timers = useRef<{ hide: number | null; unmount: number | null }>({
    hide: null,
    unmount: null,
  });

  const clearTimers = useCallback(() => {
    if (timers.current.hide) {
      window.clearTimeout(timers.current.hide);
      timers.current.hide = null;
    }
    if (timers.current.unmount) {
      window.clearTimeout(timers.current.unmount);
      timers.current.unmount = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const hideToast = useCallback(() => {
    clearTimers();
    setVisible(false);
    setMounted(false);
  }, [clearTimers]);

  const showToast = useCallback(
    (msg: string) => {
      clearTimers();
      setMessage(msg);
      setMounted(true);
      setVisible(false);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });

      timers.current.hide = window.setTimeout(() => {
        setVisible(false);
      }, 2200);

      timers.current.unmount = window.setTimeout(() => {
        setMounted(false);
      }, 2560);
    },
    [clearTimers],
  );

  return { mounted, visible, message, showToast, hideToast };
}

export function WireframeBottomToast({
  mounted,
  visible,
  message,
}: {
  mounted: boolean;
  visible: boolean;
  message: string;
}) {
  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 100%, 0)',
        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="absolute inset-x-0 bottom-0 z-50 w-full rounded-t-[20px] border-t border-x border-black bg-white px-5 py-6 text-center pointer-events-none"
    >
      <p className="text-sm font-normal text-black">{message}</p>
    </div>
  );
}
