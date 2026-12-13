import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { BuyProductDto } from './dto/buy-product.dto.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: dto,
    });
  }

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

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Produk dengan ID '${id}' tidak ditemukan`);
    }

    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.findOne(id);

    return this.prisma.product.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.product.delete({
      where: { id },
    });
  }

  async buy(id: string, dto: BuyProductDto) {
    const product = await this.findOne(id);

    if (product.stok <= 0) {
      throw new BadRequestException('Maaf, stok produk ini sedang habis.');
    }

    if (dto.jumlah > product.stok) {
      throw new BadRequestException(
        `Stok tidak mencukupi. Stok tersedia saat ini hanya ${product.stok} unit.`,
      );
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        stok: {
          decrement: dto.jumlah,
        },
      },
    });

    return {
      orderId: `ORD-${randomUUID().slice(0, 8).toUpperCase()}`,
      product: updated,
      jumlah: dto.jumlah,
      totalHarga: product.harga * dto.jumlah,
      namaPembeli: dto.namaPembeli?.trim() || 'Guest',
      alamat: dto.alamat?.trim() || '-',
      purchasedAt: new Date().toISOString(),
    };
  }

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
