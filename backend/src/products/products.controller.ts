import { Controller, Get, Post, Body, Param, Delete, Request } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    // In a real app, use @UseGuards(JwtAuthGuard, RolesGuard) here
    return this.productsService.create(createProductDto);
  }

  @Get()
  async findAll(@Request() req) {
    // Logic to filter sensitive data based on user role would go here
    return this.productsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}