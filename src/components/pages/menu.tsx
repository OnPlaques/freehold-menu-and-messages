import { Intro, DishCard, CategoryNav, MenuProblem } from "@/components/cafe";
import type { MenuItem } from "../../../content/business";

export function MenuPage({
  menu,
  category = "All",
}: {
  menu: MenuItem[] | undefined;
  category?: string;
}) {
  return (
    <div className="container">
      <Intro
        label="Fresh from our table"
        title="Something for every appetite."
        description="Explore our kuku dishes, snacks and hot and cold drinks. Prices are in Kenyan shillings; availability is confirmed by the cafe."
      />
      <div className="page-content">
        <div className="notice">
          Prices are supplied by the cafe and shown in Kenyan shillings. Ingredients, dietary notes
          and availability still require confirmation.
        </div>
        <CategoryNav category={category} to="/menu" />
        {!menu && <MenuProblem />}
        <div className="dish-grid menu-grid">
          {menu
            ?.filter((i) => category === "All" || i.category === category)
            .map((i) => (
              <div key={i.id}>
                <DishCard item={i} />
                <span className="dietary">
                  {i.dietary} · {i.spice}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
