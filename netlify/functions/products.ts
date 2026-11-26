import type { Config } from '@netlify/functions';
import { json, methodNotAllowed } from '../../src/server/http.js';
import { prisma } from '../../src/server/prisma.js';

export const config: Config = { path: '/api/products' };

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return methodNotAllowed();

  try {
    const products = await prisma.product.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });
    return json(
      products.map((product) => ({
        ...product,
        price: Number(product.price),
        image: product.imageUrl,
      })),
    );
  } catch (error) {
    console.error('Could not load products:', error);
    return json({ error: 'Não foi possível carregar os produtos.' }, 500);
  }
}
