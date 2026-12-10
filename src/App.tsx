import { useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { ArrowDownToLine, ArrowLeftRight, BadgeCheck, ChevronDown, CircleHelp, Copy, Download, FileImage, ImagePlus, Layers3, Moon, Plus, QrCode, Save, Settings2, Shapes, Sparkles, Sun, Trash2, Type, WandSparkles } from 'lucide-react';

type Side = 'front' | 'back';
type Item = { id: string; type: 'text' | 'shape' | 'image' | 'qr'; x: number; y: number; w: number; h: number; text?: string; color?: string; background?: string; data?: string; fontSize?: number; radius?: number };
type Project = { name: string; width: number; height: number; front: Item[]; back: Item[]; backgroundFront: string; backgroundBack: string };
const initial: Project = {
  name: 'Kartu Member Saya', width: 85.6, height: 53.98,
  backgroundFront: '#172d59', backgroundBack: '#f4f6fb',
  front: [
    { id: 'brand', type: 'text', x: 22, y: 24, w: 210, h: 28, text: 'KARTULAB CLUB', color: '#ffffff', fontSize: 17 },
    { id: 'member', type: 'text', x: 22, y: 66, w: 240, h: 34, text: 'NAMA ANGGOTA', color: '#ffffff', fontSize: 22 },
    { id: 'number', type: 'text', x: 22, y: 108, w: 210, h: 20, text: 'MEMBER ID  ·  KL-2026-001', color: '#c8d7f7', fontSize: 10 },
    { id: 'accent', type: 'shape', x: 22, y: 157, w: 95, h: 5, background: '#79a8ff', radius: 3 }
  ],
  back: [
    { id: 'back-title', type: 'text', x: 20, y: 22, w: 280, h: 24, text: 'KARTULAB MEMBERSHIP', color: '#172d59', fontSize: 15 },
    { id: 'back-copy', type: 'text', x: 20, y: 58, w: 270, h: 54, text: 'Kartu ini merupakan contoh desain pribadi.\nBukan identitas resmi atau alat pembayaran.', color: '#475569', fontSize: 10 },
    { id: 'back-foot', type: 'text', x: 20, y: 165, w: 260, h: 18, text: 'CREATE YOUR CARD. MAKE IT REAL.', color: '#64748b', fontSize: 9 }
  ]
};
const uid = () => Math.random().toString(36).slice(2, 10);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const templateCatalog: { id: string; name: string; detail: string; swatch: string; project: Project }[] = [
  { id: 'minimal', name: 'Minimal Blue', detail: 'Membership · 2 sisi', swatch: 'linear-gradient(120deg,#172d59 50%,#79a8ff 50%)', project: clone(initial) },
  { id: 'charcoal', name: 'Charcoal', detail: 'Clean · modern', swatch: 'linear-gradient(120deg,#20242c 50%,#f7f4ed 50%)', project: { ...clone(initial), backgroundFront: '#20242c', backgroundBack: '#f7f4ed', front: clone(initial.front).map(i => ({...i, color: '#f7f4ed', background: i.type === 'shape' ? '#d6c9a8' : i.background})) } },
  { id: 'student', name: 'Student ID', detail: 'Pelajar · akademik', swatch: 'linear-gradient(120deg,#123d36 50%,#75c9a5 50%)', project: { ...clone(initial), name: 'Student Card', backgroundFront: '#123d36', backgroundBack: '#f4faf7', front: [
    {id:'s1',type:'text',x:20,y:18,w:290,h:22,text:'STUDENT IDENTIFICATION',color:'#b7e7d4',fontSize:10},
    {id:'s2',type:'shape',x:20,y:55,w:62,h:82,background:'#75c9a5',radius:7},
    {id:'s3',type:'text',x:96,y:59,w:210,h:30,text:'NAMA SISWA',color:'#ffffff',fontSize:19},
    {id:'s4',type:'text',x:96,y:94,w:205,h:20,text:'NIM · 2026-0001',color:'#b7e7d4',fontSize:11},
    {id:'s5',type:'text',x:20,y:164,w:290,h:17,text:'KARTULAB CAMPUS · SAMPLE DESIGN',color:'#b7e7d4',fontSize:8}
  ], back: [
    {id:'sb1',type:'text',x:20,y:24,w:290,h:24,text:'INFORMASI KARTU',color:'#123d36',fontSize:15},
    {id:'sb2',type:'text',x:20,y:62,w:285,h:65,text:'Nama Institusi\nProgram Studi\nTahun Akademik 2026/2027',color:'#405e55',fontSize:11},
    {id:'sb3',type:'text',x:20,y:165,w:290,h:17,text:'CONTOH DESAIN · BUKAN IDENTITAS RESMI',color:'#71877e',fontSize:8}
  ] } },
  { id: 'loyalty', name: 'Loyalty Card', detail: 'Pelanggan · reward', swatch: 'linear-gradient(120deg,#4a286e 50%,#d9b8ff 50%)', project: { ...clone(initial), name: 'Loyalty Card', backgroundFront: '#392253', backgroundBack: '#f8f3fc', front: [
    {id:'l1',type:'text',x:22,y:25,w:290,h:27,text:'GOOD FRIENDS CLUB',color:'#f5eaff',fontSize:18},
    {id:'l2',type:'text',x:22,y:68,w:270,h:30,text:'MEMBER NAME',color:'#d9b8ff',fontSize:20},
    {id:'l3',type:'text',x:22,y:111,w:270,h:19,text:'COLLECT POINTS · GET REWARDS',color:'#f5eaff',fontSize:9},
    {id:'l4',type:'shape',x:22,y:162,w:85,h:5,background:'#d9b8ff',radius:3}
  ], back: [
    {id:'lb1',type:'text',x:20,y:25,w:290,h:25,text:'YOUR REWARDS',color:'#392253',fontSize:16},
    {id:'lb2',type:'text',x:20,y:65,w:280,h:58,text:'Member ID: KL-000123\nPoints: 120\nValid for this sample program',color:'#655477',fontSize:11},
    {id:'lb3',type:'text',x:20,y:165,w:290,h:17,text:'PERSONAL CREATIVE TEMPLATE',color:'#8b7b9d',fontSize:8}
  ] } },
  { id: 'event', name: 'Event Pass', detail: 'Acara · akses masuk', swatch: 'linear-gradient(120deg,#17233d 50%,#f4a261 50%)', project: { ...clone(initial), name: 'Event Pass', backgroundFront: '#17233d', backgroundBack: '#fff7ed', front: [
    {id:'e1',type:'text',x:20,y:22,w:290,h:20,text:'SPECIAL EVENT',color:'#f4a261',fontSize:11},
    {id:'e2',type:'text',x:20,y:58,w:290,h:44,text:'CREATIVE\nNIGHT 2026',color:'#ffffff',fontSize:22},
    {id:'e3',type:'text',x:20,y:142,w:280,h:20,text:'GENERAL ADMISSION · PASS 001',color:'#f4a261',fontSize:9}
  ], back: [
    {id:'eb1',type:'text',x:20,y:22,w:290,h:24,text:'EVENT DETAILS',color:'#17233d',fontSize:15},
    {id:'eb2',type:'text',x:20,y:62,w:290,h:60,text:'Date: 20 December 2026\nVenue: Main Hall\nThis is a sample event pass design.',color:'#596477',fontSize:11},
    {id:'eb3',type:'text',x:20,y:165,w:290,h:17,text:'NOT VALID FOR REAL-WORLD ENTRY',color:'#b45309',fontSize:8}
  ] } },
  { id: 'staff', name: 'Staff Card', detail: 'Tim · profesional', swatch: 'linear-gradient(120deg,#263b54 50%,#a8c2d9 50%)', project: { ...clone(initial), name: 'Staff Card', backgroundFront: '#263b54', backgroundBack: '#f1f5f9', front: [
    {id:'t1',type:'shape',x:20,y:30,w:65,h:90,background:'#a8c2d9',radius:8},
    {id:'t2',type:'text',x:100,y:39,w:205,h:30,text:'NAMA STAFF',color:'#ffffff',fontSize:18},
    {id:'t3',type:'text',x:100,y:76,w:205,h:22,text:'CREATIVE TEAM',color:'#a8c2d9',fontSize:11},
    {id:'t4',type:'text',x:20,y:164,w:290,h:18,text:'STAFF CARD · SAMPLE ONLY',color:'#d8e3ee',fontSize:9}
  ], back: [
    {id:'tb1',type:'text',x:20,y:25,w:290,h:25,text:'CONTACT & INFORMATION',color:'#263b54',fontSize:14},
    {id:'tb2',type:'text',x:20,y:65,w:280,h:58,text:'Department: Creative\nEmail: hello@example.com\nEmergency contact: 000-000',color:'#526579',fontSize:10},
    {id:'tb3',type:'text',x:20,y:165,w:290,h:17,text:'PERSONAL MOCKUP · NOT AN OFFICIAL ID',color:'#8293a5',fontSize:8}
  ] } },
  { id: 'creator', name: 'Creator Card', detail: 'Personal brand · profile', swatch: 'linear-gradient(120deg,#243b38 50%,#e2d6a8 50%)', project: { ...clone(initial), name: 'Creator Card', backgroundFront: '#243b38', backgroundBack: '#f7f5eb', front: [
    {id:'c1',type:'text',x:22,y:28,w:280,h:30,text:'YOUR CREATOR NAME',color:'#f7f5eb',fontSize:19},
    {id:'c2',type:'text',x:22,y:72,w:280,h:24,text:'DESIGNER · DEVELOPER · MAKER',color:'#e2d6a8',fontSize:10},
    {id:'c3',type:'shape',x:22,y:145,w:105,h:5,background:'#e2d6a8',radius:3},
    {id:'c4',type:'text',x:22,y:166,w:280,h:16,text:'MAKE SOMETHING MEANINGFUL',color:'#f7f5eb',fontSize:8}
  ], back: [
    {id:'cb1',type:'text',x:20,y:25,w:290,h:25,text:'LET’S CONNECT',color:'#243b38',fontSize:16},
    {id:'cb2',type:'text',x:20,y:65,w:280,h:60,text:'Portfolio: example.com\nInstagram: @yourhandle\nEmail: hello@example.com',color:'#58645d',fontSize:11},
    {id:'cb3',type:'text',x:20,y:165,w:290,h:17,text:'PERSONAL CREATIVE CARD',color:'#8b9184',fontSize:8}
  ] } }
];;
templateCatalog.push(
  ...[
    {id:'civic',name:'Civic Blue',detail:'Profile · blue classic',bg:'#eef4fa',accent:'#2367a8',title:'PROFILE CARD',person:'YOUR NAME',meta:'MEMBER · 0001'},
    {id:'coral',name:'Coral Studio',detail:'Creative · warm red',bg:'#fff1ec',accent:'#c94e42',title:'CREATIVE PASS',person:'YOUR NAME',meta:'ARTIST · DESIGNER'},
    {id:'olive',name:'Olive Member',detail:'Community · natural',bg:'#f2f3e8',accent:'#596b3d',title:'COMMUNITY CARD',person:'MEMBER NAME',meta:'ACTIVE MEMBER'},
    {id:'mono',name:'Mono Executive',detail:'Business · monochrome',bg:'#e9edf1',accent:'#26313d',title:'EXECUTIVE PROFILE',person:'YOUR NAME',meta:'BUSINESS NETWORK'},
    {id:'violet',name:'Violet Access',detail:'Access · modern',bg:'#f2edff',accent:'#6947a5',title:'ACCESS MEMBER',person:'YOUR NAME',meta:'LEVEL 01 · SAMPLE'}
  ].map((v,index)=>({
    id:v.id,name:v.name,detail:v.detail,swatch:'linear-gradient(120deg,'+v.accent+' 50%,'+v.bg+' 50%)',
    project:{...clone(initial),name:v.name,backgroundFront:v.bg,backgroundBack:'#ffffff',
      front:[
        {id:v.id+'-bar',type:'shape',x:0,y:0,w:340,h:31,background:v.accent,radius:0},
        {id:v.id+'-title',type:'text',x:15,y:8,w:290,h:18,text:v.title,color:'#ffffff',fontSize:11},
        {id:v.id+'-photo',type:'shape',x:18,y:52,w:76,h:91,background:v.accent,radius:4},
        {id:v.id+'-name',type:'text',x:108,y:64,w:210,h:28,text:v.person,color:'#26313d',fontSize:16},
        {id:v.id+'-meta',type:'text',x:108,y:100,w:210,h:20,text:v.meta,color:v.accent,fontSize:10},
        {id:v.id+'-id',type:'text',x:18,y:171,w:300,h:16,text:'KARTULAB SAMPLE · NOT AN OFFICIAL ID',color:v.accent,fontSize:8}
      ],
      back:[
        {id:v.id+'-backtitle',type:'text',x:18,y:24,w:300,h:25,text:'CARD INFORMATION',color:v.accent,fontSize:15},
        {id:v.id+'-backcopy',type:'text',x:18,y:65,w:300,h:65,text:'This is a sample creative card layout.\nReplace this information with your own content.',color:'#485568',fontSize:11},
        {id:v.id+'-backfoot',type:'text',x:18,y:171,w:300,h:16,text:'PERSONAL DESIGN TEMPLATE',color:v.accent,fontSize:8}
      ]
    }
  }))
);
const templateAccents = ['#79a8ff','#d6c9a8','#75c9a5','#d9b8ff','#f4a261','#a8c2d9','#e2d6a8','#72a9d5','#e58b78','#a3aa70','#64748b','#b29ae8'];
templateCatalog.forEach((template, index) => {
  const accent = templateAccents[index % templateAccents.length];
  const frontDecor: Item[] = [
    {id:template.id+'-bg-orb',type:'shape',x:255,y:-34,w:118,h:118,background:accent,radius:90},
    {id:template.id+'-bg-orb2',type:'shape',x:284,y:132,w:78,h:78,background:accent,radius:70},
    {id:template.id+'-bg-strip',type:'shape',x:0,y:201,w:340,h:13,background:accent,radius:0},
    {id:template.id+'-bg-line',type:'shape',x:18,y:194,w:68,h:3,background:accent,radius:2}
  ];
  const backDecor: Item[] = [
    {id:template.id+'-back-orb',type:'shape',x:275,y:-45,w:112,h:112,background:accent,radius:90},
    {id:template.id+'-back-strip',type:'shape',x:0,y:0,w:340,h:9,background:accent,radius:0},
    {id:template.id+'-back-line',type:'shape',x:18,y:194,w:105,h:3,background:accent,radius:2}
  ];
  template.project.front = [...frontDecor, ...template.project.front];
  template.project.back = [...backDecor, ...template.project.back];
});
const mm = (px: number, total: number) => px * total / 340;

export default function App() {
  const [project, setProject] = useState<Project>(() => {
    try { const saved = localStorage.getItem('kartulab-project-v1'); return saved ? JSON.parse(saved) as Project : clone(initial); } catch { return clone(initial); }
  });
  const [side, setSide] = useState<Side>('front');
  const [selected, setSelected] = useState<string | null>('member');
  const [tab, setTab] = useState<'design' | 'settings'>('design');
  const [toast, setToast] = useState('');
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showTemplatePicker, setShowTemplatePicker] = useState(true);
  const [theme, setTheme] = useState<'dark'|'light'>(() => localStorage.getItem('kartulab-theme') === 'light' ? 'light' : 'dark');
  useEffect(() => { localStorage.setItem('kartulab-theme', theme); }, [theme]);
  const fileRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{id:string;side:Side;pointerId:number;startX:number;startY:number;originX:number;originY:number}|null>(null);
  const items = side === 'front' ? project.front : project.back;
  const active = items.find(item => item.id === selected) ?? null;
  const cardRatio = project.width / project.height;
  const previewHeight = 214;
  const previewWidth = previewHeight * cardRatio;

  useEffect(() => { const handler = (e: Event) => { e.preventDefault(); setInstallPrompt(e); }; window.addEventListener('beforeinstallprompt', handler); return () => window.removeEventListener('beforeinstallprompt', handler); }, []);
  useEffect(() => { try { localStorage.setItem('kartulab-project-v1', JSON.stringify(project)); } catch (error) { console.warn('KartuLab local save unavailable', error); } }, [project]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const drag = dragRef.current;
      const card = cardRef.current;
      if (!drag || !card || drag.pointerId !== event.pointerId) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = (event.clientX - drag.startX) * 340 / rect.width;
      const dy = (event.clientY - drag.startY) * 214 / rect.height;
      setProject(current => ({
        ...current,
        [drag.side]: current[drag.side].map(item => item.id === drag.id
          ? { ...item, x: Math.max(0, Math.min(340 - item.w, drag.originX + dx)), y: Math.max(0, Math.min(214 - item.h, drag.originY + dy)) }
          : item)
      }));
    };
    const end = (event: PointerEvent) => { if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
  }, []);

  const updateItems = (next: Item[]) => setProject(p => ({ ...p, [side]: next }));
  const patchActive = (patch: Partial<Item>) => { if (!active) return; updateItems(items.map(item => item.id === active.id ? { ...item, ...patch } : item)); };
  const addItem = (type: Item['type']) => {
    const base: Item = { id: uid(), type, x: 22, y: 22, w: type === 'shape' ? 110 : 190, h: type === 'shape' ? 48 : 30, color: '#172d59', background: '#79a8ff', fontSize: 16, text: type === 'text' ? 'Teks baru' : undefined, data: undefined, radius: 10 };
    if (type === 'qr') { base.w = 78; base.h = 78; base.data = 'https://example.com/member'; }
    if (type === 'image') { base.w = 92; base.h = 92; }
    updateItems([...items, base]); setSelected(base.id);
  };
  const notify = (message: string) => setToast(message);
  const saveProject = () => { localStorage.setItem('kartulab-project-v1', JSON.stringify(project)); notify('Desain tersimpan di perangkat ini.'); };
  const resetProject = () => { if (!window.confirm('Mulai desain baru? Perubahan yang belum disimpan akan diganti.')) return; setProject(clone(initial)); setSide('front'); setSelected('member'); };
  const uploadImage = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Pilih file gambar yang valid.'); return; }
    if (file.size > 8 * 1024 * 1024) { notify('Ukuran gambar maksimal 8 MB.'); return; }
    const reader = new FileReader();
    reader.onerror = () => notify('Gambar gagal dibaca. Coba file lain.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => notify('Format gambar tidak dapat dibuka.');
      image.onload = () => {
        const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) { notify('Gambar tidak dapat diproses.'); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/png');
        const existing = items.find(item => item.id === selected && (item.type === 'image' || item.type === 'shape'));
        if (existing) {
          updateItems(items.map(item => item.id === existing.id ? { ...item, type: 'image', data, background: undefined } : item));
          notify('Foto ditempatkan pada area yang dipilih.');
        } else {
          const item: Item = { id: uid(), type: 'image', x: 22, y: 22, w: 92, h: 92, data };
          updateItems([...items, item]);
          setSelected(item.id);
          notify('Foto ditambahkan. Sekarang geser foto langsung pada kartu.');
        }
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };
  const exportPdf = async () => {
    try {
      const pdf = new jsPDF({ orientation: project.width >= project.height ? 'landscape' : 'portrait', unit: 'mm', format: [project.width, project.height], compress: true });
      for (const [index, key] of (['front', 'back'] as Side[]).entries()) {
        if (index > 0) pdf.addPage([project.width, project.height], project.width >= project.height ? 'landscape' : 'portrait');
        pdf.setFillColor(...hexRgb(key === 'front' ? project.backgroundFront : project.backgroundBack));
        pdf.rect(0, 0, project.width, project.height, 'F');
        for (const item of project[key]) {
          const x = mm(item.x, project.width), y = item.y * project.height / 214;
          const w = mm(item.w, project.width), h = item.h * project.height / 214;
          if (item.type === 'shape') {
            pdf.setFillColor(...hexRgb(item.background || '#79a8ff'));
            pdf.roundedRect(x, y, w, h, mm(item.radius || 0, project.width), mm(item.radius || 0, project.width), 'F');
          } else if (item.type === 'text') {
            pdf.setTextColor(...hexRgb(item.color || '#172d59'));
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(Math.max(5, (item.fontSize || 14) * 0.72));
            const lines = pdf.splitTextToSize(item.text || '', Math.max(8, w));
            pdf.text(lines, x, y + Math.min(h * 0.72, (item.fontSize || 14) * 0.35));
          } else if (item.data) {
            pdf.addImage(item.data, item.data.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG', x, y, w, h, undefined, 'FAST');
          }
        }
      }
      pdf.save('kartulab-kartu-siap-cetak.pdf');
      notify('PDF dua sisi berhasil dibuat. Periksa ukuran halaman sebelum mencetak.');
    } catch (error) { console.error(error); notify('PDF gagal dibuat. Coba periksa gambar atau desain.'); }
  };
  const addQr = async () => {
    const value = window.prompt('Masukkan teks atau tautan untuk QR Code:', 'https://example.com/member');
    if (!value) return;
    try { const data = await QRCode.toDataURL(value, { margin: 1, width: 400, errorCorrectionLevel: 'M' }); const item: Item = { id: uid(), type: 'qr', x: 242, y: 112, w: 72, h: 72, data }; updateItems([...items, item]); setSelected(item.id); }
    catch { notify('QR Code tidak dapat dibuat.'); }
  };
  const cardStyle = useMemo(() => ({ width: previewWidth, height: previewHeight, background: side === 'front' ? project.backgroundFront : project.backgroundBack }), [previewWidth, side, project.backgroundFront, project.backgroundBack]);
  return <div className="app-shell" data-theme={theme}>
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="5" y="7" width="22" height="17" rx="4" stroke="currentColor" strokeWidth="1.8"/><path d="M9 12h14M9 16h8M9 20h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="m21 20 2.2 2.2L28 17.5" stroke="#b9f5d7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>Kartu<span>Lab</span><small> CARD DESIGN STUDIO</small></span></a><div className="top-actions"><button className="theme-toggle" onClick={()=>setTheme(theme === 'dark' ? 'light' : 'dark')} title={theme === 'dark' ? 'Gunakan mode terang' : 'Gunakan mode gelap'}>{theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}<span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span></button><span className="save-state"><span/> Tersimpan lokal</span><button className="btn btn-quiet" onClick={saveProject}><Save size={16}/> Simpan</button><button className="btn btn-primary" onClick={exportPdf}><Download size={16}/> Ekspor PDF</button></div></header>
    <main className="workspace">
      <aside className="left-panel"><div className="panel-heading"><div><span className="eyebrow">WORKSPACE</span><h2>Editor kartu</h2></div><button className="icon-btn" title="Mulai desain baru" onClick={resetProject}><Plus size={18}/></button></div>
        <div className="project-field"><label>Nama project</label><input value={project.name} onChange={e => setProject(p => ({...p,name:e.target.value}))}/></div>
        <div className="side-switch"><button className={side === 'front' ? 'chosen' : ''} onClick={() => {setSide('front');setSelected(null);}}><span>01</span> Depan</button><button className={side === 'back' ? 'chosen' : ''} onClick={() => {setSide('back');setSelected(null);}}><span>02</span> Belakang</button></div>
        <div className="tool-section"><div className="section-label">TAMBAHKAN ELEMEN</div><div className="tool-grid">
          <button onClick={() => addItem('text')}><Type/><span>Teks</span></button><button onClick={() => fileRef.current?.click()}><ImagePlus/><span>Foto</span></button><button onClick={addQr}><QrCode/><span>QR Code</span></button><button onClick={() => addItem('shape')}><Shapes/><span>Bentuk</span></button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => uploadImage(e.target.files?.[0])}/>
        </div></div>
        <div className="tool-section templates"><div className="section-label">TEMPLATE KARTU</div><button className="open-template-picker" onClick={()=>setShowTemplatePicker(true)}><Layers3 size={17}/><span><b>Lihat semua template</b><small>Jelajahi 12 desain kartu</small></span><Plus size={16}/></button></div>
        <div className="panel-bottom"><div className="tip-card"><Sparkles size={17}/><div><b>Tips desain</b><p>Jaga teks penting tetap jauh dari tepi kartu agar aman saat dipotong.</p></div></div><div className="local-note">Project disimpan di browser perangkat ini.</div></div>
      </aside>
      <section className="canvas-area"><div className="canvas-head"><div><span className="eyebrow">LIVE CANVAS</span><h1>{side === 'front' ? 'Sisi depan' : 'Sisi belakang'} <span>· {project.width} × {project.height} mm</span></h1></div><div className="canvas-actions"><button className="btn btn-quiet" onClick={() => setSide(side === 'front' ? 'back' : 'front')}><ArrowLeftRight size={16}/> Balik sisi</button><button className="btn btn-quiet" onClick={saveProject}><Save size={16}/></button></div></div>
        <div className="canvas-stage"><div className="canvas-hint"><span className="hint-dot"/> PREVIEW SKALA VISUAL <span>·</span> CR80</div><div className="card-wrap"><div ref={cardRef} className="card" style={cardStyle}>
          {items.map(item => <div key={item.id} onPointerDown={event => { event.preventDefault(); event.stopPropagation(); setSelected(item.id); dragRef.current = { id:item.id, side, pointerId:event.pointerId, startX:event.clientX, startY:event.clientY, originX:item.x, originY:item.y }; }} onClick={() => setSelected(item.id)} className={'card-item '+(selected === item.id ? 'item-selected' : '')} style={{left:item.x/340*100+'%',top:item.y/214*100+'%',width:item.w/340*100+'%',height:item.h/214*100+'%',color:item.color,background:item.type === 'shape' ? item.background : 'transparent',borderRadius:item.radius ? item.radius/340*100+'cqw' : undefined,fontSize:(item.fontSize || 14)/340*100+'cqw',touchAction:'none',userSelect:'none'}}>{item.type === 'text' ? item.text : item.type === 'image' || item.type === 'qr' ? <img src={item.data} alt={item.type === 'qr' ? 'QR code' : 'Foto kartu'}/> : null}</div>)}
        </div></div><div className="canvas-caption"><span><span className="status-dot"/> Pilih elemen lalu geser langsung pada kartu</span><span>Rasio {project.width === 85.6 && project.height === 53.98 ? 'CR80 standar' : 'custom'}</span></div></div>
        <div className="canvas-footer"><div className="side-thumbs"><button className={side === 'front' ? 'thumb active' : 'thumb'} onClick={() => setSide('front')}><span className="mini-card front-mini">KL</span><span>Depan</span></button><button className={side === 'back' ? 'thumb active' : 'thumb'} onClick={() => setSide('back')}><span className="mini-card back-mini">INFO</span><span>Belakang</span></button></div><div className="footer-actions"><button className="btn btn-quiet" onClick={saveProject}><Save size={16}/> Simpan project</button><button className="btn btn-primary" onClick={exportPdf}><ArrowDownToLine size={16}/> Download PDF</button></div></div>
      </section>
      <aside className="right-panel"><div className="inspector-tabs"><button className={tab === 'design' ? 'selected-tab' : ''} onClick={() => setTab('design')}><WandSparkles size={15}/> Desain</button><button className={tab === 'settings' ? 'selected-tab' : ''} onClick={() => setTab('settings')}><Settings2 size={15}/> Ukuran</button></div>
        {tab === 'design' ? <>{active ? <div className="inspector-content"><div className="inspector-title"><div><span className="eyebrow">PROPERTIES</span><h3>Atur elemen</h3></div><button className="icon-btn danger" title="Hapus elemen" onClick={() => {updateItems(items.filter(i=>i.id!==active.id));setSelected(null);}}><Trash2 size={17}/></button></div>
          {active.type === 'text' && <><label className="field-label">Isi teks</label><textarea value={active.text || ''} rows={3} onChange={e=>patchActive({text:e.target.value})}/><label className="field-label">Ukuran teks <b>{active.fontSize}px</b></label><input type="range" min="8" max="30" value={active.fontSize || 14} onChange={e=>patchActive({fontSize:Number(e.target.value)})}/><label className="field-label">Warna teks</label><div className="color-control"><input type="color" value={active.color || '#172d59'} onChange={e=>patchActive({color:e.target.value})}/><code>{active.color || '#172d59'}</code></div></>}
          {active.type === 'shape' && <><button className="duplicate-btn" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> Isi area ini dengan foto</button><label className="field-label">Warna bentuk</label><div className="color-control"><input type="color" value={active.background || '#79a8ff'} onChange={e=>patchActive({background:e.target.value})}/><code>{active.background}</code></div><label className="field-label">Sudut membulat</label><input type="range" min="0" max="24" value={active.radius || 0} onChange={e=>patchActive({radius:Number(e.target.value)})}/></>}
          {(active.type === 'image' || active.type === 'qr') && <div className="asset-note"><FileImage size={19}/><span>{active.type === 'qr' ? 'QR Code siap digunakan' : 'Foto siap diedit'}<small>Geser langsung pada kartu atau atur posisi di bawah.</small></span></div>}
          {active.type === 'image' && <button className="duplicate-btn" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> Ganti foto</button>}
          <div className="field-divider"/><div className="field-label">Posisi & ukuran</div><div className="number-grid">{[['X',active.x,'x'],['Y',active.y,'y'],['W',active.w,'w'],['H',active.h,'h']].map(([label,value,key])=><label key={String(key)}><span>{label}</span><input type="number" min="0" max="340" value={value as number} onChange={e=>patchActive({[key as string]:Math.max(0,Math.min(340,Number(e.target.value)))} as Partial<Item>)}/></label>)}</div><button className="duplicate-btn" onClick={()=>{const copy={...active,id:uid(),x:Math.min(340-active.w,active.x+12),y:Math.min(214-active.h,active.y+12)};updateItems([...items,copy]);setSelected(copy.id);}}><Copy size={15}/> Duplikat elemen</button>
        </div> : <div className="empty-inspector"><div className="empty-icon"><Layers3/></div><h3>Pilih elemen</h3><p>Klik teks, foto, QR Code, atau bentuk di kartu untuk mengubah propertinya.</p></div>}</> : <div className="inspector-content"><span className="eyebrow">PRINT SETTINGS</span><h3>Ukuran kartu</h3><p className="muted-copy">CR80 adalah ukuran kartu yang umum digunakan untuk kartu PVC.</p><label className="field-label">Preset ukuran</label><select value={project.width === 85.6 && project.height === 53.98 ? 'cr80' : 'custom'} onChange={e=>{if(e.target.value==='cr80')setProject(p=>({...p,width:85.6,height:53.98}));}}><option value="cr80">CR80 · 85,60 × 53,98 mm</option><option value="custom">Ukuran kustom</option></select><div className="number-grid size-grid"><label><span>Lebar (mm)</span><input type="number" min="30" max="150" step="0.1" value={project.width} onChange={e=>setProject(p=>({...p,width:Number(e.target.value)}))}/></label><label><span>Tinggi (mm)</span><input type="number" min="20" max="100" step="0.1" value={project.height} onChange={e=>setProject(p=>({...p,height:Number(e.target.value)}))}/></label></div><div className="field-divider"/><label className="field-label">Latar sisi depan</label><div className="color-control"><input type="color" value={project.backgroundFront} onChange={e=>setProject(p=>({...p,backgroundFront:e.target.value}))}/><code>{project.backgroundFront}</code></div><label className="field-label">Latar sisi belakang</label><div className="color-control"><input type="color" value={project.backgroundBack} onChange={e=>setProject(p=>({...p,backgroundBack:e.target.value}))}/><code>{project.backgroundBack}</code></div><div className="print-warning"><CircleHelp size={17}/><p>Konfirmasi ukuran, bleed, orientasi, dan metode cetak dengan percetakan. PDF KartuLab dibuat pada ukuran halaman kartu, tanpa bleed tambahan.</p></div></div>}
      </aside>
    </main>
    {showTemplatePicker && <div className="template-overlay" role="dialog" aria-modal="true" aria-label="Pilih template kartu"><div className="template-modal"><div className="template-modal-head"><div><span className="eyebrow">KARTULAB DESIGN LIBRARY</span><h2>Select Card Template</h2><p>Pilih desain awal. Semua teks, warna, foto, dan elemen bisa kamu ubah.</p></div><button className="icon-btn" aria-label="Tutup galeri" onClick={()=>setShowTemplatePicker(false)}>×</button></div><div className="template-modal-grid"><button className="template-choice create-choice" onClick={()=>{setProject(clone(initial));setSide('front');setSelected(null);setShowTemplatePicker(false);}}><div className="template-thumb blank-thumb"><div className="blank-card-icon"><Plus size={26}/></div><span>Mulai dari kosong</span></div><b>Create New Card</b><small>Desain dari awal</small></button>{templateCatalog.map(template=><button key={template.id} className="template-choice" onClick={()=>{setProject(clone(template.project));setSide('front');setSelected(null);setShowTemplatePicker(false);notify('Template '+template.name+' diterapkan.');}}><div className="template-thumb"><div className="template-card-preview" style={{background:template.project.backgroundFront}}>{template.project.front.map(item=>item.type==='text'?<span key={item.id} style={{left:item.x/340*100+'%',top:item.y/214*100+'%',width:item.w/340*100+'%',height:item.h/214*100+'%',color:item.color,fontSize:Math.max(3,(item.fontSize||10)*.22)+'px'}}>{item.text}</span>:item.type==='shape'?<i key={item.id} style={{left:item.x/340*100+'%',top:item.y/214*100+'%',width:item.w/340*100+'%',height:item.h/214*100+'%',background:item.background,borderRadius:2}}/>:null)}<em>SAMPLE DESIGN</em></div></div><b>{template.name}</b><small>{template.detail}</small></button>)}</div><div className="template-modal-foot"><span><span className="status-dot"/> Template dapat diedit setelah dipilih</span><button className="btn btn-quiet" onClick={()=>setShowTemplatePicker(false)}>Tutup</button></div></div></div>}
    {toast && <div className="toast"><BadgeCheck size={17}/>{toast}</div>}
    {installPrompt && <button className="install-fab" onClick={async()=>{await installPrompt.prompt();setInstallPrompt(null);}}><Download size={16}/> Instal KartuLab</button>}
    <footer className="app-footer">KartuLab <span>·</span> Desain kartu untuk kebutuhan kreatif dan personal.</footer>
  </div>;
}
function hexRgb(hex: string): [number,number,number] { const clean=hex.replace('#',''); const full=clean.length===3?clean.split('').map(c=>c+c).join(''):clean; const value=parseInt(full,16); return [(value>>16)&255,(value>>8)&255,value&255]; }
