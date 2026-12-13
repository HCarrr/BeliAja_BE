import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiService } from './ai.service.js';
import { SuggestProductDto } from './dto/suggest-product.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-product')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  suggestProduct(@Body() dto: SuggestProductDto) {
    return this.aiService.suggestProduct(dto);
  }
}
