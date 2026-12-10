import { describe, expect, it } from 'vitest';
import { availableStock, productLink, scanCode } from './passport';
import { scannedProduct } from './scanning';
describe('Smart QR passport', () => {
  const product = { archived: false, qr_id: '3fef0af8-6231-4db8-a661-731ae1875a69', barcode: 'SC123', sku: 'PROD-123' };
  it.each(['https://store37.lovable.app','https://shop.vercel.app','https://shop.netlify.app'])('links and scans on %s', (origin) => {
    const link = productLink(product.qr_id, origin);
    expect(link).toBe(`${origin}/p/${product.qr_id}`);
    expect(scannedProduct([product], link)).toBe(product);
  });
  it('keeps old QR and barcode labels usable', () => {
    expect(scannedProduct([product], product.qr_id)).toBe(product);
    expect(scannedProduct([product], product.barcode)).toBe(product);
  });
  it('does not match arbitrary links or archived products', () => {
    expect(scanCode('https://shop.test/pos')).toBe('');
    expect(scannedProduct([{...product, archived:true}], productLink(product.qr_id,'https://shop.test'))).toBeUndefined();
  });
  it('reports zero stock as unavailable and fractional stock as available', () => {
    expect(availableStock(0)).toBe(false);
    expect(availableStock(0.001)).toBe(true);
  });
});
