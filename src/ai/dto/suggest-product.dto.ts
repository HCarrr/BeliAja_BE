import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SuggestProductDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'Nama produk tidak boleh kosong' })
  @IsString({ message: 'Nama produk harus berupa teks' })
  @MinLength(3, { message: 'Nama produk minimal 3 karakter' })
  @MaxLength(120, { message: 'Nama produk maksimal 120 karakter' })
  nama: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Catatan produk harus berupa teks' })
  @MaxLength(300, { message: 'Catatan produk maksimal 300 karakter' })
  catatan?: string;
}
