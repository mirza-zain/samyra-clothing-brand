CREATE TABLE "store_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"delivery_fee" numeric DEFAULT '250' NOT NULL,
	"free_delivery_threshold" numeric,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
