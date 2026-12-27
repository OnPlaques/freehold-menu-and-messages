import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus, Minus, Trash2 } from "lucide-react";
import { AddToBasket, Intro, FoodPhoto, ConfigurationNotice, CategoryNav } from "@/components/cafe";
import { openWhatsApp } from "@/lib/whatsapp";
import { useBasket } from "@/hooks/use-basket";
import { DeliveryLocation } from "@/components/delivery-location";
import {
  deliveryDetailsError,
  deliveryMessage,
  type DeliveryDetails,
} from "../../../content/delivery";
import { business, menu } from "../../../content/business";
import { priceLabel, basketTotal, validKenyanPhone, canSendOrder } from "../../../content/rules";

export function OrderPage({ category = "All" }: { category?: string }) {
  const { basket, change, remove } = useBasket();
  const [fulfilment, setFulfilment] = useState("Takeaway");
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<DeliveryDetails>({
    area: "",
    address: "",
    location: null,
  });
  const active = menu.filter((i) => (basket[i.id] ?? 0) > 0);
  const total = basketTotal(menu, basket);
  return (
    <div className="container">
      <Intro
        label="Good food, your way"
        title="Your next good meal."
        description={`Build your plate for takeaway or delivery. ${business.delivery} Your request opens in WhatsApp; the cafe confirms availability, delivery fees and payment arrangements.`}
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
                  <div>
                    <h3>{i.name}</h3>
                    <p>{i.description}</p>
                    <span className="price">{priceLabel(i.price)}</span>
                  </div>
                  {i.image && <FoodPhoto image={i.image} alt={i.name} sizes="128px" />}
                  <AddToBasket item={i} />
                </article>
              ))}
          </div>
          <aside className="basket" id="my-plate">
            <h2>My Plate</h2>
            <div aria-live="polite">
              {!active.length ? (
                <p>Your plate is empty. Add something delicious.</p>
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
                if (fulfilment === "Delivery" && deliveryDetailsError(delivery)) {
                  setError(deliveryDetailsError(delivery));
                  return;
                }
                setError("");
                const message = `Order request\n${active.map((i) => `${basket[i.id]} × ${i.name} — ${i.price === null ? "price to be confirmed" : priceLabel(i.price)}`).join("\n")}\nFood total: ${total === null ? "to be confirmed" : priceLabel(total)}\n${fulfilment}\nName: ${data.get("name")}\nPhone: ${phone}\n${deliveryMessage(fulfilment, delivery)}\nInstructions: ${data.get("instructions")}\nPlease confirm any unlisted prices, availability, delivery fee and payment arrangements.`;
                openWhatsApp(message);
              }}
            >
              <div className="choice">
                {["Takeaway", "Delivery"].map((v) => (
                  <label key={v}>
                    <input
                      type="radio"
                      name="fulfilment"
                      value={v}
                      checked={fulfilment === v}
                      onChange={() => {
                        setFulfilment(v);
                        setError("");
                      }}
                    />
                    {v}
                  </label>
                ))}
              </div>
              <Link to="/reserve" className="text-link">
                Eating in? Book a table
              </Link>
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
                <DeliveryLocation details={delivery} onChange={setDelivery} />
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
