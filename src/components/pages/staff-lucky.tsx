import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loading } from "@/components/pages/staff-orders";
import { Calendar } from "@/components/ui/calendar";
import { drawLuckyTable, luckyQuery, planLuckyFriday, removeLuckyFriday } from "@/lib/admin-data";
import { dayLabel, eatParts } from "@/lib/booking-time";
import { SAVE_FAILED, type StaffData } from "@/lib/staff-data";

const pad = (n: number) => String(n).padStart(2, "0");
const problems: Record<string, string> = {
  "already drawn": "Today’s table was already drawn. It is in the winners below.",
  "not a lucky friday": "Today is not a Lucky Friday.",
};

export function LuckyPanel({
  staff,
  now,
  onStatus,
}: {
  staff: StaffData;
  now: number;
  onStatus: (s: string) => void;
}) {
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(luckyQuery);
  const change = useMutation({
    mutationFn: ({ act }: { act: () => Promise<unknown>; done: string }) => act(),
    onSuccess: (_, { done }) => onStatus(done),
    onError: (error) =>
      onStatus(
        error.message.includes("lucky_fridays_starts_on_key")
          ? "That Friday is already planned."
          : (problems[error.message] ?? SAVE_FAILED),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["staff", "lucky"] }),
  });
  const run = (act: () => Promise<unknown>, done: string) => change.mutate({ act, done });
  if (!data) return <Loading failed={isError} what="Lucky Friday" />;

  const today = eatParts(now).date;
  const isToday = data.plans.some((p) => p.next_on === today);
  const winner = data.winners.find((w) => w.draw_date === today);
  return (
    <>
      {isToday &&
        (winner ? (
          <section className="staff-row staff-row-match" aria-labelledby="winner-heading">
            <div role="status">
              <h2 id="winner-heading">{winner.table_name} wins a free meal</h2>
              <p>{winner.guest_name ? `Booked by ${winner.guest_name}.` : "Walk-in guests."}</p>
            </div>
          </section>
        ) : (
          <Draw staff={staff} now={now} busy={change.isPending} onRun={run} />
        ))}
      <Plan today={today} busy={change.isPending} onRun={run} />
      <section aria-labelledby="planned-heading">
        <h2 id="planned-heading">Planned</h2>
        {data.plans.length === 0 && <p className="staff-empty">No Lucky Friday is planned.</p>}
        <ul className="staff-list">
          {data.plans.map((p) => (
            <li key={p.id} className="staff-row">
              <div>
                <h3>{p.next_on === today ? "Today" : dayLabel(p.next_on)}</h3>
                <p>{p.repeats === "monthly" ? "Every month" : "Just once"}</p>
              </div>
              <div className="staff-actions">
                <button
                  className="btn btn-outline"
                  disabled={change.isPending}
                  aria-label={`Remove Lucky Friday ${dayLabel(p.next_on)}`}
                  onClick={() =>
                    run(() => removeLuckyFriday(p.id), "That Lucky Friday is removed.")
                  }
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="winners-heading">
        <h2 id="winners-heading">Winners</h2>
        {data.winners.length === 0 && <p className="staff-empty">No winners yet.</p>}
        <ul className="staff-list">
          {data.winners.map((w) => (
            <li key={w.id} className="staff-row">
              <div>
                <h3>{w.table_name}</h3>
                <p>
                  {dayLabel(w.draw_date)} {w.draw_date.slice(0, 4)} · {w.guest_name ?? "Walk-in"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

type Run = (act: () => Promise<unknown>, done: string) => void;

function Draw({
  staff,
  now,
  busy,
  onRun,
}: {
  staff: StaffData;
  now: number;
  busy: boolean;
  onRun: Run;
}) {
  const seated = new Set(
    staff.bookings.filter((b) => Date.parse(b.starts_at) <= now).map((b) => b.table_id),
  );
  // Tables staff ticked or unticked by hand; the rest follow the bookings.
  const [byHand, setByHand] = useState<Record<string, boolean>>({});
  const isIn = (id: string) => byHand[id] ?? seated.has(id);
  const chosen = staff.tables.filter((t) => isIn(t.id));
  return (
    <section className="staff-matches" aria-labelledby="draw-heading">
      <h2 id="draw-heading">Today is Lucky Friday</h2>
      <p>
        Tick every table with guests now, walk-ins too. Booked guests who have arrived are already
        ticked. There is one draw today.
      </p>
      <div className="lucky-tables">
        {staff.tables.map((t) => (
          <label key={t.id} className="staff-check">
            <input
              type="checkbox"
              checked={isIn(t.id)}
              onChange={(e) => setByHand((all) => ({ ...all, [t.id]: e.target.checked }))}
            />
            {t.name}
          </label>
        ))}
      </div>
      <button
        className="btn"
        disabled={busy || chosen.length === 0}
        onClick={() =>
          onRun(() => drawLuckyTable(chosen.map((t) => t.id)), "The lucky table is drawn.")
        }
      >
        {busy ? "Drawing…" : "Draw the lucky table"}
      </button>
    </section>
  );
}

function Plan({ today, busy, onRun }: { today: string; busy: boolean; onRun: Run }) {
  const [date, setDate] = useState("");
  const [repeats, setRepeats] = useState<"once" | "monthly">("once");
  const asLocal = (d: string) => new Date(`${d}T00:00:00`);
  return (
    <section aria-labelledby="plan-heading">
      <h2 id="plan-heading">Plan a Lucky Friday</h2>
      <p>One table wins a free meal. Only Fridays can be chosen.</p>
      <Calendar
        mode="single"
        className="lucky-calendar"
        {...(date ? { selected: asLocal(date) } : {})}
        startMonth={asLocal(today)}
        showOutsideDays={false}
        disabled={[{ before: asLocal(today) }, { dayOfWeek: [0, 1, 2, 3, 4, 6] }]}
        onSelect={(d: Date | undefined) =>
          setDate(d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "")
        }
      />
      <div className="choice-wrap" role="group" aria-label="How often">
        <button
          type="button"
          className="choice-chip"
          aria-pressed={repeats === "once"}
          onClick={() => setRepeats("once")}
        >
          Just once
        </button>
        <button
          type="button"
          className="choice-chip"
          aria-pressed={repeats === "monthly"}
          onClick={() => setRepeats("monthly")}
        >
          Every month
        </button>
      </div>
      {repeats === "monthly" && (
        <p className="field-hint">
          It repeats on the same Friday of each month, such as the second. A fifth Friday repeats on
          the last one.
        </p>
      )}
      <button
        className="btn plan-save"
        disabled={busy || !date}
        onClick={() => {
          onRun(
            () => planLuckyFriday(date, repeats),
            `Lucky Friday is planned: ${dayLabel(date)}.`,
          );
          setDate("");
        }}
      >
        {date ? `Plan ${dayLabel(date)}` : "Choose a Friday"}
      </button>
    </section>
  );
}
