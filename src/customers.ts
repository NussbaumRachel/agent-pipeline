import { DatabaseError } from "pg";
import { getPool } from "./db";

const UNIQUE_VIOLATION = "23505";

export interface NewCustomer {
  name: string;
  phone: string;
}

export interface Customer extends NewCustomer {
  id: string;
}

export class DuplicatePhoneError extends Error {
  readonly code = "DUPLICATE_PHONE";

  constructor(options?: ErrorOptions) {
    super("כבר קיים לקוח עם מספר הטלפון הזה", options);
    this.name = "DuplicatePhoneError";
  }
}

export async function createCustomer({ name, phone }: NewCustomer): Promise<Customer> {
  try {
    const { rows } = await getPool().query<Customer>(
      "INSERT INTO customers (name, phone) VALUES ($1, $2) RETURNING id::text AS id, name, phone",
      [name, phone],
    );
    return rows[0];
  } catch (error) {
    if (
      error instanceof DatabaseError &&
      error.code === UNIQUE_VIOLATION &&
      error.constraint === "customers_phone_key"
    ) {
      throw new DuplicatePhoneError({ cause: error });
    }
    throw error;
  }
}
