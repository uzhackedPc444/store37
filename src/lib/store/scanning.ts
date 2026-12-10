import { scanCode } from './passport';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';

// Shared by the camera reader and decoding regression tests.
export function scanHints() {
  return new Map<DecodeHintType, unknown>([
    [DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.QR_CODE, BarcodeFormat.CODE_128, BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_39, BarcodeFormat.CODE_93, BarcodeFormat.ITF,
      BarcodeFormat.CODABAR, BarcodeFormat.DATA_MATRIX, BarcodeFormat.AZTEC,
      BarcodeFormat.PDF_417,
    ]],
    [DecodeHintType.TRY_HARDER, true],
  ]);
}

export function scannedProduct<T extends { archived: boolean; barcode: string; qr_id: string; sku: string }>(products: T[], value: string): T | undefined {
  const code = scanCode(value);
  if (!code) return undefined;
  return products.find(p => !p.archived && [p.barcode, p.qr_id, p.sku].includes(code));
}