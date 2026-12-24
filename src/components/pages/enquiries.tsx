import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Eyebrow, Intro, ConfigurationNotice } from "@/components/cafe";
import { openWhatsApp } from "@/lib/whatsapp";
import { business } from "../../../content/business";
import { validKenyanPhone, todayEAT, validReservation } from "../../../content/rules";

export function RequestForm({ kind }: { kind: "reservation" | "event" | "catering" }) {
  const [error, setError] = useState("");
  const [guests, setGuests] = useState("2");
  const [dateMin, setDateMin] = useState("");
  useEffect(() => setDateMin(todayEAT()), []);
  return (
    <form
      className="form-grid"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const phone = String(data.get("phone") ?? "");
        if (!validKenyanPhone(phone)) {
          setError("Please enter a valid Kenyan phone number: 07…, 01… or +254….");
          return;
        }
        if (
          kind === "reservation" &&
          !validReservation(String(data.get("date")), String(data.get("time")))
        ) {
          setError("Choose a future date and time in East Africa Time.");
          return;
        }
        if (!validKenyanPhone(business.whatsapp)) return;
        setError("");
        const fields = Array.from(data.entries())
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n");
        openWhatsApp(
          `${kind} request\n${fields}\nGuests: ${guests}\nTime zone: East Africa Time (UTC+3). Please confirm this request.`,
        );
      }}
    >
      <label>
        Date
        <input type="date" min={dateMin} name="date" required />
      </label>
      {kind === "reservation" ? (
        <label>
          Time (East Africa Time)
          <input type="time" name="time" required />
        </label>
      ) : (
        <label>
          Event type
          <input
            name="event type"
            placeholder={
              kind === "event"
                ? "Birthday, meeting, gathering…"
                : "Office lunch, meeting, function…"
            }
            required
          />
        </label>
      )}
      <label>
        Number of guests
        <Select value={guests} onValueChange={setGuests}>
          <SelectTrigger className="mt-2 h-12" aria-label="Number of guests">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12+"].map((v) => (
              <SelectItem key={v} value={v}>
                {v} {v === "1" ? "guest" : "guests"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label className="wide">
        Phone number
        <input
          name="phone"
          required
          type="tel"
          autoComplete="tel"
          placeholder="07… / 01… / +254…"
        />
      </label>
      <label className="wide">
        {kind === "reservation" ? "Occasion (optional)" : "Tell us about your plans"}
        <textarea
          name="details"
          required={kind !== "reservation"}
          placeholder="A little detail helps us welcome you."
        />
      </label>
      {error && (
        <p role="alert" className="error-text wide">
          {error}
        </p>
      )}
      <div className="wide">
        <ConfigurationNotice />
        <button className="btn" disabled={!validKenyanPhone(business.whatsapp)}>
          Request {kind === "reservation" ? "a table" : kind === "event" ? "an event" : "catering"}{" "}
          on WhatsApp <ArrowRight size={14} />
        </button>
        <p className="dietary">
          Your request is not confirmed until the cafe responds. Information is shared through
          WhatsApp only when you choose to send.
        </p>
      </div>
    </form>
  );
}
export function ReservationPage() {
  return (
    <div className="container">
      <Intro
        label="Make yourself at home"
        title="A table for your good moments."
        description="A catch-up over lunch. A family meal. A quiet dinner for two. Send a table request and let the cafe confirm the details."
      />
      <div className="page-content form-layout">
        <div>
          <h2>We look forward to welcoming you.</h2>
          <p>
            All reservation times are in East Africa Time (UTC+3). Opening hours: {business.hours}.
          </p>
          <p>Please wait for the cafe’s response before treating a request as confirmed.</p>
        </div>
        <div className="form-panel">
          <RequestForm kind="reservation" />
        </div>
      </div>
    </div>
  );
}
export function GatheringsPage({ kind }: { kind: "event" | "catering" }) {
  const catering = kind === "catering";
  return (
    <div className="container">
      <Intro
        label={catering ? "Good food, beyond our table" : "Make it an occasion"}
        title={
          catering
            ? "Bring a little Freehold to your gathering."
            : "Some moments deserve a table of their own."
        }
        description={
          catering
            ? "Catering enquiries for office lunches, meetings and functions. Tell us what you have in mind, and the cafe will confirm what is possible."
            : "Birthdays, meetings, small gatherings and private dining. Tell us about your occasion; availability and arrangements are confirmed by the cafe."
        }
      />
      <div className="page-content">
        <div className="values">
          {(catering
            ? [
                ["Office lunches", "A proposed package for the working day."],
                ["Meetings & functions", "A proposed package for a well-fed gathering."],
                ["Made for your group", "A proposed custom catering package."],
              ]
            : [
                ["Birthdays", "Gather your favourite people around the table."],
                ["Meetings", "Make space for conversations over a meal."],
                ["Private dining", "Enquire about a setting for your small gathering."],
              ]
          ).map(([title, text]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              <p className="dietary">
                {catering
                  ? "Menu and prices are confirmed by the cafe."
                  : "Capacity, facilities and availability to be confirmed."}
              </p>
            </div>
          ))}
        </div>
        <div className="form-layout section">
          <div>
            <Eyebrow>Let’s talk about your plans</Eyebrow>
            <h2>
              {catering ? "Good company. Well catered." : "A little detail. A better gathering."}
            </h2>
            <p>
              No package, space or date is guaranteed before the cafe confirms your enquiry. We do
              not accept online payments.
            </p>
          </div>
          <div className="form-panel">
            <RequestForm kind={kind} />
          </div>
        </div>
      </div>
    </div>
  );
}
