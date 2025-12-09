import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';

@Injectable()
export class PurchasesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePurchaseDto) {
    const { supplierId, items } = dto;

    return await (this.prisma as any).$transaction(async (tx) => {
      // Validate Supplier
      const supplier = await tx.supplier.findUnique({ where: { id: supplierId } });
      if (!supplier) throw new NotFoundException('Supplier not found');

      let totalAmount = 0;
      const purchaseItemsData = [];

      for (const item of items) {
        const lineTotal = Number(item.unitCost) * item.quantity;
        totalAmount += lineTotal;

        purchaseItemsData.push({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: item.unitCost,
          totalCost: lineTotal,
        });

        // Increase Stock
        // Note: For advanced cost averaging (FIFO/Weighted Average), additional logic would be needed here.
        await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } }
        });
      }

      return await tx.purchaseOrder.create({
        data: {
          supplierId,
          totalAmount,
          status: 'received',
          items: {
            create: purchaseItemsData,
          },
        },
        include: { items: true, supplier: true },
      });
    });
  }

  findAll() {
    return (this.prisma as any).purchaseOrder.findMany({
      include: { supplier: true, items: true },
      orderBy: { date: 'desc' },
    });
  }
}