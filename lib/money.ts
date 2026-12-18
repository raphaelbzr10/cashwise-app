const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

// 1250 -> "R$ 12,50". Integer cents are divided only for display.
export function formatCents(amountCents: number): string {
  return brlFormatter.format(amountCents / 100);
}

// "12,50" or "12.5" -> 1250. Parses the text directly (no float math), so
// 19,90 becomes exactly 1990. Returns null for anything invalid.
// Thousands separators are not supported.
export function parseReaisToCents(text: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  const reais = Number(match[1]);
  const cents = Number((match[2] ?? "").padEnd(2, "0"));
  const total = reais * 100 + cents;
  return Number.isSafeInteger(total) ? total : null;
}

// "2026-12-18" -> "18/12/2026". String split avoids timezone shifts.
export function formatIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}
