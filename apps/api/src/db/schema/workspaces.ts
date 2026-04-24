import { pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { users } from "./users";
import { timestamps } from "./shared";

export const workspaces = pgTable(
  "workspaces",
  {
    id: uuid("id").primaryKey().notNull(),
    name: text("name").notNull(),
    ownerUserId: uuid("owner_user_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),
    timezone: text("timezone").notNull(),
    ...timestamps(),
  },
  (table) => ({
    ownerUserIdKey: uniqueIndex("workspaces_owner_user_id_key").on(table.ownerUserId),
  }),
);
