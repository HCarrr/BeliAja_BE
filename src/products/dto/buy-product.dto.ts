import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class BuyProductDto {
  @IsNotEmpty({ message: 'Jumlah pembelian tidak boleh kosong' })
  @Type(() => Number)
  @IsInt({ message: 'Jumlah pembelian harus berupa angka bulat' })
  @Min(1, { message: 'Jumlah pembelian minimal 1 unit' })
  jumlah: number;

  @IsOptional()
  @IsString({ message: 'Nama pembeli harus berupa teks' })
  @MaxLength(100, { message: 'Nama pembeli maksimal 100 karakter' })
  namaPembeli?: string;

  @IsOptional()
  @IsString({ message: 'Alamat pengiriman harus berupa teks' })
  @MaxLength(250, { message: 'Alamat pengiriman maksimal 250 karakter' })
  alamat?: string;
}
