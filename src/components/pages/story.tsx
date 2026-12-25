import { Eyebrow } from "@/components/cafe";
import { story } from "../../../content/business";

export function StoryPage() {
  return (
    <div className="container">
      <div className="page-content story-content">
        <div className="editorial-row">
          <div>
            <Eyebrow>Our beginnings</Eyebrow>
            <h1 className="story-title">A family story, since 2001.</h1>
          </div>
          <div>
            {story.beginnings.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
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
            <p>{story.philosophy}</p>
          </div>
        </div>
        <div className="values">
          {[
            [
              "Quality",
              "Thoughtful preparation and attentive service, from the first welcome to the last bite.",
            ],
            ["Comfort", "Familiar flavours and a warm welcome that make you feel at home."],
            [
              "Connection",
              "Good food shared with the people who matter, and time to enjoy it together.",
            ],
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
