"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "../../db/client";
import { bookings, slots } from "../../db/schema";

const DEMO_STUDENT = "demo-student";

export async function toggleBooking(slotId: number) {
  try {
    await db.transaction(async (tx) => {
      const slot = await tx.query.slots.findFirst({
        where: eq(slots.id, slotId),
        with: { bookings: true },
      });

      if (!slot) {
        throw new Error("Slot not found.");
      }

      const existingBooking = slot.bookings.find(
        (booking) => booking.student === DEMO_STUDENT
      );

      if (existingBooking) {
        await tx.delete(bookings).where(
          and(
            eq(bookings.slotId, slotId),
            eq(bookings.student, DEMO_STUDENT)
          )
        );
      } else {
        if (slot.bookings.length >= slot.capacity) {
          throw new Error("This slot is fully booked.");
        }

        await tx.insert(bookings).values({
          slotId,
          student: DEMO_STUDENT,
        });
      }
    });

    revalidatePath("/office-hours");
    return { success: true, message: "Booking updated." };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Booking failed.",
    };
  }
}
