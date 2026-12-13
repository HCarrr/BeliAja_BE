# Rancangan Arsitektur Fitur AI — Beli Aja (Tugas 13)

Dokumen ini disusun **sebelum implementasi kode** sesuai ketentuan Poin 1 Tugas 13 (*Rancang dulu, baru kode*).

---

## 1. Deskripsi Fitur AI: AI Product Enricher

Fitur yang ditambahkan pada aplikasi **Beli Aja** adalah **AI Product Enricher** (*Saran Kategori, Estimasi Harga & Deskripsi Produk*) melalui endpoint `POST /ai/suggest-product`.

Saat penjual ingin menambahkan produk baru di halaman Beli Aja, penjual cukup mengetik **Nama Produk** (dan opsional **Catatan Singkat** seperti spesifikasi/kondisi barang), lalu menekan tombol **"Bantu Lengkapi dengan AI"**. Layanan AI (Groq) akan mengembalikan draf rekomendasi terstruktur yang dapat ditinjau penjual sebelum diterapkan ke form dan disimpan secara sadar ke database PostgreSQL (**prinsip human-in-the-loop**).

---

## 2. Diagram Arsitektur & Trust Boundary

```mermaid
flowchart LR
    subgraph Z1["Zona 1: Browser / Frontend (Untrusted Client)"]
        UI["FormTambahProduk.jsx<br/>(Input Nama + Catatan)"]
        DRAFT["Pratinjau Draf AI<br/>(Human-in-the-Loop)"]
        UI -->|"1. POST /ai/suggest-product<br/>Header: Bearer JWT<br/>Body: { nama, catatan }"| TB1
        TB1_OUT["Respons JSON Terstruktur<br/>(Sudah Dinormalisasi)"] --> DRAFT
        DRAFT -->|"6. User Klik Terapkan &<br/>Klik Tambah Produk secara sadar"| SAVE["POST /products"]
    end

    TB1{{"TRUST BOUNDARY 1<br/>Client ↔ Backend<br/>• JwtAuthGuard (AuthN)<br/>• ValidationPipe + DTO"}}

    subgraph Z2["Zona 2: Backend NestJS (Trusted Server)"]
        CTRL["AiController<br/>POST /ai/suggest-product"]
        SVC["AiService<br/>• Baca GROQ_API_KEY dari .env<br/>• Susun System + User Prompt"]
        NORM["normalizeProductSuggestion()<br/>• Validasi ulang setiap field<br/>• Whitelist kategori & angka<br/>• Fallback aman bila invalid"]
        ENV[(".env Backend<br/>GROQ_API_KEY<br/>GROQ_API_URL<br/>GROQ_MODEL<br/>JWT_SECRET")]
        DB[("PostgreSQL<br/>(Prisma ORM)")]

        TB1 --> CTRL --> SVC
        ENV -.->|"Dibaca hanya di server"| SVC
        SVC -->|"2. HTTPS POST<br/>Authorization: Bearer GROQ_API_KEY"| TB2
        TB2 -->|"4. Raw LLM Response"| NORM
        NORM -->|"5. Normalized Draft JSON"| TB1_OUT
        SAVE --> DB
    end

    TB2{{"TRUST BOUNDARY 2<br/>Backend ↔ External AI Provider<br/>• Output LLM = Untrusted Data<br/>• Timeout & Error Handling"}}

    subgraph Z3["Zona 3: Provider AI Eksternal"]
        GROQ["Groq API<br/>/openai/v1/chat/completions"]
    end

    TB2 -->|"3. Prompt + JSON Schema"| GROQ
    GROQ -->|"Raw Completion"| TB2
```

### Penjelasan Trust Boundary & Penyimpanan API Key

1. **Trust Boundary 1 (Frontend ↔ Backend)**:
   - Semua permintaan dari browser dianggap *untrusted*.
   - Endpoint `POST /ai/suggest-product` dilindungi oleh **`JwtAuthGuard`** sehingga hanya pengguna terautentikasi (memiliki Bearer JWT valid dari `/auth/login` atau `/auth/register`) yang dapat memicu pemanggilan AI.
   - Payload divalidasi oleh `ValidationPipe` dan `SuggestProductDto` (`nama` wajib 3–120 karakter; `catatan` opsional maks. 300 karakter; field tak dikenal ditolak oleh `forbidNonWhitelisted: true`).

2. **Lokasi Penyimpanan API Key**:
   - `GROQ_API_KEY` **hanya disimpan di file `.env` backend** (`beliaja-api-103022400131/.env`, yang masuk `.gitignore`) dan hanya diakses oleh `AiService` saat melayani endpoint **`POST /ai/suggest-product`**.
   - API key **tidak pernah** dikirim ke frontend, tidak muncul di bundle React/Vite, dan tidak ditampilkan dalam pesan error.

3. **Trust Boundary 2 (Backend ↔ Provider AI Groq)**:
   - Respons dari Groq dianggap *untrusted output* karena LLM bersifat probabilistik dan rentan terhadap *prompt injection* maupun halusinasi format.
   - Setiap respons mentah wajib melalui **`normalizeProductSuggestion()`** sebelum dikirim ke frontend. Jika terjadi error (API key rusak/mati, timeout, rate limit), backend menangkap kegagalan secara aman dan mengembalikan pesan error HTTP yang jelas (bukan crash).

---

## 3. Spesifikasi Input Pengguna → Output Terstruktur

### Input Pengguna (`POST /ai/suggest-product`)

```json
{
  "nama": "Keyboard Mechanical Keychron K2 Wireless",
  "catatan": "Switch brown, baru, garansi resmi 1 tahun"
}
```

| Field | Tipe | Aturan Validasi (`SuggestProductDto`) |
|---|---|---|
| `nama` | `string` | Wajib diisi, bukan whitespace saja, panjang 3–120 karakter |
| `catatan` | `string` (opsional) | Maksimal 300 karakter |

### Output Terstruktur Setelah `normalizeProductSuggestion()`

```json
{
  "kategori": "Elektronik",
  "estimasiHarga": 1250000,
  "deskripsi": "Keyboard mechanical wireless Keychron K2 dengan brown switch, kondisi baru dan bergaransi resmi 1 tahun. Nyaman untuk mengetik harian maupun bekerja.",
  "alasan": "Termasuk perangkat komputer (Elektronik) dengan kisaran harga pasar Rp 1,2 juta–Rp 1,4 juta.",
  "usedFallback": false
}
```

| Field | Tipe | Aturan Normalisasi & Fallback |
|---|---|---|
| `kategori` | `string` (Enum) | Harus termasuk dalam whitelist: `Elektronik`, `Fashion`, `Furnitur`, `Makanan & Minuman`, `Hobi & Olahraga`, `Kesehatan & Kecantikan`, `Lainnya`. Jika tidak cocok → fallback `"Lainnya"`. |
| `estimasiHarga` | `number` (Integer) | Harus angka bulat finite pada rentang `0` s.d. `1_000_000_000`. Jika bukan angka/negatif/NaN → fallback `0`. |
| `deskripsi` | `string` | Dibersihkan dari tag HTML & karakter kontrol, dibatasi maks. 300 karakter. Jika kosong/invalid → fallback `"Deskripsi produk belum tersedia. Silakan lengkapi secara manual."`. |
| `alasan` | `string` | Dibersihkan dari tag HTML & karakter kontrol, dibatasi maks. 200 karakter. Jika kosong/invalid → fallback `"Saran dibuat dengan nilai fallback karena format respons AI tidak sesuai."`. |
| `usedFallback` | `boolean` | `true` bila minimal satu field harus diganti fallback atau respons model gagal diparse sebagai JSON valid. |

---

## 4. Prinsip Human-in-the-Loop di Frontend

- Respons dari `POST /ai/suggest-product` **tidak pernah langsung menulis ke database**.
- Frontend menampilkan hasil AI di panel **Pratinjau Draf AI** dengan label jelas bahwa data merupakan saran AI.
- Pengguna memilih **"Terapkan ke Form"** untuk mengisi kolom `kategori`, `harga`, dan `deskripsi` sebagai draf, lalu bebas mengeditnya sebelum menekan tombol **"Tambah Produk"** (`POST /products`) secara sadar.
