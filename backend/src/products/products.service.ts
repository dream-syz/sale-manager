import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  create(data: CreateProductDto) {
    return (this.prisma as any).product.create({
      data: {
        ...data,
      },
    });
  }

  findAll() {
    return (this.prisma as any).product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return (this.prisma as any).product.findUnique({
      where: { id },
    });
  }

  remove(id: string) {
    return (this.prisma as any).product.delete({
      where: { id },
    });
  }
}