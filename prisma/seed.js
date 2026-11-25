import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleProducts = [
  {
    nama: 'Laptop ASUS ROG Strix G16',
    harga: 24999000,
    kategori: 'Elektronik',
    stok: 7,
    deskripsi: 'Laptop gaming berperforma tinggi dengan Intel Core i7 dan RTX 4060.',
    thumbnail: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
  },
  {
    nama: 'Meja Kerja Minimalis Ergonomis',
    harga: 1250000,
    kategori: 'Furnitur',
    stok: 12,
    deskripsi: 'Meja kerja kayu solid dengan rangka besi kokoh anti karat.',
    thumbnail: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500',
  },
  {
    nama: 'Kursi Kerja Ergonomis Mesh',
    harga: 850000,
    kategori: 'Furnitur',
    stok: 15,
    deskripsi: 'Kursi kantor dengan penopang pinggang (lumbar support) dan sandaran jaring.',
    thumbnail: 'https://images.unsplash.com/photo-1580481077114-19293a9034d3?w=500',
  },
  {
    nama: 'Monitor Gaming 27 Inch 165Hz IPS',
    harga: 3450000,
    kategori: 'Elektronik',
    stok: 5,
    deskripsi: 'Monitor bezel-less 1ms response time dengan color gamut sRGB 100%.',
    thumbnail: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
  },
  {
    nama: 'Keyboard Mechanical Wireless RGB',
    harga: 650000,
    kategori: 'Elektronik',
    stok: 20,
    deskripsi: 'Keyboard mechanical 75% hot-swappable dengan switch linear gateron red.',
    thumbnail: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
  },
];

async function main() {
  console.log('Memasukkan data awal produk BeliAja ke PostgreSQL...');
  
  for (const p of sampleProducts) {
    await prisma.product.create({
      data: p,
    });
  }

  console.log('Seeding selesai! 5 produk berhasil dimasukkan.');
}

main()
  .catch((e) => {
    console.error('Error saat seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
