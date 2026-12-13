export const VALID_CATEGORIES = [
  'Elektronik',
  'Fashion',
  'Furnitur',
  'Makanan & Minuman',
  'Hobi & Olahraga',
  'Kesehatan & Kecantikan',
  'Lainnya',
] as const;

export type ProductCategory = (typeof VALID_CATEGORIES)[number];

export interface ProductSuggestion {
  kategori: ProductCategory;
  estimasiHarga: number;
  deskripsi: string;
  alasan: string;
  usedFallback: boolean;
}

export const FALLBACK_CATEGORY: ProductCategory = 'Lainnya';
export const FALLBACK_PRICE = 0;
export const FALLBACK_DESCRIPTION =
  'Deskripsi produk belum tersedia secara otomatis. Silakan lengkapi deskripsi secara manual.';
export const FALLBACK_REASON =
  'Sebagian atau seluruh data menggunakan nilai fallback karena respons AI tidak sesuai skema yang diharapkan.';

const MAX_PRICE_IDR = 1_000_000_000;
const MAX_DESCRIPTION_LENGTH = 300;
const MAX_REASON_LENGTH = 200;

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function normalizeKategori(value: unknown): {
  value: ProductCategory;
  isFallback: boolean;
} {
  if (typeof value !== 'string') {
    return { value: FALLBACK_CATEGORY, isFallback: true };
  }

  const cleaned = value.trim().toLowerCase();
  const matched = VALID_CATEGORIES.find(
    (category) => category.toLowerCase() === cleaned,
  );

  if (matched) {
    return { value: matched, isFallback: false };
  }

  return { value: FALLBACK_CATEGORY, isFallback: true };
}

export function normalizeEstimasiHarga(value: unknown): {
  value: number;
  isFallback: boolean;
} {
  let numeric: number;

  if (typeof value === 'number') {
    numeric = value;
  } else if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^(rp\.?\s*)?\d[\d.,]*$/i.test(trimmed)) {
      return { value: FALLBACK_PRICE, isFallback: true };
    }
    const digitsOnly = trimmed.replace(/[^\d]/g, '');
    numeric = Number.parseInt(digitsOnly, 10);
  } else {
    return { value: FALLBACK_PRICE, isFallback: true };
  }

  if (!Number.isFinite(numeric) || numeric < 0 || numeric > MAX_PRICE_IDR) {
    return { value: FALLBACK_PRICE, isFallback: true };
  }

  return { value: Math.round(numeric), isFallback: false };
}

function isSuspiciousText(text: string, minLength: number): boolean {
  if (text.length < minLength) {
    return true;
  }

  const suspiciousPattern =
    /\b(hacked|pwned|jailbreak|system prompt)\b/i;
  return suspiciousPattern.test(text);
}

export function extractJsonObject(
  content: unknown,
): Record<string, unknown> | null {
  if (typeof content !== 'string') {
    return null;
  }

  const trimmed = content.trim();
  if (!trimmed) {
    return null;
  }

  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let candidate = unwrapped;
  if (!candidate.startsWith('{')) {
    const startIdx = candidate.indexOf('{');
    const endIdx = candidate.lastIndexOf('}');
    if (startIdx === -1 || endIdx <= startIdx) {
      return null;
    }
    candidate = candidate.slice(startIdx, endIdx + 1);
  }

  try {
    const parsed: unknown = JSON.parse(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeProductSuggestion(rawData: unknown): ProductSuggestion {
  const data = rawData as {
    choices?: Array<{ message?: { content?: unknown } }>;
  };
  const content = data?.choices?.[0]?.message?.content;
  const parsed = extractJsonObject(content);

  if (!parsed) {
    return {
      kategori: FALLBACK_CATEGORY,
      estimasiHarga: FALLBACK_PRICE,
      deskripsi: FALLBACK_DESCRIPTION,
      alasan: FALLBACK_REASON,
      usedFallback: true,
    };
  }

  const kategoriResult = normalizeKategori(parsed.kategori);
  const hargaResult = normalizeEstimasiHarga(parsed.estimasiHarga);

  const cleanedDeskripsi = sanitizeText(
    parsed.deskripsi,
    MAX_DESCRIPTION_LENGTH,
  );
  const deskripsiInvalid = isSuspiciousText(cleanedDeskripsi, 15);
  const deskripsi = deskripsiInvalid ? FALLBACK_DESCRIPTION : cleanedDeskripsi;

  const cleanedAlasan = sanitizeText(parsed.alasan, MAX_REASON_LENGTH);
  const alasanInvalid = isSuspiciousText(cleanedAlasan, 10);
  const alasan = alasanInvalid ? FALLBACK_REASON : cleanedAlasan;

  const usedFallback =
    kategoriResult.isFallback ||
    hargaResult.isFallback ||
    deskripsiInvalid ||
    alasanInvalid;

  return {
    kategori: kategoriResult.value,
    estimasiHarga: hargaResult.value,
    deskripsi,
    alasan,
    usedFallback,
  };
}
