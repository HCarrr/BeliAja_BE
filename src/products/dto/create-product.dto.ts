import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsNotEmpty({ message: 'Nama produk tidak boleh kosong' })
  @IsString({ message: 'Nama produk harus bertipe string' })
  nama: string;

  @IsNotEmpty({ message: 'Harga produk tidak boleh kosong' })
  @Type(() => Number)
  @IsInt({ message: 'Harga produk harus bertipe angka bulat' })
  @Min(0, { message: 'Harga minimal adalah 0' })
  harga: number;

  @IsNotEmpty({ message: 'Kategori produk tidak boleh kosong' })
  @IsString({ message: 'Kategori produk harus bertipe string' })
  kategori: string;

  @IsNotEmpty({ message: 'Stok produk tidak boleh kosong' })
  @Type(() => Number)
  @IsInt({ message: 'Stok produk harus bertipe angka bulat' })
  @Min(0, { message: 'Stok minimal adalah 0' })
  stok: number;

  @IsOptional()
  @IsString()
  deskripsi?: string;

  @IsOptional()
  @IsString()
  thumbnail?: string;
}
