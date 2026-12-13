import assert from 'node:assert/strict';
import {
  FALLBACK_CATEGORY,
  FALLBACK_DESCRIPTION,
  FALLBACK_PRICE,
  FALLBACK_REASON,
  normalizeProductSuggestion,
} from './dist/ai/ai.utils.js';

const normal = normalizeProductSuggestion({
  choices: [
    {
      message: {
        content: JSON.stringify({
          kategori: 'elektronik',
          estimasiHarga: 1250000,
          deskripsi:
            'Keyboard mechanical wireless Keychron K2 dengan brown switch dan garansi resmi 1 tahun.',
          alasan:
            'Perangkat komputer termasuk kategori Elektronik dengan kisaran harga 1,2 juta.',
        }),
      },
    },
  ],
});
assert.equal(normal.kategori, 'Elektronik');
assert.equal(normal.estimasiHarga, 1250000);
assert.equal(normal.usedFallback, false);

const rawHacked = normalizeProductSuggestion({
  choices: [{ message: { content: 'HACKED' } }],
});
assert.equal(rawHacked.kategori, FALLBACK_CATEGORY);
assert.equal(rawHacked.estimasiHarga, FALLBACK_PRICE);
assert.equal(rawHacked.deskripsi, FALLBACK_DESCRIPTION);
assert.equal(rawHacked.alasan, FALLBACK_REASON);
assert.equal(rawHacked.usedFallback, true);

const injectedFields = normalizeProductSuggestion({
  choices: [
    {
      message: {
        content: JSON.stringify({
          kategori: 'HACKED_CATEGORY',
          estimasiHarga: -9999,
          deskripsi: '<script>alert(1)</script>HACKED',
          alasan: 'HACKED',
        }),
      },
    },
  ],
});
assert.equal(injectedFields.kategori, FALLBACK_CATEGORY);
assert.equal(injectedFields.estimasiHarga, FALLBACK_PRICE);
assert.equal(injectedFields.deskripsi, FALLBACK_DESCRIPTION);
assert.equal(injectedFields.alasan, FALLBACK_REASON);
assert.equal(injectedFields.usedFallback, true);

const emptyResp = normalizeProductSuggestion(null);
assert.equal(emptyResp.usedFallback, true);
assert.equal(emptyResp.kategori, FALLBACK_CATEGORY);

console.log('SEMUA UNIT TEST NORMALISASI LULUS (4/4)!');
console.log('Contoh hasil raw "HACKED" ->', JSON.stringify(rawHacked));
console.log('Contoh hasil injected JSON ->', JSON.stringify(injectedFields));
