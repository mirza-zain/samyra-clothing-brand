import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type ProductColor = {
  name: string;
  hex?: string;
  images?: string[];
};

export type ProductVariant = {
  /** Size label, e.g. XS, S, M, L, XL, XXL */
  size: string;
  /** Color name matching a ProductColor.name when product has colors */
  color?: string;
  stock: number;
  /** Optional per-variant price override; falls back to product basePrice */
  price?: number;
};

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  basePrice: numeric("base_price").notNull(),
  /** Gallery images (product-level). Color-specific images can live in colors[].images */
  images: jsonb("images").$type<string[]>().notNull().default([]),
  /** Optional color options; empty when the product has no color choice */
  colors: jsonb("colors").$type<ProductColor[]>().notNull().default([]),
  /** Declared size chart, e.g. ["XS","S","M","L","XL"] */
  availableSizes: jsonb("available_sizes").$type<string[]>().notNull().default([]),
  /** Per size or size×color stock/price entries */
  variants: jsonb("variants").$type<ProductVariant[]>().notNull().default([]),
  fabric: text("fabric"),
  care: text("care"),
  isNew: boolean("is_new").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const featuredProducts = pgTable("featured_products", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" })
    .unique(),
  position: integer("position").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  trackingId: text("tracking_id").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phoneNum: text("phone_num").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull().default("Pakistan"),
  totalAmount: numeric("total_amount").notNull(),
  subTotal: numeric("sub_total").notNull(),
  discountAmount: numeric("discount_amount").notNull().default("0"),
  deliveryAmount: numeric("delivery_amount").notNull().default("0"),
  discountCode: text("discount_code"),
  status: text("status").notNull().default("pending"),
  paymentMethod: text("payment_method").notNull().default("bank_transfer"),
  paymentStatus: text("payment_status").notNull().default("unpaid"),
  paymentReceipt: text("payment_receipt"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: numeric("price").notNull(),
  /** Human-readable selection, e.g. "M / Burgundy" */
  variantLabel: text("variant_label"),
  size: text("size"),
  color: text("color"),
});

export const discountCodes = pgTable("discount_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: text("type").notNull().default("percentage"),
  value: numeric("value").notNull(),
  minAmount: numeric("min_amount").notNull().default("0"),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
});

export const deliveryCharges = pgTable("delivery_charges", {
  id: serial("id").primaryKey(),
  city: text("city").notNull().unique(),
  amount: numeric("amount").notNull().default("0"),
  active: boolean("active").notNull().default(true),
});

/**
 * Single-row store configuration (id = 1).
 * `freeDeliveryThreshold` is null when delivery is never free automatically;
 * set `deliveryFee` to 0 for free delivery on every order.
 */
export const storeSettings = pgTable("store_settings", {
  id: integer("id").primaryKey().default(1),
  deliveryFee: numeric("delivery_fee").notNull().default("250"),
  internationalFee: numeric("international_fee").notNull().default("2500"),
  freeDeliveryThreshold: numeric("free_delivery_threshold"),
  sizeChartImage: text("size_chart_image"),
  storyLabel: text("story_label"),
  storyHeading: text("story_heading"),
  storyParagraphOne: text("story_paragraph_one"),
  storyParagraphTwo: text("story_paragraph_two"),
  storyImage: text("story_image"),
  bankName: text("bank_name"),
  bankAccountTitle: text("bank_account_title"),
  bankAccountNumber: text("bank_account_number"),
  bankIban: text("bank_iban"),
  bankNote: text("bank_note"),
  contactEmail: text("contact_email"),
  instagramHandle: text("instagram_handle"),
  instagramUrl: text("instagram_url"),
  facebookLabel: text("facebook_label"),
  facebookUrl: text("facebook_url"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const contactInquiries = pgTable("contact_inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  inquiryType: text("inquiry_type").notNull().default("general"),
  orderNumber: text("order_number"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* Better Auth tables */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: text("role").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);
