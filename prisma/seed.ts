import { Prisma, PrismaClient } from '@prisma/client';
import { products } from '../src/data/products.js';

const prisma = new PrismaClient();

try {
  for (const product of products) {
    const { id, ...data } = product;
    await prisma.product.upsert({
      where: { id },
      update: {
        ...data,
        colors: data.colors as Prisma.InputJsonValue,
      },
      create: {
        id,
        ...data,
        colors: data.colors as Prisma.InputJsonValue,
      },
    });
  }
} finally {
  await prisma.$disconnect();
}
