import type { Config } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  json,
  methodNotAllowed,
  requireConsultant,
} from '../../src/server/http.js';
import { prisma } from '../../src/server/prisma.js';

export const config: Config = { path: '/api/product-image' };

const maxImageBytes = 5 * 1024 * 1024;
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return methodNotAllowed();
  const unauthorized = await requireConsultant(request);
  if (unauthorized) return unauthorized;

  try {
    const form = await request.formData();
    const productId = form.get('productId');
    const image = form.get('image');
    const parsedProductId = z.string().min(1).safeParse(productId);
    if (!parsedProductId.success || !(image instanceof File)) {
      return json({ error: 'Produto e imagem são obrigatórios.' }, 400);
    }
    if (!imageTypes.has(image.type) || image.size > maxImageBytes) {
      return json(
        { error: 'Use uma imagem JPG, PNG ou WebP de até 5 MB.' },
        400,
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: parsedProductId.data },
    });
    if (!product) return json({ error: 'Produto não encontrado.' }, 404);

    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? 'product-images';
    if (!url || !serviceKey)
      return json({ error: 'Armazenamento não configurado.' }, 503);

    const storage = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const extension =
      image.type === 'image/jpeg' ? 'jpg' : image.type.split('/')[1];
    const path = `${productId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await storage.storage.from(bucket).upload(path, image, {
      contentType: image.type,
      upsert: false,
    });
    if (error) {
      console.error('Supabase Storage upload failed:', error);
      return json({ error: 'Não foi possível salvar a imagem.' }, 502);
    }

    const { data } = storage.storage.from(bucket).getPublicUrl(path);
    const updated = await prisma.product.update({
      where: { id: parsedProductId.data },
      data: { imageUrl: data.publicUrl },
    });
    return json({
      productId: parsedProductId.data,
      imageUrl: updated.imageUrl,
    });
  } catch (error) {
    console.error('Product image API error:', error);
    return json({ error: 'Não foi possível salvar a imagem.' }, 500);
  }
}
