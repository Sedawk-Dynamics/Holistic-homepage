"use client";

export function QtyStepper({
  value,
  onChange,
  min = 0,
}: {
  value: number;
  onChange: (qty: number) => void;
  min?: number;
}) {
  return (
    <div className="hh-qty">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Decrease quantity">
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
