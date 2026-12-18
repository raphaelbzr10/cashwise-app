export const MAX_DESCRIPTION_LENGTH = 200;

export type TransactionInput = {
  description: string;
  amountCents: number;
  occurredAt: string;
};

export type TransactionPatch = Partial<TransactionInput>;

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidId(id: unknown): id is string {
  return typeof id === "string" && UUID_PATTERN.test(id);
}

function isRealIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  // Round-trip check rejects impossible dates such as 2026-02-31.
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateDescription(value: unknown): ValidationResult<string> {
  if (typeof value !== "string") {
    return { ok: false, error: 'O campo "description" deve ser uma string.' };
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: 'O campo "description" não pode ser vazio.' };
  }
  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `O campo "description" deve ter no máximo ${MAX_DESCRIPTION_LENGTH} caracteres.`,
    };
  }
  return { ok: true, value: trimmed };
}

function validateAmountCents(value: unknown): ValidationResult<number> {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    return {
      ok: false,
      error: 'O campo "amountCents" deve ser um número inteiro (em centavos).',
    };
  }
  if (value === 0) {
    return { ok: false, error: 'O campo "amountCents" não pode ser zero.' };
  }
  return { ok: true, value };
}

function validateOccurredAt(value: unknown): ValidationResult<string> {
  if (typeof value !== "string" || !isRealIsoDate(value)) {
    return {
      ok: false,
      error: 'O campo "occurredAt" deve ser uma data válida no formato AAAA-MM-DD.',
    };
  }
  return { ok: true, value };
}

function asObject(body: unknown): Record<string, unknown> | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  return body as Record<string, unknown>;
}

const NOT_AN_OBJECT_ERROR = "O corpo da requisição deve ser um objeto JSON.";

export function validateCreateInput(
  body: unknown,
): ValidationResult<TransactionInput> {
  const object = asObject(body);
  if (!object) return { ok: false, error: NOT_AN_OBJECT_ERROR };

  const description = validateDescription(object.description);
  if (!description.ok) return description;
  const amountCents = validateAmountCents(object.amountCents);
  if (!amountCents.ok) return amountCents;
  const occurredAt = validateOccurredAt(object.occurredAt);
  if (!occurredAt.ok) return occurredAt;

  return {
    ok: true,
    value: {
      description: description.value,
      amountCents: amountCents.value,
      occurredAt: occurredAt.value,
    },
  };
}

// PATCH semantics: only the fields that were sent are validated and updated.
export function validateUpdateInput(
  body: unknown,
): ValidationResult<TransactionPatch> {
  const object = asObject(body);
  if (!object) return { ok: false, error: NOT_AN_OBJECT_ERROR };

  const patch: TransactionPatch = {};

  if (object.description !== undefined) {
    const result = validateDescription(object.description);
    if (!result.ok) return result;
    patch.description = result.value;
  }
  if (object.amountCents !== undefined) {
    const result = validateAmountCents(object.amountCents);
    if (!result.ok) return result;
    patch.amountCents = result.value;
  }
  if (object.occurredAt !== undefined) {
    const result = validateOccurredAt(object.occurredAt);
    if (!result.ok) return result;
    patch.occurredAt = result.value;
  }

  if (Object.keys(patch).length === 0) {
    return {
      ok: false,
      error:
        'Envie ao menos um campo para atualizar: "description", "amountCents" ou "occurredAt".',
    };
  }

  return { ok: true, value: patch };
}
