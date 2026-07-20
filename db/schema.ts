import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const obras = pgTable(
  "obras",
  {
    id: text().primaryKey(),
    userId: text("user_id").notNull(),
    projectName: text("project_name").notNull(),
    client: text().notNull().default(""),
    address: text().notNull().default(""),
    projectStart: text("project_start").notNull(),
    data: jsonb().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("obras_user_id_idx").on(table.userId)],
);
