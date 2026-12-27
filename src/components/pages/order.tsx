import { useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Plus, Minus, Trash2 } from "lucide-react";
import {
  AddToBasket,
  CategoryNav,
  ConfigurationNotice,
  DishPhoto,
  hasPhoto,
  Intro,
  MenuProblem,
} from "@/components/cafe";
import { useBasket } from "@/hooks/use-basket";
import { DeliveryLocation } from "@/components/delivery-location";
import type { OrderInput } from "@/lib/order-schema";
import { placeOrder } from "@/lib/orders.functions";
import type { Shop } from "@/lib/shop-query";
import {
  deliveryDetailsError,
  deliveryFee,
  distanceFromCafeKm,
  type DeliveryDetails,
} from "../../../content/delivery";
import { business } from "../../../content/business";
import { priceLabel, basketTotal, validKenyanPhone, canSendOrder } from "../../../content/rules";

export function OrderPage({ shop, category = "All" }: { shop: Shop | null; category?: string }) {
  const { basket, change, remove, clear } = useBasket();
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [fulfilment, setFulfilment] = useState("Takeaway");
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<DeliveryDetails>({
    area: "",
    address: "",
    location: null,
  });
  const menu = shop?.menu ?? [];
  const chosen = menu.filter((i) => (basket[i.id] ?? 0) > 0);
  const active = chosen.filter((i) => !i.soldOut);
  const total = basketTotal(active, basket);
  const km =
    fulfilment === "Delivery" && delivery.location ? distanceFromCafeKm(delivery.location) : null;
  const fee =
    fulfilment === "Takeaway" ? 0 : km === null || !shop ? null : deliveryFee(km, shop.rates);

  // One key per attempt at the same order, so a retry never orders twice.
  const attempt = useRef({ about: "", key: "" });
  const send = useServerFn(placeOrder);
  const refreshMenu = () => {
    queryClient.removeQueries({ queryKey: ["shop"] });
    return router.invalidate();
  };
  const order = useMutation({
    mutationFn: (data: OrderInput) => send({ data }),
    onSuccess: async (result) => {
      if (result.status === "placed") {
        await navigate({ to: "/order/$key", params: { key: result.key } });
        clear();
      } else if (result.status === "too_far") {
        setError("That location is outside our delivery area. Choose another, or call the cafe.");
      } else {
        if (result.status === "unavailable") result.items.forEach(remove);
        setError(
          result.status === "unavailable"
            ? "Some dishes are no longer available, so we took them off your plate. Please check it and order again."
            : "A price has just changed. Please check your plate and order again.",
        );
        await refreshMenu();
      }
    },
    onError: () => setError("Your order was not sent. Check your connection and try again."),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const phone = String(data.get("phone") ?? "");
    if (!validKenyanPhone(phone)) {
      setError("Enter a valid Kenyan phone number, such as 07…, 01… or +254….");
      return;
    }
    if (!canSendOrder(active, basket) || total === null) return;
    if (fulfilment === "Delivery" && deliveryDetailsError(delivery)) {
      setError(deliveryDetailsError(delivery));
      return;
    }
    setError("");
    const details = {
      items: active.map((i) => ({ id: i.id, quantity: basket[i.id] ?? 0 })),
      expectedFood: total,
      fulfilment: fulfilment === "Delivery" ? ("delivery" as const) : ("takeaway" as const),
      name: String(data.get("name") ?? ""),
      phone,
      ...(fulfilment === "Delivery" ? delivery : { area: "", address: "", location: null }),
      instructions: String(data.get("instructions") ?? ""),
      website: String(data.get("website") ?? ""),
    };
    const about = JSON.stringify(details);
    if (attempt.current.about !== about) attempt.current = { about, key: crypto.randomUUID() };
    order.mutate({ submissionKey: attempt.current.key, ...details });
  };
  return (
    <div className="container">
      <Intro
        label="Good food, your way"
        title="Your next good meal."
        description={`Build your plate for takeaway or delivery. ${business.delivery} Your order is complete once the cafe confirms your payment.`}
      />
      <div className="page-content">
        <ConfigurationNotice />
        {!shop && <MenuProblem />}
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
                  {hasPhoto(i) && <DishPhoto item={i} sizes="128px" />}
                  <AddToBasket item={i} />
                </article>
              ))}
          </div>
          <aside className="basket" id="my-plate">
            <h2>My Plate</h2>
            <div aria-live="polite">
              {!chosen.length ? (
                <p>Your plate is empty. Add something delicious.</p>
              ) : (
                chosen.map((i) => (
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
                      <span>{i.soldOut ? "Not available today" : priceLabel(i.price)}</span>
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
              <span>{priceLabel(total)}</span>
            </div>
            {fulfilment === "Delivery" && (
              <div className="total total-line">
                <span>Delivery fee</span>
                <span>{fee === null ? "The cafe will confirm" : priceLabel(fee)}</span>
              </div>
            )}
            {fulfilment === "Delivery" && fee !== null && total !== null && total > 0 && (
              <div className="total total-line">
                <span>Total</span>
                <span>{priceLabel(total + fee)}</span>
              </div>
            )}
            <form className="form-stack" onSubmit={submit}>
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
                <input name="name" required maxLength={80} autoComplete="name" />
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
                <DeliveryLocation
                  details={delivery}
                  rates={shop?.rates ?? { baseFee: null, perKm: null }}
                  onChange={setDelivery}
                />
              )}
              <label>
                Special instructions
                <textarea
                  name="instructions"
                  maxLength={500}
                  placeholder="Anything you would like us to know?"
                />
              </label>
              <input
                className="form-extra"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              {error && (
                <p role="alert" className="error-text">
                  {error}
                </p>
              )}
              <button className="btn" disabled={!canSendOrder(active, basket) || order.isPending}>
                {order.isPending ? "Placing your order…" : "Place order"} <ArrowRight size={14} />
              </button>
              <span className="dietary">
                No card payments here. The next page shows how to pay and lets you message the cafe
                on WhatsApp.
              </span>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
