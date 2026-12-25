import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { ContactAction, Eyebrow, Intro } from "@/components/cafe";
import { business } from "../../../content/business";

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
              {business.address}
              <br />
              Nakuru, Kenya
            </p>
            <ContactAction kind="directions" className="text-link contact-link">
              {business.directionsUrl ? "Get directions ↗" : "Ask for directions on WhatsApp ↗"}
            </ContactAction>
          </div>
          <div>
            <Eyebrow>Opening hours</Eyebrow>
            <p>{business.hours}</p>
          </div>
          <div>
            <Eyebrow>Let’s talk</Eyebrow>
            <p>
              Phone:{" "}
              <ContactAction kind="call" className="text-link contact-link">
                {business.phone}
              </ContactAction>
              <br />
              <span className="whatsapp-contact">
                WhatsApp:
                <ContactAction
                  kind="whatsapp"
                  className="whatsapp-icon"
                  label="Message Freehold on WhatsApp"
                >
                  <WhatsAppIcon />
                </ContactAction>
              </span>
            </p>
            {business.email && (
              <a className="text-link contact-link" href={`mailto:${business.email}`}>
                {business.email}
              </a>
            )}
          </div>
          <div>
            <Eyebrow>Parking</Eyebrow>
            <p>{business.parking || "Please ask the cafe about parking before you visit."}</p>
          </div>
          <div>
            <Eyebrow>Delivery</Eyebrow>
            <p>{business.delivery} Please ask the cafe about fees and arrangements.</p>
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
