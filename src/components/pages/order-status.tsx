import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ContactAction, Eyebrow } from "@/components/cafe";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { validMpesaCode } from "@/lib/order-schema";
import { submitPayment } from "@/lib/orders.functions";
import { orderQuery, type CustomerOrder } from "@/lib/shop-query";
import { openWhatsApp } from "@/lib/whatsapp";
import { deliveryMessage } from "../../../content/delivery";
import { priceLabel } from "../../../content/rules";

/** What the customer needs to know or do now. */
function stage(o: CustomerOrder): { title: string; text: string; pay?: boolean } {
  const delivery = o.fulfilment === "delivery";
  if (o.status === "cancelled") {
    return { title: "Order cancelled", text: "Call or message the cafe if this is a surprise." };
  }
  if (o.status === "done") {
    return {
      title: delivery ? "Order delivered" : "Order collected",
      text: "Thank you. Enjoy your meal.",
    };
  }
  if (o.status === "assigned") {
    return { title: "Your rider has your order", text: "Please keep your phone close." };
  }
  if (o.status === "paid") {
    return {
      title: "Your order is confirmed",
      text: delivery
        ? "The cafe has your payment. A rider will bring your food."
        : "The cafe has your payment. You can collect your food from the cafe.",
    };
  }
  if (o.payment?.status === "submitted") {
    return {
      title: "Checking your payment",
      text: `The cafe is checking code ${o.payment.code}. Your order is complete once they confirm it.`,
    };
  }
  if (o.total === null) {
    return {
      title: "We have your order",
      text: "The cafe will confirm your delivery fee. You will see the total here.",
    };
  }
  if (!o.tillNumber) {
    return {
      title: "We have your order",
      text: "The cafe will contact you about payment. Your order is complete once they confirm it.",
    };
  }
  return o.payment?.status === "rejected"
    ? {
        title: "We could not find that payment",
        text: `The cafe did not find code ${o.payment.code}. Check your M-Pesa message and enter the code again.`,
        pay: true,
      }
    : {
        title: "Pay to complete your order",
        text: "Your order is saved. It is complete once the cafe confirms your payment.",
        pay: true,
      };
}

function whatsAppMessage(o: CustomerOrder) {
  return [
    `Hello Freehold Chicken Cafe, this is about order ${o.number}.`,
    ...o.items.map((i) => `${i.quantity} × ${i.name}`),
    `Food total: ${priceLabel(o.foodTotal)}`,
    ...(o.fulfilment === "delivery"
      ? [
          deliveryMessage("Delivery", o.delivery),
          `Delivery fee: ${o.deliveryFee === null ? "to be confirmed" : priceLabel(o.deliveryFee)}`,
        ]
      : ["Takeaway"]),
    ...(o.total === null ? [] : [`Total: ${priceLabel(o.total)}`]),
    ...(o.payment ? [`M-Pesa code: ${o.payment.code}`] : []),
    `Name: ${o.name}`,
    `Phone: ${o.phone}`,
    ...(o.instructions ? [`Instructions: ${o.instructions}`] : []),
  ].join("\n");
}

export function OrderStatusPage({
  orderKey,
  initial,
}: {
  orderKey: string;
  initial: CustomerOrder;
}) {
  const { data, isError } = useQuery({ ...orderQuery(orderKey), initialData: initial });
  const order = data ?? initial;
  const now = stage(order);
  return (
    <div className="container">
      <div className="page-intro booking-band">
        <div className="booking" role="status">
          <Eyebrow>Order {order.number}</Eyebrow>
          <h1>{now.title}</h1>
          <p>{now.text}</p>
        </div>
      </div>
      <div className="booking booking-body">
        {isError && (
          <p className="notice" role="alert">
            Not updating right now. Please check your connection.
          </p>
        )}
        {now.pay && order.total !== null && order.tillNumber && (
          <PayPanel orderKey={orderKey} till={order.tillNumber} total={order.total} />
        )}
        <section className="form-panel booking-ticket" aria-labelledby="order-dishes">
          <h2 id="order-dishes">Your {order.fulfilment}</h2>
          <dl>
            {order.items.map((i) => (
              <div key={i.id}>
                <dt>
                  {i.quantity} × {i.name}
                </dt>
                <dd>{priceLabel(i.unit_price * i.quantity)}</dd>
              </div>
            ))}
            {order.fulfilment === "delivery" && (
              <div>
                <dt>Delivery fee</dt>
                <dd>
                  {order.deliveryFee === null
                    ? "The cafe will confirm"
                    : priceLabel(order.deliveryFee)}
                </dd>
              </div>
            )}
            <div className="order-total">
              <dt>Total</dt>
              <dd>{order.total === null ? "To be confirmed" : priceLabel(order.total)}</dd>
            </div>
          </dl>
        </section>
        <p className="field-hint">Keep this page open or save its link to follow your order.</p>
        <div className="booking-actions">
          <button className="btn btn-outline" onClick={() => openWhatsApp(whatsAppMessage(order))}>
            <WhatsAppIcon /> Message the cafe
          </button>
          <ContactAction kind="call" className="btn btn-outline">
            Call the cafe
          </ContactAction>
        </div>
      </div>
    </div>
  );
}

function PayPanel({ orderKey, till, total }: { orderKey: string; till: string; total: number }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const send = useServerFn(submitPayment);
  const pay = useMutation({
    mutationFn: (value: string) => send({ data: { key: orderKey, code: value } }),
    onSuccess: (result) => {
      if (result === "used") {
        return setError("That code was already used for another order. Please check it.");
      }
      return queryClient.invalidateQueries({ queryKey: ["order", orderKey] });
    },
    onError: () => setError("That did not go through. Check your connection and try again."),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!validMpesaCode(code)) {
      return setError("Enter the 10 letters and numbers at the start of your M-Pesa message.");
    }
    setError("");
    pay.mutate(code);
  };
  return (
    <section className="form-panel booking-form" aria-labelledby="pay-heading">
      <h2 id="pay-heading">Pay with M-Pesa</h2>
      <dl className="pay-facts">
        <div>
          <dt>Till number</dt>
          <dd>{till}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{priceLabel(total)}</dd>
        </div>
      </dl>
      <p>
        In M-Pesa, choose Lipa na M-Pesa, then Buy Goods and Services. After paying, enter the code
        from your M-Pesa message.
      </p>
      <form className="booking-form" onSubmit={submit}>
        <label>
          M-Pesa confirmation code
          <input
            name="code"
            required
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="error-text">
            {error}
          </p>
        )}
        <button className="btn" disabled={pay.isPending}>
          {pay.isPending ? "Sending…" : "Send code"}
        </button>
      </form>
    </section>
  );
}
