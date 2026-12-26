"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleBooking } from "./actions";

export default function BookButton({
  day,
  slotId,
  seatsLeft,
  booked,
}: {
  day: string;
  slotId: number;
  seatsLeft: number;
  booked: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const disabled = pending || (!booked && seatsLeft <= 0);

  function handleClick() {
    setError("");

    startTransition(async () => {
      const result = await toggleBooking(slotId);

      if (result.success) {
        router.refresh();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        aria-label={`${booked ? "Cancel" : "Select"} ${day}`}
        onClick={handleClick}
        disabled={disabled}
      >
        {pending
          ? "Please wait..."
          : booked
            ? "Cancel"
            : seatsLeft <= 0
              ? "Full"
              : "Select"}
      </button>

      {error && <p role="alert">{error}</p>}
    </>
  );
}
