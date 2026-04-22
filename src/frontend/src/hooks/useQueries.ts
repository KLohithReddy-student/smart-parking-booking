import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking, ParkingArea, ParkingSlot } from "../backend";
import { useActor } from "./useActor";

export function useAllAreas() {
  const { actor, isFetching } = useActor();
  return useQuery<ParkingArea[]>({
    queryKey: ["areas"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAreas();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useSlotStatuses(
  areaId: string | null,
  date: string,
  selectedStartTimeNs: bigint,
  enabled: boolean,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Array<{ slot: ParkingSlot; isBooked: boolean }>>({
    queryKey: ["slotStatuses", areaId, date, selectedStartTimeNs.toString()],
    queryFn: async () => {
      if (!actor || !areaId) return [];
      return actor.getSlotStatuses(areaId, date, selectedStartTimeNs);
    },
    enabled: !!actor && !isFetching && !!areaId && enabled,
    staleTime: 0,
    refetchInterval: 30_000,
  });
}

export function useSlotsByArea(areaId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<ParkingSlot[]>({
    queryKey: ["slots", areaId],
    queryFn: async () => {
      if (!actor || !areaId) return [];
      return actor.getSlotsByArea(areaId);
    },
    enabled: !!actor && !isFetching && !!areaId,
    staleTime: 30_000,
  });
}

export function useBookingsByVehicle(vehicleNumber: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["bookingsByVehicle", vehicleNumber],
    queryFn: async () => {
      if (!actor || !vehicleNumber.trim()) return [];
      return actor.getBookingsByVehicle(vehicleNumber.trim().toUpperCase());
    },
    enabled: !!actor && !isFetching && !!vehicleNumber.trim(),
    staleTime: 0,
  });
}

export function useAllBookings(password: string, enabled: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["allBookings", password],
    queryFn: async () => {
      if (!actor || !password) return [];
      return actor.getAllBookings(password);
    },
    enabled: !!actor && !isFetching && !!password && enabled,
    staleTime: 0,
  });
}

export function useBookSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      slotId: string;
      areaId: string;
      userName: string;
      vehicleNumber: string;
      date: string;
      startTimeNs: bigint;
      endTimeNs: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.bookSlot(
        params.slotId,
        params.areaId,
        params.userName,
        params.vehicleNumber,
        params.date,
        params.startTimeNs,
        params.endTimeNs,
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
      queryClient.invalidateQueries({ queryKey: ["bookingsByVehicle"] });
      queryClient.invalidateQueries({ queryKey: ["allBookings"] });
      queryClient.invalidateQueries({
        queryKey: ["slotStatuses", variables.areaId, variables.date],
      });
    },
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.cancelBooking(bookingId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookingsByVehicle"] });
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
      queryClient.invalidateQueries({ queryKey: ["allBookings"] });
    },
  });
}

export function useAdminCancelBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bookingId,
      password,
    }: {
      bookingId: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.adminCancelBooking(bookingId, password);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allBookings"] });
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
      queryClient.invalidateQueries({ queryKey: ["bookingsByVehicle"] });
    },
  });
}

export function useAddArea() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      password,
    }: { name: string; password: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addArea(name, password);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["areas"] });
    },
  });
}

export function useRemoveArea() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      areaId,
      password,
    }: {
      areaId: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.removeArea(areaId, password);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
    },
  });
}

export function useAddSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      areaId,
      slotLabel,
      password,
    }: {
      areaId: string;
      slotLabel: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addSlot(areaId, slotLabel, password);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["slots", variables.areaId] });
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
    },
  });
}

export function useRemoveSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      slotId,
      password,
    }: {
      slotId: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.removeSlot(slotId, password);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slots"] });
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
    },
  });
}

export function useSeedData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.seedData();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["areas"] });
      queryClient.invalidateQueries({ queryKey: ["slotStatuses"] });
    },
  });
}
