import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async create(createOrderDto: CreateOrderDto) {
    const { items, customerName } = createOrderDto;

    // Use Interactive Transaction to ensure atomicity
    return await (this.prisma as any).$transaction(async (tx) => {
      let totalAmount = 0;
      let totalProfit = 0;
      const orderItemsData = [];

      for (const item of items) {
        // 1. Check Stock
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new BadRequestException(`Product ${item.productId} not found`);
        }

        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}. Requested: ${item.quantity}, Available: ${product.stock}`
          );
        }

        // 2. Calculate Financials
        const lineTotal = Number(item.unitPrice) * item.quantity;
        const lineCost = Number(product.costPrice) * item.quantity;
        const lineProfit = lineTotal - lineCost;

        totalAmount += lineTotal;
        totalProfit += lineProfit;

        // 3. Prepare Item Data
        orderItemsData.push({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          costPriceSnapshot: product.costPrice,
        });

        // 4. Deduct Stock
        await tx.product.update({
          where: { id: product.id },
          data: { stock: product.stock - item.quantity },
        });
      }

      // 5. Create Order
      return await tx.order.create({
        data: {
          customerName,
          totalAmount,
          totalProfit,
          status: 'completed',
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });
    });
  }

  async findAll() {
    return (this.prisma as any).order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { date: 'desc' },
    });
  }
}