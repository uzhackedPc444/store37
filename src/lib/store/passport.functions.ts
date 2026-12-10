import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
const passportSchema = z.object({
  name: z.string(), sku: z.string(), qr_id: z.string(), description: z.string(), brand: z.string(),
  category: z.string().nullable(), selling_price: z.coerce.number(), stock: z.coerce.number(), unit: z.string(),
  image_path: z.string().nullable(), store_name: z.string(),
});
export const getPassport = createServerFn({ method: 'GET' })
  .inputValidator((input) => z.object({ code: z.string().min(1).max(120) }).parse(input))
  .handler(async ({ data }) => {
    const { createClient } = await import('@supabase/supabase-js');
    const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
    const client = createClient(process.env['SUPABASE_URL']!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const result = await client.rpc('product_passport', { p_code: data.code });
    if (result.error) throw new Error('Mahsulot ma’lumotlarini yuklab bo‘lmadi');
    if (!result.data) return null;
    const product = passportSchema.parse(result.data);
    let imageUrl: string | null = null;
    if (product.image_path) {
      const image = await client.storage.from('product-images').createSignedUrl(product.image_path, 1800);
      if (image.data) {
        const url = new URL(image.data.signedUrl);
        const publicOrigin = new URL(import.meta.env['VITE_SUPABASE_URL'] || process.env['SUPABASE_URL']!);
        imageUrl = `${publicOrigin.origin}${url.pathname}${url.search}`;
      }
    }
    const { image_path: _path, ...safeProduct } = product;
    return { ...safeProduct, imageUrl };
  });
