import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Nilai Tambah: Statistik produk (harus dideklarasikan sebelum ':id' agar tidak tertimpa)
  @Get('stats')
  getStatistics() {
    return this.productsService.getStatistics();
  }

  // CREATE: POST /products
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  // READ ALL: GET /products (dengan opsional query ?kategori=...)
  @Get()
  findAll(@Query('kategori') kategori?: string) {
    return this.productsService.findAll(kategori);
  }

  // READ ONE: GET /products/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // UPDATE: PATCH /products/:id
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  // DELETE: DELETE /products/:id
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
