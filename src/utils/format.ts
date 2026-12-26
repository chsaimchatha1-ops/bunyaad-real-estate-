import type { AreaUnit, CurrencyCode, MarlaStandard } from '../types';

const FX_RATES: Record<CurrencyCode, { rate: number; symbol: string }> = {
  PKR: { rate: 1, symbol: 'PKR' },
  USD: { rate: 1 / 278.5, symbol: '$' },
  GBP: { rate: 1 / 352.0, symbol: '£' },
  AED: { rate: 1 / 75.8, symbol: 'AED ' },
};

export function formatCurrency(amountPkr: number, currency: CurrencyCode, compact = true): string {
  if (currency === 'PKR') {
    if (compact) {
      if (amountPkr >= 1e7) {
        const crore = amountPkr / 1e7;
        return `PKR ${crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)} Cr`;
      }
      if (amountPkr >= 1e5) {
        const lakh = amountPkr / 1e5;
        return `PKR ${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(1)} Lakh`;
      }
      if (amountPkr >= 1e3) {
        return `PKR ${(amountPkr / 1e3).toFixed(0)}k`;
      }
    }
    return `PKR ${Math.round(amountPkr).toLocaleString('en-PK')}`;
  }

  const { rate, symbol } = FX_RATES[currency];
  const converted = amountPkr * rate;

  if (compact) {
    if (converted >= 1e6) return `${symbol}${(converted / 1e6).toFixed(2)}M`;
    if (converted >= 1e3) return `${symbol}${(converted / 1e3).toFixed(1)}k`;
  }
  return `${symbol}${Math.round(converted).toLocaleString('en-US')}`;
}

export function formatArea(
  areaSqFt: number,
  unit: AreaUnit,
  marlaStd: MarlaStandard = '225'
): string {
  const marlaSqFt = marlaStd === '225' ? 225 : 272.25;
  switch (unit) {
    case 'marla': {
      const m = areaSqFt / marlaSqFt;
      if (m >= 20 && m % 20 === 0) return `${(m / 20).toFixed(0)} Kanal`;
      return `${Number(m.toFixed(1))} Marla`;
    }
    case 'kanal': {
      const k = areaSqFt / (marlaSqFt * 20);
      return `${Number(k.toFixed(2))} Kanal`;
    }
    case 'sqyd': {
      return `${Math.round(areaSqFt / 9).toLocaleString()} Sq. Yd`;
    }
    case 'sqft':
    default:
      return `${Math.round(areaSqFt).toLocaleString()} Sq. Ft`;
  }
}

export function convertAreaValue(
  value: number,
  from: 'marla' | 'kanal' | 'sqft' | 'sqyd' | 'sqm' | 'acre',
  marlaStd: MarlaStandard
): Record<'marla' | 'kanal' | 'sqft' | 'sqyd' | 'sqm' | 'acre', number> {
  const marlaSqFt = marlaStd === '225' ? 225 : 272.25;
  const factors: Record<typeof from, number> = {
    sqft: 1,
    sqyd: 9,
    sqm: 10.76391,
    marla: marlaSqFt,
    kanal: marlaSqFt * 20,
    acre: 43560,
  };
  const baseSqFt = value * factors[from];
  return {
    sqft: baseSqFt,
    sqyd: baseSqFt / 9,
    sqm: baseSqFt / 10.76391,
    marla: baseSqFt / marlaSqFt,
    kanal: baseSqFt / (marlaSqFt * 20),
    acre: baseSqFt / 43560,
  };
}

export function formatPricePerMarla(
  pricePkr: number,
  areaSqFt: number,
  currency: CurrencyCode,
  marlaStd: MarlaStandard = '225'
): string {
  const marlaSqFt = marlaStd === '225' ? 225 : 272.25;
  const marlas = areaSqFt / marlaSqFt;
  if (marlas <= 0) return '—';
  const perMarla = pricePkr / marlas;
  return `${formatCurrency(perMarla, currency)} / Marla`;
}
