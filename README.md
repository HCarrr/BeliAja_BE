
**Nama Mahasiswa**: Huda Chaerullah

**NIM**: 103022400131

---

**1. Deskripsi Proyek**

Proyek ini adalah kelanjutan pengembangan aplikasi **BeliAja** (Katalog & Inventaris Produk Toko Elektronik dan Furnitur) yang telah dibangun sejak Pekan 2. 

Pada tugas ini, lapisan backend dikembangkan menggunakan **NestJS**, dihubungkan ke basis data relasional **PostgreSQL lokal**, serta dikelola menggunakan **Prisma ORM**. Seluruh data transaksi produk yang sebelumnya tersimpan di memori/array in-memory kini **tersimpan secara permanen** di basis data PostgreSQL.

### Teknologi yang Digunakan:
* **Backend Framework**: NestJS
* **Database**: PostgreSQL 18 (Local Server, Port 5432)
* **Object-Relational Mapping (ORM)**: Prisma
* **Validation & Transformation**: `class-validator`, `class-transformer`
* **Frontend Client**: React + Tailwind CSS (Vite)

---

## 2. Tahapan Pengerjaan Proyek (Langkah Demi Langkah)

Berikut adalah tahapan lengkap yang telah dilakukan sesuai instruksi tugas:

### Tahap 1: Menyiapkan Server PostgreSQL Lokal & Membuat Basis Data
1. Memastikan layanan Windows Service PostgreSQL (`postgresql-x64-18`) aktif dan berjalan pada port default `5432`.
2. Masuk ke terminal `psql` menggunakan superuser `postgres`.
3. Membuat basis data baru khusus untuk aplikasi BeliAja:
   ```sql
   CREATE DATABASE beliaja_103022400131;
   ```

### Tahap 2: Konfigurasi Environment (`.env`)
Menghubungkan aplikasi NestJS ke database lokal dengan mengatur variabel `DATABASE_URL` di dalam file `.env`:
```env
DATABASE_URL="postgresql://postgres:admin@localhost:5432/beliaja_103022400131?schema=public"
```

### Tahap 3: Merancang Model Prisma (`prisma/schema.prisma`)
Merancang skema tabel entitas utama produk dengan nama model `Product` yang dipetakan ke tabel `products`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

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

### Tahap 4: Menjalankan Migrasi Awal Basis Data
Mengeksekusi migrasi menggunakan Prisma CLI untuk menyusun file SQL migrasi dan mengaplikasikannya ke database PostgreSQL:
```bash
npx prisma migrate dev --name init_beliaja_103022400131
```
Hasil: Tabel `products` berhasil terbentuk secara otomatis di basis data `beliaja_103022400131`.

### Tahap 5: Membuat `PrismaService` dan `PrismaModule`
1. Membuat kelas `PrismaService` di `src/prisma/prisma.service.ts` yang meng-*extend* `PrismaClient` serta mengimplementasikan *lifecycle hooks* `OnModuleInit` dan `OnModuleDestroy` (`$connect()` dan `$disconnect()`).
2. Mendaftarkannya ke dalam `PrismaModule` dengan dekorator `@Global()` agar dapat disuntikkan (*dependency injection*) ke seluruh modul fitur tanpa deklarasi berulang.

### Tahap 6: Mengganti Penyimpanan Array dengan Prisma Client pada Service
Mengubah seluruh logika pada `src/products/products.service.ts` agar langsung berinteraksi dengan database melalui `PrismaService`:
* `create(dto)` $\rightarrow$ `this.prisma.product.create({ data: dto })`
* `findAll(kategori)` $\rightarrow$ `this.prisma.product.findMany({ where: ... })`
* `findOne(id)` $\rightarrow$ `this.prisma.product.findUnique({ where: { id } })` (dilengkapi `NotFoundException`)
* `update(id, dto)` $\rightarrow$ `this.prisma.product.update({ where: { id }, data: dto })`
* `remove(id)` $\rightarrow$ `this.prisma.product.delete({ where: { id } })`

### Tahap 7: Menambahkan Endpoint Query Lanjutan (Nilai Tambah - Poin 6)
1. **Fitur Filter Data (`where`)**: Menambahkan parameter query `@Query('kategori')` pada `GET /products?kategori=...` untuk menyaring produk berdasarkan kategori tertentu.
2. **Fitur Statistik Agregasi (`count` & `aggregate`)**: Menambahkan endpoint khusus `GET /products/stats` yang menghitung:
   * Total jenis produk (`prisma.product.count()`)
   * Total stok barang dan rata-rata harga (`prisma.product.aggregate()`)
   * Rekap stok dan jumlah produk per kategori (`prisma.product.groupBy()`)

### Tahap 8: Mengisi Data Awal (Seeding)
Menjalankan script seeding `node prisma/seed.js` untuk memasukkan data awal 5 produk toko (Laptop ASUS ROG, Meja Kerja Minimalis, Kursi Ergonomis, Monitor Gaming, dan Keyboard Mechanical).

### Tahap 9: Integrasi Frontend React BeliAja
1. Mengaktifkan `app.enableCors()` di `src/main.ts` backend.
2. Mengubah endpoint konsumsi API pada frontend React (`beli_aja/src/App.jsx`) dari dummy API ke `http://localhost:3000/products`, sehingga web frontend kini menampilkan dan menyimpan data langsung ke PostgreSQL lokal.

---

## 3. Daftar Endpoint REST API

| No | Method | Endpoint URL | Fungsi |
|---|---|---|---|
| 1 | `GET` | `/products` | Mengambil seluruh rekaman data produk (Read All) |
| 2 | `GET` | `/products/:id` | Mengambil detail 1 produk berdasarkan UUID (Read One) |
| 3 | `POST` | `/products` | Menambahkan rekaman produk baru ke PostgreSQL (Create) |
| 4 | `PATCH` | `/products/:id` | Memperbarui atribut data produk berdasarkan ID (Update) |
| 5 | `DELETE` | `/products/:id` | Menghapus data produk dari basis data (Delete) |
| 6 | `GET` | `/products?kategori=Elektronik` | *(Nilai Tambah)* Menyaring produk berdasarkan kategori (`where`) |
| 7 | `GET` | `/products/stats` | *(Nilai Tambah)* Menampilkan statistik agregat produk (`count` & `aggregate`) |

---