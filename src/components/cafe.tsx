import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowRight,
  MapPin,
  Phone,
  Menu as MenuIcon,
  ShoppingBag,
  Utensils,
  Leaf,
  Heart,
  Plus,
  Minus,
  Trash2,
  Clock,
  Coffee,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { BasketProvider, useBasket } from "@/hooks/use-basket";
import { business, menu, categories, articles, type MenuItem } from "../../content/business";
import {
  priceLabel,
  basketTotal,
  validKenyanPhone,
  todayEAT,
  validReservation,
  canSendOrder,
  whatsappUrl,
} from "../../content/rules";
import roast from "@/assets/roast.asset.json";
import fried from "@/assets/fried.asset.json";
import grilled from "@/assets/grilled.asset.json";
import breakfast from "@/assets/breakfast.asset.json";
import chapati from "@/assets/chapati.asset.json";
import mukimo from "@/assets/mukimo-chicken.asset.json";
import kienyeji from "@/assets/kienyeji-chicken.asset.json";
export const photos = {
  roast: roast.url,
  fried: fried.url,
  grilled: grilled.url,
  breakfast: breakfast.url,
  chapati: chapati.url,
  mukimo: mukimo.url,
  kienyeji: kienyeji.url,
};
export const routeNames = [
  ["Menu", "/menu"],
  ["Our Story", "/story"],
  ["Reserve", "/reserve"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const;
export function Wordmark() {
  return (
    <Link to="/" aria-label="Freehold Chicken Cafe home" className="wordmark">
      <strong>FREEHOLD</strong>
      <span>CHICKEN CAFE</span>
    </Link>
  );
}
function BasketLink() {
  const { count } = useBasket();
  return (
    <Link
      to="/order"
      hash="basket"
      className="basket-link"
      aria-label={`View basket, ${count} ${count === 1 ? "item" : "items"}`}
    >
      <ShoppingBag size={20} strokeWidth={1.5} />
      {count > 0 && <span className="basket-count">{count}</span>}
    </Link>
  );
}
function AddToBasket({ item }: { item: MenuItem }) {
  const { basket, change } = useBasket();
  const quantity = basket[item.id] ?? 0;
  return (
    <div className="add-control">
      {quantity > 0 && (
        <>
          <button
            className="add-btn"
            aria-label={`Remove one ${item.name}`}
            onClick={() => change(item.id, -1)}
          >
            <Minus size={15} />
          </button>
          <span className="add-quantity" aria-label={`${item.name} added`}>
            {quantity}
          </span>
        </>
      )}
      <button
        className={quantity > 0 ? "add-btn" : "add-btn add-btn-label"}
        aria-label={`Add ${item.name} to basket`}
        onClick={() => change(item.id, 1)}
      >
        {quantity === 0 && <span>Add to basket</span>}
        <Plus size={15} />
      </button>
    </div>
  );
}
export function Header() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="container header-inner">
          <Wordmark />
          <nav className="desktop-nav" aria-label="Main navigation">
            {routeNames.map(([name, to]) => (
              <Link key={to} to={to}>
                {name}
              </Link>
            ))}
            <span className="nav-divider" />
            <Link to="/order" className="btn">
              Order Now <ArrowRight size={14} />
            </Link>
          </nav>
          <div className="header-actions">
            <BasketLink />
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button className="mobile-toggle" aria-label="Open navigation">
                  <MenuIcon size={23} />
                </button>
              </DialogTrigger>
              <DialogContent className="mobile-menu-panel">
                <DialogTitle>
                  <Wordmark />
                </DialogTitle>
                <DialogDescription>
                  Good chicken. Warm company. Welcome to Freehold.
                </DialogDescription>
                <nav className="mobile-menu-links" aria-label="Mobile navigation">
                  {routeNames.map(([name, to]) => (
                    <Link key={to} to={to} onClick={() => setOpen(false)}>
                      {name}
                    </Link>
                  ))}
                  <Link to="/order" onClick={() => setOpen(false)}>
                    Order Now <ArrowRight size={20} />
                  </Link>
                </nav>
              </DialogContent>
            </Dialog>
          </div>
          {ready && (
            <span data-testid="website-ready" className="hydration-mark">
              Ready
            </span>
          )}
        </div>
      </header>
    </>
  );
}
export function ContactAction({
  kind,
  children,
  className,
  label,
}: {
  kind: "call" | "directions" | "whatsapp";
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const href =
    kind === "call"
      ? business.phone
        ? `tel:${business.phone}`
        : ""
      : kind === "directions"
        ? business.directionsUrl ||
          (business.whatsapp
            ? whatsappUrl(
                business.whatsapp,
                "Hello Freehold Chicken Cafe! Please share your location and directions.",
              )
            : "")
        : business.whatsapp
          ? whatsappUrl(business.whatsapp, "Hello Freehold Chicken Cafe!")
          : "";
  return href ? (
    <a
      href={href}
      className={className}
      aria-label={label}
      title={label}
      target={kind === "call" ? undefined : "_blank"}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ) : (
    <button
      disabled
      className={className}
      aria-label={label}
      title={
        label || `${kind === "directions" ? "Address" : "Phone number"} awaiting owner confirmation`
      }
    >
      {children}
    </button>
  );
}
export function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Wordmark />
              <p>
                Good chicken, quietly done well.
                <br />A place for good food and warm company in Nakuru, Kenya.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <div className="footer-links">
                <Link to="/menu">Our Menu</Link>
                <Link to="/signature">Signature Chicken</Link>
                <Link to="/breakfast">Snacks & Drinks</Link>
                <Link to="/story">Our Story</Link>
                <Link to="/gallery">Gallery</Link>
                <Link to="/journal">Journal</Link>
              </div>
            </div>
            <div>
              <h4>Make yourself at home</h4>
              <div className="footer-links">
                <Link to="/order">Order Online</Link>
                <Link to="/reserve">Reserve a Table</Link>
                <Link to="/events">Events & Private Dining</Link>
                <Link to="/catering">Catering</Link>
                <Link to="/faq">FAQs</Link>
              </div>
            </div>
            <div>
              <h4>Find us</h4>
              <div className="footer-links">
                <span>Nakuru, Kenya</span>
                <span>{business.hours || "[OPENING HOURS]"}</span>
                <span>{business.phone || "[PHONE]"}</span>
                <ContactAction
                  kind="whatsapp"
                  className="whatsapp-icon"
                  label="Message Freehold on WhatsApp"
                >
                  <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
                </ContactAction>
                <Link to="/contact">Visit & Contact</Link>
                {business.socials.length ? (
                  business.socials.map((s) => (
                    <a key={s.name} href={s.url}>
                      {s.name}
                    </a>
                  ))
                ) : (
                  <span>Social links awaiting confirmation</span>
                )}
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Freehold Chicken Cafe. All rights reserved.</span>
            <Link to="/privacy">Privacy notice · Owner review required</Link>
            <span>Made for good moments.</span>
          </div>
        </div>
      </footer>
      <nav className="mobile-bottom" aria-label="Quick actions">
        <MobileOrderLink />
        <ContactAction kind="call">
          <Phone size={18} />
          Call
        </ContactAction>
        <ContactAction kind="directions">
          <MapPin size={18} />
          Directions
        </ContactAction>
      </nav>
    </>
  );
}
function MobileOrderLink() {
  const { count } = useBasket();
  return (
    <Link to="/order" {...(count > 0 ? { hash: "basket" } : {})}>
      <ShoppingBag size={18} />
      {count > 0 ? `View basket (${count})` : "Order"}
    </Link>
  );
}
export function Layout({ children }: { children: ReactNode }) {
  return (
    <BasketProvider>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </BasketProvider>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}
export function Intro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-intro">
      <Eyebrow>{label}</Eyebrow>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function FoodPhoto({
  image,
  alt,
  priority = false,
  className = "",
}: {
  image: keyof typeof photos;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={photos[image]}
      alt={alt}
      className={className}
      width={
        image === "kienyeji"
          ? 736
          : image === "chapati"
            ? 720
            : image === "mukimo"
              ? 736
              : image === "roast"
                ? 960
                : 1200
      }
      height={
        image === "kienyeji"
          ? 736
          : image === "chapati"
            ? 922
            : image === "mukimo"
              ? 981
              : image === "roast"
                ? 1200
                : 900
      }
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
export function Placeholder({ label }: { label: string }) {
  return (
    <div className="illustration">
      <Coffee size={32} strokeWidth={1} />
      <span>{label} · photo coming soon</span>
    </div>
  );
}
export function DishCard({ item }: { item: MenuItem }) {
  return (
    <article className="dish-card">
      <div className="food-frame">
        {item.image ? (
          <FoodPhoto image={item.image} alt={item.name} />
        ) : (
          <Placeholder label={item.name} />
        )}
      </div>
      <h3>{item.name}</h3>
      <p>{item.description}</p>
      <div className="dish-bottom">
        <span className="price">{priceLabel(item.price)}</span>
        <AddToBasket item={item} />
      </div>
    </article>
  );
}
export function Visit() {
  return (
    <div className="container visit-band">
      <div>
        <Eyebrow>Your table is waiting</Eyebrow>
        <h2>
          A little pause.
          <br />A good meal.
        </h2>
        <Link to="/contact" className="text-link">
          Visit Freehold <ArrowRight size={15} />
        </Link>
      </div>
      <div className="visit-info">
        <div>
          <MapPin size={21} strokeWidth={1.3} />
          <h4>Looking for us?</h4>
          <p>Nakuru, Kenya</p>
          <ContactAction kind="directions" className="text-link" label="Find us on Google Maps">
            Find us on Google Maps <ArrowRight size={14} />
          </ContactAction>
        </div>
        <div>
          <Clock size={21} strokeWidth={1.3} />
          <h4>Come on over</h4>
          <p>{business.hours || "[OPENING HOURS]"}</p>
          <Link to="/reserve" className="text-link">
            Reserve a table <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
export function Home() {
  return (
    <>
      <div className="container hero">
        <div className="hero-copy">
          <Eyebrow>A warm welcome to Freehold</Eyebrow>
          <h1>
            Good chicken,
            <br />
            quietly <em>done well.</em>
          </h1>
          <p>
            Honest flavours. Warm company. A little time to slow down. Welcome to your next
            favourite table in Nakuru.
          </p>
          <div className="hero-buttons">
            <Link to="/order" className="btn">
              Order Now <ArrowRight size={15} />
            </Link>
            <Link to="/reserve" className="btn btn-outline">
              Reserve a Table
            </Link>
          </div>
          <div className="hero-detail">
            <span>
              <MapPin size={13} /> Nakuru, Kenya
            </span>
            <span>
              <Utensils size={13} /> Dine in · Take away
            </span>
          </div>
        </div>
        <div className="hero-image-wrap">
          <FoodPhoto
            image="roast"
            alt="Golden whole roast chicken with rosemary and roasted potatoes"
            priority
            className="hero-image"
          />
          <div className="image-tag">
            <small>THE HEART OF OUR TABLE</small>Simply good chicken.
          </div>
        </div>
      </div>
      <div className="ritual-bar">
        <span>
          <Utensils size={16} strokeWidth={1.3} /> Chicken at the heart
        </span>
        <span>
          <Leaf size={16} strokeWidth={1.3} /> Honest, comforting flavours
        </span>
        <span>
          <Heart size={16} strokeWidth={1.3} /> Made for sharing
        </span>
      </div>
      <section className="container section">
        <div className="section-head">
          <div>
            <Eyebrow>At the heart of Freehold</Eyebrow>
            <h2>Chicken, in good company.</h2>
          </div>
          <Link to="/menu" className="text-link">
            Explore the full menu <ArrowRight size={15} />
          </Link>
        </div>
        <div className="dish-grid">
          {menu.slice(0, 3).map((item) => (
            <DishCard key={item.id} item={item} />
          ))}
        </div>
        <div className="photo-note">
          Prices are in Kenyan shillings. Availability is confirmed by the cafe.
        </div>
      </section>
      <section className="story-band">
        <div className="container section story-grid">
          <div>
            <FoodPhoto
              image="breakfast"
              alt="A sunlit breakfast table with tea and fresh juice"
              className="story-photo"
            />
          </div>
          <div className="story-copy">
            <Eyebrow>More than a meal</Eyebrow>
            <h2>
              Good food.
              <br />
              Genuine moments.
            </h2>
            <p>
              A place to gather, catch up and enjoy the simple pleasure of a well-made meal.
              Freehold Chicken Cafe is a chicken-focused eatery in Nakuru, with a warm welcome at
              the heart of its identity.
            </p>
            <p>
              For the everyday lunch, the unhurried morning and the table shared with people who
              matter.
            </p>
            <Link to="/story" className="text-link">
              Get to know Freehold <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <Visit />
    </>
  );
}
export function ConfigurationNotice({ order = false }: { order?: boolean }) {
  if (validKenyanPhone(business.whatsapp)) {
    if (!order || menu.every((i) => i.price !== null)) return null;
    return (
      <div className="notice">
        Add your dishes and send the request on WhatsApp. The cafe confirms any unlisted prices and
        availability before your order is final.
      </div>
    );
  }
  return (
    <div className="notice">
      The cafe’s WhatsApp number is not configured. Sending is disabled until it is confirmed.
      Nothing has been submitted.
    </div>
  );
}
export function CategoryNav({
  category,
  to,
  gallery = false,
}: {
  category: string;
  to: "/menu" | "/order" | "/gallery";
  gallery?: boolean;
}) {
  return (
    <nav className="filters" aria-label={gallery ? "Gallery categories" : "Menu categories"}>
      {(gallery ? ["All", "Food", "Space", "Events"] : categories).map((c) => (
        <Link
          to={to}
          search={c === "All" ? {} : { category: c }}
          resetScroll={false}
          className={`filter ${category === c ? "active" : ""}`}
          key={c}
          aria-current={category === c ? "page" : undefined}
        >
          {c}
        </Link>
      ))}
    </nav>
  );
}
export function MenuPage({ category = "All" }: { category?: string }) {
  return (
    <div className="container">
      <Intro
        label="Fresh from our table"
        title="Something for every appetite."
        description="Explore our kuku dishes, snacks and hot and cold drinks. Prices are in Kenyan shillings; availability is confirmed by the cafe."
      />
      <div className="page-content">
        <div className="notice">
          Prices are supplied by the cafe and shown in Kenyan shillings. Ingredients, dietary notes
          and availability still require confirmation.
        </div>
        <CategoryNav category={category} to="/menu" />
        <div className="dish-grid menu-grid">
          {menu
            .filter((i) => category === "All" || i.category === category)
            .map((i) => (
              <div key={i.id}>
                <DishCard item={i} />
                <span className="dietary">
                  {i.dietary} · {i.spice}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
export function OrderPage({ category = "All" }: { category?: string }) {
  const { basket, change, remove } = useBasket();
  const [fulfilment, setFulfilment] = useState("Pickup");
  const [error, setError] = useState("");
  const active = menu.filter((i) => (basket[i.id] ?? 0) > 0);
  const total = basketTotal(menu, basket);
  return (
    <div className="container">
      <Intro
        label="Good food, your way"
        title="Your next good meal."
        description="Build your basket for pickup or delivery. Your request opens in WhatsApp; the cafe confirms availability, delivery fees and payment arrangements."
      />
      <div className="page-content">
        <ConfigurationNotice order />
        <CategoryNav category={category} to="/order" />
        <div className="order-layout">
          <div className="order-list">
            {menu
              .filter((i) => category === "All" || i.category === category)
              .map((i) => (
                <article className="order-item" key={i.id}>
                  {i.image ? (
                    <FoodPhoto image={i.image} alt={i.name} />
                  ) : (
                    <Placeholder label={i.name} />
                  )}
                  <div>
                    <h3>{i.name}</h3>
                    <p>{i.description}</p>
                    <span className="price">{priceLabel(i.price)}</span>
                  </div>
                  <AddToBasket item={i} />
                </article>
              ))}
          </div>
          <aside className="basket" id="basket">
            <h2>Your basket</h2>
            <div aria-live="polite">
              {!active.length ? (
                <p>Your basket is empty. Add something delicious.</p>
              ) : (
                active.map((i) => (
                  <div className="basket-line" key={i.id}>
                    <h4>{i.name}</h4>
                    <div className="quantity">
                      <button aria-label={`Decrease ${i.name}`} onClick={() => change(i.id, -1)}>
                        <Minus size={12} />
                      </button>
                      <span aria-label={`${i.name} quantity`}>{basket[i.id]}</span>
                      <button aria-label={`Increase ${i.name}`} onClick={() => change(i.id, 1)}>
                        <Plus size={12} />
                      </button>
                      <span>{i.price === null ? "Price to confirm" : priceLabel(i.price)}</span>
                      <button
                        className="remove"
                        aria-label={`Remove ${i.name}`}
                        onClick={() => remove(i.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="total">
              <span>Food total</span>
              <span>{total === null ? "Confirmed by the cafe" : priceLabel(total)}</span>
            </div>
            <form
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const phone = String(data.get("phone") ?? "");
                if (!validKenyanPhone(phone)) {
                  setError("Enter a valid Kenyan phone number, such as 07…, 01… or +254….");
                  return;
                }
                if (!canSendOrder(menu, basket)) return;
                setError("");
                const message = `Order request\n${active.map((i) => `${basket[i.id]} × ${i.name} — ${i.price === null ? "price to be confirmed" : priceLabel(i.price)}`).join("\n")}\nFood total: ${total === null ? "to be confirmed" : priceLabel(total)}\n${fulfilment}\nName: ${data.get("name")}\nPhone: ${phone}\nDelivery address: ${data.get("address") ?? "N/A"}\nInstructions: ${data.get("instructions")}\nPlease confirm any unlisted prices, availability, delivery fee and payment arrangements.`;
                window.open(
                  whatsappUrl(business.whatsapp, message),
                  "_blank",
                  "noopener,noreferrer",
                );
              }}
            >
              <div className="choice">
                {["Pickup", "Delivery"].map((v) => (
                  <label key={v}>
                    <input
                      type="radio"
                      name="fulfilment"
                      value={v}
                      checked={fulfilment === v}
                      onChange={() => setFulfilment(v)}
                    />
                    {v}
                  </label>
                ))}
              </div>
              <label>
                Your name
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                Phone number
                <input
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="07… / 01… / +254…"
                />
              </label>
              {fulfilment === "Delivery" && (
                <label>
                  Delivery address
                  <input name="address" required />
                  <span className="dietary">Delivery area and fees are confirmed by the cafe.</span>
                </label>
              )}
              <label>
                Special instructions
                <textarea name="instructions" placeholder="Anything you would like us to know?" />
              </label>
              {error && (
                <p role="alert" className="error-text">
                  {error}
                </p>
              )}
              <button className="btn" disabled={!canSendOrder(menu, basket)}>
                Request order on WhatsApp <ArrowRight size={14} />
              </button>
              <span className="dietary">
                No card payments here. An order is only confirmed when the cafe replies.
              </span>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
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
        window.open(
          whatsappUrl(
            business.whatsapp,
            `${kind} request\n${fields}\nGuests: ${guests}\nTime zone: East Africa Time (UTC+3). Please confirm this request.`,
          ),
          "_blank",
          "noopener,noreferrer",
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
          <FoodPhoto image="breakfast" alt="A warm, sunlit table setting" className="story-photo" />
          <h2>We look forward to welcoming you.</h2>
          <p>
            All reservation times are in East Africa Time (UTC+3). Opening hours:{" "}
            {business.hours || "[OPENING HOURS]"}.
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
export function StoryPage() {
  return (
    <div className="container">
      <Intro
        label="The Freehold spirit"
        title="A place for good food. And good company."
        description="Freehold Chicken Cafe is a chicken-focused cafe and eatery in Nakuru, Kenya. Not a place to stay overnight — a place to enjoy a meal and make yourself at home."
      />
      <div className="page-content">
        <div className="editorial-row">
          <FoodPhoto image="roast" alt="A golden roast chicken to share" />
          <div>
            <Eyebrow>Our philosophy</Eyebrow>
            <h2>
              Keep it simple.
              <br />
              Make it matter.
            </h2>
            <p>
              Our brand is centred on comforting chicken dishes and a warm, unhurried restaurant
              experience. These are the values we want every visit to express.
            </p>
            <p>
              The cafe’s actual recipes, preparation methods and sourcing details will be added
              after owner confirmation.
            </p>
          </div>
        </div>
        <div className="editorial-row">
          <div className="editorial-image">
            <Placeholder label="Chef & team" />
          </div>
          <div>
            <Eyebrow>The people behind the table</Eyebrow>
            <h2>Our story is personal.</h2>
            <p>
              The founder’s story, founding date and team introduction are awaiting the owner’s
              words. We prefer a true story to an invented one.
            </p>
            <p>Real chef and team photography will appear here once provided.</p>
          </div>
        </div>
        <div className="values">
          {[
            ["Quality", "Care in the details, from the first impression to the last bite."],
            ["Comfort", "A calm, welcoming place to enjoy familiar flavours."],
            ["Connection", "A table worth sharing with the people who matter."],
          ].map(([title, text]) => (
            <div key={title}>
              <Eyebrow>What we value</Eyebrow>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export function SignaturePage() {
  return (
    <div className="container">
      <Intro
        label="The heart of our menu"
        title="Chicken. Beautifully uncomplicated."
        description="Quarter, half, three-quarter and full chicken, plus quarter chicken with mukimo, chapati or ugali. Prices are in Kenyan shillings."
      />
      <div className="page-content">
        {menu.slice(0, 3).map((i, index) => (
          <article className="editorial-row" key={i.id}>
            <div className="editorial-image">
              {i.image && <FoodPhoto image={i.image} alt={i.name} />}
            </div>
            <div>
              <Eyebrow>Signature 0{index + 1}</Eyebrow>
              <h2>{i.name}</h2>
              <p>{i.description}</p>
              <p className="price">{priceLabel(i.price)}</p>
              <span className="dietary">
                {i.dietary} · {i.spice}
              </span>
              <AddToBasket item={i} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
export function BreakfastPage() {
  return (
    <div className="container">
      <Intro
        label="Hot drinks & light bites"
        title="A warm cup. A little something."
        description="Tea, kahawa, chocolate, cold drinks and snacks. Serving times and availability are confirmed by the cafe."
      />
      <div className="page-content">
        <div className="editorial-row">
          <FoodPhoto image="breakfast" alt="Breakfast with tea and fresh orange juice" />
          <div>
            <Eyebrow>A gentler start</Eyebrow>
            <h2>
              Your morning,
              <br />
              at your own pace.
            </h2>
            <p>
              Choose from the snacks and drinks below. The cafe will confirm ingredients, serving
              times and availability.
            </p>
            <Link to="/order" className="btn">
              Choose snacks & drinks <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <div className="dish-grid">
          {menu
            .filter((i) => ["Snacks", "Drinks"].includes(i.category))
            .map((i) => (
              <DishCard key={i.id} item={i} />
            ))}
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
                  ? "[PACKAGE DETAILS] · KSh [PRICE]"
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
            <Placeholder label={catering ? "Catering setup" : "Private dining & events"} />
          </div>
          <div className="form-panel">
            <RequestForm kind={kind} />
          </div>
        </div>
      </div>
    </div>
  );
}
const galleryPhotos = [
  { image: "roast" as const, title: "Golden roast chicken" },
  { image: "fried" as const, title: "Crispy fried chicken" },
  { image: "grilled" as const, title: "A comforting Kenyan plate" },
  { image: "breakfast" as const, title: "Breakfast in the morning light" },
];
export function GalleryPage({ category = "All" }: { category?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const active = index === null ? undefined : galleryPhotos[index];
  return (
    <div className="container">
      <Intro
        label="A taste of Freehold"
        title="Good moments, in the making."
        description="Golden chicken, comforting plates and slow breakfasts. A little inspiration for your next meal."
      />
      <div className="page-content">
        <CategoryNav category={category} to="/gallery" gallery />
        {["All", "Food"].includes(category) ? (
          <div className="gallery-grid">
            {galleryPhotos.map((p, i) => (
              <button
                className="gallery-button"
                key={p.image}
                onClick={() => setIndex(i)}
                aria-label={`View ${p.title}`}
              >
                <FoodPhoto image={p.image} alt={p.title} />
                <span>{p.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="notice">
            <p>
              {category === "Space"
                ? "Photographs of our space are on the way. Until then, come and see it for yourself."
                : "Photographs from our events are on the way. Planning a gathering of your own?"}
            </p>
            <Link to={category === "Space" ? "/reserve" : "/events"} className="text-link">
              {category === "Space" ? "Reserve a table" : "Ask about an event"}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
        <Dialog
          open={index !== null}
          onOpenChange={(open) => {
            if (!open) setIndex(null);
          }}
        >
          <DialogContent
            className="max-w-3xl"
            onKeyDown={(e) => {
              if (index === null) return;
              if (e.key === "ArrowRight") setIndex((index + 1) % galleryPhotos.length);
              if (e.key === "ArrowLeft")
                setIndex((index + galleryPhotos.length - 1) % galleryPhotos.length);
            }}
          >
            <DialogTitle>{active?.title}</DialogTitle>
            <DialogDescription>Use the arrows to browse or Escape to close.</DialogDescription>
            {active && (
              <FoodPhoto image={active.image} alt={active.title} className="max-h-[65vh]" />
            )}
            <div className="flex justify-between">
              <button
                className="btn btn-outline"
                aria-label="Previous image"
                onClick={() =>
                  index !== null &&
                  setIndex((index + galleryPhotos.length - 1) % galleryPhotos.length)
                }
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="btn btn-outline"
                aria-label="Next image"
                onClick={() => index !== null && setIndex((index + 1) % galleryPhotos.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
export function JournalPage() {
  return (
    <div className="container">
      <Intro
        label="Notes from the table"
        title="A little food for thought."
        description="Stories of simple pleasures, familiar flavours and the moments we share. Sample editorial drafts, awaiting owner review."
      />
      <div className="page-content article-list">
        {articles.map((a) => (
          <article className="article-card" key={a.slug}>
            <span className="draft-label">SAMPLE DRAFT · {a.category.toUpperCase()}</span>
            <h2>{a.title}</h2>
            <p>{a.intro}</p>
            <Link to="/journal/$slug" params={{ slug: a.slug }} className="text-link">
              Read the draft <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
export function ArticlePage({ article }: { article: (typeof articles)[number] }) {
  return (
    <div className="container">
      <Intro label="Sample journal draft" title={article.title} description={article.intro} />
      <article className="page-content prose">
        <div className="notice">
          Sample draft for owner review. This is not a published account of the cafe’s history or
          practices.
        </div>
        <p>{article.body}</p>
        <h2>Make a moment of it.</h2>
        <p>Explore the Freehold menu and find a little inspiration for your next meal.</p>
        <Link to="/menu" className="text-link">
          Explore the menu <ArrowRight size={15} />
        </Link>
        <br />
        <Link to="/journal" className="text-link">
          Back to the journal
        </Link>
      </article>
    </div>
  );
}
export function ContactPage() {
  return (
    <div className="container">
      <Intro
        label="Come on over"
        title="Find your way to Freehold."
        description="Good food and warm company in Nakuru, Kenya. Use the exact map and directions below to find us."
      />
      <div className="page-content form-layout">
        <div className="form-stack">
          <h2>Visit & contact</h2>
          <div>
            <Eyebrow>Our location</Eyebrow>
            <p>
              {business.address || "[ADDRESS]"}
              <br />
              Nakuru, Kenya
            </p>
            <ContactAction kind="directions">
              {business.directionsUrl ? "Get directions ↗" : "Ask for directions on WhatsApp ↗"}
            </ContactAction>
          </div>
          <div>
            <Eyebrow>Opening hours</Eyebrow>
            <p>{business.hours || "[OPENING HOURS]"}</p>
          </div>
          <div>
            <Eyebrow>Let’s talk</Eyebrow>
            <p>
              Phone: {business.phone || "[PHONE]"}
              <br />
              <span className="whatsapp-contact">
                WhatsApp:
                <ContactAction
                  kind="whatsapp"
                  className="whatsapp-icon"
                  label="Message Freehold on WhatsApp"
                >
                  <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />
                </ContactAction>
              </span>
              <br />
              Email: {business.email || "[EMAIL]"}
            </p>
            <ContactAction kind="call">Call the cafe</ContactAction>
            <br />
            {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
          </div>
          <div>
            <Eyebrow>Parking</Eyebrow>
            <p>
              {business.parking ||
                "[PARKING INFORMATION] · Please confirm with the cafe before visiting."}
            </p>
          </div>
          <Link to="/reserve" className="btn">
            Request a table <ArrowRight size={14} />
          </Link>
        </div>
        <div>
          {business.mapUrl ? (
            <iframe
              src={business.mapUrl}
              title="Freehold Chicken Cafe location"
              width="100%"
              height="420"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="map-placeholder">
              <MapPin size={35} strokeWidth={1} />
              <h3>Nakuru, Kenya</h3>
              <p>Message us and we’ll share our location and directions.</p>
            </div>
          )}
          <div className="notice mt-6">
            {business.phone && business.whatsapp
              ? "Call or message the cafe using the links above. Use the map or directions link to find us."
              : "Phone, WhatsApp and directions links stay disabled until the real details are provided."}
          </div>
        </div>
      </div>
    </div>
  );
}
const faqs = [
  [
    "How do I order?",
    "Add dishes to your basket and request your order on WhatsApp. The cafe confirms prices and availability, and your order is final only once they reply.",
  ],
  [
    "Do you offer delivery?",
    "The ordering form supports a delivery request. Delivery areas, fees and availability must be confirmed directly by the cafe.",
  ],
  [
    "How do I pay?",
    "The cafe confirms payment arrangements when replying to your request. This website does not accept card payments.",
  ],
  [
    "How do table reservations work?",
    "Choose a future date and time in East Africa Time, then send a WhatsApp request. A table is not reserved until the cafe confirms it.",
  ],
  [
    "Is the menu final?",
    "The dishes and prices are supplied by the cafe. Ingredients, spice levels and availability still require confirmation.",
  ],
  [
    "Can you accommodate allergies?",
    "Allergen and dietary information is awaiting confirmation. Tell the cafe about any allergy before ordering. No allergen-free or halal claim is made on this website.",
  ],
  [
    "Do you offer accommodation?",
    "No. Freehold Chicken Cafe is a restaurant and cafe in Nakuru, not a hotel offering guest rooms.",
  ],
  [
    "Can I enquire about an event or catering?",
    "Yes. Use the event or catering enquiry form. Capacity, packages, costs and availability are confirmed by the cafe before any arrangement is final.",
  ],
];
export function FaqPage() {
  return (
    <div className="container">
      <Intro
        label="A few helpful answers"
        title="Before you pull up a chair."
        description="Everything you need to know about ordering, reservations and your visit."
      />
      <div className="page-content prose">
        {faqs.map(([q, a]) => (
          <details className="faq-item" key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <p>
          Still have a question?{" "}
          <Link to="/contact" className="text-link">
            Visit & contact
          </Link>
        </p>
      </div>
    </div>
  );
}
export function PrivacyPage() {
  return (
    <div className="container">
      <Intro
        label="Your information"
        title="Privacy, in plain language."
        description="Draft notice for owner review before publication. This is not a legal compliance certification."
      />
      <div className="page-content prose">
        <div className="notice">
          Owner review required under Kenya’s Data Protection Act 2019. Confirm the business’s
          contact, retention period, lawful basis and rights process before publication.
        </div>
        <h2>What you choose to share</h2>
        <p>
          Ordering and enquiry forms ask for your name, phone number, order or event details, and
          sometimes a delivery address. Do not include sensitive information. Form entries and your
          basket stay in the open page; this website does not save submissions to a database or
          browser storage.
        </p>
        <h2>WhatsApp requests</h2>
        <p>
          When sending is enabled, choosing to request an order, table, event or catering opens
          WhatsApp with your request filled in. You choose whether to send it. The cafe receives
          information only after you send the message. WhatsApp’s own privacy terms apply; review
          them before sending. The cafe must confirm the request.
        </p>
        <h2>How the cafe uses information</h2>
        <p>
          Information is intended to help respond to your request and arrange your meal or visit.
          The owner must confirm who can access messages, how long they are retained and the lawful
          basis for processing them. Retention period: [OWNER TO CONFIRM].
        </p>
        <h2>Site analytics</h2>
        <p>
          We count basic visit statistics for every visitor: pages visited, time on page, page speed
          and errors. This uses no cookies and doesn’t identify you. We record clicks and other
          actions for every visitor, unless your browser sends a Global Privacy Control signal.
        </p>
        <p>
          Statistics include pages visited, referrers, country, browser, operating system and device
          type, duration, speed, errors and clicks. Lovable’s analytics stores nothing on your
          device, doesn’t keep IP addresses and doesn’t identify visitors. Detailed data is kept for
          90 days and daily summaries for a year. Lovable collects this data for us.{" "}
          <a className="text-link" href="https://lovable.dev/privacy">
            Lovable’s privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <h2>Hosting and external links</h2>
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you load
          comes from the same version of the site. It holds no information about you and expires
          within 7 days. Fonts and images are loaded from external hosting services. External links
          open other services, which have their own policies. If a location map is added, this
          notice must be reviewed for the chosen map provider.
        </p>
        <h2>Your choices and rights</h2>
        <p>
          You can choose not to send a request. To ask about access, correction, deletion or other
          rights under Kenya’s Data Protection Act 2019, contact the cafe at [EMAIL] or [PHONE]. The
          owner must confirm this process and any applicable legal limits. You may also consult
          Kenya’s Office of the Data Protection Commissioner.
        </p>
      </div>
    </div>
  );
}
