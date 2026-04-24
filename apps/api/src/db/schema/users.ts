import { pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";

import { timestamps } from "./shared";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().notNull(),
  displayName: text("display_name"),
  primaryEmailAddress: text("primary_email_address"),
  ...timestamps(),
});

export const userIdentities = pgTable(
  "user_identities",
  {
    id: uuid("id").primaryKey().notNull(),
    externalUserId: text("external_user_id").notNull(),
    provider: text("provider").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, {
        onDelete: "cascade",
      }),
    ...timestamps(),
  },
  (table) => ({
    providerExternalUserIdKey: uniqueIndex("user_identities_provider_external_user_id_key").on(
      table.provider,
      table.externalUserId,
    ),
    userIdProviderKey: uniqueIndex("user_identities_user_id_provider_key").on(
      table.userId,
      table.provider,
    ),
  }),
);
