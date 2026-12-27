import { useEffect, useState, type FormEvent } from "react";
import { getRouteApi, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Pencil, Plus } from "lucide-react";
import { Eyebrow } from "@/components/cafe";
import { LuckyPanel } from "@/components/pages/staff-lucky";
import { MenuPanel } from "@/components/pages/staff-menu";
import { OrdersPanel, RidersPanel, SettingsPanel } from "@/components/pages/staff-orders";
import { TablePicture } from "@/components/table-picture";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { clockLabel, dayLabel, eatParts, MAX_GUESTS } from "@/lib/booking-time";
import { staffOrdersQuery } from "@/lib/admin-data";
import {
  closeBooking,
  markRequest,
  SAVE_FAILED,
  saveTable,
  saveTurnMinutes,
  staffQuery,
  type StaffBooking,
  type StaffData,
  type StaffRequest,
  type StaffTable,
} from "@/lib/staff-data";
import { whatsappUrl } from "../../../content/rules";

const route = getRouteApi("/_authenticated/staff");
const people = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

const headings = {
  bookings: "Table bookings",
  requests: "Table bookings",
  tables: "Table bookings",
  orders: "Orders",
  menu: "Menu",
  riders: "Riders",
  lucky: "Lucky Friday",
  settings: "Till and delivery",
};

export function StaffPage() {
  const { tab = "bookings" } = route.useSearch();
  const { user } = route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isError, refetch } = useQuery(staffQuery);
  const orders = useQuery({ ...staffOrdersQuery, enabled: Boolean(data) });
  const [status, setStatus] = useState("");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  async function signOut() {
    await queryClient.cancelQueries({ queryKey: ["staff"] });
    queryClient.removeQueries({ queryKey: ["staff"] });
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["staff"] });

  const head = (
    <div className="staff-head">
      <div>
        <Eyebrow>Freehold staff</Eyebrow>
        <h1>{headings[tab]}</h1>
      </div>
      <button className="btn btn-outline" onClick={signOut}>
        <LogOut size={18} aria-hidden="true" /> Log out
      </button>
    </div>
  );
  if (data === undefined) {
    return (
      <div className="container staff">
        {head}
        {isError ? (
          <>
            <p role="alert">Bookings did not load. Please check your connection.</p>
            <button className="btn" onClick={() => refetch()}>
              Try again
            </button>
          </>
        ) : (
          <p role="status">Loading bookings…</p>
        )}
      </div>
    );
  }
  if (data === null) {
    return (
      <div className="container staff">
        {head}
        <p className="notice">
          {user.email} is not a staff email, so it cannot see bookings. Log out, then use the cafe’s
          staff email. Riders:{" "}
          <Link to="/rider" className="text-link">
            open your deliveries
          </Link>
        </p>
      </div>
    );
  }
  return (
    <div className="container staff">
      {head}
      {isError && (
        <p className="notice" role="alert">
          Not updating right now. The list below may be out of date.
        </p>
      )}
      {status && (
        <p className="notice" role="status">
          {status}
        </p>
      )}
      <Matches data={data} onDone={refresh} onStatus={setStatus} />
      <nav className="filters" aria-label="Staff sections">
        {(
          [
            ["bookings", `Bookings (${data.bookings.length})`],
            ["requests", `Requests (${data.requests.length})`],
            ["orders", orders.data ? `Orders (${orders.data.open.length})` : "Orders"],
            ["tables", "Tables"],
            ["menu", "Menu"],
            ["riders", "Riders"],
            ["lucky", "Lucky Friday"],
            ["settings", "Till and delivery"],
          ] as const
        ).map(([key, label]) => (
          <Link
            key={key}
            to="/staff"
            search={key === "bookings" ? {} : { tab: key }}
            resetScroll={false}
            className={`filter ${tab === key ? "active" : ""}`}
            aria-current={tab === key ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      {tab === "bookings" && (
        <Bookings data={data} now={now} onDone={refresh} onStatus={setStatus} />
      )}
      {tab === "requests" && <Requests data={data} onDone={refresh} onStatus={setStatus} />}
      {tab === "tables" && <Tables data={data} onDone={refresh} onStatus={setStatus} />}
      {tab === "orders" && <OrdersPanel onStatus={setStatus} />}
      {tab === "menu" && <MenuPanel onStatus={setStatus} />}
      {tab === "riders" && <RidersPanel onStatus={setStatus} />}
      {tab === "lucky" && <LuckyPanel staff={data} now={now} onStatus={setStatus} />}
      {tab === "settings" && <SettingsPanel onStatus={setStatus} />}
    </div>
  );
}
type Panel = { data: StaffData; onDone: () => Promise<unknown>; onStatus: (s: string) => void };

/* ---------- Someone waiting fits a free table ---------- */
function Matches({ data, onDone, onStatus }: Panel) {
  const pairs = data.matches.flatMap((m) => {
    const request = data.requests.find((r) => r.id === m.request_id);
    const table = data.tables.find((t) => t.id === m.table_id);
    return request && table ? [{ request, table }] : [];
  });
  if (pairs.length === 0) return null;
  return (
    <section className="staff-matches" aria-labelledby="matches-heading">
      <h2 id="matches-heading">Table free for someone waiting</h2>
      <ul className="staff-list">
        {pairs.map(({ request, table }) => (
          <li key={request.id} className="staff-row staff-row-match">
            <div>
              <h3>{table.name} is free</h3>
              <RequestLine request={request} />
            </div>
            <RequestActions request={request} table={table} onDone={onDone} onStatus={onStatus} />
          </li>
        ))}
      </ul>
    </section>
  );
}
function RequestLine({ request }: { request: StaffRequest }) {
  return (
    <p>
      <strong>{request.guest_name}</strong> · {people(request.guests)} ·{" "}
      {dayLabel(request.visit_date)}, {clockLabel(request.starts_at)}
      <br />
      <a className="text-link" href={`tel:${request.guest_phone}`}>
        {request.guest_phone}
      </a>
      {request.status === "messaged" && <span className="staff-tag">Messaged</span>}
    </p>
  );
}
function RequestActions({
  request,
  table,
  onDone,
  onStatus,
}: {
  request: StaffRequest;
  table?: StaffTable;
  onDone: Panel["onDone"];
  onStatus: Panel["onStatus"];
}) {
  const mark = useMutation({
    mutationFn: (status: "messaged" | "closed") => markRequest(request.id, status),
    onSuccess: onDone,
    onError: () => onStatus(SAVE_FAILED),
  });
  const when = `${dayLabel(request.visit_date)} at ${clockLabel(request.starts_at)}`;
  const text = table
    ? `Hello ${firstName(request.guest_name)}, a table is now free at Freehold Chicken Cafe: ${table.name}, seats ${table.seats}. You asked for ${people(request.guests)} on ${when}. Book it here: ${window.location.origin}/reserve`
    : `Hello ${firstName(request.guest_name)}, this is Freehold Chicken Cafe about your table request for ${people(request.guests)} on ${when}.`;
  return (
    <div className="staff-actions">
      <a
        className={table ? "btn" : "btn btn-outline"}
        href={whatsappUrl(request.guest_phone, text)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => mark.mutate("messaged")}
      >
        <WhatsAppIcon /> WhatsApp {firstName(request.guest_name)}
      </a>
      <button
        className="btn btn-outline"
        disabled={mark.isPending}
        onClick={() => mark.mutate("closed")}
        aria-label={`Remove ${request.guest_name}’s request`}
      >
        Remove
      </button>
    </div>
  );
}

/* ---------- Bookings ---------- */
function Bookings({ data, now, onDone, onStatus }: Panel & { now: number }) {
  const [cancelling, setCancelling] = useState<StaffBooking | null>(null);
  const tableName = (id: string) => data.tables.find((t) => t.id === id)?.name ?? "Table";
  const close = useMutation({
    mutationFn: ({ booking, status }: { booking: StaffBooking; status: "freed" | "cancelled" }) =>
      closeBooking(booking.id, status),
    onSuccess: (_, { booking, status }) =>
      onStatus(
        status === "freed"
          ? `${tableName(booking.table_id)} is free.`
          : `${booking.guest_name}’s booking is cancelled.`,
      ),
    onError: (error) =>
      onStatus(
        error.message === "already closed" ? "That booking was already closed." : SAVE_FAILED,
      ),
    onSettled: onDone,
  });
  const today = eatParts(now).date;
  const seated = data.bookings.filter((b) => Date.parse(b.starts_at) <= now);
  const later = data.bookings.filter((b) => Date.parse(b.starts_at) > now);
  const days = [...new Set(later.map((b) => b.visit_date))];
  const row = (b: StaffBooking, started: boolean) => (
    <li key={b.id} className="staff-row">
      <div>
        <h3>{tableName(b.table_id)}</h3>
        <p>
          <strong>{b.guest_name}</strong> · {people(b.guests)} ·{" "}
          {b.visit_date < today ? `${dayLabel(b.visit_date)}, ` : ""}
          {clockLabel(b.starts_at)}
          {b.until_at && ` until ${clockLabel(b.until_at)}`}
          {b.occasion && (
            <>
              <br />
              {b.occasion}
            </>
          )}
          <br />
          <a className="text-link" href={`tel:${b.guest_phone}`}>
            {b.guest_phone}
          </a>
        </p>
      </div>
      <div className="staff-actions">
        {started && (
          <button
            className="btn"
            disabled={close.isPending}
            aria-label={`Free table: ${tableName(b.table_id)}`}
            onClick={() => close.mutate({ booking: b, status: "freed" })}
          >
            Free table
          </button>
        )}
        <button
          className="btn btn-outline"
          disabled={close.isPending}
          aria-label={`Cancel ${b.guest_name}’s booking`}
          onClick={() => setCancelling(b)}
        >
          Cancel
        </button>
      </div>
    </li>
  );
  return (
    <>
      {data.bookings.length === 0 && (
        <p className="staff-empty">No bookings yet. New ones appear here by themselves.</p>
      )}
      {seated.length > 0 && (
        <section aria-labelledby="seated-heading">
          <h2 id="seated-heading">At their tables</h2>
          <ul className="staff-list">{seated.map((b) => row(b, true))}</ul>
        </section>
      )}
      {days.map((day) => (
        <section key={day} aria-label={dayLabel(day)}>
          <h2>{day === today ? "Later today" : dayLabel(day)}</h2>
          <ul className="staff-list">
            {later.filter((b) => b.visit_date === day).map((b) => row(b, false))}
          </ul>
        </section>
      ))}
      <AlertDialog
        open={cancelling !== null}
        onOpenChange={(open) => {
          if (!open) setCancelling(null);
        }}
      >
        <AlertDialogContent className="booking-dialog">
          <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
          <AlertDialogDescription>
            {cancelling &&
              `${cancelling.guest_name}, ${tableName(cancelling.table_id)}, ${dayLabel(cancelling.visit_date)} at ${clockLabel(cancelling.starts_at)}. The table becomes free for others. The guest is not told automatically.`}
          </AlertDialogDescription>
          <div className="booking-actions">
            <AlertDialogAction
              className="btn"
              onClick={() =>
                cancelling && close.mutate({ booking: cancelling, status: "cancelled" })
              }
            >
              Cancel booking
            </AlertDialogAction>
            <AlertDialogCancel className="btn btn-outline">Keep booking</AlertDialogCancel>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ---------- Requests ---------- */
function Requests({ data, onDone, onStatus }: Panel) {
  if (data.requests.length === 0) {
    return <p className="staff-empty">Nobody is waiting for a table.</p>;
  }
  return (
    <section aria-labelledby="requests-heading">
      <h2 id="requests-heading">Waiting list, first come first</h2>
      <ul className="staff-list">
        {data.requests.map((r) => (
          <li key={r.id} className="staff-row">
            <div>
              <RequestLine request={r} />
            </div>
            <RequestActions request={r} onDone={onDone} onStatus={onStatus} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Tables and the free-time estimate ---------- */
function Tables({ data, onDone, onStatus }: Panel) {
  const [editing, setEditing] = useState<StaffTable | "new" | null>(null);
  const [minutes, setMinutes] = useState(String(data.turnMinutes));
  const saveMinutes = useMutation({
    mutationFn: () => saveTurnMinutes(Number(minutes)),
    onSuccess: () => {
      onStatus("The estimate is saved.");
      return onDone();
    },
    onError: () => onStatus(SAVE_FAILED),
  });
  return (
    <>
      <section aria-labelledby="tables-heading">
        <div className="staff-head">
          <h2 id="tables-heading">Your tables</h2>
          <button className="btn" onClick={() => setEditing("new")}>
            <Plus size={18} aria-hidden="true" /> Add table
          </button>
        </div>
        <ul className="table-grid">
          {data.tables.map((t) => (
            <li key={t.id} className="table-card">
              <TablePicture name={t.name} seats={t.seats} photoUrl={t.photoUrl} />
              <div className="table-card-body">
                <div>
                  <h3>{t.name}</h3>
                  <p>{[t.location, `seats ${t.seats}`].filter(Boolean).join(" · ")}</p>
                  {!t.is_active && <p className="table-until">Hidden from customers</p>}
                </div>
                <button
                  className="choice-chip"
                  aria-label={`Edit ${t.name}`}
                  onClick={() => setEditing(t)}
                >
                  <Pencil size={16} aria-hidden="true" /> Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="estimate-heading">
        <h2 id="estimate-heading">How long guests usually stay</h2>
        <p>When every table is booked, customers see a time based on this.</p>
        <form
          className="staff-estimate"
          onSubmit={(e) => {
            e.preventDefault();
            saveMinutes.mutate();
          }}
        >
          <label>
            Minutes
            <input
              type="number"
              inputMode="numeric"
              min={15}
              max={480}
              required
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <button className="btn" disabled={saveMinutes.isPending}>
            Save
          </button>
        </form>
      </section>
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="booking-dialog">
          <DialogTitle>{editing === "new" ? "Add a table" : "Edit table"}</DialogTitle>
          <DialogDescription>Customers see this when they choose a table.</DialogDescription>
          {editing && (
            <TableForm
              table={editing === "new" ? null : editing}
              onSaved={(name) => {
                setEditing(null);
                onStatus(`${name} is saved.`);
                return onDone();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
function TableForm({
  table,
  onSaved,
}: {
  table: StaffTable | null;
  onSaved: (name: string) => Promise<unknown>;
}) {
  const [photo, setPhoto] = useState<File | "keep" | "remove">("keep");
  const [preview, setPreview] = useState(table?.photoUrl ?? null);
  useEffect(() => {
    if (!(photo instanceof File)) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  const save = useMutation({
    mutationFn: saveTable,
    onSuccess: (_, input) => onSaved(input.name),
  });
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    save.mutate({
      id: table?.id ?? null,
      name: String(form.get("name")).trim(),
      location: String(form.get("location")).trim(),
      seats: Number(form.get("seats")),
      is_active: form.get("active") === "on",
      oldPhoto: table?.photo_path ?? null,
      photo,
    });
  };
  return (
    <form className="booking-form" onSubmit={submit}>
      <label>
        Table name
        <input
          name="name"
          required
          maxLength={60}
          pattern=".*\S.*"
          defaultValue={table?.name ?? ""}
        />
      </label>
      <label>
        Location
        <input
          name="location"
          maxLength={80}
          placeholder="Front corner, outdoor…"
          defaultValue={table?.location ?? ""}
        />
      </label>
      <label>
        Seats
        <input
          name="seats"
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_GUESTS}
          required
          defaultValue={table?.seats ?? 4}
        />
      </label>
      <label>
        Photo (optional)
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPhoto(file);
          }}
        />
      </label>
      {preview && (
        <div className="staff-photo">
          <img className="table-picture" src={preview} alt="The table photo customers will see" />
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setPhoto("remove");
              setPreview(null);
            }}
          >
            Remove photo
          </button>
        </div>
      )}
      <label className="staff-check">
        <input name="active" type="checkbox" defaultChecked={table?.is_active ?? true} />
        Customers can book this table
      </label>
      {save.isError && (
        <p role="alert" className="error-text">
          {SAVE_FAILED}
        </p>
      )}
      <button className="btn" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save table"}
      </button>
    </form>
  );
}
