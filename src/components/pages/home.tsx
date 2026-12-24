import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Utensils, Leaf, Heart } from "lucide-react";
import { Eyebrow, FoodPhoto, DishCard, Visit } from "@/components/cafe";
import { menu } from "../../../content/business";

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
            image="kienyeji"
            alt="Chicken with ugali, greens and kachumbari"
            priority
            className="hero-image"
          />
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
          {menu
            .filter((item) => item.image)
            .map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
        </div>
        <div className="photo-note">
          Prices are in Kenyan shillings. Availability is confirmed by the cafe.
        </div>
      </section>
      <section className="story-band">
        <div className="container section story-grid">
          <div className="story-copy">
            <Eyebrow>More than a meal</Eyebrow>
            <h2>
              Good food.
              <br />
              Genuine moments.
            </h2>
          </div>
          <div className="story-copy">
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
