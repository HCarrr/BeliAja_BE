import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. Create - Menambah produk baru ke PostgreSQL
  async create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: dto,
    });
  }

  // 2. Read All - Mengambil semua produk dengan opsional filter kategori
  async findAll(kategori?: string) {
    if (kategori) {
      return this.prisma.product.findMany({
        where: {
          kategori: {
            equals: kategori,
            mode: 'insensitive',
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // 3. Read One - Mengambil detail 1 produk berdasarkan ID
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Produk dengan ID '${id}' tidak ditemukan`);
    }

    return product;
  }

  // 4. Update - Mengubah sebagian atau seluruh data produk
  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id); // Pastikan produk ada

    return this.prisma.product.update({
      where: { id },
      data: dto,
    });
  }

  // 5. Delete - Menghapus produk dari PostgreSQL
  async remove(id: string) {
    await this.findOne(id); // Pastikan produk ada

    return this.prisma.product.delete({
      where: { id },
    });
  }

  // 6. Endpoint Lanjutan / Nilai Tambah - Statistik Ringkasan Produk
  async getStatistics() {
    const totalProduk = await this.prisma.product.count();
    const agregasi = await this.prisma.product.aggregate({
      _sum: { stok: true },
      _avg: { harga: true },
      _min: { harga: true },
      _max: { harga: true },
    });

    const perKategori = await this.prisma.product.groupBy({
      by: ['kategori'],
      _count: { id: true },
      _sum: { stok: true },
    });

    return {
      totalJenisProduk: totalProduk,
      totalStokBarang: agregasi._sum.stok || 0,
      hargaRataRata: Math.round(agregasi._avg.harga || 0),
      hargaTermurah: agregasi._min.harga || 0,
      hargaTermahal: agregasi._max.harga || 0,
      rekapPerKategori: perKategori.map((k) => ({
        kategori: k.kategori,
        jumlahProduk: k._count.id,
        totalStok: k._sum.stok || 0,
      })),
    };
  }
}
