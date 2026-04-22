import { Ban, Car } from "lucide-react";

interface SlotCardProps {
  slotLabel: string;
  isBooked: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export function SlotCard({
  slotLabel,
  isBooked,
  isSelected,
  onClick,
  disabled,
}: SlotCardProps) {
  const baseClass =
    "relative flex flex-col items-center justify-between p-2 rounded-xl transition-all duration-200 select-none min-h-[72px]";

  let colorClass = "";
  if (isBooked) {
    // Booked: vivid red, pointer-events off, no hover, no pointer cursor
    colorClass = "slot-booked";
  } else if (isSelected) {
    colorClass = "slot-selected cursor-pointer";
  } else {
    colorClass = "slot-available cursor-pointer";
  }

  // Booked slots are rendered as a non-interactive div — never a button
  if (isBooked) {
    return (
      <div
        className={`${baseClass} ${colorClass}`}
        role="img"
        aria-label={`Slot ${slotLabel} — Booked`}
        data-ocid={`slot.booked.${slotLabel}`}
      >
        {/* Diagonal stripe overlay */}
        <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
          <div className="slot-booked-stripes absolute inset-0" />
        </div>

        {/* Slot label */}
        <span className="relative z-10 text-white font-bold text-xs tracking-wide self-start leading-none">
          {slotLabel}
        </span>

        {/* Car icon with X overlay */}
        <div className="relative z-10 flex items-center justify-center">
          <Car className="text-white/50" size={20} strokeWidth={1.5} />
          <Ban size={14} className="absolute text-white/90" strokeWidth={2.5} />
        </div>

        {/* BOOKED badge */}
        <span className="relative z-10 text-[9px] font-extrabold tracking-widest uppercase text-white bg-red-900/60 px-1.5 py-0.5 rounded-sm border border-white/20 leading-none">
          BOOKED
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`${baseClass} ${colorClass} ${disabled ? "opacity-60" : ""}`}
      onClick={!disabled ? onClick : undefined}
      disabled={disabled}
      aria-label={`Slot ${slotLabel} — ${isSelected ? "Selected" : "Available"}`}
      data-ocid={`slot.${isSelected ? "selected" : "available"}.${slotLabel}`}
    >
      <span className="text-white font-bold text-xs tracking-wide self-start">
        {slotLabel}
      </span>
      <Car className="text-white/80" size={20} strokeWidth={1.5} />
      <span className="text-[10px] font-semibold tracking-wider uppercase text-white/90">
        {isSelected ? "Selected" : "Available"}
      </span>
    </button>
  );
}
