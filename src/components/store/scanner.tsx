import { useEffect, useRef, useState } from 'react';
import { Camera, ScanLine, Search, CameraOff, CheckCircle2 } from 'lucide-react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ownerProfileQuery, storeQuery } from '@/lib/store/queries';
import { Modal, PageHeading, ProductCell, StockBadge } from './common';
import { money, playScanBeep, quantity } from '@/lib/store/domain';
import type { Product } from '@/lib/store/types';
import { toast } from 'sonner';
import { scanHints, scannedProduct } from '@/lib/store/scanning';

interface ReticleBox {
  left: number;
  top: number;
  width: number;
  height: number;
}
interface Pt { x: number; y: number }

const IDLE_BOX: ReticleBox = { left: 18, top: 15, width: 64, height: 70 };
const NATIVE_FORMATS = ['qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'codabar', 'data_matrix', 'aztec', 'pdf417'];

interface NativeDetector { detect(src: CanvasImageSource): Promise<{ rawValue: string; cornerPoints?: Pt[] }[]> }
interface NativeDetectorCtor { new (o: { formats: string[] }): NativeDetector; getSupportedFormats?: () => Promise<string[]> }

/** Points are in video pixel space; returns the box as % of the visible (object-fit: cover) viewport. */
function computeReticle(video: HTMLVideoElement, points: Pt[]): ReticleBox | null {
  const vw = video.videoWidth, vh = video.videoHeight, cw = video.clientWidth, ch = video.clientHeight;
  if (!vw || !vh || !cw || !ch || !points.length) return null;
  const scale = Math.max(cw / vw, ch / vh);
  const ox = (vw * scale - cw) / 2, oy = (vh * scale - ch) / 2;
  const xs = points.map((p) => p.x * scale - ox), ys = points.map((p) => p.y * scale - oy);
  let minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const rawW = maxX - minX, rawH = maxY - minY;
  if (rawH < 28) { const h = Math.max(56, rawW * 0.4); const cy = (minY + maxY) / 2; minY = cy - h / 2; maxY = cy + h / 2; }
  const pad = Math.max(8, Math.min(rawW, Math.max(rawH, 28)) * 0.12);
  minX -= pad; minY -= pad; maxX += pad; maxY += pad;
  const w = Math.min(cw - 8, Math.max(72, maxX - minX)), h = Math.min(ch - 8, Math.max(56, maxY - minY));
  const left = Math.min(cw - w - 4, Math.max(4, minX)), top = Math.min(ch - h - 4, Math.max(4, minY));
  return { left: (left / cw) * 100, top: (top / ch) * 100, width: (w / cw) * 100, height: (h / ch) * 100 };
}

type Decoder = (video: HTMLVideoElement) => Promise<{ text: string; points: Pt[] } | null>;

async function createDecoder(): Promise<Decoder> {
  const Native = (window as unknown as { BarcodeDetector?: NativeDetectorCtor }).BarcodeDetector;
  if (Native) {
    try {
      const supported = (await Native.getSupportedFormats?.()) ?? NATIVE_FORMATS;
      const formats = NATIVE_FORMATS.filter((f) => supported.includes(f));
      if (formats.includes('qr_code') && formats.includes('ean_13')) {
        const detector = new Native({ formats });
        return async (video) => {
          const [hit] = await detector.detect(video);
          return hit ? { text: hit.rawValue, points: hit.cornerPoints ?? [] } : null;
        };
      }
    } catch { /* fall back to ZXing */ }
  }
  const [{ HTMLCanvasElementLuminanceSource }, lib] = await Promise.all([import('@zxing/browser'), import('@zxing/library')]);
  const reader = new lib.MultiFormatReader();
  reader.setHints(scanHints());
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let band = false;
  // Alternate full frame and an upscaled centre band: thin 1D barcodes need more pixels per bar.
  return async (video) => {
    if (!ctx) return null;
    const vw = video.videoWidth, vh = video.videoHeight;
    band = !band;
    const sx = 0, sw = vw;
    const sy = band ? Math.round(vh * 0.3) : 0, sh = band ? Math.round(vh * 0.4) : vh;
    const k = band ? Math.min(2, 1600 / sw) : Math.min(1, 1280 / sw);
    canvas.width = Math.round(sw * k); canvas.height = Math.round(sh * k);
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    try {
      const r = reader.decodeWithState(new lib.BinaryBitmap(new lib.HybridBinarizer(new HTMLCanvasElementLuminanceSource(canvas))));
      return { text: r.getText(), points: (r.getResultPoints() ?? []).map((p) => ({ x: sx + p.getX() / k, y: sy + p.getY() / k })) };
    } catch { return null; }
  };
}

export function CameraScanner({ onScan }: { onScan: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const callback = useRef(onScan);
  callback.current = onScan;
  const [error, setError] = useState('');
  const [lockedCode, setLockedCode] = useState('');
  const [phase, setPhase] = useState<'idle' | 'gliding' | 'locked'>('idle');
  const [box, setBox] = useState<ReticleBox>(IDLE_BOX);

  useEffect(() => {
    let active = true;
    let busyUntil = 0;
    let stream: MediaStream | null = null;
    let loop: ReturnType<typeof setTimeout> | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const last = { code: '', time: 0 };
    const later = (fn: () => void, ms: number) => { timers.push(setTimeout(() => { if (active) fn(); }, ms)); };

    function found(text: string, points: Pt[]) {
      const now = Date.now();
      if (text === last.code && now - last.time < 1500) return;
      last.code = text; last.time = now;
      busyUntil = now + 1300; // pause decoding so the glide runs on a free main thread
      const el = video.current;
      const next = el ? computeReticle(el, points) : null;
      requestAnimationFrame(() => { if (!active) return; if (next) setBox(next); setLockedCode(text); setPhase('gliding'); });
      later(() => setPhase('locked'), 300);
      later(() => callback.current(text), 520);
      later(() => { setBox(IDLE_BOX); setLockedCode(''); setPhase('idle'); }, 1250);
    }

    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
        const attempts: MediaStreamConstraints[] = [
          { audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } },
          { audio: false, video: { facingMode: 'environment' } },
          { audio: false, video: true },
        ];
        let lastError: unknown;
        for (const c of attempts) { try { stream = await navigator.mediaDevices.getUserMedia(c); break; } catch (e) { lastError = e; } }
        if (!stream) throw lastError;
        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }
        const track = stream.getVideoTracks()[0];
        try { await track?.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] }); } catch { /* optional */ }
        const el = video.current;
        if (!el) return;
        el.srcObject = stream;
        await el.play().catch(() => undefined);
        const decode = await createDecoder();
        const tick = async () => {
          if (!active) return;
          if (Date.now() >= busyUntil && el.readyState >= 2 && el.videoWidth) {
            const hit = await decode(el).catch(() => null);
            if (hit && active) found(hit.text, hit.points);
          }
          if (active) loop = setTimeout(() => void tick(), 90);
        };
        void tick();
      } catch (e) {
        if (!active) return;
        const name = e instanceof Error ? e.name : '';
        const inFrame = window.self !== window.top;
        setError(name === 'NotAllowedError' ? (inFrame ? 'Kamera ruxsati bloklandi. Ilovani yangi oynada yoki telefonda oching va kameraga ruxsat bering.' : 'Kameraga ruxsat berilmadi. Brauzer sozlamalarida kamera ruxsatini yoqing.') : name === 'NotFoundError' ? 'Kamera topilmadi.' : 'Kamera ochilmadi. Ilovani yangi oynada oching yoki kodni qo‘lda kiriting.');
      }
    }
    void start();
    return () => {
      active = false;
      if (loop) clearTimeout(loop);
      timers.forEach(clearTimeout);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  if (error) {
    return <div className="empty-state"><CameraOff /><p role="alert">{error}</p></div>;
  }

  const locked = phase === 'locked';
  return (
    <div className="scanner-viewport">
      <video className="camera-view" ref={video} muted playsInline autoPlay />
      <div className="scanner-overlay" aria-hidden="true">
        <div
          className={`scanner-reticle ${phase}`}
          style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
        >
          <span className="scanner-corner tl" />
          <span className="scanner-corner tr" />
          <span className="scanner-corner bl" />
          <span className="scanner-corner br" />
          {phase === 'idle' && <span className="scanner-beam" />}
        </div>
        <div className={`scanner-hint${locked ? ' locked' : ''}`}>
          {locked ? <><CheckCircle2 size={13} /> <span translate="no">{lockedCode}</span></> : phase === 'gliding' ? 'Kod aniqlandi…' : 'QR yoki shtrix kodni ramkaga tuting'}
        </div>
      </div>
    </div>
  );
}
export function ScannerPage(){const {data}=useSuspenseQuery(storeQuery());const {data:profile}=useSuspenseQuery(ownerProfileQuery());const [code,setCode]=useState('');const [camera,setCamera]=useState(false);const [product,setProduct]=useState<Product|null>(null);function identify(value:string){const p=scannedProduct(data.products,value);if(p){if(profile.preferences.sound_on_scan)playScanBeep();setProduct(p);setCode('');toast.success(p.name+' topildi');}else toast.error('Bu kod bo‘yicha mahsulot topilmadi');}return <><PageHeading title="Skaner" subtitle="Shtrix kod yoki QR orqali mahsulotni aniqlash."/><div className="scanner-page"><form className="scan-field" onSubmit={e=>{e.preventDefault();identify(code);}}><ScanLine size={23}/><input autoFocus aria-label="Skaner kodi" placeholder="Shtrix kod yoki QR identifikatorini kiriting…" value={code} onChange={e=>setCode(e.target.value)}/><Button type="submit" size="sm"><Search/>Topish</Button></form><Button variant="outline" onClick={()=>setCamera(!camera)}><Camera/>{camera?'Kamerani yopish':'Kamerada skanerlash'}</Button>{camera&&<div className="mt-5"><CameraScanner onScan={identify}/></div>}{product&&<div className="panel scanner-result"><ProductCell product={product}/><div><strong>{money(product.selling_price)} so‘m</strong><div className="muted mt-2">{quantity(product.stock)} {product.unit.toLowerCase()}</div></div><StockBadge product={product}/></div>}</div></>;}
export function CameraDialog({onScan,onClose}:{onScan:(code:string)=>void;onClose:()=>void}){return <Modal title="Kamera orqali skanerlash" open onClose={onClose}><CameraScanner onScan={onScan}/></Modal>;}
