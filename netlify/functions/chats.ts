import type { Config } from '@netlify/functions';
import { MessageSender, Prisma } from '@prisma/client';
import { z } from 'zod';
import {
  authenticatedUser,
  json,
  methodNotAllowed,
  requireConsultant,
} from '../../src/server/http.js';
import { prisma } from '../../src/server/prisma.js';

export const config: Config = { path: '/api/chats' };

export default async function handler(request: Request): Promise<Response> {
  try {
    if (request.method === 'GET') {
      const user = await authenticatedUser(request);
      if (user) {
        const unauthorized = await requireConsultant(request);
        if (unauthorized) return unauthorized;
        const sessions = await prisma.chatSession.findMany({
          include: { messages: { orderBy: { createdAt: 'asc' } } },
          orderBy: { lastSeenAt: 'desc' },
        });
        return json(sessions);
      }
      const sessionId = new URL(request.url).searchParams.get('sessionId');
      if (!sessionId || !z.string().uuid().safeParse(sessionId).success) {
        return json({ error: 'Sessão inválida.' }, 400);
      }
      const session = await prisma.chatSession.findUnique({
        where: { id: sessionId },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
      return json(session ?? { id: sessionId, messages: [] });
    }

    if (request.method === 'POST') {
      let payload: unknown;
      try {
        payload = await request.json();
      } catch {
        return json({ error: 'Corpo JSON inválido.' }, 400);
      }
      const parsed = z
        .object({
          sessionId: z.string().uuid(),
          name: z.string().trim().min(1).max(100).optional(),
          text: z.string().trim().min(1).max(2000).optional(),
        })
        .refine((value) => value.name || value.text)
        .safeParse(payload);
      if (!parsed.success)
        return json({ error: 'Mensagem ou nome inválido.' }, 400);

      const user = await authenticatedUser(request);
      const consultant = Boolean(user);
      if (user) {
        const unauthorized = await requireConsultant(request);
        if (unauthorized) return unauthorized;
      }
      const { sessionId, name, text } = parsed.data;
      const now = new Date();
      const session = await prisma.chatSession.upsert({
        where: { id: sessionId },
        create: {
          id: sessionId,
          customerName: consultant ? 'Cliente' : (name ?? 'Cliente'),
          online: !consultant,
          lastSeenAt: now,
        },
        update: {
          lastSeenAt: now,
          ...(name && !consultant ? { customerName: name } : {}),
          ...(!consultant ? { online: true } : {}),
        },
      });
      if (!text) return json(session);

      const message = await prisma.chatMessage.create({
        data: {
          sessionId,
          sender: consultant
            ? MessageSender.CONSULTANT
            : MessageSender.CUSTOMER,
          text,
        },
      });
      return json(message, 201);
    }

    return methodNotAllowed();
  } catch (error) {
    console.error('Chat API error:', error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      return json({ error: 'Sessão de conversa inválida.' }, 400);
    }
    return json({ error: 'Não foi possível processar a conversa.' }, 500);
  }
}
