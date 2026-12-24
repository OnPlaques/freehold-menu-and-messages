export const business = {
  name: "Freehold Chicken Cafe",
  city: "Nakuru, Kenya",
  phone: "0720978986",
  whatsapp: "0720978986",
  address: "",
  email: "",
  hours: "",
  parking: "",
  mapUrl: "",
  directionsUrl: "",
  siteUrl: "",
  socials: [] as { name: string; url: string }[],
};
export const categories = ["All", "Chicken", "Meals", "Sides", "Breakfast", "Drinks"] as const;
export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number | null;
  image?: "roast" | "fried" | "grilled" | "breakfast";
  dietary: string;
  spice: string;
};
export const menu: MenuItem[] = [
  {
    id: "roast",
    name: "Whole Roast Chicken",
    description:
      "Golden, tender chicken, made for sharing. Suggested pairing: chips and fresh greens.",
    category: "Chicken",
    price: null,
    image: "roast",
    dietary: "Allergen information awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "fried",
    name: "Crispy Fried Chicken",
    description:
      "A golden crunch, a tender centre. Suggested pairing: chips and your favourite drink.",
    category: "Chicken",
    price: null,
    image: "fried",
    dietary: "Allergen information awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "grilled",
    name: "Grilled Chicken & Ugali",
    description: "Grilled chicken alongside ugali and sukuma wiki. A comforting Kenyan plate.",
    category: "Meals",
    price: null,
    image: "grilled",
    dietary: "Allergen information awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "chips",
    name: "Chips",
    description: "A simple companion to your chicken.",
    category: "Sides",
    price: null,
    dietary: "Ingredients awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "chapati",
    name: "Chapati",
    description: "A comforting addition to your meal.",
    category: "Sides",
    price: null,
    dietary: "Ingredients awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "breakfast",
    name: "Freehold Breakfast",
    description: "Start your day with a comforting breakfast plate. Contents to be confirmed.",
    category: "Breakfast",
    price: null,
    image: "breakfast",
    dietary: "Allergen information awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "tea",
    name: "Kenyan Tea",
    description: "A warm cup and a moment to slow down.",
    category: "Drinks",
    price: null,
    dietary: "Milk options to be confirmed",
    spice: "Not applicable",
  },
  {
    id: "coffee",
    name: "Coffee",
    description: "For mornings, conversations and everything in between.",
    category: "Drinks",
    price: null,
    dietary: "Milk options to be confirmed",
    spice: "Not applicable",
  },
  {
    id: "juice",
    name: "Fresh Juice",
    description: "A bright, refreshing companion. Available flavours to be confirmed.",
    category: "Drinks",
    price: null,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
];
export const articles = [
  {
    slug: "a-chicken-worth-sharing",
    title: "A chicken worth sharing",
    category: "Around the table",
    intro: "Some of the best meals begin with one plate in the middle of the table.",
    body: "Sharing a meal creates a little room for conversation. A roast chicken, a favourite side and a table of familiar faces can turn an ordinary afternoon into something memorable.",
  },
  {
    slug: "the-comfort-of-a-kenyan-plate",
    title: "The comfort of a Kenyan plate",
    category: "Food & culture",
    intro: "A reflection on familiar flavours, ugali and the pleasure of a simple meal.",
    body: "Food does not have to be complicated to be meaningful. Ugali and greens alongside grilled chicken offer a familiar combination of textures and flavours. This draft is an editorial concept, not a claim about the cafe’s history or sourcing.",
  },
  {
    slug: "make-time-for-mornings",
    title: "Make time for mornings",
    category: "Slow mornings",
    intro: "A cup of tea, a good breakfast and a gentler start to the day.",
    body: "There is something lovely about taking a moment before the day begins. Breakfast can be an invitation to pause, catch up with a friend or simply enjoy a warm cup of tea.",
  },
];
