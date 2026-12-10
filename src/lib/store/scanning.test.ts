import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { BarcodeFormat, BinaryBitmap, HybridBinarizer, MultiFormatReader, RGBLuminanceSource } from '@zxing/library';
import { scanHints, scannedProduct } from './scanning';

function decode(pixels: Uint8ClampedArray, width: number, height: number) {
  return new MultiFormatReader().decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(pixels, width, height))), scanHints());
}

describe('QR and barcode scanning', () => {
  it.each(['STORE-QR-12345', 'https://store37.lovable.app/p/3fef0af8-6231-4db8-a661-731ae1875a69'])('reads QR content from real pixels: %s', (code) => {
    const qr = QRCode.create(code);
    const scale = 6;
    const width = (qr.modules.size + 8) * scale;
    const pixels = new Uint8ClampedArray(width * width).fill(255);
    for (let y = 0; y < width; y++) for (let x = 0; x < width; x++) {
      const row = Math.floor(y / scale) - 4;
      const col = Math.floor(x / scale) - 4;
      if (row >= 0 && col >= 0 && row < qr.modules.size && col < qr.modules.size && qr.modules.get(row, col)) pixels[y * width + x] = 0;
    }
    const result = decode(pixels, width, width);
    expect(result.getText()).toBe(code);
    expect(result.getBarcodeFormat()).toBe(BarcodeFormat.QR_CODE);
  });

  it.each([['CODE128', 'PROD-CB339378', BarcodeFormat.CODE_128], ['EAN13', '4006381333931', BarcodeFormat.EAN_13]] as const)('reads %s barcode pixels', (format, code, expected) => {
    const target: { encodings?: { data: string }[] } = {};
    JsBarcode(target, code, { format, displayValue: false });
    const bars = target.encodings?.map(e => e.data).join('');
    if (!bars) throw new Error('Barcode generation failed');
    const width = (bars.length + 40) * 3;
    const height = 140;
    const pixels = new Uint8ClampedArray(width * height).fill(255);
    for (let y = 20; y < 120; y++) for (let x = 0; x < bars.length * 3; x++) {
      if (bars[Math.floor(x / 3)] === '1') pixels[y * width + x + 60] = 0;
    }
    const result = decode(pixels, width, height);
    expect(result.getText()).toBe(code);
    expect(result.getBarcodeFormat()).toBe(expected);
  });

  const product = { archived: false, barcode: '4006381333931', qr_id: 'STORE-QR-12345', sku: 'PROD-CB339378' };
  it('finds the same product from QR, barcode, and scanner keyboard input', () => {
    expect(scannedProduct([product], 'STORE-QR-12345')).toBe(product);
    expect(scannedProduct([product], '4006381333931\r\n')).toBe(product);
    expect(scannedProduct([product], 'PROD-CB339378')).toBe(product);
  });
  it('never matches empty input, unknown codes, or archived products', () => {
    expect(scannedProduct([{ ...product, barcode: '' }], ' ')).toBeUndefined();
    expect(scannedProduct([product], 'unknown')).toBeUndefined();
    expect(scannedProduct([{ ...product, archived: true }], product.qr_id)).toBeUndefined();
  });
});