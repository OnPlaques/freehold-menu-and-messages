import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { ConfirmDialog, type Question } from "@/components/confirm-dialog";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  orderSteps,
  placeLinks,
  ridersQuery,
  saveRider,
  saveSettings,
  settingsQuery,
  staffOrdersQuery,
  type Rider,
  type StaffOrder,
} from "@/lib/admin-data";
import { clockLabel, dayLabel, eatParts } from "@/lib/booking-time";
import { SAVE_FAILED } from "@/lib/staff-data";
import { deliveryFee } from "../../../content/delivery";
import {
  internationalPhone,
  priceLabel,
  validKenyanPhone,
  whatsappUrl,
} from "../../../content/rules";

type Panel = { onStatus: (s: string) => void };
export function Loading({ failed, what }: { failed: boolean; what: string }) {
  return (
    <p className="staff-empty" role={failed ? "alert" : "status"}>
      {failed ? `${what} did not load. Please check your connection.` : `Loading ${what}…`}
    </p>
  );
}

/* ---------- Orders ---------- */
const payment = (o: StaffOrder) =>
  [...o.order_payments].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
const checking = (o: StaffOrder) => o.status === "new" && payment(o)?.status === "submitted";

export function OrdersPanel({ onStatus }: Panel) {
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(staffOrdersQuery);
  const { data: riders = [] } = useQuery(ridersQuery);
  const [question, setQuestion] = useState<Question | null>(null);
  const step = useMutation({
    mutationFn: ({ act }: { act: () => Promise<unknown>; done: string }) => act(),
    onSuccess: (_, { done }) => onStatus(done),
    onError: (error) =>
      onStatus(
        error.message === "order changed"
          ? "That order has just changed, so nothing was saved. Please check it again."
          : SAVE_FAILED,
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["staff", "orders"] }),
  });
  if (!data) return <Loading failed={isError} what="Orders" />;

  const card = (o: StaffOrder) => (
    <OrderCard
      key={o.id}
      order={o}
      riders={riders}
      busy={step.isPending}
      onAsk={setQuestion}
      onStep={(act, done) => step.mutate({ act, done })}
    />
  );
  const groups: [string, StaffOrder[]][] = [
    ["Check these payments", data.open.filter(checking)],
    ["Waiting for payment", data.open.filter((o) => o.status === "new" && !checking(o))],
    ["Paid", data.open.filter((o) => o.status === "paid")],
    ["With riders", data.open.filter((o) => o.status === "assigned")],
    ["Finished lately", data.finished],
  ];
  return (
    <>
      {data.open.length === 0 && (
        <p className="staff-empty">No open orders. New ones appear here by themselves.</p>
      )}
      {groups.map(([title, orders]) =>
        orders.length ? (
          <section key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul className="staff-list">{orders.map(card)}</ul>
          </section>
        ) : null,
      )}
      <ConfirmDialog question={question} onClose={() => setQuestion(null)} />
    </>
  );
}

function OrderCard({
  order: o,
  riders,
  busy,
  onAsk,
  onStep,
}: {
  order: StaffOrder;
  riders: Rider[];
  busy: boolean;
  onAsk: (q: Question) => void;
  onStep: (act: () => Promise<unknown>, done: string) => void;
}) {
  const [riderId, setRiderId] = useState(o.rider_id ?? "");
  const delivery = o.fulfilment === "delivery";
  const paid = payment(o);
  const name = `Order ${o.order_number}`;
  const placed = eatParts(o.created_at).date;
  const links = delivery ? placeLinks(o) : null;
  const available = riders.filter((r) => r.is_active);
  const open = ["new", "paid", "assigned"].includes(o.status);
  const rider = riders.find((r) => r.id === o.rider_id);
  return (
    <li className={`staff-row order-card ${checking(o) ? "staff-row-match" : ""}`}>
      <div>
        <h3>
          {name} · {delivery ? "Delivery" : "Takeaway"}
          {o.status === "cancelled" && <span className="staff-tag">Cancelled</span>}
        </h3>
        <p>
          <strong>{o.customer_name}</strong> · {dayLabel(placed)}, {clockLabel(o.created_at)}
          <br />
          <a className="text-link" href={`tel:${o.customer_phone}`}>
            {o.customer_phone}
          </a>
        </p>
        <ul className="order-lines">
          {o.order_items.map((i) => (
            <li key={i.id}>
              {i.quantity} × {i.name}
            </li>
          ))}
        </ul>
        <p>
          Food {priceLabel(o.food_total)}
          {delivery &&
            ` · Delivery ${o.delivery_fee === null ? "fee not set" : priceLabel(o.delivery_fee)}`}
          <br />
          <strong>Total {o.total === null ? "needs the delivery fee" : priceLabel(o.total)}</strong>
        </p>
        {o.instructions && <p>Note: {o.instructions}</p>}
        {links && (
          <p>
            {[o.address, o.area].filter(Boolean).join(", ") || "Shared location"}
            {o.distance_km !== null && ` · about ${o.distance_km} km`}
            <br />
            <a className="text-link" href={links.map} target="_blank" rel="noopener noreferrer">
              {links.exact ? "See location" : "Find address"}
            </a>{" "}
            <a
              className="text-link"
              href={links.directions}
              target="_blank"
              rel="noopener noreferrer"
            >
              Directions
            </a>
          </p>
        )}
        {paid && (
          <p>
            M-Pesa code <strong>{paid.mpesa_code}</strong>
            {paid.status === "rejected" && " (not found)"}
          </p>
        )}
        {rider && (
          <p>
            Rider: <strong>{rider.name}</strong>
          </p>
        )}
      </div>
      {open && (
        <div className="staff-actions">
          {delivery && o.status === "new" && !checking(o) && (
            <form
              className="staff-inline"
              onSubmit={(e) => {
                e.preventDefault();
                const fee = Number(new FormData(e.currentTarget).get("fee"));
                onStep(() => orderSteps.fee(o.id, fee), `${name}: the delivery fee is saved.`);
              }}
            >
              <label>
                Delivery fee (KSh)
                <input
                  name="fee"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000}
                  required
                  defaultValue={o.delivery_fee ?? ""}
                />
              </label>
              <button className="btn btn-outline" disabled={busy}>
                Save fee
              </button>
            </form>
          )}
          {checking(o) && (
            <>
              <button
                className="btn"
                disabled={busy}
                onClick={() =>
                  onAsk({
                    title: "Confirm this payment?",
                    text: `Check that your M-Pesa shows ${priceLabel(o.total)} with code ${paid?.mpesa_code}.`,
                    yes: "Confirm payment",
                    act: () =>
                      onStep(() => orderSteps.confirm(o.id), `${name}: payment confirmed.`),
                  })
                }
              >
                Confirm payment
              </button>
              <button
                className="btn btn-outline"
                disabled={busy}
                onClick={() =>
                  onStep(
                    () => orderSteps.reject(o.id),
                    `${name}: the customer is asked to check the code.`,
                  )
                }
              >
                Code not found
              </button>
            </>
          )}
          {o.status === "new" && !checking(o) && o.total !== null && (
            <button
              className="btn btn-outline"
              disabled={busy}
              onClick={() =>
                onAsk({
                  title: "Mark this order as paid?",
                  text: `The customer has not sent a code. Only continue if the cafe already has ${priceLabel(o.total)}.`,
                  yes: "Mark as paid",
                  act: () => onStep(() => orderSteps.confirm(o.id), `${name}: marked as paid.`),
                })
              }
            >
              Mark as paid
            </button>
          )}
          {delivery && (o.status === "paid" || o.status === "assigned") && (
            <form
              className="staff-inline"
              onSubmit={(e) => {
                e.preventDefault();
                const chosen = available.find((r) => r.id === riderId);
                if (!chosen) return;
                onStep(
                  () => orderSteps.assign(o.id, chosen.id),
                  `${name} is given to ${chosen.name}.`,
                );
              }}
            >
              {available.length ? (
                <>
                  <Select value={riderId} onValueChange={setRiderId}>
                    <SelectTrigger className="rider-picker" aria-label={`Rider for ${name}`}>
                      <SelectValue placeholder="Choose a rider" />
                    </SelectTrigger>
                    <SelectContent className="time-list">
                      {available.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <button
                    className={o.status === "paid" ? "btn" : "btn btn-outline"}
                    disabled={busy || !riderId || riderId === o.rider_id}
                  >
                    {o.status === "paid" ? "Assign rider" : "Change rider"}
                  </button>
                </>
              ) : (
                <p>Add a rider in the Riders tab to assign this order.</p>
              )}
            </form>
          )}
          {(o.status === "paid" || o.status === "assigned") && (
            <button
              className={delivery ? "btn btn-outline" : "btn"}
              disabled={busy}
              onClick={() =>
                onStep(
                  () => orderSteps.finish(o.id),
                  `${name} is ${delivery ? "delivered" : "collected"}.`,
                )
              }
            >
              {delivery ? "Mark delivered" : "Mark collected"}
            </button>
          )}
          <a
            className="btn btn-outline"
            href={whatsappUrl(
              o.customer_phone,
              `Hello ${o.customer_name}, this is Freehold Chicken Cafe about your order ${o.order_number}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon /> WhatsApp
          </a>
          <button
            className="btn btn-outline"
            disabled={busy}
            aria-label={`Cancel ${name}`}
            onClick={() =>
              onAsk({
                title: `Cancel order ${o.order_number}?`,
                text: `${o.customer_name}’s order will be closed. ${
                  o.paid_at || paid?.status === "submitted"
                    ? "They may have paid: any refund is done by the cafe, not this website."
                    : "The customer is not messaged automatically."
                }`,
                yes: "Cancel order",
                act: () => onStep(() => orderSteps.cancel(o.id), `${name} is cancelled.`),
              })
            }
          >
            Cancel
          </button>
        </div>
      )}
    </li>
  );
}

/* ---------- Riders ---------- */
export function RidersPanel({ onStatus }: Panel) {
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(ridersQuery);
  const [editing, setEditing] = useState<Rider | "new" | null>(null);
  if (!data) return <Loading failed={isError} what="Riders" />;
  return (
    <section aria-labelledby="riders-heading">
      <div className="staff-head">
        <h2 id="riders-heading">Your riders</h2>
        <button className="btn" onClick={() => setEditing("new")}>
          <Plus size={18} aria-hidden="true" /> Add rider
        </button>
      </div>
      <p className="staff-note">
        Each rider opens {window.location.origin}/rider-login and creates a login with the email you
        add here. They see only the orders you give them.
      </p>
      {data.length === 0 && <p className="staff-empty">No riders yet.</p>}
      <ul className="staff-list">
        {data.map((r) => (
          <li key={r.id} className="staff-row">
            <div>
              <h3>{r.name}</h3>
              <p>
                {r.email}
                {r.phone && (
                  <>
                    <br />
                    <a className="text-link" href={`tel:${r.phone}`}>
                      {r.phone}
                    </a>
                  </>
                )}
              </p>
              <p>
                <strong>
                  {!r.is_active
                    ? "Switched off"
                    : r.user_id
                      ? "Login ready"
                      : "Has not created a login yet"}
                </strong>
              </p>
            </div>
            <div className="staff-actions">
              <button
                className="btn btn-outline"
                aria-label={`Edit ${r.name}`}
                onClick={() => setEditing(r)}
              >
                <Pencil size={16} aria-hidden="true" /> Edit
              </button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="booking-dialog">
          <DialogTitle>{editing === "new" ? "Add a rider" : "Edit rider"}</DialogTitle>
          <DialogDescription>They must use this email to log in.</DialogDescription>
          {editing && (
            <RiderForm
              rider={editing === "new" ? null : editing}
              onSaved={(name) => {
                setEditing(null);
                onStatus(`${name} is saved.`);
                return queryClient.invalidateQueries({ queryKey: ["staff", "riders"] });
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
function RiderForm({
  rider,
  onSaved,
}: {
  rider: Rider | null;
  onSaved: (name: string) => Promise<unknown>;
}) {
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (fields: Parameters<typeof saveRider>[1]) => saveRider(rider?.id ?? null, fields),
    onSuccess: (_, fields) => onSaved(fields.name),
    onError: (e) =>
      setError(
        e.message.includes("riders_email_key")
          ? "Another rider already has that email."
          : SAVE_FAILED,
      ),
  });
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get("phone")).trim();
    if (phone && !validKenyanPhone(phone)) {
      return setError("Please enter a valid Kenyan phone number: 07…, 01… or +254….");
    }
    setError("");
    save.mutate({
      name: String(form.get("name")).trim(),
      email: String(form.get("email")).trim().toLowerCase(),
      phone: phone ? `+${internationalPhone(phone)}` : null,
      is_active: form.get("active") === "on",
    });
  };
  return (
    <form className="booking-form" onSubmit={submit}>
      <label>
        Name
        <input
          name="name"
          required
          maxLength={80}
          pattern=".*\S.*"
          defaultValue={rider?.name ?? ""}
        />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={rider?.email ?? ""} />
      </label>
      <label>
        Phone (optional)
        <input name="phone" type="tel" maxLength={20} defaultValue={rider?.phone ?? ""} />
      </label>
      <label className="staff-check">
        <input name="active" type="checkbox" defaultChecked={rider?.is_active ?? true} />
        Can take deliveries
      </label>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      <button className="btn" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save rider"}
      </button>
    </form>
  );
}

/* ---------- Till number and delivery rates ---------- */
export function SettingsPanel({ onStatus }: Panel) {
  const { data, isError } = useQuery(settingsQuery);
  return data ? (
    <SettingsForms settings={data} onStatus={onStatus} />
  ) : (
    <Loading failed={isError} what="Settings" />
  );
}
function SettingsForms({
  settings,
  onStatus,
}: Panel & {
  settings: {
    till_number: string | null;
    delivery_base_fee: number | null;
    delivery_per_km: number | null;
  };
}) {
  const queryClient = useQueryClient();
  const [till, setTill] = useState(settings.till_number ?? "");
  const [base, setBase] = useState(settings.delivery_base_fee?.toString() ?? "");
  const [perKm, setPerKm] = useState(settings.delivery_per_km?.toString() ?? "");
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: ({ fields }: { fields: Parameters<typeof saveSettings>[0]; done: string }) =>
      saveSettings(fields),
    onSuccess: (_, { done }) => {
      onStatus(done);
      queryClient.invalidateQueries({ queryKey: ["shop"] });
      return queryClient.invalidateQueries({ queryKey: ["staff", "settings"] });
    },
    onError: () => onStatus(SAVE_FAILED),
  });
  const example =
    base && perKm ? deliveryFee(5, { baseFee: Number(base), perKm: Number(perKm) }) : null;
  return (
    <>
      <section aria-labelledby="till-heading">
        <h2 id="till-heading">M-Pesa till number</h2>
        <p>
          {settings.till_number
            ? "Customers pay to this till and send you their M-Pesa code."
            : "No till number yet, so customers are not asked to pay."}
        </p>
        <form
          className="staff-estimate"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate({
              fields: { till_number: till.trim() || null },
              done: till.trim()
                ? "The till number is saved."
                : "The till number is removed. Customers are not asked to pay.",
            });
          }}
        >
          <label>
            Till number
            <input
              inputMode="numeric"
              autoComplete="off"
              pattern="\s*[0-9]{4,10}\s*"
              title="4 to 10 digits"
              value={till}
              onChange={(e) => setTill(e.target.value)}
            />
          </label>
          <button className="btn" disabled={save.isPending}>
            Save till
          </button>
        </form>
      </section>
      <section aria-labelledby="rates-heading">
        <h2 id="rates-heading">Delivery fee</h2>
        <p>
          Base fee plus an amount for each kilometre in a straight line from the cafe, rounded up to
          the next KSh 10. Leave both empty to confirm each fee yourself.
        </p>
        <form
          className="staff-estimate"
          onSubmit={(e) => {
            e.preventDefault();
            if (Boolean(base) !== Boolean(perKm)) {
              return setError("Fill in both amounts, or leave both empty.");
            }
            setError("");
            save.mutate({
              fields: {
                delivery_base_fee: base ? Number(base) : null,
                delivery_per_km: perKm ? Number(perKm) : null,
              },
              done: base
                ? "The delivery fee is saved."
                : "The delivery fee is removed. You confirm each one yourself.",
            });
          }}
        >
          <label>
            Base fee (KSh)
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={100000}
              value={base}
              onChange={(e) => setBase(e.target.value)}
            />
          </label>
          <label>
            Per km (KSh)
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              value={perKm}
              onChange={(e) => setPerKm(e.target.value)}
            />
          </label>
          <button className="btn" disabled={save.isPending}>
            Save fee
          </button>
        </form>
        {example !== null && (
          <p className="field-hint">A 5 km delivery costs {priceLabel(example)}.</p>
        )}
        {error && (
          <p role="alert" className="error-text">
            {error}
          </p>
        )}
      </section>
    </>
  );
}
