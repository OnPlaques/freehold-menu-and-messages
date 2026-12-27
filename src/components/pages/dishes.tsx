import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  AddToBasket,
  DishCard,
  DishPhoto,
  Eyebrow,
  FoodPhoto,
  hasPhoto,
  Intro,
  MenuProblem,
} from "@/components/cafe";
import type { MenuItem } from "../../../content/business";
import { priceLabel } from "../../../content/rules";

export function SignaturePage({ menu }: { menu: MenuItem[] | undefined }) {
  const chicken = menu?.filter((i) => i.category === "Chicken") ?? [];
  const signatures = chicken.filter(hasPhoto);
  const otherChicken = chicken.filter((i) => !hasPhoto(i));
  return (
    <div className="container">
      <Intro
        label="The heart of our menu"
        title="Chicken. Beautifully uncomplicated."
        description="Quarter, half, three-quarter and full chicken, plus quarter chicken with mukimo, chapati or ugali. Prices are in Kenyan shillings."
      />
      <div className="page-content">
        {!menu && <MenuProblem />}
        {signatures.map((i, index) => (
          <article className="editorial-row" key={i.id}>
            <div className="editorial-image">
              <DishPhoto item={i} />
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
        {otherChicken.length > 0 && <h2 className="more-heading">More chicken, your way.</h2>}
        <div className="dish-grid">
          {otherChicken.map((i) => (
            <DishCard key={i.id} item={i} photo={false} />
          ))}
        </div>
      </div>
    </div>
  );
}
export function BreakfastPage({ menu }: { menu: MenuItem[] | undefined }) {
  return (
    <div className="container">
      <Intro
        label="Hot drinks & light bites"
        title="A warm cup. A little something."
        description="Tea, kahawa, chocolate, cold drinks and snacks. Serving times and availability are confirmed by the cafe."
      />
      <div className="page-content">
        <div className="editorial-row">
          <FoodPhoto image="chapati" alt="Golden chapatis on a plate" />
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
            <div className="hero-buttons">
              <Link to="/order" search={{ category: "Snacks" }} className="btn">
                Order snacks <ArrowRight size={14} />
              </Link>
              <Link to="/order" search={{ category: "Drinks" }} className="btn btn-outline">
                Order drinks
              </Link>
            </div>
          </div>
        </div>
        {!menu && <MenuProblem />}
        <div className="dish-grid">
          {menu
            ?.filter((i) => ["Snacks", "Drinks"].includes(i.category))
            .map((i) => (
              <DishCard key={i.id} item={i} photo={false} />
            ))}
        </div>
      </div>
    </div>
  );
}
