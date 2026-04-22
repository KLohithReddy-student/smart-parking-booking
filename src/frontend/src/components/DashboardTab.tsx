import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { ParkingArea, ParkingSlot } from "../backend";
import { useAllAreas, useBookSlot, useSlotStatuses } from "../hooks/useQueries";
import { SlotCard } from "./SlotCard";
import { StatsBar } from "./StatsBar";

function todayString() {
  return new Date().toISOString().split("T")[0];
}

function timeToNs(dateStr: string, timeStr: string): bigint {
  const dt = new Date(`${dateStr}T${timeStr}:00`);
  return BigInt(dt.getTime()) * 1_000_000n;
}

export function DashboardTab() {
  const queryClient = useQueryClient();
  const { data: areas = [], isLoading: areasLoading } = useAllAreas();

  const [selectedAreaId, setSelectedAreaId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState(todayString());
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [userName, setUserName] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [formAreaId, setFormAreaId] = useState<string>("");

  // Once areas load, set defaults
  useEffect(() => {
    if (areas.length > 0 && !selectedAreaId) {
      setSelectedAreaId(areas[0].id);
      setFormAreaId(areas[0].id);
    }
  }, [areas, selectedAreaId]);

  const {
    data: slotStatuses = [],
    isLoading: slotsLoading,
    refetch: refetchStatuses,
  } = useSlotStatuses(
    selectedAreaId,
    selectedDate,
    timeToNs(selectedDate, startTime),
    !!selectedAreaId,
  );

  const bookSlotMutation = useBookSlot();

  const total = slotStatuses.length;
  const available = slotStatuses.filter((s) => !s.isBooked).length;
  const booked = slotStatuses.filter((s) => s.isBooked).length;

  const handleSlotClick = useCallback(
    (slotStatus: { slot: ParkingSlot; isBooked: boolean }) => {
      if (slotStatus.isBooked) return;
      setSelectedSlot(slotStatus.slot);
      setFormAreaId(selectedAreaId);
    },
    [selectedAreaId],
  );

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: ["slotStatuses"],
    });
    refetchStatuses();
    toast.info("Slot status refreshed");
  }, [queryClient, refetchStatuses]);

  const availableForBooking = slotStatuses.filter(
    (s) => !s.isBooked && s.slot.areaId === formAreaId,
  );

  const handleBook = async () => {
    if (!selectedSlot) {
      toast.error("Please select a slot from the grid");
      return;
    }
    if (!userName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!vehicleNumber.trim()) {
      toast.error("Please enter your vehicle number");
      return;
    }
    if (!startTime || !endTime) {
      toast.error("Please enter start and end time");
      return;
    }

    const startNs = timeToNs(selectedDate, startTime);
    const endNs = timeToNs(selectedDate, endTime);

    if (endNs <= startNs) {
      toast.error("End time must be after start time");
      return;
    }

    try {
      await bookSlotMutation.mutateAsync({
        slotId: selectedSlot.id,
        areaId: selectedSlot.areaId,
        userName: userName.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        date: selectedDate,
        startTimeNs: startNs,
        endTimeNs: endNs,
      });
      toast.success(`Slot ${selectedSlot.slotLabel} booked successfully!`);
      setSelectedSlot(null);
      setUserName("");
      setVehicleNumber("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Booking failed";
      toast.error(msg);
    }
  };

  const sortedAreas = [...areas].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Left Panel - Parking Status */}
      <div className="flex-1 min-w-0 glass-panel p-5">
        {/* Panel Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Current Parking Status
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Zone Selector */}
            {areasLoading ? (
              <Skeleton className="h-9 w-40" />
            ) : (
              <div className="flex gap-1 flex-wrap">
                {sortedAreas.map((area: ParkingArea, idx) => (
                  <button
                    type="button"
                    key={area.id}
                    data-ocid={`dashboard.tab.${idx + 1}`}
                    onClick={() => {
                      setSelectedAreaId(area.id);
                      setSelectedSlot(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                      selectedAreaId === area.id
                        ? "bg-primary text-white shadow-slot"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {area.name}
                  </button>
                ))}
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="h-8 px-2"
              data-ocid="dashboard.secondary_button"
            >
              <RefreshCw size={14} />
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="mb-4">
          <StatsBar total={total} available={available} booked={booked} />
        </div>

        {/* Date Selector for Grid */}
        <div className="mb-4 flex items-center gap-3">
          <Label className="text-xs text-muted-foreground whitespace-nowrap">
            View Date
          </Label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="h-8 text-xs w-40 bg-input border-border text-foreground"
            data-ocid="dashboard.input"
          />
        </div>

        {/* Slot Grid */}
        {slotsLoading || areasLoading ? (
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            {[
              "s1",
              "s2",
              "s3",
              "s4",
              "s5",
              "s6",
              "s7",
              "s8",
              "s9",
              "s10",
              "s11",
              "s12",
              "s13",
              "s14",
              "s15",
              "s16",
              "s17",
              "s18",
              "s19",
              "s20",
            ].map((sk) => (
              <Skeleton key={sk} className="h-[72px] rounded-xl" />
            ))}
          </div>
        ) : slotStatuses.length === 0 ? (
          <div
            data-ocid="dashboard.empty_state"
            className="flex flex-col items-center justify-center py-16 text-muted-foreground"
          >
            <span className="text-4xl mb-3">🅿️</span>
            <p className="font-medium">No slots available for this zone</p>
            <p className="text-xs mt-1">
              Try selecting a different zone or date
            </p>
          </div>
        ) : (
          <div
            className="grid gap-2"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
            }}
          >
            {slotStatuses.map((status) => (
              <SlotCard
                key={status.slot.id}
                slotLabel={status.slot.slotLabel}
                isBooked={status.isBooked}
                isSelected={
                  !status.isBooked && selectedSlot?.id === status.slot.id
                }
                // Never pass onClick for booked slots — zero interactivity
                onClick={
                  status.isBooked ? undefined : () => handleSlotClick(status)
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Right Panel - Booking Form */}
      <div className="lg:w-80 xl:w-96 shrink-0">
        <div className="glass-panel p-5">
          <h2 className="text-lg font-semibold text-foreground mb-5">
            Book a Parking Slot
          </h2>

          <div className="space-y-4">
            {/* Date */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Date
              </Label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot(null);
                }}
                className="bg-input border-border text-foreground h-9"
                data-ocid="booking.input"
              />
            </div>

            {/* Time Range */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Time Range
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="bg-input border-border text-foreground h-9 flex-1"
                  data-ocid="booking.input"
                />
                <span className="text-muted-foreground text-xs font-medium">
                  to
                </span>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="bg-input border-border text-foreground h-9 flex-1"
                  data-ocid="booking.input"
                />
              </div>
            </div>

            {/* Name */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Your Name
              </Label>
              <Input
                placeholder="e.g. Alex Johnson"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="bg-input border-border text-foreground h-9 placeholder:text-muted-foreground/50"
                data-ocid="booking.input"
              />
            </div>

            {/* Vehicle Number */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Vehicle Number
              </Label>
              <Input
                placeholder="e.g. MH12AB1234"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                className="bg-input border-border text-foreground h-9 uppercase placeholder:normal-case placeholder:text-muted-foreground/50"
                data-ocid="booking.input"
              />
            </div>

            {/* Zone Selector */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Zone
              </Label>
              <Select
                value={formAreaId}
                onValueChange={(val) => {
                  setFormAreaId(val);
                  setSelectedAreaId(val);
                  setSelectedSlot(null);
                }}
              >
                <SelectTrigger
                  className="bg-input border-border text-foreground h-9"
                  data-ocid="booking.select"
                >
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {sortedAreas.map((area) => (
                    <SelectItem key={area.id} value={area.id}>
                      {area.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Slot Indicator */}
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Selected Slot
              </Label>
              <div className="h-9 rounded-lg border border-border bg-input flex items-center px-3 text-sm">
                {selectedSlot ? (
                  <span className="text-foreground font-medium">
                    {selectedSlot.slotLabel}
                  </span>
                ) : (
                  <span className="text-muted-foreground/60 text-xs">
                    Click a green slot on the grid
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                Available: {availableForBooking.length} slots
              </p>
            </div>

            {/* Book Now Button */}
            <Button
              onClick={handleBook}
              disabled={bookSlotMutation.isPending || !selectedSlot}
              className="w-full h-10 font-semibold text-sm bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white border-0 shadow-slot-lg transition-all duration-200"
              data-ocid="booking.submit_button"
            >
              {bookSlotMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Booking...
                </>
              ) : (
                "Book Now"
              )}
            </Button>

            {bookSlotMutation.isError && (
              <div
                data-ocid="booking.error_state"
                className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3"
              >
                {bookSlotMutation.error?.message || "Failed to book slot"}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
