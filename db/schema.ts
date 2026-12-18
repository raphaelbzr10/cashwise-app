import {
  bigint,
  date,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  description: text("description").notNull(),
  // bigint in "number" mode: safe because validation enforces Number.isSafeInteger.
  amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
  // "date" column (no time, no timezone). Drizzle returns it as "YYYY-MM-DD".
  occurredAt: date("occurred_at").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
