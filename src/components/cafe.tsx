import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ShoppingBag, Plus, Minus, Clock, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogClose,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { BasketProvider, useBasket } from "@/hooks/use-basket";
import { business, categories, type MenuItem } from "../../content/business";
import { callUrl, priceLabel, validKenyanPhone, whatsappUrl } from "../../content/rules";
import chapati from "@/assets/chapati.asset.json";
import mukimo from "@/assets/chicken-mukimo.asset.json";
import kienyeji from "@/assets/ugali-yellow-plate.asset.json";
import plainChicken from "@/assets/chicken-oval-plate.asset.json";
import chapatiSmall from "@/assets/chapati-400.asset.json";
import mukimoSmall from "@/assets/chicken-mukimo-400.asset.json";
import kienyejiSmall from "@/assets/ugali-yellow-plate-400.asset.json";
import plainChickenSmall from "@/assets/chicken-oval-plate-400.asset.json";

const photos = {
  chapati: { src: chapati.url, small: chapatiSmall.url, width: 720, height: 922 },
  mukimo: { src: mukimo.url, small: mukimoSmall.url, width: 736, height: 967 },
  kienyeji: { src: kienyeji.url, small: kienyejiSmall.url, width: 736, height: 920 },
  plainChicken: { src: plainChicken.url, small: plainChickenSmall.url, width: 736, height: 907 },
};
export const routeNames = [
  ["Menu", "/menu"],
  ["Our Story", "/story"],
  ["Reserve", "/reserve"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const;
export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      aria-label="Freehold Chicken Cafe home"
      className="wordmark"
      {...(onClick ? { onClick } : {})}
    >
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
      hash="my-plate"
      className="basket-link"
      aria-label={`View My Plate, ${count} ${count === 1 ? "item" : "items"}`}
      title="My Plate"
    >
      <ShoppingBag size={20} strokeWidth={1.5} />
      {count > 0 && <span className="basket-count">{count}</span>}
    </Link>
  );
}
export function AddToBasket({ item }: { item: MenuItem }) {
  const { basket, change } = useBasket();
  const quantity = basket[item.id] ?? 0;
  if (item.soldOut) return <span className="sold-out">Not available today</span>;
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
        aria-label={`Add ${item.name} to My Plate`}
        onClick={() => change(item.id, 1)}
      >
        {quantity === 0 && <span>Add to My Plate</span>}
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
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                    <line
                      x1="3"
                      y1="6"
                      x2="19"
                      y2="6"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="7"
                      y1="11"
                      x2="19"
                      y2="11"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="3"
                      y1="16"
                      x2="15"
                      y2="16"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </DialogTrigger>
              <DialogPortal>
                <DialogOverlay className="mobile-menu-overlay" />
                <DialogPrimitive.Content className="mobile-menu-panel">
                  <DialogTitle className="sr-only">Navigation menu</DialogTitle>
                  <DialogDescription className="sr-only">
                    Good chicken. Warm company. Welcome to Freehold.
                  </DialogDescription>
                  <DialogClose className="mobile-menu-close" aria-label="Close navigation">
                    <X size={18} />
                  </DialogClose>
                  <nav className="mobile-menu-links" aria-label="Mobile navigation">
                    {routeNames.map(([name, to]) => (
                      <Link key={to} to={to} onClick={() => setOpen(false)}>
                        {name}
                      </Link>
                    ))}
                    <Link to="/order" onClick={() => setOpen(false)}>
                      Order Now <ArrowRight size={16} />
                    </Link>
                  </nav>
                </DialogPrimitive.Content>
              </DialogPortal>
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
        ? callUrl(business.phone)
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
              <span>{business.hours}</span>
              <ContactAction kind="call">{business.phone}</ContactAction>
              {business.email && <a href={`mailto:${business.email}`}>{business.email}</a>}
              <ContactAction
                kind="whatsapp"
                className="whatsapp-icon"
                label="Message Freehold on WhatsApp"
              >
                <WhatsAppIcon />
              </ContactAction>
              <Link to="/contact">Visit & Contact</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Freehold Chicken Cafe. All rights reserved.</span>
          <Link to="/privacy">Privacy notice</Link>
          <Link to="/staff" preload={false}>
            Staff login
          </Link>
          <Link to="/rider" preload={false}>
            Rider login
          </Link>
          <span>Made for good moments.</span>
        </div>
      </div>
    </footer>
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
  sizes = "(max-width: 767px) 100vw, 600px",
}: {
  image: keyof typeof photos;
  alt: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  const photo = photos[image];
  return (
    <img
      src={photo.src}
      srcSet={`${photo.small} 400w, ${photo.src} ${photo.width}w`}
      sizes={sizes}
      alt={alt}
      className={`food-photo ${className}`}
      width={photo.width}
      height={photo.height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
/** A dish's photo: one staff uploaded, or one shipped with the website. */
export function DishPhoto({ item, sizes }: { item: MenuItem; sizes?: string }) {
  if (item.photoUrl) {
    return (
      <img
        className="food-photo"
        src={item.photoUrl}
        alt={item.name}
        width={800}
        height={1000}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return item.image ? (
    <FoodPhoto image={item.image} alt={item.name} {...(sizes ? { sizes } : {})} />
  ) : null;
}
export const hasPhoto = (item: MenuItem) => Boolean(item.photoUrl || item.image);
export function Placeholder({ label }: { label: string }) {
  return (
    <div className="illustration">
      <span className="placeholder-label">{label}</span>
      <span className="placeholder-caption">Photo coming soon</span>
    </div>
  );
}
export function DishCard({ item, photo = true }: { item: MenuItem; photo?: boolean }) {
  return (
    <article className="dish-card">
      {photo && (
        <div className="food-frame">
          {hasPhoto(item) ? <DishPhoto item={item} /> : <Placeholder label={item.name} />}
        </div>
      )}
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
          <img
            className="storefront-thumb"
            src="/photos/our-kitchen-small.webp"
            alt="Front of Freehold Chicken Cafe"
            width={480}
            height={360}
            loading="lazy"
          />
          <h4>Looking for us?</h4>
          <p>Nakuru, Kenya</p>
          <ContactAction kind="directions" className="text-link" label="Find us on Google Maps">
            Find us on Google Maps <ArrowRight size={14} />
          </ContactAction>
        </div>
        <div>
          <Clock size={21} strokeWidth={1.3} />
          <h4>Come on over</h4>
          <p>{business.hours}</p>
          <Link to="/reserve" className="text-link">
            Reserve a table <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
export function ConfigurationNotice() {
  if (validKenyanPhone(business.whatsapp)) return null;
  return (
    <div className="notice">
      The cafe’s WhatsApp number is not configured. Sending is disabled until it is confirmed.
      Nothing has been submitted.
    </div>
  );
}
export function MenuProblem() {
  return (
    <div className="notice" role="alert">
      The menu did not load. Please refresh the page, or{" "}
      <ContactAction kind="call" className="underline">
        call the cafe
      </ContactAction>{" "}
      to order.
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
