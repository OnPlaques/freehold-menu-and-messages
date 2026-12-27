import { Link } from "@tanstack/react-router";
import { Intro } from "@/components/cafe";
import { business } from "../../../content/business";

const faqs = [
  [
    "How do I order?",
    "Add dishes to My Plate and request your order on WhatsApp. The cafe confirms prices and availability, and your order is final only once they reply.",
  ],
  [
    "Do you offer delivery?",
    `${business.delivery} Request delivery through the order form; fees and arrangements are confirmed directly by the cafe.`,
  ],
  [
    "How do I pay?",
    "The cafe confirms payment arrangements when replying to your request. This website does not accept card payments.",
  ],
  [
    "How do table reservations work?",
    "Choose your guests, date and arrival time, then pick a free table. It is booked as soon as you tap Book. If every table is taken, send a table request and the cafe will message you when one is free.",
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
