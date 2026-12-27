import { queryOptions } from "@tanstack/react-query";
import { getBookingHours, getTables } from "./bookings.functions";

export const bookingHoursQuery = queryOptions({
  queryKey: ["booking-hours"],
  queryFn: () => getBookingHours(),
  staleTime: 5 * 60_000,
});
export const tablesQuery = (startsAt: string, guests: number) =>
  queryOptions({
    queryKey: ["tables", startsAt, guests],
    queryFn: () => getTables({ data: { startsAt, guests } }),
    // Someone else may book while this guest is choosing.
    refetchInterval: 30_000,
  });
export type OfferedTable = Awaited<ReturnType<typeof getTables>>["tables"][number];
