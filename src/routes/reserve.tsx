import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ContactAction } from "@/components/cafe";
import { ReservationPage } from "@/components/pages/reserve";
import { bookingHoursQuery } from "@/lib/booking-queries";
import { isDate, isTime } from "@/lib/booking-time";

const description =
  "Choose your guests, date and arrival time, then book a free table at Freehold Chicken Cafe in Nakuru.";

type ReserveSearch = {
  guests?: number;
  date?: string;
  time?: string;
  step?: "table" | "details";
  table?: string;
};

export const Route = createFileRoute("/reserve")({
  validateSearch: (s: Record<string, unknown>): ReserveSearch => {
    const step = s["step"];
    return {
      ...(Number.isInteger(s["guests"]) ? { guests: s["guests"] as number } : {}),
      ...(isDate(s["date"]) ? { date: s["date"] } : {}),
      ...(isTime(s["time"]) ? { time: s["time"] } : {}),
      ...(step === "table" || step === "details" ? { step } : {}),
      ...(typeof s["table"] === "string" ? { table: s["table"] } : {}),
    };
  },
  // Links to this page are on every page; do not ask the server until someone opens it.
  loader: async ({ context, preload }) => {
    if (!preload) await context.queryClient.ensureQueryData(bookingHoursQuery);
  },
  head: () => ({
    meta: [
      { title: "Reserve a Table | Freehold Chicken Cafe" },
      { name: "description", content: description },
      { property: "og:title", content: "Reserve a Table | Freehold Chicken Cafe" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReservationPage,
  errorComponent: ReserveError,
  notFoundComponent: () => null,
});

function ReserveError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="container">
      <div className="booking booking-body">
        <h1>Booking is not loading</h1>
        <p>Please try again, or call the cafe and we will book your table for you.</p>
        <div className="booking-actions">
          <button
            className="btn"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <ContactAction kind="call" className="btn btn-outline">
            Call the cafe
          </ContactAction>
        </div>
      </div>
    </div>
  );
}
