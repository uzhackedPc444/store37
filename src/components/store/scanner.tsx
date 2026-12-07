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

const IDLE_BOX: ReticleBox = { left: 18, top: 15, width: 64, height: 70 };

function computeReticle(video: HTMLVideoElement, points: { getX(): number; getY(): number }[]): ReticleBox | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cw = video.clientWidth;
  const ch = video.clientHeight;
  if (!vw || !vh || !cw || !ch || !points.length) return null;
  const scale = Math.max(cw / vw, ch / vh);
  const ox = (vw * scale - cw) / 2;
  const oy = (vh * scale - ch) / 2;
  const xs = points.map((p) => p.getX() * scale - ox);
  const ys = points.map((p) => p.getY() * scale - oy);
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);
  const rawW = maxX - minX;
  const rawH = maxY - minY;
  if (rawH < 28) {
    const h = Math.max(56, rawW * 0.36);
    const cy = (minY + maxY) / 2;
    minY = cy - h / 2;
    maxY = cy + h / 2;
  }
  const pad = rawH >= 28 ? Math.max(4, Math.min(rawW, rawH) * 0.15) : 6;
  minX = Math.max(4, minX - pad);
  minY = Math.max(4, minY - pad);
  maxX = Math.min(cw - 4, maxX + pad);
  maxY = Math.min(ch - 4, maxY + pad);
  const w = Math.min(cw - 8, Math.max(68, maxX - minX));
  const h = Math.min(ch - 8, Math.max(56, maxY - minY));
  const clampedLeft = Math.min(cw - w - 4, Math.max(4, minX));
  const clampedTop = Math.min(ch - h - 4, Math.max(4, minY));
  return {
    left: (clampedLeft / cw) * 100,
    top: (clampedTop / ch) * 100,
    width: (w / cw) * 100,
    height: (h / ch) * 100,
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
  const last = useRef({ code: '', time: 0 });
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deliveryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    let stop: (() => void) | undefined;
    async function start() {
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        if (!active || !video.current) return;
        const reader = new BrowserMultiFormatReader(scanHints(), {
          delayBetweenScanAttempts: 120,
          delayBetweenScanSuccess: 350,
        });
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
        const onResult = (result: import('@zxing/library').Result | undefined) => {
            if (!result || !active) return;
            const code = result.getText();
            if (code === last.current.code && Date.now() - last.current.time < 1500) return;
            last.current = { code, time: Date.now() };
            const pts = result.getResultPoints?.() ?? [];
            if (video.current) {
              const next = computeReticle(video.current, pts);
              if (next) setBox(next);
            }
            setLockedCode(code);
            setPhase('gliding');
            if (lockTimer.current) clearTimeout(lockTimer.current);
            if (deliveryTimer.current) clearTimeout(deliveryTimer.current);
            lockTimer.current = setTimeout(() => { if (active) setPhase('locked'); }, 300);
            deliveryTimer.current = setTimeout(() => { if (active) callback.current(code); }, 550);
            if (resetTimer.current) clearTimeout(resetTimer.current);
            resetTimer.current = setTimeout(() => {
              if (!active) return;
              setBox(IDLE_BOX);
              setLockedCode('');
              setPhase('idle');
            }, 1200);
        };
        const attempts: MediaStreamConstraints[] = [
          { audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } },
          { audio: false, video: { facingMode: 'environment' } },
          { audio: false, video: true },
        ];
        let controls: { stop(): void } | null = null;
        let lastError: unknown;
        for (const c of attempts) {
          try { controls = await reader.decodeFromConstraints(c, video.current, (r) => onResult(r ?? undefined)); break; } catch (e) { lastError = e; }
        }
        if (!controls) throw lastError;
        stop = () => controls!.stop();
        if (!active) stop();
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
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (lockTimer.current) clearTimeout(lockTimer.current);
      if (deliveryTimer.current) clearTimeout(deliveryTimer.current);
      stop?.();
    };
  }, []);

  if (error) {
    return <div className="empty-state"><CameraOff /><p role="alert">{error}</p></div>;
  }

  const locked = phase === 'locked';
  return (
    <div className="scanner-viewport">
      <video className="camera-view" ref={video} muted playsInline />
      <div className="scanner-overlay" aria-hidden="true">
        <div
          className={`scanner-reticle ${phase}`}
          style={{
            left: `${box.left}%`,
            top: `${box.top}%`,
            width: `${box.width}%`,
            height: `${box.height}%`,
          }}
        >
          <span className="scanner-corner tl" />
          <span className="scanner-corner tr" />
          <span className="scanner-corner bl" />
          <span className="scanner-corner br" />
          {phase === 'idle' && <span className="scanner-beam" />}
        </div>
        <div className={`scanner-hint${locked ? ' locked' : ''}`}>
          {locked ? <><CheckCircle2 size={13} /> {lockedCode}</> : phase === 'gliding' ? 'Kod aniqlandi…' : 'QR yoki shtrix kodni ramkaga tuting'}
        </div>
      </div>
    </div>
  );
}
export function ScannerPage(){const {data}=useSuspenseQuery(storeQuery());const {data:profile}=useSuspenseQuery(ownerProfileQuery());const [code,setCode]=useState('');const [camera,setCamera]=useState(false);const [product,setProduct]=useState<Product|null>(null);function identify(value:string){const p=scannedProduct(data.products,value);if(p){if(profile.preferences.sound_on_scan)playScanBeep();setProduct(p);setCode('');toast.success(p.name+' topildi');}else toast.error('Bu kod bo‘yicha mahsulot topilmadi');}return <><PageHeading title="Skaner" subtitle="Shtrix kod yoki QR orqali mahsulotni aniqlash."/><div className="scanner-page"><form className="scan-field" onSubmit={e=>{e.preventDefault();identify(code);}}><ScanLine size={23}/><input autoFocus aria-label="Skaner kodi" placeholder="Shtrix kod yoki QR identifikatorini kiriting…" value={code} onChange={e=>setCode(e.target.value)}/><Button type="submit" size="sm"><Search/>Topish</Button></form><Button variant="outline" onClick={()=>setCamera(!camera)}><Camera/>{camera?'Kamerani yopish':'Kamerada skanerlash'}</Button>{camera&&<div className="mt-5"><CameraScanner onScan={identify}/></div>}{product&&<div className="panel scanner-result"><ProductCell product={product}/><div><strong>{money(product.selling_price)} so‘m</strong><div className="muted mt-2">{quantity(product.stock)} {product.unit.toLowerCase()}</div></div><StockBadge product={product}/></div>}</div></>;}
export function CameraDialog({onScan,onClose}:{onScan:(code:string)=>void;onClose:()=>void}){return <Modal title="Kamera orqali skanerlash" open onClose={onClose}><CameraScanner onScan={onScan}/></Modal>;}
