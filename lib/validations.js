import { z } from 'zod';

const paginationSchema = {
  page: z.coerce.number().int().positive(),
  limit: z.coerce.number().int().positive()
};

export const ClientesFilterSchema = z.object({
  segmento: z.union([
  z.literal('VIP'),
  z.literal('FRECUENTE'),
  z.literal('OCASIONAL')
]).optional(),


  page: paginationSchema.page.optional(),
  limit: paginationSchema.limit.max(100).optional()
}).transform(data => ({
  segmento: data.segmento,
  page: data.page ?? 1,
  limit: data.limit ?? 20
}));

export const ProductosFilterSchema = z.object({
  page: paginationSchema.page.optional(),
  limit: paginationSchema.limit.max(100).optional()
}).transform(data => ({
  page: data.page ?? 1,
  limit: data.limit ?? 10
}));

export function validateClientesFilter(rawParams) {
  try {
    return ClientesFilterSchema.parse(rawParams);
  } catch {
    return {
      segmento: undefined,
      page: 1,
      limit: 20
    };
  }
}

export function validateProductosFilter(rawParams) {
  try {
    return ProductosFilterSchema.parse(rawParams);
  } catch {
    return {
      page: 1,
      limit: 10
    };
  }
}
