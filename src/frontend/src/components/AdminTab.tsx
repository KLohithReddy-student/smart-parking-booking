import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2,
  Loader2,
  ParkingSquare,
  Plus,
  Shield,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Booking } from "../backend";
import {
  useAddArea,
  useAddSlot,
  useAdminCancelBooking,
  useAllAreas,
  useAllBookings,
  useRemoveArea,
  useRemoveSlot,
  useSlotsByArea,
} from "../hooks/useQueries";

const ADMIN_PASSWORD = "admin123";

function formatTime(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  return new Date(ms).toLocaleTimeString([], {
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

function BookingsTable({
  bookings,
  areaMap,
  onCancel,
  cancelling,
}: {
  bookings: Booking[];
  areaMap: Map<string, string>;
  onCancel: (id: string) => void;
  cancelling: boolean;
}) {
  const sortedBookings = [...bookings].sort((a, b) =>
    Number(b.createdAt - a.createdAt),
  );

  if (sortedBookings.length === 0) {
    return (
      <div
        data-ocid="admin.empty_state"
        className="glass-panel p-8 flex flex-col items-center text-muted-foreground"
      >
        <span className="text-3xl mb-3">📋</span>
        <p className="font-medium">No bookings yet</p>
        <p className="text-xs mt-1">
          Bookings will appear here when users reserve slots
        </p>
      </div>
    );
  }

  return (
    <div data-ocid="admin.table" className="glass-panel overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground text-xs">
                Booking ID
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                Zone
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                User
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                Vehicle
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                Date
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                Time
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                Status
              </TableHead>
              <TableHead className="text-muted-foreground text-xs">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedBookings.map((booking, i) => (
              <TableRow
                key={booking.id}
                data-ocid={`admin.row.${i + 1}`}
                className="border-border hover:bg-secondary/30"
              >
                <TableCell className="text-xs font-mono text-foreground">
                  {booking.id.slice(0, 8).toUpperCase()}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {areaMap.get(booking.areaId) ?? "Unknown"}
                </TableCell>
                <TableCell className="text-xs text-foreground">
                  {booking.userName}
                </TableCell>
                <TableCell className="text-xs font-mono text-foreground">
                  {booking.vehicleNumber}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(booking.date)}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatTime(booking.startTime)} &ndash;{" "}
                  {formatTime(booking.endTime)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={booking.isActive ? "default" : "secondary"}
                    className={`text-[10px] ${
                      booking.isActive
                        ? "bg-green-500/20 text-green-400 border-green-500/30"
                        : ""
                    }`}
                  >
                    {booking.isActive ? "Active" : "Cancelled"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {booking.isActive && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-red-400 border-red-500/30 hover:bg-red-500/10 text-xs"
                          data-ocid={`admin.delete_button.${i + 1}`}
                          disabled={cancelling}
                        >
                          <X size={12} className="mr-1" />
                          Cancel
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="bg-popover border-border">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-foreground">
                            Cancel Booking?
                          </AlertDialogTitle>
                          <AlertDialogDescription className="text-muted-foreground">
                            This will cancel booking{" "}
                            {booking.id.slice(0, 8).toUpperCase()} for{" "}
                            {booking.userName}. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel
                            className="bg-secondary border-border"
                            data-ocid="admin.cancel_button"
                          >
                            Keep
                          </AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onCancel(booking.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            data-ocid="admin.confirm_button"
                          >
                            Cancel Booking
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ManagementPanel({ password }: { password: string }) {
  const { data: areas = [] } = useAllAreas();
  const [newAreaName, setNewAreaName] = useState("");
  const [removeAreaId, setRemoveAreaId] = useState("");
  const [addSlotAreaId, setAddSlotAreaId] = useState("");
  const [newSlotLabel, setNewSlotLabel] = useState("");
  const [removeSlotAreaId, setRemoveSlotAreaId] = useState("");
  const [removeSlotId, setRemoveSlotId] = useState("");

  const addAreaMutation = useAddArea();
  const removeAreaMutation = useRemoveArea();
  const addSlotMutation = useAddSlot();
  const removeSlotMutation = useRemoveSlot();

  const { data: slotsForArea = [] } = useSlotsByArea(removeSlotAreaId);

  const handleAddArea = async () => {
    if (!newAreaName.trim()) {
      toast.error("Enter area name");
      return;
    }
    try {
      await addAreaMutation.mutateAsync({ name: newAreaName.trim(), password });
      toast.success(`Zone "${newAreaName.trim()}" added`);
      setNewAreaName("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add area");
    }
  };

  const handleRemoveArea = async () => {
    if (!removeAreaId) {
      toast.error("Select an area to remove");
      return;
    }
    try {
      await removeAreaMutation.mutateAsync({ areaId: removeAreaId, password });
      toast.success("Zone removed");
      setRemoveAreaId("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to remove area");
    }
  };

  const handleAddSlot = async () => {
    if (!addSlotAreaId || !newSlotLabel.trim()) {
      toast.error("Select a zone and enter slot label");
      return;
    }
    try {
      await addSlotMutation.mutateAsync({
        areaId: addSlotAreaId,
        slotLabel: newSlotLabel.trim().toUpperCase(),
        password,
      });
      toast.success(`Slot "${newSlotLabel.trim().toUpperCase()}" added`);
      setNewSlotLabel("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add slot");
    }
  };

  const handleRemoveSlot = async () => {
    if (!removeSlotId) {
      toast.error("Select a slot to remove");
      return;
    }
    try {
      await removeSlotMutation.mutateAsync({ slotId: removeSlotId, password });
      toast.success("Slot removed");
      setRemoveSlotId("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to remove slot");
    }
  };

  const sortedAreas = [...areas].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      {/* Add Zone */}
      <div className="glass-panel p-4 space-y-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Plus size={14} className="text-primary" />
          Add Zone
        </h3>
        <div className="flex gap-2">
          <Input
            placeholder="Zone name (e.g. Zone F - Basement)"
            value={newAreaName}
            onChange={(e) => setNewAreaName(e.target.value)}
            className="bg-input border-border text-foreground placeholder:text-muted-foreground/50 text-sm flex-1"
            data-ocid="admin.input"
          />
          <Button
            onClick={handleAddArea}
            disabled={addAreaMutation.isPending}
            className="bg-primary hover:bg-primary/90 shrink-0"
            size="sm"
            data-ocid="admin.primary_button"
          >
            {addAreaMutation.isPending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Plus size={14} />
            )}
          </Button>
        </div>
      </div>

      {/* Remove Zone */}
      <div className="glass-panel p-4 space-y-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Trash2 size={14} className="text-destructive" />
          Remove Zone
        </h3>
        <div className="flex gap-2">
          <Select value={removeAreaId} onValueChange={setRemoveAreaId}>
            <SelectTrigger
              className="bg-input border-border text-foreground flex-1"
              data-ocid="admin.select"
            >
              <SelectValue placeholder="Select zone" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {sortedAreas.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="sm"
                disabled={!removeAreaId || removeAreaMutation.isPending}
                data-ocid="admin.delete_button"
              >
                {removeAreaMutation.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-popover border-border">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-foreground">
                  Remove Zone?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  This will permanently remove the zone and all its slots.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  className="bg-secondary border-border"
                  data-ocid="admin.cancel_button"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleRemoveArea}
                  className="bg-destructive text-destructive-foreground"
                  data-ocid="admin.confirm_button"
                >
                  Remove
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Add Slot */}
      <div className="glass-panel p-4 space-y-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Plus size={14} className="text-primary" />
          Add Slot
        </h3>
        <div className="space-y-2">
          <Select value={addSlotAreaId} onValueChange={setAddSlotAreaId}>
            <SelectTrigger
              className="bg-input border-border text-foreground w-full"
              data-ocid="admin.select"
            >
              <SelectValue placeholder="Select zone" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {sortedAreas.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Input
              placeholder="Slot label (e.g. F-01)"
              value={newSlotLabel}
              onChange={(e) => setNewSlotLabel(e.target.value.toUpperCase())}
              className="bg-input border-border text-foreground uppercase placeholder:normal-case placeholder:text-muted-foreground/50 flex-1 text-sm"
              data-ocid="admin.input"
            />
            <Button
              onClick={handleAddSlot}
              disabled={addSlotMutation.isPending}
              className="bg-primary hover:bg-primary/90 shrink-0"
              size="sm"
              data-ocid="admin.primary_button"
            >
              {addSlotMutation.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Plus size={14} />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Remove Slot */}
      <div className="glass-panel p-4 space-y-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Trash2 size={14} className="text-destructive" />
          Remove Slot
        </h3>
        <div className="space-y-2">
          <Select
            value={removeSlotAreaId}
            onValueChange={(val) => {
              setRemoveSlotAreaId(val);
              setRemoveSlotId("");
            }}
          >
            <SelectTrigger
              className="bg-input border-border text-foreground w-full"
              data-ocid="admin.select"
            >
              <SelectValue placeholder="Select zone" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {sortedAreas.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Select
              value={removeSlotId}
              onValueChange={setRemoveSlotId}
              disabled={!removeSlotAreaId}
            >
              <SelectTrigger
                className="bg-input border-border text-foreground flex-1"
                data-ocid="admin.select"
              >
                <SelectValue placeholder="Select slot" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {slotsForArea.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.slotLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={!removeSlotId || removeSlotMutation.isPending}
                  data-ocid="admin.delete_button"
                >
                  {removeSlotMutation.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-popover border-border">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-foreground">
                    Remove Slot?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    This slot will be permanently removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    className="bg-secondary border-border"
                    data-ocid="admin.cancel_button"
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleRemoveSlot}
                    className="bg-destructive text-destructive-foreground"
                    data-ocid="admin.confirm_button"
                  >
                    Remove
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminTab() {
  const [passwordInput, setPasswordInput] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");

  const { data: areas = [], isLoading: areasLoading } = useAllAreas();
  const { data: bookings = [], isLoading: bookingsLoading } = useAllBookings(
    ADMIN_PASSWORD,
    isAuthenticated,
  );
  const adminCancelMutation = useAdminCancelBooking();

  const areaMap = new Map(areas.map((a) => [a.id, a.name]));

  const handleLogin = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setAuthError("");
    } else {
      setAuthError("Incorrect password");
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await adminCancelMutation.mutateAsync({
        bookingId,
        password: ADMIN_PASSWORD,
      });
      toast.success("Booking cancelled");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <div data-ocid="admin.dialog" className="glass-panel p-8 space-y-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Shield size={26} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Admin Access
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Enter the admin password to continue
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-xs text-muted-foreground">Password</Label>
            <Input
              type="password"
              placeholder="Enter admin password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setAuthError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className="bg-input border-border text-foreground placeholder:text-muted-foreground/50"
              data-ocid="admin.input"
            />
            {authError && (
              <p data-ocid="admin.error_state" className="text-xs text-red-400">
                {authError}
              </p>
            )}
            <Button
              onClick={handleLogin}
              className="w-full bg-primary hover:bg-primary/90"
              data-ocid="admin.submit_button"
            >
              Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const activeBookings = bookings.filter((b) => b.isActive).length;
  const totalBookings = bookings.length;

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stat-card p-4 flex items-center gap-3">
          <ParkingSquare size={20} className="text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Total Zones</p>
            <p className="text-xl font-bold text-foreground">{areas.length}</p>
          </div>
        </div>
        <div className="stat-card p-4 flex items-center gap-3">
          <Users size={20} className="text-primary" />
          <div>
            <p className="text-xs text-muted-foreground">Total Bookings</p>
            <p className="text-xl font-bold text-foreground">{totalBookings}</p>
          </div>
        </div>
        <div className="stat-card p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-green-400" />
          <div>
            <p className="text-xs text-muted-foreground">Active</p>
            <p className="text-xl font-bold text-green-400">{activeBookings}</p>
          </div>
        </div>
        <div className="stat-card p-4 flex items-center gap-3">
          <XCircle size={20} className="text-red-400" />
          <div>
            <p className="text-xs text-muted-foreground">Cancelled</p>
            <p className="text-xl font-bold text-red-400">
              {totalBookings - activeBookings}
            </p>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-foreground">
            All Bookings
          </h3>
          {bookingsLoading && (
            <span
              data-ocid="admin.loading_state"
              className="text-xs text-muted-foreground flex items-center gap-1"
            >
              Loading...
            </span>
          )}
        </div>
        {bookingsLoading || areasLoading ? (
          <Skeleton className="h-48 rounded-xl" />
        ) : (
          <BookingsTable
            bookings={bookings}
            areaMap={areaMap}
            onCancel={handleCancelBooking}
            cancelling={adminCancelMutation.isPending}
          />
        )}
      </div>

      {/* Management */}
      <div>
        <h3 className="text-base font-semibold text-foreground mb-1">
          Manage Zones &amp; Slots
        </h3>
        <p className="text-xs text-muted-foreground mb-3">
          Add or remove parking zones and individual slots.
        </p>
        <ManagementPanel password={ADMIN_PASSWORD} />
      </div>
    </div>
  );
}
