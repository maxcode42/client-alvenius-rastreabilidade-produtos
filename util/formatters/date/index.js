export function formatToPtBR(dateStr) {
  if (!dateStr) return;

  const year = Number(dateStr.slice(0, 4));
  const month = Number(dateStr.slice(4, 6)) - 1;
  const day = Number(dateStr.slice(6, 8));

  const date = new Date(year, month, day); // cria em horário local

  return new Intl.DateTimeFormat("pt-BR").format(date);
}

export function formatDateCustom(date, time) {
  const digits = String(date ?? "").replace(/\D/g, "");

  if (digits.length < 8) return "‒‒/‒‒/‒‒‒‒ às ‒‒:‒‒h";

  const clock =
    String(time ?? "")
      .trim()
      .slice(0, 5) || "00:00";

  return `${digits.slice(6, 8)}/${digits.slice(4, 6)}/${digits.slice(0, 4)} às ${clock}h`;
}
