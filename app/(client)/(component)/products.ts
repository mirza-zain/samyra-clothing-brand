export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: "clothes" | "hijabs";
  isSoldOut?: boolean;
  isNew?: boolean;
  description: string;
  fabric: string;
  sizes: string[];
  colors: string[];
}

export const products: Product[] = [
  {
    id: "1",
    name: "Ivory Emilia Hijab Set",
    price: 4800,
    image: "/images/product-7.jpg",
    category: "hijabs",
    isNew: true,
    description:
      "Premium chiffon hijab set with matching underscarf and pins. Lightweight and breathable for all-day comfort.",
    fabric: "Premium Chiffon",
    sizes: ["One Size"],
    colors: ["Ivory", "Blush", "Sage", "Midnight"],
  },
  {
    id: "2",
    name: "Sage Bloom Lawn Suit",
    price: 12500,
    image: "/images/product-8.jpg",
    category: "clothes",
    description:
      "3-piece unstitched lawn suit with embroidered neckline and dupatta. Perfect for semi-formal gatherings.",
    fabric: "Pure Lawn",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Sage", "Ivory", "Powder Blue"],
  },
  {
    id: "3",
    name: "Midnight Embroidered Kaftan",
    price: 18500,
    image: "/images/product-5.jpg",
    category: "clothes",
    isNew: true,
    description:
      "Midnight kaftan with intricate hand embroidery. Ideal for dinner wear and festive occasions.",
    fabric: "Matte Twill",
    sizes: ["M", "L", "XL"],
    colors: ["Midnight", "Emerald", "Burgundy"],
  },
  {
    id: "4",
    name: "Blush Chiffon Hijab",
    price: 3200,
    image: "/images/product-3.jpg",
    category: "hijabs",
    description:
      "Soft blush chiffon hijab with finished edges. A wardrobe essential for everyday modest wear.",
    fabric: "Chiffon",
    sizes: ["One Size"],
    colors: ["Blush", "Ivory", "Rose Gold"],
  },
  {
    id: "5",
    name: "Crimson Festive Dress",
    price: 16900,
    image: "/images/product-6.jpg",
    category: "clothes",
    isSoldOut: true,
    description:
      "Crimson festive dress with fine gold detailing. Designed for weddings and celebratory events.",
    fabric: "Silk Karandi",
    sizes: ["S", "M", "L"],
    colors: ["Crimson"],
  },
  {
    id: "6",
    name: "Olive Print Co-ord Set",
    price: 11200,
    image: "/images/product-4.jpg",
    category: "clothes",
    description:
      "Olive printed co-ord set with tunic and trousers. Comfortable and chic for everyday wear.",
    fabric: "Lawn Print",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Olive", "Mustard", "Rust"],
  },
  {
    id: "7",
    name: "Pearl White Hijab Set",
    price: 5200,
    image: "/images/product-9.jpg",
    category: "hijabs",
    isNew: true,
    description:
      "Pearl white hijab set with a satin finish. Elegant and versatile for formal and casual wear.",
    fabric: "Satin Chiffon",
    sizes: ["One Size"],
    colors: ["Pearl White", "Champagne"],
  },
  {
    id: "8",
    name: "Dusty Rose Lawn Suit",
    price: 13800,
    image: "/images/product-2.jpg",
    category: "clothes",
    description:
      "Dusty rose lawn suit with delicate embroidery. Perfect for spring and summer occasions.",
    fabric: "Pure Lawn",
    sizes: ["S", "M", "L", "XL"],
    colors: ["Dusty Rose", "Mint", "Lavender"],
  },
];
