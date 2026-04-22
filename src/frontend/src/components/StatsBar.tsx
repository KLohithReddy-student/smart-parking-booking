import { CheckCircle2, ParkingSquare, XCircle } from "lucide-react";

interface StatsBarProps {
  total: number;
  available: number;
  booked: number;
}

export function StatsBar({ total, available, booked }: StatsBarProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="stat-card flex items-center gap-2 px-4 py-2">
        <ParkingSquare size={16} className="text-primary" />
        <span className="text-muted-foreground text-xs font-medium">
          Total Slots
        </span>
        <span className="text-foreground font-bold text-sm">{total}</span>
      </div>
      <div className="stat-card flex items-center gap-2 px-4 py-2">
        <CheckCircle2 size={16} className="text-green-400" />
        <span className="text-muted-foreground text-xs font-medium">
          Available
        </span>
        <span className="text-green-400 font-bold text-sm">{available}</span>
      </div>
      <div className="stat-card flex items-center gap-2 px-4 py-2">
        <XCircle size={16} className="text-red-400" />
        <span className="text-muted-foreground text-xs font-medium">
          Booked
        </span>
        <span className="text-red-400 font-bold text-sm">{booked}</span>
      </div>
    </div>
  );
}
