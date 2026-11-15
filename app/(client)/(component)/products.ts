export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: "clothes";
  isSoldOut?: boolean;
  isNew?: boolean;
  description: string;
  fabric: string;
  sizes: string[];
  colors: string[];
}

export const products: Product[] = [
  {
    id: "2",
    name: "Sage Bloom Lawn Suit",
    price: 12500,
    image: "/images/imga2.jpg",
    category: "clothes",
    description:
      "Three-piece unstitched lawn suit with embroidered neckline and dupatta.",
    fabric: "Pure Lawn",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Sage", "Ivory", "Powder Blue"],
  },
  {
    id: "3",
    name: "Midnight Embroidered Kaftan",
    price: 18500,
    image: "/images/imag3.jpg",
    category: "clothes",
    isNew: true,
    description:
      "Midnight kaftan with intricate hand embroidery at the neckline.",
    fabric: "Matte Twill",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Midnight", "Emerald", "Burgundy"],
  },
  {
    id: "5",
    name: "Crimson Festive Dress",
    price: 16900,
    image: "/images/imag1.jpg",
    category: "clothes",
    description:
      "Floor-length festive dress with a softly gathered waist and full sleeves.",
    fabric: "Crepe",
    sizes: ["S", "M", "L"],
    colors: ["Crimson", "Burgundy"],
  },
  {
    id: "6",
    name: "Olive Print Co-ord Set",
    price: 11200,
    image: "/images/story.png",
    category: "clothes",
    description:
      "Relaxed co-ord set in printed cotton with a straight-cut shirt and wide trousers.",
    fabric: "Printed Cotton",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Olive", "Mustard"],
  },
  {
    id: "8",
    name: "Dusty Rose Lawn Suit",
    price: 13800,
    image: "/images/imag3.jpg",
    category: "clothes",
    description:
      "Soft dusty rose lawn suit with a printed dupatta and delicate thread work.",
    fabric: "Lawn",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Rose Gold", "Rust", "Ivory"],
  },
];
