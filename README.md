# BeliAja REST API - Implementasi PostgreSQL & Prisma ORM (BAB 10)

- **Nama**: Huda Chaerullah
- **NIM**: 103022400131
- **Mata Kuliah**: Pemrograman Web (Semester 5) - Telkom University
- **Topik**: BAB 10 - Implementasi REST API + PostgreSQL + ORM (Prisma)

---

## 1. Deskripsi Proyek
Proyek ini merupakan kelanjutan pengembangan backend untuk aplikasi **BeliAja** (Katalog Produk & Inventaris Toko Elektronik & Furnitur). Pada tugas BAB 10 ini, backend REST API dibangun menggunakan **NestJS**, dihubungkan ke basis data relasional **PostgreSQL lokal**, dan dikelola menggunakan **Prisma ORM** sehingga seluruh data produk tersimpan secara permanen.

---

## 2. Struktur Entitas Database (`schema.prisma`)
Tabel utama yang dibuat adalah `products`:
```prisma
model Product {
  id        String   @id @default(uuid())
  nama      String
  harga     Int
  kategori  String
  stok      Int      @default(0)
  deskripsi String?
  thumbnail String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("products")
}
```

---

## 3. Cara Menjalankan Aplikasi

### A. Konfigurasi Environment (`.env`)
Pastikan PostgreSQL lokal Anda berjalan pada port default 5432, dengan konfigurasi di file `.env`:
```env
DATABASE_URL="postgresql://postgres:admin@localhost:5432/beliaja_103022400131?schema=public"
```

### B. Migrasi Basis Data (Prisma Migrate)
```bash
npx prisma migrate dev --name init_beliaja_103022400131
```

### C. Seeding Data Awal (Opsional)
```bash
node prisma/seed.js
```

### D. Menjalankan Server Backend
```bash
npm run start:dev
```
Aplikasi backend akan aktif pada: `http://localhost:3000`

---

## 4. Daftar Endpoint API (CRUD Lengkap & Fitur Lanjutan)

| No | Method | Endpoint | Keterangan |
|---|---|---|---|
| 1 | `GET` | `/products` | Mengambil seluruh daftar produk (Read All) |
| 2 | `GET` | `/products/:id` | Mengambil detail 1 produk berdasarkan UUID (Read One) |
| 3 | `POST` | `/products` | Menambahkan produk baru (Create) |
| 4 | `PATCH` | `/products/:id` | Memperbarui sebagian data produk (Update) |
| 5 | `DELETE` | `/products/:id` | Menghapus produk dari database (Delete) |
| 6 | `GET` | `/products?kategori=Elektronik` | **(Nilai Tambah)** Filter data berdasarkan kategori (`where`) |
| 7 | `GET` | `/products/stats` | **(Nilai Tambah)** Statistik ringkasan produk (count, sum, avg harga) |

---

## 5. Panduan Screenshot Pengumpulan Tugas
Untuk pengumpulan tugas LMS:
1. **SS Server PostgreSQL & Database:** Tampilan pgAdmin / terminal `psql` yang menampilkan database `beliaja_103022400131` dan tabel `products`.
2. **SS Eksekusi Prisma Migrate:** Terminal yang menampilkan pesan sukses `Applying migration... Your database is now in sync with your schema`.
3. **SS Postman CRUD:**
   - Request `GET /products` (menampilkan list produk).
   - Request `POST /products` (status 201 Created).
   - Request `PATCH /products/:id` (status 200 OK update data).
   - Request `DELETE /products/:id` (status 200 OK hapus data).
   - Request `GET /products/stats` (endpoint nilai tambah).
4. **SS Frontend (Desktop & Mobile):** Buka aplikasi frontend `beli_aja` di browser dengan tampilan desktop dan mode *Inspect Element Mobile View*.
