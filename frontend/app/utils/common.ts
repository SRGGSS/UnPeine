export function scoreColor(points: number, whitened: boolean) 
{
  const t = Math.max(0, Math.min(1, points / 500));
  const hue = t * 142;
  return `hsl(${hue} 65% ${whitened? '75%' : '45%' })`;
}

export function AmountFormat(Amount: number): string
{
  if (isNaN(Amount) || Amount<=0) return "-";
  return Amount.toFixed(2).replace(".", ",") + " €";
}

export function todaysDate(): string
{
  return new Intl.DateTimeFormat('en-CA', {
                timeZone: "Europe/Madrid",
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              }).format(new Date());
}