import type { Config } from '@netlify/functions';
import { OrderStatus, Prisma } from '@prisma/client';
import { z } from 'zod';
import {
  json,
  methodNotAllowed,
  requireConsultant,
} from '../../src/server/http.js';
import { prisma } from '../../src/server/prisma.js';

export const config: Config = { path: '/api/orders' };

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(30),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1).max(20),
        color: z.string().min(1).max(60),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(30),
});

const orderStatuses = [
  OrderStatus.NEW,
  OrderStatus.PICKING,
  OrderStatus.AWAITING_PAYMENT,
  OrderStatus.COMPLETED,
];
const statusLabels: Record<OrderStatus, string> = {
  NEW: 'Novo Pedido',
  PICKING: 'Em Separação',
  AWAITING_PAYMENT: 'Aguardando Pagamento',
  COMPLETED: 'Concluído',
};
const statusFromLabel = Object.fromEntries(
  Object.entries(statusLabels).map(([status, label]) => [label, status]),
) as Record<string, OrderStatus>;

function presentOrder(
  order: Prisma.OrderGetPayload<{ include: { items: true } }>,
) {
  return {
    ...order,
    total: Number(order.total),
    status: statusLabels[order.status],
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
    })),
  };
}

export default async function handler(request: Request): Promise<Response> {
  try {
    if (request.method === 'GET') {
      const unauthorized = await requireConsultant(request);
      if (unauthorized) return unauthorized;
      const orders = await prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: 'asc' },
      });
      return json(orders.map(presentOrder));
    }

    if (request.method === 'POST') {
      let payload: unknown;
      try {
        payload = await request.json();
      } catch {
        return json({ error: 'Corpo JSON inválido.' }, 400);
      }
      const parsed = createOrderSchema.safeParse(payload);
      if (!parsed.success)
        return json({ error: 'Confira os dados e os itens do pedido.' }, 400);

      const products = await prisma.product.findMany({
        where: {
          id: { in: parsed.data.items.map((item) => item.productId) },
          active: true,
        },
      });
      const productById = new Map(
        products.map((product) => [product.id, product]),
      );
      const items = [];
      for (const requested of parsed.data.items) {
        const product = productById.get(requested.productId);
        const colors = Array.isArray(product?.colors) ? product.colors : [];
        const colorExists = colors.some(
          (color) =>
            typeof color === 'object' &&
            color !== null &&
            'name' in color &&
            color.name === requested.color,
        );
        if (
          !product ||
          !product.sizes.includes(requested.size) ||
          !colorExists
        ) {
          return json(
            { error: 'Um ou mais itens não estão disponíveis.' },
            400,
          );
        }
        items.push({
          productId: product.id,
          name: product.name,
          size: requested.size,
          color: requested.color,
          quantity: requested.quantity,
          unitPrice: product.price,
        });
      }

      const total = items.reduce(
        (sum, item) => sum + Number(item.unitPrice) * item.quantity,
        0,
      );
      const order = await prisma.order.create({
        data: {
          customerName: parsed.data.customerName,
          phone: parsed.data.phone,
          total: new Prisma.Decimal(total.toFixed(2)),
          items: { create: items },
        },
        include: { items: true },
      });
      return json(presentOrder(order), 201);
    }

    if (request.method === 'PATCH') {
      const unauthorized = await requireConsultant(request);
      if (unauthorized) return unauthorized;
      let payload: unknown;
      try {
        payload = await request.json();
      } catch {
        return json({ error: 'Corpo JSON inválido.' }, 400);
      }
      const parsed = z
        .object({ orderId: z.string().min(1), status: z.string() })
        .safeParse(payload);
      if (!parsed.success || !(parsed.data.status in statusFromLabel)) {
        return json({ error: 'Dados de atualização inválidos.' }, 400);
      }
      const current = await prisma.order.findUnique({
        where: { id: parsed.data.orderId },
      });
      if (!current) return json({ error: 'Pedido não encontrado.' }, 404);
      const nextStatus = statusFromLabel[parsed.data.status];
      if (
        orderStatuses.indexOf(nextStatus) !==
        orderStatuses.indexOf(current.status) + 1
      ) {
        return json({ error: 'Não foi possível avançar este pedido.' }, 409);
      }
      const order = await prisma.order.update({
        where: { id: current.id },
        data: { status: nextStatus },
        include: { items: true },
      });
      return json(presentOrder(order));
    }

    return methodNotAllowed();
  } catch (error) {
    console.error('Order API error:', error);
    return json({ error: 'Não foi possível processar o pedido.' }, 500);
  }
}
