/**
 * בדיקות קבלה: TASK-001 (REQ-001), הוספת לקוח חדש.
 *
 * הממשק הנדרש, במודול `src/customers.ts`:
 *
 *   createCustomer(input: { name: string; phone: string }):
 *     Promise<{ id: string; name: string; phone: string }>
 *     שומרת לקוח ומחזירה את הרשומה שנשמרה.
 *     אם הטלפון כבר קיים, נדחית עם DuplicatePhoneError ולא משנה נתונים.
 *
 *   class DuplicatePhoneError extends Error
 *     code: "DUPLICATE_PHONE"
 *     message: הודעה בעברית שמכילה את המילה "טלפון", ולא הודעה גולמית של PostgreSQL.
 *
 * מסד הנתונים, ב-`db/schema.sql`:
 *   טבלה `customers` עם העמודות `id`, `name`, `phone`. הטלפון ייחודי ברמת המסד.
 *
 * המודול מתחבר דרך DATABASE_URL. הסכמה מורצת לפני הבדיקות.
 */
import { randomInt } from "node:crypto";
import { Pool } from "pg";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createCustomer, DuplicatePhoneError } from "../../src/customers";

let db: Pool;
let usedPhones: string[] = [];

function newPhone(): string {
  const phone = `05${randomInt(0, 100_000_000).toString().padStart(8, "0")}`;
  usedPhones.push(phone);
  return phone;
}

async function findByPhone(phone: string) {
  const { rows } = await db.query<{ id: string; name: string; phone: string }>(
    "SELECT id::text AS id, name, phone FROM customers WHERE phone = $1",
    [phone],
  );
  return rows;
}

beforeAll(() => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  db = new Pool({ connectionString: process.env.DATABASE_URL });
});

afterEach(async () => {
  const phones = usedPhones;
  usedPhones = [];
  await db.query("DELETE FROM customers WHERE phone = ANY($1::text[])", [phones]);
});

afterAll(async () => {
  await db?.end();
});

describe("TASK-001: שמירת לקוח עם שם וטלפון מצליחה", () => {
  it("מחזירה את הלקוח ושומרת אותו במסד הנתונים", async () => {
    const phone = newPhone();

    const customer = await createCustomer({ name: "דנה כהן", phone });

    expect(customer).toMatchObject({ id: expect.any(String), name: "דנה כהן", phone });
    expect(await findByPhone(phone)).toEqual([{ id: customer.id, name: "דנה כהן", phone }]);
  });

  it("מאפשרת שני לקוחות עם אותו שם וטלפונים שונים", async () => {
    const firstPhone = newPhone();
    const secondPhone = newPhone();

    const first = await createCustomer({ name: "דנה כהן", phone: firstPhone });
    const second = await createCustomer({ name: "דנה כהן", phone: secondPhone });

    expect(second.id).not.toBe(first.id);
    expect(await findByPhone(firstPhone)).toHaveLength(1);
    expect(await findByPhone(secondPhone)).toHaveLength(1);
  });
});

describe("TASK-001: טלפון כפול מחזיר שגיאה ברורה", () => {
  it("נדחית עם DuplicatePhoneError והודעה מובנת", async () => {
    const phone = newPhone();
    await createCustomer({ name: "דנה כהן", phone });

    const error: unknown = await createCustomer({ name: "יוסי לוי", phone }).then(
      () => undefined,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(DuplicatePhoneError);
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ code: "DUPLICATE_PHONE" });
    const { message } = error as Error;
    expect(message).toContain("טלפון");
    expect(message).not.toMatch(/duplicate key|constraint/i);
  });

  it("משאירה את הלקוח המקורי ללא שינוי", async () => {
    const phone = newPhone();
    const original = await createCustomer({ name: "דנה כהן", phone });

    await expect(createCustomer({ name: "יוסי לוי", phone })).rejects.toBeInstanceOf(DuplicatePhoneError);

    expect(await findByPhone(phone)).toEqual([{ id: original.id, name: "דנה כהן", phone }]);
  });

  it("שומרת לקוח אחד בלבד כששתי שמירות עם אותו טלפון מתבצעות במקביל", async () => {
    const phone = newPhone();

    const results = await Promise.allSettled([
      createCustomer({ name: "דנה כהן", phone }),
      createCustomer({ name: "יוסי לוי", phone }),
    ]);

    const rejected = results.filter((result) => result.status === "rejected");
    expect(rejected).toHaveLength(1);
    expect(rejected[0].reason).toBeInstanceOf(DuplicatePhoneError);
    expect(await findByPhone(phone)).toHaveLength(1);
  });
});
