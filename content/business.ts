export const business = {
  name: "Freehold Chicken Cafe",
  city: "Nakuru, Kenya",
  phone: "0720978986",
  whatsapp: "0720978986",
  address: "0° 18′ 49″ S, 36° 3′ 52″ E",
  email: "freeholdchickencafe@gmail.com",
  hours: "7:30 AM – 9:00 PM",
  parking: "Ample parking available.",
  delivery: "Delivery is available around Nakuru, as far as Mogotio and Gilgil.",
  history:
    "Our story began in 2001 as Afraha Chicken, founded by the late Paul Maina. In 2005, we rebranded as Freehold Chicken Cafe. Today, we remain a family business, run by Nelius Maina.",
  heritage:
    "Known for kienyeji delicacies in Nakuru town, we bring together familiar flavours, affordable prices and welcoming service.",
  mapUrl: "https://www.google.com/maps?q=-0.3136,36.06441&z=17&output=embed",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=-0.3136%2C36.06441",
  siteUrl: "",
};
export const categories = ["All", "Chicken", "Snacks", "Drinks"] as const;
export const story = {
  beginnings: [
    "Our story began in 2001, when the late Paul Maina founded Afraha Chicken in Nakuru. In 2005, the business became Freehold Chicken Cafe, the name we proudly carry today.",
    "Now run by Nelius Maina, Freehold remains a family business. Known for our kienyeji delicacies, we offer familiar Kenyan flavours, affordable meals and welcoming service in the heart of Nakuru town.",
  ],
  philosophy:
    "We believe a good meal should be simple, satisfying and served with care. From our chicken dishes to the welcome at your table, we want every visit to feel comfortable and unhurried — a chance to enjoy good food and good company.",
};
export const bundledPhotos = ["chapati", "mukimo", "kienyeji", "plainChicken"] as const;
export type BundledPhoto = (typeof bundledPhotos)[number];
export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number | null;
  image?: BundledPhoto;
  photoUrl?: string;
  soldOut?: boolean;
  dietary: string;
  spice: string;
};
// The menu the owner first supplied. The live menu is in the database, edited in Staff → Menu.
export const menu: MenuItem[] = [
  {
    id: "quarter-kuku-plain",
    name: "¼ Chicken Plain",
    description: "A quarter chicken, served plain.",
    category: "Chicken",
    price: 350,
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "half-kuku-plain",
    name: "½ Chicken Plain",
    description: "A half chicken, served plain.",
    category: "Chicken",
    price: 700,
    image: "plainChicken",
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "three-quarter-kuku-plain",
    name: "¾ Chicken Plain",
    description: "Three quarters of a chicken, served plain.",
    category: "Chicken",
    price: 900,
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "quarter-kuku-ugali",
    name: "¼ Chicken Ugali",
    description: "A quarter chicken served with ugali.",
    category: "Chicken",
    price: 400,
    image: "kienyeji",
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "quarter-kuku-chapati",
    name: "¼ Chicken Chapo",
    description: "A quarter chicken served with chapati.",
    category: "Chicken",
    price: 390,
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "quarter-kuku-mokimo",
    name: "¼ Chicken Mukimo",
    description: "A quarter chicken served with mukimo.",
    category: "Chicken",
    price: 430,
    image: "mukimo",
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "kuku-full",
    name: "1 Full Chicken",
    description: "A full chicken.",
    category: "Chicken",
    price: 1400,
    dietary: "Ingredients awaiting confirmation",
    spice: "Spice level to be confirmed",
  },
  {
    id: "chapati",
    name: "Chapati",
    description: "One chapati.",
    category: "Snacks",
    price: 40,
    image: "chapati",
    dietary: "Ingredients awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "one-egg",
    name: "1 Egg",
    description: "One egg.",
    category: "Snacks",
    price: 35,
    dietary: "Ingredients awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "spanish-omelette",
    name: "Spanish Omelette",
    description: "A Spanish omelette from the snacks menu.",
    category: "Snacks",
    price: 100,
    dietary: "Ingredients awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "bandika",
    name: "Bandika",
    description: "A snack from the Freehold menu.",
    category: "Snacks",
    price: 50,
    dietary: "Ingredients awaiting confirmation",
    spice: "To be confirmed",
  },
  {
    id: "tea",
    name: "Tea",
    description: "A hot cup of tea.",
    category: "Drinks",
    price: 40,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "chocolate",
    name: "Chocolate",
    description: "A hot chocolate drink.",
    category: "Drinks",
    price: 50,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "kahawa",
    name: "Kahawa",
    description: "A hot cup of kahawa.",
    category: "Drinks",
    price: 50,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "milk-glass",
    name: "Milk Glass",
    description: "A glass of milk.",
    category: "Drinks",
    price: 70,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "soda-300",
    name: "Soda (300 ml)",
    description: "A 300 ml cold soda.",
    category: "Drinks",
    price: 50,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "club-soda-500",
    name: "Club Soda (500 ml)",
    description: "A 500 ml bottle of club soda.",
    category: "Drinks",
    price: 70,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "delmonte",
    name: "Delmonte",
    description: "A cold Delmonte drink.",
    category: "Drinks",
    price: 300,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "afia",
    name: "Afia",
    description: "A cold Afia drink.",
    category: "Drinks",
    price: 70,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "water-500",
    name: "Mineral Water (500 ml)",
    description: "A 500 ml bottle of mineral water.",
    category: "Drinks",
    price: 40,
    dietary: "Ingredients awaiting confirmation",
    spice: "Not applicable",
  },
  {
    id: "water-1l",
    name: "Mineral Water (1 L)",
    description: "A 1 litre bottle of mineral water.",
    category: "Drinks",
    price: 70,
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
