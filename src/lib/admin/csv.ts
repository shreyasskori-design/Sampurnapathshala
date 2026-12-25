/** Quotes every cell and defuses values that a spreadsheet would run as a formula. */
export function csvCell(value: unknown) {
  const text = value == null ? "" : String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
}
