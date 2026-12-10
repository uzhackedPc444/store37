import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal, ProductThumb } from './common';
import { money, dateTime } from '@/lib/store/domain';
import { productLink } from '@/lib/store/passport';
import type { Product, Sale, Settings } from '@/lib/store/types';

// Prints in an isolated iframe once QR images and barcode bars exist, so the modal and app never leak into the page.
async function printStaged(root: HTMLElement) {
  const deadline = Date.now() + 3000;
  const ready = () => Array.from(root.querySelectorAll('img')).every((i) => i.getAttribute('src') && i.complete) && Array.from(root.querySelectorAll('svg.label-barcode')).every((v) => v.childElementCount > 0);
  while (!ready() && Date.now() < deadline) await new Promise((r) => setTimeout(r, 60));
  const clone = root.cloneNode(true) as HTMLElement;
  clone.classList.remove('print-staging');
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"],style')).map((n) => n.outerHTML).join('');
  doc.open();
  doc.write(`<!doctype html><html><head>${styles}</head><body>${clone.outerHTML}</body></html>`);
  doc.close();
  await new Promise<void>((resolve) => {
    const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
    let left = links.length; if (!left) return resolve();
    const done = () => { if (--left <= 0) resolve(); };
    links.forEach((l) => { l.onload = done; l.onerror = done; });
    setTimeout(resolve, 1500);
  });
  const imgs = Array.from(doc.images);
  await Promise.all(imgs.map((i) => i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; })));
  frame.contentWindow!.focus();
  frame.contentWindow!.print();
  setTimeout(() => frame.remove(), 1000);
}
function Codes({ product, qr, barcode }: { product: Product; qr: boolean; barcode: boolean }) {
  const [url, setUrl] = useState('');
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let active = true;
    if (qr) {
      import('qrcode')
        .then((m) => m.toDataURL(productLink(product.qr_id, import.meta.env['VITE_PUBLIC_SITE_URL'] || (/^localhost$|^127\.0\.0\.1$/.test(window.location.hostname) || window.location.hostname.includes('id-preview--') ? 'https://store37.lovable.app' : window.location.origin)), { margin: 1, width: 280, errorCorrectionLevel: 'M' }))
        .then((v) => { if (active) setUrl(v); });
    }
    if (barcode) {
      import('jsbarcode').then((m) => {
        if (ref.current) {
          m.default(ref.current, product.barcode, {
            format: 'CODE128',
            displayValue: false,
            margin: 0,
            height: 44,
            width: 2,
          });
        }
      });
    }
    return () => { active = false; };
  }, [product.qr_id, product.barcode, qr, barcode]);

  const mode = qr && barcode ? 'both' : 'single';
  return (
    <div className={`label-codes ${mode}`}>
      {qr && (
        <div className="label-qr-box">
          {url ? <img className="label-qr" src={url} alt="Mahsulot QR kodi" /> : <div className="label-qr" />}
        </div>
      )}
      {barcode && (
        <div className="label-barcode-box">
          <svg className="label-barcode" ref={ref} role="img" aria-label="Mahsulot shtrix kodi" />
          <span className="label-barcode-text">{product.barcode}</span>
        </div>
      )}
    </div>
  );
}

function Label({ product, storeName, size, qr, barcode, image }: { product: Product; storeName: string; size: string; qr: boolean; barcode: boolean; image: boolean }) {
  return (
    <div className={`label-preview size-${size}`}>
      <div className="label-top">
        <span className="label-brand">{storeName}</span>
        <span className="label-sku">{product.sku}</span>
      </div>
      <div className="label-main">
        {image && <ProductThumb path={product.image_path} />}
        <div className="label-info">
          <h3 className="label-name">{product.name}</h3>
          <div className="label-price-row">
            <span className="label-price">{money(product.selling_price)}</span>
            <span className="label-unit">so‘m / {product.unit.toLowerCase()}</span>
          </div>
        </div>
      </div>
      <Codes product={product} qr={qr} barcode={barcode} />
    </div>
  );
}

export function LabelDialog({ products, settings, onClose }: { products: Product[]; settings: Settings; onClose: () => void }) {
  const [size, setSize] = useState(settings.label_size);
  const [copies, setCopies] = useState(1);
  const [qr, setQr] = useState(true);
  const [barcode, setBarcode] = useState(true);
  const [image, setImage] = useState(false);
  const [printing, setPrinting] = useState(false);
  const first = products[0];
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!printing) return;
    let alive = true;
    const t = setTimeout(() => { if (stage.current) void printStaged(stage.current).finally(() => { if (alive) setPrinting(false); }); }, 50);
    return () => { alive = false; clearTimeout(t); };
  }, [printing]);

  return (
    <Modal title="Mahsulot yorlig‘i" open onClose={onClose}>
      <div className="form-grid">
        <label>Yorliq o‘lchami
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            {['40x30', '50x30', '58x40', '60x40'].map((s) => (
              <option key={s} value={s}>{s.replace('x', ' × ')} mm</option>
            ))}
          </select>
        </label>
        <label>Nusxalar soni
          <input type="number" min={1} max={100} value={copies} onChange={(e) => setCopies(Math.min(100, Math.max(1, Number(e.target.value))))} />
        </label>
        <div className="label-toggles full">
          <label className="checkbox-label"><input type="checkbox" checked={qr} onChange={(e) => setQr(e.target.checked)} />QR kod</label>
          <label className="checkbox-label"><input type="checkbox" checked={barcode} onChange={(e) => setBarcode(e.target.checked)} />Shtrix kod</label>
          <label className="checkbox-label"><input type="checkbox" checked={image} onChange={(e) => setImage(e.target.checked)} />Mahsulot rasmi</label>
        </div>
      </div>
      {first && (
        <div className="label-stage">
          <div className="label-stage-meta">
            <span>{size.replace('x', ' × ')} mm · Termo yorliq</span>
            <span>1 : 1 ko‘rinish</span>
          </div>
          <Label product={first} storeName={settings.name} size={size} qr={qr} barcode={barcode} image={image} />
        </div>
      )}
      <div className="form-actions">
        <Button variant="outline" onClick={onClose}>Yopish</Button>
        <Button onClick={() => setPrinting(true)} disabled={printing || (!qr && !barcode)}>
          <Printer />{products.length * copies} ta yorliqni chop etish
        </Button>
      </div>
      {printing && createPortal(
        <div className="print-region print-staging" ref={stage}>
          <div className="label-sheet">
            {products.flatMap((p) => Array.from({ length: copies }, (_, i) => (
              <Label key={`${p.id}-${i}`} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} image={image} />
            )))}
          </div>
        </div>,
        document.body
      )}
    </Modal>
  );
}
export function ReceiptContent({ sale, settings }: { sale: Sale; settings: Settings }) {return <div className="receipt-preview"><h3>{settings.name}</h3><p>{settings.address}</p><p>{settings.phone}</p><h3>{sale.receipt}</h3><p>{dateTime(sale.created_at)}</p><table><tbody>{sale.items.map((i,n)=><tr key={n}><td>{i.name}<br/>{i.quantity} × {money(i.price)}</td><td className="numeric">{money(i.quantity*i.price)}</td></tr>)}</tbody></table>{sale.discount>0&&<div className="receipt-payment"><span>Chegirma</span><span>{money(sale.discount)}</span></div>}<div className="receipt-total"><span>JAMI</span><span>{money(sale.total)} so‘m</span></div><div className="receipt-payment"><span>Naqd</span><span>{money(sale.cash)}</span></div><div className="receipt-payment"><span>Karta</span><span>{money(sale.card)}</span></div><div className="receipt-payment"><span>Qarz</span><span>{money(sale.debt)}</span></div><h3>Xaridingiz uchun rahmat!</h3></div>;}
export function ReceiptDialog({ sale, settings, onClose }: { sale: Sale; settings: Settings; onClose: () => void }) {const [printing,setPrinting]=useState(false);const stage=useRef<HTMLDivElement>(null);useEffect(()=>{if(!printing)return;const t=setTimeout(()=>{if(stage.current)void printStaged(stage.current).finally(()=>setPrinting(false));},50);return()=>clearTimeout(t);},[printing]);return <Modal title="Sotuv cheki" open onClose={onClose}><ReceiptContent sale={sale} settings={settings}/><div className="form-actions"><Button variant="outline" onClick={onClose}>Yopish</Button><Button onClick={()=>setPrinting(true)}><Printer/>Chekni chop etish</Button></div>{printing&&createPortal(<div className="print-region print-staging" ref={stage}><ReceiptContent sale={sale} settings={settings}/></div>,document.body)}</Modal>;}
