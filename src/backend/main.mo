import Int "mo:core/Int";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Nat "mo:core/Nat";

actor {
  type AreaId = Text;
  type SlotId = Text;
  type UserName = Text;
  type VehicleNumber = Text;
  type Timestamp = Int;
  type BookingId = Text;
  type DateString = Text;

  let adminPassword = "admin123";
  var seeded = false;

  type ParkingArea = {
    id : AreaId;
    name : Text;
    createdAt : Timestamp;
  };

  type ParkingSlot = {
    id : SlotId;
    areaId : AreaId;
    slotLabel : Text;
    createdAt : Timestamp;
  };

  type Booking = {
    id : BookingId;
    slotId : SlotId;
    areaId : AreaId;
    userName : Text;
    vehicleNumber : VehicleNumber;
    date : DateString;
    startTime : Timestamp;
    endTime : Timestamp;
    createdAt : Timestamp;
    isActive : Bool;
  };

  var areas = Map.empty<AreaId, ParkingArea>();
  var slots = Map.empty<SlotId, ParkingSlot>();
  var bookings = Map.empty<BookingId, Booking>();

  /////////////////////////////////////////
  // Seed Data
  /////////////////////////////////////////

  public shared func seedData() : async Bool {
    if (seeded) { return false };

    // Zone A - Ground Floor (30 slots)
    let zoneAId = "area_zone_a";
    areas.add(zoneAId, { id = zoneAId; name = "Zone A - Ground Floor"; createdAt = Time.now() });
    let zoneASlots = ["A-01","A-02","A-03","A-04","A-05","A-06","A-07","A-08","A-09","A-10",
                      "A-11","A-12","A-13","A-14","A-15","A-16","A-17","A-18","A-19","A-20",
                      "A-21","A-22","A-23","A-24","A-25","A-26","A-27","A-28","A-29","A-30"];
    for (slotName in zoneASlots.values()) {
      let id = "slot_za_" # slotName;
      slots.add(id, { id; areaId = zoneAId; slotLabel = slotName; createdAt = Time.now() });
    };

    // Zone B - First Floor (30 slots)
    let zoneBId = "area_zone_b";
    areas.add(zoneBId, { id = zoneBId; name = "Zone B - First Floor"; createdAt = Time.now() });
    let zoneBSlots = ["B-01","B-02","B-03","B-04","B-05","B-06","B-07","B-08","B-09","B-10",
                      "B-11","B-12","B-13","B-14","B-15","B-16","B-17","B-18","B-19","B-20",
                      "B-21","B-22","B-23","B-24","B-25","B-26","B-27","B-28","B-29","B-30"];
    for (slotName in zoneBSlots.values()) {
      let id = "slot_zb_" # slotName;
      slots.add(id, { id; areaId = zoneBId; slotLabel = slotName; createdAt = Time.now() });
    };

    // Zone C - Second Floor (30 slots)
    let zoneCId = "area_zone_c";
    areas.add(zoneCId, { id = zoneCId; name = "Zone C - Second Floor"; createdAt = Time.now() });
    let zoneCSlots = ["C-01","C-02","C-03","C-04","C-05","C-06","C-07","C-08","C-09","C-10",
                      "C-11","C-12","C-13","C-14","C-15","C-16","C-17","C-18","C-19","C-20",
                      "C-21","C-22","C-23","C-24","C-25","C-26","C-27","C-28","C-29","C-30"];
    for (slotName in zoneCSlots.values()) {
      let id = "slot_zc_" # slotName;
      slots.add(id, { id; areaId = zoneCId; slotLabel = slotName; createdAt = Time.now() });
    };

    // Zone D - Rooftop (20 slots)
    let zoneDId = "area_zone_d";
    areas.add(zoneDId, { id = zoneDId; name = "Zone D - Rooftop"; createdAt = Time.now() });
    let zoneDSlots = ["D-01","D-02","D-03","D-04","D-05","D-06","D-07","D-08","D-09","D-10",
                      "D-11","D-12","D-13","D-14","D-15","D-16","D-17","D-18","D-19","D-20"];
    for (slotName in zoneDSlots.values()) {
      let id = "slot_zd_" # slotName;
      slots.add(id, { id; areaId = zoneDId; slotLabel = slotName; createdAt = Time.now() });
    };

    // Zone E - Open Lot (40 slots)
    let zoneEId = "area_zone_e";
    areas.add(zoneEId, { id = zoneEId; name = "Zone E - Open Lot"; createdAt = Time.now() });
    let zoneESlots = ["E-01","E-02","E-03","E-04","E-05","E-06","E-07","E-08","E-09","E-10",
                      "E-11","E-12","E-13","E-14","E-15","E-16","E-17","E-18","E-19","E-20",
                      "E-21","E-22","E-23","E-24","E-25","E-26","E-27","E-28","E-29","E-30",
                      "E-31","E-32","E-33","E-34","E-35","E-36","E-37","E-38","E-39","E-40"];
    for (slotName in zoneESlots.values()) {
      let id = "slot_ze_" # slotName;
      slots.add(id, { id; areaId = zoneEId; slotLabel = slotName; createdAt = Time.now() });
    };

    seeded := true;
    true;
  };

  /////////////////////////////////////////
  // Query Functions
  /////////////////////////////////////////

  public query func getAllAreas() : async [ParkingArea] {
    areas.values().toArray();
  };

  public query func getSlotsByArea(areaId : AreaId) : async [ParkingSlot] {
    slots.values().toArray().filter(func(slot : ParkingSlot) : Bool { slot.areaId == areaId });
  };

  public query func getSlotStatuses(areaId : AreaId, date : DateString, currentTimeNs : Timestamp) : async [{ slot : ParkingSlot; isBooked : Bool }] {
    let areaSlots = slots.values().toArray().filter(func(slot : ParkingSlot) : Bool { slot.areaId == areaId });

    areaSlots.map(
      func(slot : ParkingSlot) : { slot : ParkingSlot; isBooked : Bool } {
        let isBooked = bookings.values().toArray().any(
          func(booking : Booking) : Bool {
            booking.slotId == slot.id and
            booking.date == date and
            booking.isActive and
            booking.startTime <= currentTimeNs and
            booking.endTime > currentTimeNs
          }
        );
        { slot; isBooked };
      }
    );
  };

  public query func getBookingsByVehicle(vehicleNumber : VehicleNumber) : async [Booking] {
    bookings.values().toArray().filter(
      func(booking : Booking) : Bool { booking.vehicleNumber == vehicleNumber }
    );
  };

  public query func getAllBookings(password : Text) : async [Booking] {
    if (password != adminPassword) { Runtime.trap("Incorrect password") };
    bookings.values().toArray().sort(func(a : Booking, b : Booking) : Order.Order {
      Int.compare(a.createdAt, b.createdAt)
    });
  };

  /////////////////////////////////////////
  // Update Functions - Slot Booking
  /////////////////////////////////////////

  public shared func bookSlot(
    slotId : SlotId,
    areaId : AreaId,
    userName : UserName,
    vehicleNumber : VehicleNumber,
    date : DateString,
    startTime : Timestamp,
    endTime : Timestamp,
  ) : async Booking {
    switch (slots.get(slotId)) {
      case (null) { Runtime.trap("Slot does not exist") };
      case (?_slot) {
        if (endTime <= startTime) {
          Runtime.trap("End time must be after start time");
        };

        if (not areas.containsKey(areaId)) {
          Runtime.trap("Area does not exist");
        };

        let hasConflict = bookings.values().toArray().any(
          func(booking : Booking) : Bool {
            booking.slotId == slotId and
            booking.date == date and
            booking.isActive and
            startTime < booking.endTime and
            endTime > booking.startTime
          }
        );
        if (hasConflict) { Runtime.trap("Slot is already booked for the requested time range") };

        let now = Time.now();
        let id = "booking_" # now.toNat().toText() # "_" # slotId;
        let booking : Booking = {
          id;
          slotId;
          areaId;
          userName;
          vehicleNumber;
          date;
          startTime;
          endTime;
          createdAt = now;
          isActive = true;
        };
        bookings.add(id, booking);
        booking;
      };
    };
  };

  public shared func cancelBooking(bookingId : BookingId) : async Text {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) {
        if (not booking.isActive) { Runtime.trap("Booking already cancelled") };
        bookings.add(bookingId, { booking with isActive = false });
        "Booking cancelled";
      };
    };
  };

  public shared func adminCancelBooking(bookingId : BookingId, password : Text) : async Text {
    if (password != adminPassword) { Runtime.trap("Incorrect admin password") };
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking does not exist") };
      case (?booking) {
        if (not booking.isActive) { Runtime.trap("Booking already cancelled") };
        bookings.add(bookingId, { booking with isActive = false });
        "Booking cancelled";
      };
    };
  };

  /////////////////////////////////////////
  // Update Functions - Area and Slot Management
  /////////////////////////////////////////

  public shared func addArea(name : Text, password : Text) : async ParkingArea {
    if (password != adminPassword) { Runtime.trap("Incorrect admin password") };
    let now = Time.now();
    let id = "area_" # now.toNat().toText();
    let area : ParkingArea = { id; name; createdAt = now };
    areas.add(id, area);
    area;
  };

  public shared func removeArea(areaId : AreaId, password : Text) : async Text {
    if (password != adminPassword) { Runtime.trap("Incorrect admin password") };
    if (not areas.containsKey(areaId)) { Runtime.trap("Area does not exist") };
    areas.remove(areaId);

    let slotsToRemove = slots.values().toArray().filter(
      func(slot : ParkingSlot) : Bool { slot.areaId == areaId }
    );
    for (slotItem in slotsToRemove.values()) {
      slots.remove(slotItem.id);
    };
    "Area and related slots removed";
  };

  public shared func addSlot(areaId : AreaId, slotLabel : Text, password : Text) : async ParkingSlot {
    if (password != adminPassword) { Runtime.trap("Incorrect admin password") };
    if (not areas.containsKey(areaId)) {
      Runtime.trap("Area does not exist");
    };

    let now = Time.now();
    let id = "slot_" # slotLabel # "_" # now.toNat().toText();
    let slot : ParkingSlot = { id; areaId; slotLabel; createdAt = now };
    slots.add(id, slot);
    slot;
  };

  public shared func removeSlot(slotId : SlotId, password : Text) : async Text {
    if (password != adminPassword) { Runtime.trap("Incorrect admin password") };
    if (not slots.containsKey(slotId)) { Runtime.trap("Slot does not exist") };
    slots.remove(slotId);
    "Slot removed";
  };
};
