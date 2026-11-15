import { config } from "dotenv";
import { Pool } from "@neondatabase/serverless";

config({ path: ".env.local" });
config({ path: ".env" });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const HEX = {
  Ivory: "#F3EDE2",
  Blush: "#D9B4B8",
  Sage: "#9CAE9B",
  Midnight: "#1C1B22",
  Emerald: "#2F5D4A",
  Burgundy: "#661013",
  Crimson: "#8E1B24",
  Olive: "#6B6B45",
  Mustard: "#C79A3B",
  Rust: "#A4552F",
  "Powder Blue": "#C3D3DE",
  "Rose Gold": "#C9A08E",
  Champagne: "#E3D2B4",
  "Pearl White": "#F5F2EA",
};

const color = (name) => ({ name, hex: HEX[name] });

function matrix(sizes, colors, stockAt) {
  const variants = [];
  sizes.forEach((size, sizeIndex) => {
    colors.forEach((entry, colorIndex) => {
      variants.push({
        size,
        color: entry,
        stock: stockAt(sizeIndex, colorIndex),
      });
    });
  });
  return variants;
}

const items = [
  {
    name: "Ivory Emilia Hijab Set",
    description:
      "Premium chiffon hijab set with matching underscarf and pins. Lightweight and breathable for all-day comfort.",
    category: "hijabs",
    price: 4800,
    images: ["/images/product-7.jpg"],
    colors: ["Ivory", "Blush", "Sage", "Midnight"].map(color),
    sizes: ["One Size"],
    variants: matrix(["One Size"], ["Ivory", "Blush", "Sage", "Midnight"], (_, c) => [9, 7, 5, 6][c]),
    fabric: "Premium chiffon",
    care: "Hand wash cold, line dry in shade.",
    isNew: true,
  },
  {
    name: "Sage Bloom Lawn Suit",
    description:
      "Three-piece unstitched lawn suit with embroidered neckline and dupatta. Cut for semi-formal gatherings and warm afternoons.",
    category: "clothes",
    price: 12500,
    images: ["/images/product-8.jpg"],
    colors: ["Sage", "Ivory", "Powder Blue"].map(color),
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: matrix(["XS", "S", "M", "L", "XL"], ["Sage", "Ivory", "Powder Blue"], (s, c) => 3 + ((s + c) % 4)),
    fabric: "Pure lawn",
    care: "Dry clean recommended. Cool iron on reverse.",
    isNew: false,
  },
  {
    name: "Midnight Embroidered Kaftan",
    description:
      "Midnight kaftan with intricate hand embroidery at the neckline. Ideal for dinner wear and festive occasions.",
    category: "clothes",
    price: 18500,
    images: ["/images/product-5.jpg"],
    colors: ["Midnight", "Emerald", "Burgundy"].map(color),
    sizes: ["S", "M", "L", "XL"],
    variants: matrix(["S", "M", "L", "XL"], ["Midnight", "Emerald", "Burgundy"], (s, c) => 2 + ((s * 2 + c) % 4)),
    fabric: "Matte twill",
    care: "Dry clean only. Store folded away from sunlight.",
    isNew: true,
  },
  {
    name: "Blush Chiffon Hijab",
    description:
      "Everyday chiffon hijab with a soft drape and matte finish. Finished with hand-rolled edges.",
    category: "hijabs",
    price: 3200,
    images: ["/images/product-3.jpg"],
    colors: ["Blush", "Ivory", "Rose Gold"].map(color),
    sizes: ["One Size"],
    variants: matrix(["One Size"], ["Blush", "Ivory", "Rose Gold"], (_, c) => [12, 10, 6][c]),
    fabric: "Chiffon",
    care: "Hand wash cold, do not tumble dry.",
    isNew: false,
  },
  {
    name: "Crimson Festive Dress",
    description:
      "Floor-length festive dress with a softly gathered waist and full sleeves. Made in small batches.",
    category: "clothes",
    price: 16900,
    images: ["/images/product-6.jpg"],
    colors: ["Crimson", "Burgundy"].map(color),
    sizes: ["S", "M", "L"],
    variants: matrix(["S", "M", "L"], ["Crimson", "Burgundy"], (s, c) => [0, 3, 2, 4][(s + c) % 4]),
    fabric: "Crepe",
    care: "Dry clean only.",
    isNew: false,
  },
  {
    name: "Olive Print Co-ord Set",
    description:
      "Relaxed co-ord set in printed cotton with a straight-cut shirt and wide trousers. Easy, everyday modest dressing.",
    category: "clothes",
    price: 11200,
    images: ["/images/product-4.jpg"],
    colors: ["Olive", "Mustard"].map(color),
    sizes: ["XS", "S", "M", "L", "XL"],
    variants: matrix(["XS", "S", "M", "L", "XL"], ["Olive", "Mustard"], (s, c) => 2 + ((s + c) % 5)),
    fabric: "Printed cotton",
    care: "Machine wash cold, gentle cycle.",
    isNew: false,
  },
  {
    name: "Pearl White Hijab Set",
    description:
      "Pearl white hijab with a matching underscarf, cut from a lightweight crepe that holds its shape all day.",
    category: "hijabs",
    price: 5200,
    images: ["/images/product-9.jpg"],
    colors: ["Pearl White", "Ivory", "Champagne"].map(color),
    sizes: ["One Size"],
    variants: matrix(["One Size"], ["Pearl White", "Ivory", "Champagne"], (_, c) => [8, 6, 4][c]),
    fabric: "Crepe",
    care: "Hand wash cold, line dry.",
    isNew: true,
  },
  {
    name: "Dusty Rose Lawn Suit",
    description:
      "Soft dusty rose lawn suit with a printed dupatta and delicate thread work. Unstitched, three pieces.",
    category: "clothes",
    price: 13800,
    images: ["/images/product-2.jpg"],
    colors: ["Rose Gold", "Rust", "Ivory"].map(color),
    sizes: ["S", "M", "L", "XL"],
    variants: matrix(["S", "M", "L", "XL"], ["Rose Gold", "Rust", "Ivory"], (s, c) => 2 + ((s + c) % 4)),
    fabric: "Lawn",
    care: "Dry clean recommended.",
    isNew: false,
  },
];

async function main() {
  const force = process.argv.includes("--force");
  const { rows } = await pool.query("select count(*)::int as n from products");
  if (rows[0].n > 0 && !force) {
    console.log(`Products already seeded (${rows[0].n}). Use --force to reset.`);
    await pool.end();
    return;
  }

  if (force) {
    await pool.query("delete from order_items");
    await pool.query("delete from featured_products");
    await pool.query("delete from products");
  }

  for (const item of items) {
    await pool.query(
      `insert into products
        (name, description, category, base_price, images, colors, available_sizes, variants, fabric, care, is_new, is_active)
       values ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8::jsonb,$9,$10,$11,true)`,
      [
        item.name,
        item.description,
        item.category,
        String(item.price),
        JSON.stringify(item.images),
        JSON.stringify(item.colors),
        JSON.stringify(item.sizes),
        JSON.stringify(item.variants),
        item.fabric,
        item.care,
        item.isNew,
      ],
    );
  }

  await pool.query(
    `insert into store_settings (id, delivery_fee, international_fee, free_delivery_threshold)
     values (1, '250', '2500', null)
     on conflict (id) do nothing`,
  );

  await pool.query(
    `insert into delivery_charges (city, amount, active) values
      ('Karachi','0',true),
      ('Lahore','250',true),
      ('Islamabad','250',true),
      ('Rawalpindi','250',true),
      ('Faisalabad','250',true)
     on conflict (city) do nothing`,
  );

  await pool.query(
    `insert into discount_codes (code, type, value, min_amount, active)
     values ('WELCOME10','percentage','10','0',true)
     on conflict (code) do nothing`,
  );

  console.log(`Seeded ${items.length} products.`);
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
