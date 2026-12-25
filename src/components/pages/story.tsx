import { Eyebrow, Intro } from "@/components/cafe";
import { business } from "../../../content/business";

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
          <div>
            <Eyebrow>Our beginnings</Eyebrow>
            <h2>A family story, since 2001.</h2>
          </div>
          <div>
            <p>{business.history}</p>
            <p>{business.heritage}</p>
          </div>
        </div>
        <div className="editorial-row">
          <div>
            <Eyebrow>Our philosophy</Eyebrow>
            <h2>
              Keep it simple.
              <br />
              Make it matter.
            </h2>
          </div>
          <div>
            <p>
              Our brand is centred on comforting chicken dishes and a warm, unhurried restaurant
              experience. These are the values we want every visit to express.
            </p>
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
