import { Elysia, t } from "elysia";
import { db } from "./db";
import { priceOf } from "./orders/price";
import { orders } from "./schema";

export const app = new Elysia()
  .get("/health", () => "ok")
  .post(
    "/orders",
    async ({ body }) => {
      const total = priceOf(body.total, body.coupon, body.country, false, 1);
      const [order] = await db.insert(orders).values({ customer: body.customer, total }).returning();
      return order;
    },
    { body: t.Object({ customer: t.String(), total: t.Number(), coupon: t.String(), country: t.String() }) },
  );
