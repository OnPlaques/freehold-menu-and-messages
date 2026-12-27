import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { Eyebrow } from "@/components/cafe";
import { TablePicture } from "@/components/table-picture";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookTable, requestTable } from "@/lib/bookings.functions";
import { bookingHoursQuery, tablesQuery, type OfferedTable } from "@/lib/booking-queries";
import type { BookedTable, BookingInput, Refusal, RequestInput } from "@/lib/booking-schema";
import {
  addDays,
  arrivalTimes,
  clockLabel,
  dayLabel,
  eatParts,
  firstBookableDate,
  MAX_DAYS_AHEAD,
  MAX_GUESTS,
  startsAtIso,
  timeLabel,
  type BookingHours,
} from "@/lib/booking-time";
import { openWhatsApp } from "@/lib/whatsapp";
import { validKenyanPhone } from "../../../content/rules";

const route = getRouteApi("/reserve");
const OCCASIONS = ["Just a meal", "Birthday", "Anniversary", "Meeting", "Other"];
const SAVED = "freehold-booking";

type Visit = { guests: number; date: string; time: string; startsAt: string };
type Confirmation = {
  booking: BookedTable;
  guests: number;
  name: string;
  phone: string;
  occasion: string;
};

const people = (n: number) => `${n}\u00a0${n === 1 ? "guest" : "guests"}`;
const refusalText: Record<Refusal, string> = {
  past: "That arrival time has passed. Please choose a later one.",
  closed: "The cafe is closed at that time. Please choose another.",
  too_far: `Tables can be booked up to ${MAX_DAYS_AHEAD} days ahead.`,
};

export function ReservationPage() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const queryClient = useQueryClient();
  const { data: hours } = useSuspenseQuery(bookingHoursQuery);
  const [now, setNow] = useState(hours.now);
  const [notice, setNotice] = useState("");
  const [confirmed, setConfirmed] = useState<Confirmation | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    // Phones often reload the page after WhatsApp opens; keep the confirmation on screen.
    try {
      const saved = JSON.parse(sessionStorage.getItem(SAVED) ?? "null") as Confirmation | null;
      if (saved && Date.parse(saved.booking.starts_at) > Date.now() - 2 * 3_600_000) {
        setConfirmed(saved);
      }
    } catch {
      // Storage is off or unreadable: carry on with a fresh form.
    }
    return () => clearInterval(timer);
  }, []);

  const { guests, date, time } = search;
  const visit: Visit | null =
    guests !== undefined && guests >= 1 && guests <= MAX_GUESTS && date && time
      ? { guests, date, time, startsAt: startsAtIso(date, time) }
      : null;
  const step = confirmed ? "confirmed" : visit && search.step ? search.step : "when";

  // Each step starts at its own heading, for thumbs and for screen readers.
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo(0, 0);
    page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const backToWhen = (message: string) => {
    setNotice(message);
    navigate({ search: visit ? { guests: visit.guests, date: visit.date, time: visit.time } : {} });
  };
  const backToTables = (message: string) => {
    if (!visit) return;
    setNotice(message);
    queryClient.invalidateQueries({ queryKey: ["tables"] });
    navigate({
      search: { guests: visit.guests, date: visit.date, time: visit.time, step: "table" },
    });
  };

  return (
    <div className="container" ref={page}>
      {step === "confirmed" && confirmed ? (
        <Confirmed
          {...confirmed}
          onAnother={() => {
            sessionStorage.removeItem(SAVED);
            setConfirmed(null);
            setNotice("");
            navigate({ search: {} });
          }}
        />
      ) : step === "when" || !visit ? (
        <WhenStep
          key={`${guests}-${date}-${time}`}
          hours={hours}
          now={now}
          initial={{ guests, date, time }}
          notice={notice}
          onNext={(next) => {
            setNotice("");
            queryClient.invalidateQueries({ queryKey: ["tables"] });
            navigate({ search: { ...next, step: "table" } });
          }}
        />
      ) : step === "table" ? (
        <TableStep
          visit={visit}
          notice={notice}
          person={{ name, setName, phone, setPhone }}
          onRefused={backToWhen}
          onFree={() => backToTables("Good news: a table has just come free.")}
          onNext={(table) => {
            setNotice("");
            navigate({ search: (prev) => ({ ...prev, step: "details", table: table.id }) });
          }}
        />
      ) : (
        <DetailsStep
          visit={visit}
          tableId={search.table ?? ""}
          person={{ name, setName, phone, setPhone }}
          onRefused={backToWhen}
          onTaken={() => backToTables("That table has just been booked. Please choose another.")}
          onBooked={(result) => {
            try {
              sessionStorage.setItem(SAVED, JSON.stringify(result));
            } catch {
              // The booking is saved either way.
            }
            queryClient.invalidateQueries({ queryKey: ["tables"] });
            setConfirmed(result);
          }}
        />
      )}
    </div>
  );
}

function Band({ children }: { children: ReactNode }) {
  return (
    <div className="page-intro booking-band">
      <div className="booking">{children}</div>
    </div>
  );
}
function Notice({ children }: { children: ReactNode }) {
  return children ? (
    <p className="notice" role="status">
      {children}
    </p>
  ) : null;
}
function StepLine({ step, visit }: { step: number; visit: Visit }) {
  return (
    <div className="booking-step">
      <Link
        to="/reserve"
        search={{ guests: visit.guests, date: visit.date, time: visit.time }}
        className="booking-back"
        aria-label="Change guests, date or time"
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </Link>
      <span className="eyebrow">
        Step {step} of 3 · {dayLabel(visit.date)} · {timeLabel(visit.time)} · {people(visit.guests)}
      </span>
    </div>
  );
}

/* ---------- 1. Guests, date and arrival time ---------- */
function WhenStep({
  hours,
  now,
  initial,
  notice,
  onNext,
}: {
  hours: BookingHours;
  now: number;
  initial: { guests: number | undefined; date: string | undefined; time: string | undefined };
  notice: string;
  onNext: (visit: { guests: number; date: string; time: string }) => void;
}) {
  const first = firstBookableDate(hours, now);
  const last = addDays(eatParts(now).date, MAX_DAYS_AHEAD);
  const [guests, setGuests] = useState(Math.min(MAX_GUESTS, Math.max(1, initial.guests ?? 2)));
  const [pickedDate, setPickedDate] = useState(initial.date ?? first);
  const [pickedTime, setPickedTime] = useState(initial.time ?? "18:00");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const date = pickedDate < first || pickedDate > last ? first : pickedDate;
  const times = arrivalTimes(hours, date, now);
  const time = times.includes(pickedTime) ? pickedTime : (times[0] ?? "");
  const quickDates = [0, 1, 2].map((n) => addDays(first, n));
  const otherDate = !quickDates.includes(date);
  const asLocal = (d: string) => new Date(`${d}T00:00:00`);

  return (
    <>
      <Band>
        <Eyebrow>Freehold Chicken Cafe</Eyebrow>
        <h1 tabIndex={-1}>Reserve your table</h1>
        <p>Step 1 of 3 · When are you coming?</p>
      </Band>
      <form
        className="booking booking-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (time) onNext({ guests, date, time });
        }}
      >
        <Notice>{notice}</Notice>
        <fieldset>
          <legend>Guests</legend>
          <div className="choice-row choice-row-5">
            {[1, 2, 3, 4].map((n) => (
              <button
                type="button"
                key={n}
                className="choice-chip"
                aria-pressed={guests === n}
                aria-label={people(n)}
                onClick={() => setGuests(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="choice-chip"
              aria-pressed={guests >= 5}
              aria-label="5 or more guests"
              onClick={() => setGuests((n) => Math.max(5, n))}
            >
              5+
            </button>
          </div>
          {guests >= 5 && (
            <div className="guest-stepper">
              <button
                type="button"
                className="add-btn"
                aria-label="One guest fewer"
                onClick={() => setGuests((n) => n - 1)}
              >
                <Minus size={18} />
              </button>
              <output>{people(guests)}</output>
              <button
                type="button"
                className="add-btn"
                aria-label="One guest more"
                disabled={guests >= MAX_GUESTS}
                onClick={() => setGuests((n) => n + 1)}
              >
                <Plus size={18} />
              </button>
            </div>
          )}
        </fieldset>
        <fieldset>
          <legend>Date</legend>
          <div className="choice-row choice-row-4">
            {quickDates.map((d) => {
              const [day, ...rest] = dayLabel(d).split(" ");
              return (
                <button
                  type="button"
                  key={d}
                  className="choice-chip"
                  aria-pressed={date === d}
                  onClick={() => setPickedDate(d)}
                >
                  {day} <span>{rest.join(" ")}</span>
                </button>
              );
            })}
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="choice-chip"
                  aria-pressed={otherDate}
                  aria-label={otherDate ? `${dayLabel(date)}, choose another date` : "More dates"}
                >
                  {otherDate ? dayLabel(date).split(" ")[0] : "More"}{" "}
                  <span>{otherDate ? dayLabel(date).split(" ").slice(1).join(" ") : "dates"}</span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="booking-calendar" align="end">
                <Calendar
                  mode="single"
                  selected={asLocal(date)}
                  defaultMonth={asLocal(date)}
                  startMonth={asLocal(first)}
                  endMonth={asLocal(last)}
                  showOutsideDays={false}
                  disabled={{ before: asLocal(first), after: asLocal(last) }}
                  onSelect={(d) => {
                    if (d) {
                      const pad = (n: number) => String(n).padStart(2, "0");
                      setPickedDate(
                        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
                      );
                    }
                    setCalendarOpen(false);
                  }}
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
        </fieldset>
        <div>
          <span className="field-label" id="arrival-label">
            Arrival time
          </span>
          <Select value={time} onValueChange={setPickedTime}>
            <SelectTrigger className="time-picker" aria-labelledby="arrival-label arrival-value">
              <span id="arrival-value">
                <SelectValue>{timeLabel(time)}</SelectValue>
              </span>
            </SelectTrigger>
            <SelectContent className="time-list">
              {times.map((t) => (
                <SelectItem key={t} value={t}>
                  {timeLabel(t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="field-hint">
            Any time from {timeLabel(hours.opensAt)} to {timeLabel(hours.lastArrival)} (East Africa
            Time)
          </p>
        </div>
        <div className="booking-cta">
          <button className="btn">See free tables</button>
        </div>
      </form>
    </>
  );
}

/* ---------- 2. Choose a table ---------- */
type Person = {
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
};

function TableStep({
  visit,
  notice,
  person,
  onRefused,
  onFree,
  onNext,
}: {
  visit: Visit;
  notice: string;
  person: Person;
  onRefused: (message: string) => void;
  onFree: () => void;
  onNext: (table: OfferedTable) => void;
}) {
  const { data, isError, refetch } = useQuery(tablesQuery(visit.startsAt, visit.guests));
  const [picked, setPicked] = useState("");

  if (isError && !data) {
    return (
      <div className="booking booking-body">
        <StepLine step={2} visit={visit} />
        <h1 tabIndex={-1}>Tables did not load</h1>
        <p>Please check your connection and try again.</p>
        <button className="btn" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="booking booking-wide booking-body" aria-busy="true">
        <StepLine step={2} visit={visit} />
        <h1 tabIndex={-1}>Choose your table</h1>
        <p role="status">Checking which tables are free…</p>
      </div>
    );
  }
  if (data.problem) {
    return (
      <div className="booking booking-body">
        <StepLine step={2} visit={visit} />
        <h1 tabIndex={-1}>Choose another time</h1>
        <p>{refusalText[data.problem as Refusal]}</p>
        <Link
          to="/reserve"
          search={{ guests: visit.guests, date: visit.date, time: visit.time }}
          className="btn"
        >
          Change time
        </Link>
      </div>
    );
  }
  const free = data.tables.filter((t) => t.isFree);
  if (free.length === 0) {
    return (
      <WaitingList
        visit={visit}
        nextFreeAt={data.nextFreeAt}
        tooMany={data.tables.length === 0}
        person={person}
        onRefused={onRefused}
        onFree={onFree}
      />
    );
  }
  const chosen = free.find((t) => t.id === picked);
  return (
    <div className="booking booking-wide booking-body">
      <StepLine step={2} visit={visit} />
      <h1 tabIndex={-1}>Choose your table</h1>
      <Notice>{notice}</Notice>
      <ul className="table-grid">
        {data.tables.map((t) =>
          t.isFree ? (
            <li key={t.id} className="table-card" data-chosen={chosen?.id === t.id || undefined}>
              <TablePicture name={t.name} seats={t.seats} photoUrl={t.photoUrl} />
              <div className="table-card-body">
                <div>
                  <h2>{t.name}</h2>
                  <p>{[t.location, `seats ${t.seats}`].filter(Boolean).join(" · ")}</p>
                  {t.untilAt && <p className="table-until">Yours until {clockLabel(t.untilAt)}</p>}
                </div>
                <button
                  className="choice-chip"
                  aria-pressed={chosen?.id === t.id}
                  aria-label={`${chosen?.id === t.id ? "Selected" : "Choose"} ${t.name}`}
                  onClick={() => setPicked(t.id)}
                >
                  {chosen?.id === t.id ? "Selected" : "Choose"}
                </button>
              </div>
            </li>
          ) : (
            <li key={t.id} className="table-card table-card-booked">
              <div>
                <h2>{t.name}</h2>
                <p>{[t.location, `seats ${t.seats}`].filter(Boolean).join(" · ")}</p>
              </div>
              <strong>Booked</strong>
            </li>
          ),
        )}
      </ul>
      <div className="booking-cta">
        <button className="btn" disabled={!chosen} onClick={() => chosen && onNext(chosen)}>
          {chosen ? `Continue with ${chosen.name}` : "Choose a table to continue"}
        </button>
      </div>
    </div>
  );
}

function PersonFields({ name, setName, phone, setPhone }: Person) {
  return (
    <>
      <label>
        Your name
        <input
          name="name"
          required
          maxLength={80}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Phone number (WhatsApp)
        <input
          name="phone"
          required
          type="tel"
          maxLength={20}
          autoComplete="tel"
          placeholder="07… / 01… / +254…"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </label>
      <input
        className="form-extra"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
    </>
  );
}
const PHONE_ERROR = "Please enter a valid Kenyan phone number: 07…, 01… or +254….";
const SAVE_ERROR = "That did not go through. Please check your connection and try again.";

function WaitingList({
  visit,
  nextFreeAt,
  tooMany,
  person,
  onRefused,
  onFree,
}: {
  visit: Visit;
  nextFreeAt: string | null;
  tooMany: boolean;
  person: Person;
  onRefused: (message: string) => void;
  onFree: () => void;
}) {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const send = useServerFn(requestTable);
  const request = useMutation({
    mutationFn: (data: RequestInput) => send({ data }),
    onSuccess: ({ status }) => {
      if (status === "waiting") setSent(true);
      else if (status === "free") onFree();
      else onRefused(refusalText[status]);
    },
    onError: () => setError(SAVE_ERROR),
  });
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!sent) return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [sent]);

  if (sent) {
    return (
      <div className="booking booking-body" key="sent">
        <h1 tabIndex={-1} ref={heading}>
          You are on the waiting list
        </h1>
        <p className="booking-lead">
          We’ll message you on WhatsApp at {person.phone} when a table is free for{" "}
          {people(visit.guests)} on {dayLabel(visit.date)} at {timeLabel(visit.time)}.
        </p>
        <Link to="/menu" className="btn btn-outline">
          See the menu
        </Link>
      </div>
    );
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validKenyanPhone(person.phone)) return setError(PHONE_ERROR);
    setError("");
    request.mutate({
      startsAt: visit.startsAt,
      guests: visit.guests,
      name: person.name,
      phone: person.phone,
      website: String(new FormData(e.currentTarget).get("website") ?? ""),
    });
  };
  return (
    <div className="booking booking-body">
      <StepLine step={2} visit={visit} />
      <h1 tabIndex={-1}>
        {tooMany ? `No single table seats ${visit.guests}` : "All tables are booked"}
      </h1>
      <p className="booking-lead">
        {tooMany
          ? "Send a table request and we’ll message you about your group."
          : nextFreeAt
            ? `Next table expected free around ${clockLabel(nextFreeAt)}`
            : "We’ll message you when a table is free"}
      </p>
      <form className="form-panel booking-form" onSubmit={submit}>
        <h2>Request a table</h2>
        <PersonFields {...person} />
        {error && (
          <p role="alert" className="error-text">
            {error}
          </p>
        )}
        <button className="btn" disabled={request.isPending}>
          {request.isPending ? "Sending…" : "Send table request"}
        </button>
      </form>
    </div>
  );
}

/* ---------- 3. Name, phone and occasion ---------- */
function DetailsStep({
  visit,
  tableId,
  person,
  onRefused,
  onTaken,
  onBooked,
}: {
  visit: Visit;
  tableId: string;
  person: Person;
  onRefused: (message: string) => void;
  onTaken: () => void;
  onBooked: (result: Confirmation) => void;
}) {
  const { data, isError, refetch } = useQuery(tablesQuery(visit.startsAt, visit.guests));
  const [occasion, setOccasion] = useState("Just a meal");
  const [other, setOther] = useState("");
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  // One key per attempt at the same table and time, so a retry never books twice.
  const attempt = useRef({ about: "", key: "" });
  const send = useServerFn(bookTable);
  const book = useMutation({
    mutationFn: (data: BookingInput) => send({ data }),
    onSuccess: async (result, sent) => {
      if (result.status === "booked") {
        onBooked({
          booking: result,
          guests: visit.guests,
          name: person.name.trim(),
          phone: person.phone,
          occasion: sent.occasion,
        });
      } else if (result.status === "taken") onTaken();
      else if (result.status === "changed") {
        await refetch();
        setChanged(true);
      } else onRefused(refusalText[result.status]);
    },
    onError: () => setError(SAVE_ERROR),
  });
  const table = data?.tables.find((t) => t.id === tableId);

  if (!table?.isFree && !book.isPending) {
    return (
      <div className="booking booking-body">
        <StepLine step={3} visit={visit} />
        <h1 tabIndex={-1}>Your details</h1>
        {data || isError ? (
          <>
            <p>{isError ? SAVE_ERROR : "That table is no longer free."}</p>
            <button className="btn" onClick={() => (isError ? refetch() : onTaken())}>
              {isError ? "Try again" : "See free tables"}
            </button>
          </>
        ) : (
          <p role="status">Checking your table…</p>
        )}
      </div>
    );
  }
  if (!table) return null;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validKenyanPhone(person.phone)) return setError(PHONE_ERROR);
    setError("");
    setChanged(false);
    const about = `${tableId} ${visit.startsAt} ${visit.guests}`;
    if (attempt.current.about !== about) {
      attempt.current = { about, key: crypto.randomUUID() };
    }
    book.mutate({
      submissionKey: attempt.current.key,
      tableId,
      startsAt: visit.startsAt,
      guests: visit.guests,
      name: person.name,
      phone: person.phone,
      occasion: occasion === "Just a meal" ? "" : occasion === "Other" ? other : occasion,
      expectedUntil: table.untilAt,
      website: String(new FormData(e.currentTarget).get("website") ?? ""),
    });
  };
  return (
    <form className="booking booking-body booking-form" onSubmit={submit}>
      <div>
        <StepLine step={3} visit={visit} />
        <h1 tabIndex={-1}>Your details</h1>
      </div>
      <div className="table-summary">
        <div>
          <h2>{table.name}</h2>
          <p>{[table.location, `seats ${table.seats}`].filter(Boolean).join(" · ")}</p>
          {table.untilAt && <p className="table-until">Yours until {clockLabel(table.untilAt)}</p>}
        </div>
        <Link
          to="/reserve"
          search={{ guests: visit.guests, date: visit.date, time: visit.time, step: "table" }}
          className="text-link"
        >
          Change
        </Link>
      </div>
      {changed && (
        <Notice>
          The time you can keep this table has just changed. Please check it above, then book again.
        </Notice>
      )}
      <PersonFields {...person} />
      <fieldset>
        <legend>Occasion (optional)</legend>
        <div className="choice-wrap">
          {OCCASIONS.map((o) => (
            <button
              type="button"
              key={o}
              className="choice-chip"
              aria-pressed={occasion === o}
              onClick={() => setOccasion(o)}
            >
              {o}
            </button>
          ))}
        </div>
        {occasion === "Other" && (
          <input
            className="occasion-other"
            aria-label="Your occasion"
            placeholder="Tell us in a few words"
            maxLength={80}
            value={other}
            onChange={(e) => setOther(e.target.value)}
          />
        )}
      </fieldset>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      <div className="booking-cta">
        <button className="btn" disabled={book.isPending}>
          {book.isPending ? "Booking…" : `Book ${table.name}`}
        </button>
      </div>
    </form>
  );
}

/* ---------- 4. Confirmation ---------- */
function Confirmed({
  booking,
  guests,
  name,
  phone,
  occasion,
  onAnother,
}: Confirmation & { onAnother: () => void }) {
  const date = dayLabel(eatParts(booking.starts_at).date);
  const time = clockLabel(booking.starts_at);
  const place = `${booking.table_name}${booking.location ? ` (${booking.location})` : ""}`;
  const until = booking.until_at ? clockLabel(booking.until_at) : "";
  const message = [
    "Hello Freehold Chicken Cafe, I have booked a table.",
    `Table: ${place}`,
    `When: ${date}, ${time}`,
    ...(until ? [`Until: ${until}`] : []),
    `Guests: ${guests}`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    ...(occasion ? [`Occasion: ${occasion}`] : []),
  ].join("\n");
  return (
    <>
      <Band>
        <Eyebrow>Thank you, {name}</Eyebrow>
        <h1 tabIndex={-1}>Your table is booked</h1>
        <p>We look forward to welcoming you.</p>
      </Band>
      <div className="booking booking-body">
        <div className="form-panel booking-ticket">
          <p className="booking-ticket-time">{time}</p>
          <dl>
            <div>
              <dt>Date</dt>
              <dd>{date}</dd>
            </div>
            <div>
              <dt>Guests</dt>
              <dd>{guests}</dd>
            </div>
            <div>
              <dt>Table</dt>
              <dd>{booking.table_name}</dd>
            </div>
            {booking.location && (
              <div>
                <dt>Location</dt>
                <dd>{booking.location}</dd>
              </div>
            )}
          </dl>
          {until && <p className="table-until">Yours until {until}</p>}
        </div>
        <div className="booking-actions">
          <button className="btn" onClick={() => openWhatsApp(message)}>
            <WhatsAppIcon /> Send to WhatsApp
          </button>
          <button className="btn btn-outline" onClick={onAnother}>
            Book another table
          </button>
        </div>
      </div>
    </>
  );
}
