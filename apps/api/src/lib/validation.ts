import type { Request, Response } from 'express';
import type { z } from 'zod';

/**
 * Valida o corpo da requisição. Em caso de erro, responde 400 com a primeira
 * mensagem e os erros por campo, e devolve `null`.
 */
export function parseBody<T extends z.ZodType>(
  schema: T,
  req: Request,
  res: Response,
): z.infer<T> | null {
  const result = schema.safeParse(req.body);
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  res.status(400).json({ error: result.error.issues[0]?.message ?? 'Requisição inválida', fields });
  return null;
}
