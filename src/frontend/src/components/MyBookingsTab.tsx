import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Car, Clock, MapPin, Search, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Booking } from "../backend";
import { useBookingsByVehicle, useCancelBooking } from "../hooks/useQueries";
import { useAllAreas } from "../hooks/useQueries";

function formatTime(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  const d = new Date(ms);
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${d} ${months[Number.parseInt(m) - 1]} ${y}`;
}

interface BookingCardProps {
  booking: Booking;
  areaName: string;
  onCancel: (id: string) => void;
  cancelling: boolean;
  index: number;
}

function BookingCard({
  booking,
  areaName,
  onCancel,
  cancelling,
  index,
}: BookingCardProps) {
  return (
    <div
      data-ocid={`mybookings.item.${index}`}
      className="glass-panel p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              booking.isActive
                ? "bg-green-400 animate-pulse-glow"
                : "bg-muted-foreground"
            }`}
          />
          <span className="font-semibold text-foreground">
            {booking.id.slice(0, 8).toUpperCase()}
          </span>
          <Badge
            variant={booking.isActive ? "default" : "secondary"}
            className={
              booking.isActive
                ? "bg-green-500/20 text-green-400 border-green-500/30"
                : ""
            }
          >
            {booking.isActive ? "Active" : "Cancelled"}
          </Badge>
        </div>
        {booking.isActive && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCancel(booking.id)}
            disabled={cancelling}
            className="h-7 px-2 text-red-400 border-red-500/30 hover:bg-red-500/10 text-xs"
            data-ocid={`mybookings.delete_button.${index}`}
          >
            <X size={12} className="mr-1" />
            Cancel
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin size={12} />
          <span>{areaName}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Car size={12} />
          <span className="font-mono font-medium text-foreground">
            {booking.vehicleNumber}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar size={12} />
          <span>{formatDate(booking.date)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock size={12} />
          <span>
            {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
          </span>
        </div>
      </div>

      <div className="text-xs text-muted-foreground border-t border-border pt-2">
        Booked by{" "}
        <span className="text-foreground font-medium">{booking.userName}</span>
      </div>
    </div>
  );
}

export function MyBookingsTab() {
  const [vehicleInput, setVehicleInput] = useState("");
  const [searchVehicle, setSearchVehicle] = useState("");

  const { data: areas = [] } = useAllAreas();
  const {
    data: bookings = [],
    isLoading,
    isFetching,
  } = useBookingsByVehicle(searchVehicle);
  const cancelMutation = useCancelBooking();

  const areaMap = new Map(areas.map((a) => [a.id, a.name]));

  const handleSearch = () => {
    if (!vehicleInput.trim()) {
      toast.error("Please enter a vehicle number");
      return;
    }
    setSearchVehicle(vehicleInput.trim().toUpperCase());
  };

  const handleCancel = async (bookingId: string) => {
    try {
      await cancelMutation.mutateAsync(bookingId);
      toast.success("Booking cancelled");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to cancel";
      toast.error(msg);
    }
  };

  const sortedBookings = [...bookings].sort((a, b) =>
    Number(b.createdAt - a.createdAt),
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Search Bar */}
      <div className="glass-panel p-5">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          My Bookings
        </h2>
        <div className="flex gap-2">
          <Input
            placeholder="Enter vehicle number (e.g. MH12AB1234)"
            value={vehicleInput}
            onChange={(e) => setVehicleInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="bg-input border-border text-foreground uppercase placeholder:normal-case placeholder:text-muted-foreground/50 flex-1"
            data-ocid="mybookings.search_input"
          />
          <Button
            onClick={handleSearch}
            className="bg-primary hover:bg-primary/90"
            data-ocid="mybookings.primary_button"
          >
            <Search size={16} className="mr-2" />
            Search
          </Button>
        </div>
      </div>

      {/* Results */}
      {searchVehicle && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Results for{" "}
              <span className="text-foreground font-semibold font-mono">
                {searchVehicle}
              </span>
            </h3>
            {bookings.length > 0 && (
              <span className="text-xs text-muted-foreground">
                {bookings.filter((b) => b.isActive).length} active ·{" "}
                {bookings.filter((b) => !b.isActive).length} cancelled
              </span>
            )}
          </div>

          {isLoading || isFetching ? (
            <div data-ocid="mybookings.loading_state" className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : sortedBookings.length === 0 ? (
            <div
              data-ocid="mybookings.empty_state"
              className="glass-panel p-8 flex flex-col items-center text-center text-muted-foreground"
            >
              <span className="text-3xl mb-3">🔍</span>
              <p className="font-medium">No bookings found</p>
              <p className="text-xs mt-1">
                No bookings were found for this vehicle number
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedBookings.map((booking, i) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  areaName={areaMap.get(booking.areaId) ?? "Unknown Zone"}
                  onCancel={handleCancel}
                  cancelling={cancelMutation.isPending}
                  index={i + 1}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
