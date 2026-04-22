import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type BookingId = string;
export type Timestamp = bigint;
export interface ParkingArea {
    id: AreaId;
    name: string;
    createdAt: Timestamp;
}
export interface ParkingSlot {
    id: SlotId;
    createdAt: Timestamp;
    slotLabel: string;
    areaId: AreaId;
}
export type SlotId = string;
export type DateString = string;
export interface Booking {
    id: BookingId;
    startTime: Timestamp;
    userName: string;
    endTime: Timestamp;
    date: DateString;
    vehicleNumber: VehicleNumber;
    createdAt: Timestamp;
    isActive: boolean;
    slotId: SlotId;
    areaId: AreaId;
}
export type UserName = string;
export type AreaId = string;
export type VehicleNumber = string;
export interface backendInterface {
    addArea(name: string, password: string): Promise<ParkingArea>;
    addSlot(areaId: AreaId, slotLabel: string, password: string): Promise<ParkingSlot>;
    adminCancelBooking(bookingId: BookingId, password: string): Promise<string>;
    bookSlot(slotId: SlotId, areaId: AreaId, userName: UserName, vehicleNumber: VehicleNumber, date: DateString, startTime: Timestamp, endTime: Timestamp): Promise<Booking>;
    cancelBooking(bookingId: BookingId): Promise<string>;
    getAllAreas(): Promise<Array<ParkingArea>>;
    getAllBookings(password: string): Promise<Array<Booking>>;
    getBookingsByVehicle(vehicleNumber: VehicleNumber): Promise<Array<Booking>>;
    getSlotStatuses(areaId: AreaId, date: DateString, currentTimeNs: Timestamp): Promise<Array<{
        slot: ParkingSlot;
        isBooked: boolean;
    }>>;
    getSlotsByArea(areaId: AreaId): Promise<Array<ParkingSlot>>;
    removeArea(areaId: AreaId, password: string): Promise<string>;
    removeSlot(slotId: SlotId, password: string): Promise<string>;
    seedData(): Promise<boolean>;
}
