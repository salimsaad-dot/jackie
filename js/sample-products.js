// SAMPLE items for the preview only. Names and prices are made up; photos are free Pexels
// stock (pexels.com/license). Jackie replaces them with her own on her private page.
const DAY = 864e5;
const now = Date.now();
const S = (labels, price, sold = []) => labels.map((label) => ({ label, price, soldOut: sold.includes(label) }));

const raw = [
  { id: "s-red-heels", name: "Red Pointed Heels", category: "heels",
    photos: ["images/heels-red.jpg"],
    description: "Glossy red, pointed toe, about 10 cm heel.",
    options: S(["37", "38", "39", "40", "41"], 300, ["37"]), age: 1 },
  { id: "s-burgundy-pumps", name: "Wine Patent Pumps", category: "heels",
    photos: ["images/heels-burgundy.jpg"],
    description: "Patent finish, slim heel. Dresses up any outfit.",
    options: S(["38", "39", "40", "41"], 280), age: 2 },
  { id: "s-red-bag", name: "Red Top-Handle Bag", category: "bags",
    photos: ["images/bag-red.jpg"],
    description: "Structured shape with a zip top. Fits a phone, purse and makeup.",
    options: S(["One size"], 220), age: 3 },
  { id: "s-ruched-slides", name: "Ruched Slides", category: "slippers",
    photos: ["images/slippers-white.jpg"],
    description: "Soft padded strap, comfy flat sole.",
    options: S(["37", "38", "39", "40", "41"], 120), choiceTitle: "Colour", choices: ["White", "Black"], age: 4 },
  { id: "s-quilted-tote", name: "Quilted Tote", category: "bags",
    photos: ["images/bag-pink.jpg"],
    description: "Roomy everyday tote with long handles.",
    options: S(["One size"], 260), choiceTitle: "Colour", choices: ["Pink", "Wine"], age: 5 },
  { id: "s-black-heels", name: "Black Stilettos", category: "heels",
    photos: ["images/heels-black.jpg"],
    description: "The classic black heel. Goes with everything.",
    options: S(["37", "38", "39", "40", "41"], 250), age: 6 },
  { id: "s-jelly-slides", name: "Flower Jelly Slides", category: "slippers",
    photos: ["images/slippers-floral.jpg"],
    description: "Waterproof, with flower details on the strap.",
    options: S(["37", "38", "39", "40"], 90), choiceTitle: "Colour", choices: ["Pink", "Black", "Mint"], age: 8 },
  { id: "s-flower-bag", name: "Embroidered Flower Bag", category: "bags",
    photos: ["images/bag-floral.jpg"],
    options: S(["One size"], 240), age: 9 },
  { id: "s-blouses", name: "Soft Blouses", category: "clothes",
    photos: ["images/blouses.jpg"],
    description: "Light, flowy and easy to wear. Pick your colour.",
    options: S(["S", "M", "L", "XL"], 150), choiceTitle: "Colour", choices: ["Sage", "Blush", "Cream"], age: 10 },
  { id: "s-slip-dress", name: "Silk Slip Dress", category: "clothes",
    photos: ["images/dress-silk.jpg"],
    description: "Pre-order: pay a deposit to reserve your size.",
    options: S(["S", "M", "L"], 320), preorder: true, age: 0 },
  { id: "s-barrel-bag", name: "Mini Barrel Bag", category: "bags",
    photos: ["images/bag-pair.jpg"],
    options: S(["One size"], 200), choiceTitle: "Colour", choices: ["Wine", "Taupe"], soldOut: true, age: 20 },
];

export const SAMPLE_PRODUCTS = raw.map(({ age, ...p }) => ({
  description: "", choiceTitle: "", choices: [], condition: "", soldOut: false, hidden: false, preorder: false,
  ...p,
  createdAt: now - age * DAY - 1000,
  sample: true,
}));
