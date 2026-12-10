import { useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { ArrowDownToLine, ArrowLeftRight, BadgeCheck, CircleHelp, Copy, Download, FileImage, ImagePlus, Layers3, Moon, Plus, QrCode, Save, Settings2, Shapes, Sparkles, Sun, Trash2, Type, WandSparkles } from 'lucide-react';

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
type TemplateSpec = { id:string; name:string; detail:string; bg:string; back:string; ink:string; accent:string; muted:string; brand:string; headline:string; sub:string; orientation?:'landscape'|'portrait'; layout:'editorial'|'portrait'|'split'|'minimal'|'event'|'sport'|'tech'|'loyalty'|'classic'|'community'|'travel'|'corporate'|'business'|'lanyard'|'license' };
const templateSpecs: TemplateSpec[] = [
 {id:'obsidian',name:'Obsidian Executive',detail:'Premium · charcoal & champagne',bg:'#17191d',back:'#f2eee6',ink:'#f5f0e6',accent:'#c7a66a',muted:'#b8b1a5',brand:'PRIVATE MEMBERS CLUB',headline:'YOUR NAME',sub:'EXECUTIVE MEMBER  /  001',layout:'editorial'},
 {id:'alpine',name:'Alpine Corporate',detail:'Business · structured blue',bg:'#edf2f8',back:'#f7f9fc',ink:'#152c4c',accent:'#3974b9',muted:'#667d98',brand:'NORTH / STUDIO',headline:'YOUR NAME',sub:'STRATEGY & OPERATIONS',layout:'corporate'},
 {id:'campus',name:'Campus Society',detail:'Student · modern academic',bg:'#163d35',back:'#f1f6f1',ink:'#f3f5e9',accent:'#b8d5a4',muted:'#c5d7c6',brand:'CAMPUS  /  2026',headline:'STUDENT NAME',sub:'FACULTY  ·  MEMBER NO.',layout:'portrait'},
 {id:'atelier',name:'Atelier Creative',detail:'Creator · editorial identity',bg:'#f0e9dc',back:'#f8f5ef',ink:'#28251f',accent:'#bd5c42',muted:'#766d60',brand:'ATELIER — CREATIVE OFFICE',headline:'MAKE IT MATTER.',sub:'DESIGNER  /  VISUAL THINKER',layout:'editorial'},
 {id:'violet',name:'Velvet Loyalty',detail:'Membership · deep violet',bg:'#302344',back:'#f6f1fa',ink:'#fff8ff',accent:'#d5b4e8',muted:'#d0c1dc',brand:'THE VELVET CIRCLE',headline:'GOOD TO HAVE YOU.',sub:'MEMBER  ·  REWARDS CLUB',layout:'loyalty'},
 {id:'afterdark',name:'Afterdark Pass',detail:'Event · bold nightlife',bg:'#10151f',back:'#f7f4ed',ink:'#ffffff',accent:'#ff754f',muted:'#c6cbd3',brand:'AFTERDARK PRESENTS',headline:'ALL ACCESS',sub:'LIVE SESSION  /  PASS 024',layout:'event'},
 {id:'athletic',name:'Athletic Club',detail:'Sport · energetic red',bg:'#202b3c',back:'#f4f5f6',ink:'#ffffff',accent:'#f05a52',muted:'#d4dbe4',brand:'RUN / CLUB',headline:'TEAM MEMBER',sub:'MOVE WITH PURPOSE',layout:'sport'},
 {id:'circuit',name:'Circuit Tech',detail:'Technology · electric cyan',bg:'#111d25',back:'#edf4f5',ink:'#e8f8f7',accent:'#4fd1c5',muted:'#a5c3c4',brand:'CIRCUIT  /  LABS',headline:'YOUR HANDLE',sub:'BUILD  ·  SHIP  ·  REPEAT',layout:'tech'},
 {id:'monogram',name:'Monogram Luxe',detail:'Minimal · warm ivory',bg:'#e9e2d5',back:'#f7f3eb',ink:'#292820',accent:'#8d7759',muted:'#766f63',brand:'M A I S O N',headline:'A. SURNAME',sub:'PERSONAL MEMBERSHIP',layout:'minimal'},
 {id:'wildwood',name:'Wildwood Community',detail:'Community · botanical green',bg:'#e7ebdf',back:'#f6f7f1',ink:'#263a2e',accent:'#617b56',muted:'#667565',brand:'WILDWOOD COMMUNITY',headline:'HELLO, NEIGHBOR.',sub:'LOCAL MEMBER  /  2026',layout:'community'},
 {id:'voyager',name:'Voyager Club',detail:'Travel · ocean teal',bg:'#123e47',back:'#eef5f3',ink:'#f2faf8',accent:'#e7bd79',muted:'#b6d3cf',brand:'VOYAGER  /  CLUB',headline:'THE WORLD IS OPEN.',sub:'EXPLORER SERIES  ·  01',layout:'travel'},
 {id:'heritage',name:'Heritage Profile',detail:'Classic · burgundy & cream',bg:'#552c37',back:'#f5eee7',ink:'#fff7ee',accent:'#d7b58b',muted:'#e1cfc0',brand:'HERITAGE SOCIETY',headline:'YOUR FULL NAME',sub:'EST. 2026  ·  MEMBER',layout:'classic'},
 {id:'founder-connect',name:'Founder Connect',detail:'Executive · personal networking card',bg:'#101820',back:'#f3f0e8',ink:'#f6f2e9',accent:'#c6a66b',muted:'#b9c0c5',brand:'FOUNDER / PRIVATE OFFICE',headline:'YOUR FULL NAME',sub:'FOUNDER & CHIEF EXECUTIVE OFFICER',layout:'business'},
 {id:'northstar-profile',name:'Northstar Profile',detail:'Executive · refined personal brand',bg:'#e9e6df',back:'#f8f6f1',ink:'#202b35',accent:'#9b7652',muted:'#68747b',brand:'NORTHSTAR  /  ADVISORY',headline:'YOUR FULL NAME',sub:'FOUNDER  ·  ENTREPRENEUR',layout:'business'},
 {id:'lanyard-pro',name:'Lanyard Professional',detail:'Vertical badge · company & event identity',bg:'#132c36',back:'#f2f5f3',ink:'#f5f7f4',accent:'#5fc3b2',muted:'#b7d0ce',brand:'YOUR COMPANY',headline:'YOUR FULL NAME',sub:'DEPARTMENT  /  POSITION',orientation:'portrait',layout:'lanyard'},
 {id:'personal-id',name:'Personal ID Profile',detail:'Structured ID layout · personal use',bg:'#e7edf2',back:'#f8fafb',ink:'#1b2e43',accent:'#3e6d91',muted:'#62758a',brand:'PERSONAL PROFILE',headline:'YOUR FULL NAME',sub:'IDENTITY CARD  /  SAMPLE',orientation:'portrait',layout:'license'},
 {id:'creative-founder',name:'Creative Founder',detail:'Creative business · bold personal brand',bg:'#25202c',back:'#f5eee7',ink:'#fff8ef',accent:'#e49b70',muted:'#d0bdb2',brand:'INDEPENDENT  /  STUDIO',headline:'YOUR NAME',sub:'CREATIVE DIRECTOR  ·  FOUNDER',layout:'business'}
];
const makeTemplate = (spec:TemplateSpec): {id:string;name:string;detail:string;swatch:string;project:Project} => {
 const id=spec.id;
 const shape=(key:string,x:number,y:number,w:number,h:number,background:string,radius=0):Item=>({id:id+'-'+key,type:'shape',x,y,w,h,background,radius});
 const text=(key:string,x:number,y:number,w:number,h:number,value:string,color:string,fontSize:number):Item=>({id:id+'-'+key,type:'text',x,y,w,h,text:value,color,fontSize});
 const photo=(x:number,y:number,w:number,h:number)=>[
   shape('photo-frame',x,y,w,h,spec.accent,7),
   text('photo-label',x+4,y+h*.45,w-8,15,'YOUR PHOTO',spec.bg,7)
 ];
 let front:Item[]=[];
 let back:Item[]=[];
 const commonBack=[
   shape('back-top',0,0,340,8,spec.accent),
   text('back-title',22,27,285,25,'CARD INFORMATION',spec.ink,14),
   text('back-copy',22,65,286,72,'Name  /  Your full name\nMember no.  /  KL-000001\nWebsite  /  example.com',spec.muted,10),
   shape('back-rule',22,159,296,1,spec.accent),
   text('back-note',22,171,290,16,'PERSONAL DESIGN TEMPLATE  ·  NOT OFFICIAL ID',spec.muted,7)
 ];
 if(spec.layout==='editorial'){
  front=[shape('left-rail',0,0,13,214,spec.accent),shape('top-block',244,0,96,8,spec.accent),shape('bottom-block',244,202,96,12,spec.accent),text('brand',28,26,285,18,spec.brand,spec.accent,9),text('headline',28,77,290,42,spec.headline,spec.ink,24),text('sub',29,124,275,20,spec.sub,spec.muted,9),shape('rule',29,166,90,3,spec.accent)];
  if(id==='atelier') front.push(shape('editorial-square',260,48,48,48,spec.accent,2),shape('editorial-cut',275,63,48,48,spec.bg,2));
  if(id==='obsidian') front.push(shape('gold-seal',270,55,43,43,spec.accent,22),text('seal-text',275,71,34,12,'01',spec.bg,11));
  back=commonBack;
 } else if(spec.layout==='corporate'){
  front=[shape('header',0,0,340,44,spec.bg==='#edf2f8'?'#dbe6f2':spec.accent),shape('left-band',0,0,12,214,spec.accent),text('brand',28,14,280,17,spec.brand,spec.accent,9),...photo(26,66,82,104),text('headline',128,79,190,28,spec.headline,spec.ink,17),text('sub',129,111,190,31,spec.sub,spec.muted,9),shape('footer',128,158,172,3,spec.accent),text('footer-copy',128,170,180,15,'PROFILE  /  MEMBER 001',spec.muted,7)];
  back=[shape('back-header',0,0,340,39,spec.accent),text('back-title',22,13,280,18,'CONTACT & DETAILS', '#ffffff',10),...commonBack.slice(2)];
 } else if(spec.layout==='portrait'||spec.layout==='classic'){
  front=[shape('header',0,0,340,34,spec.accent),text('brand',18,10,300,16,spec.brand,spec.bg,9),...photo(22,53,91,113),text('headline',132,69,190,30,spec.headline,spec.ink,17),text('sub',133,105,185,34,spec.sub,spec.muted,9),shape('footer-line',22,184,296,2,spec.accent),text('footer',22,192,290,12,'SAMPLE LAYOUT  /  PERSONAL USE',spec.muted,7)];
  back=commonBack;
 } else if(spec.layout==='loyalty'){
  front=[shape('top-ribbon',0,0,340,12,spec.accent),shape('orb-a',254,31,64,64,spec.accent,32),shape('orb-b',274,51,64,64,spec.bg,32),text('brand',24,34,275,18,spec.brand,spec.accent,9),text('headline',24,78,290,34,spec.headline,spec.ink,19),text('sub',25,119,270,18,spec.sub,spec.muted,8),shape('reward-line',24,160,292,7,spec.accent,4),text('reward',24,177,290,15,'COLLECT POINTS  ·  ENJOY REWARDS',spec.muted,7)];
  back=commonBack;
 } else if(spec.layout==='event'){
  front=[shape('side-panel',0,0,105,214,spec.accent),text('side-mark',18,24,80,30,'AD\nMIT',spec.bg,15),shape('vertical-rule',119,25,2,160,spec.accent),text('brand',138,28,185,17,spec.brand,spec.accent,9),text('headline',138,72,185,55,spec.headline,spec.ink,24),text('sub',139,145,180,28,spec.sub,spec.muted,8),text('serial',138,184,180,14,'NO. 0024  /  GENERAL',spec.accent,7)];
  back=[shape('back-side',0,0,340,12,spec.accent),text('back-title',23,31,290,24,'EVENT DETAILS',spec.ink,15),text('back-copy',23,72,290,70,'Date  /  20 DEC 2026\nVenue  /  Main Hall\nEntry  /  General admission',spec.muted,10),shape('stub',23,163,294,2,spec.accent),text('back-note',23,177,290,15,'SAMPLE PASS DESIGN  ·  NOT VALID FOR ENTRY',spec.muted,7)];
 } else if(spec.layout==='sport'){
  front=[shape('diagonal-base',0,0,340,214,spec.bg),shape('red-stripe',0,0,22,214,spec.accent),shape('top-stripe',22,0,318,9,spec.accent),shape('bottom-stripe',22,205,318,9,spec.accent),text('brand',39,28,280,17,spec.brand,spec.accent,9),text('headline',39,77,275,35,spec.headline,spec.ink,20),text('sub',40,119,275,20,spec.sub,spec.muted,9),...photo(258,142,55,55)];
  back=commonBack;
 } else if(spec.layout==='tech'){
  front=[shape('tech-bar',0,0,340,6,spec.accent),shape('tech-side',0,6,7,208,spec.accent),...Array.from({length:5},(_,i)=>shape('grid-v'+i,32+i*58,22,1,168,'#28404a')), ...Array.from({length:3},(_,i)=>shape('grid-h'+i,25,40+i*55,290,1,'#28404a')),text('brand',25,29,285,18,spec.brand,spec.accent,9),text('headline',25,87,290,34,spec.headline,spec.ink,21),text('sub',26,129,270,19,spec.sub,spec.muted,9),shape('signal',26,169,55,4,spec.accent)];
  back=commonBack;
 } else if(spec.layout==='minimal'){
  front=[shape('top-line',24,27,292,2,spec.accent),text('brand',24,44,290,18,spec.brand,spec.muted,8),text('headline',24,91,290,40,spec.headline,spec.ink,26),text('sub',25,139,280,18,spec.sub,spec.muted,9),shape('bottom-square',285,174,22,22,spec.accent,0),text('monogram',289,178,16,14,'M',spec.bg,10)];
  back=commonBack;
 } else if(spec.layout==='community'){
  front=[shape('green-panel',0,0,340,214,spec.bg),shape('leaf-a',254,17,60,90,spec.accent,30),shape('leaf-b',275,40,43,92,'#8b9b72',22),shape('bottom-band',0,174,340,40,spec.accent),text('brand',23,29,285,17,spec.brand,spec.accent,9),text('headline',23,76,290,34,spec.headline,spec.ink,19),text('sub',24,119,280,18,spec.sub,spec.muted,8),text('footer',23,187,285,15,'GROW TOGETHER  /  LOCAL MEMBERS',spec.bg,7)];
  back=commonBack;
 } else if(spec.layout==='travel'){
  front=[shape('ocean-band',0,0,340,214,spec.bg),shape('sun',260,34,48,48,spec.accent,24),shape('horizon',0,125,340,3,spec.accent),shape('wave-1',0,133,340,26,'#1c5960',15),shape('wave-2',0,151,340,26,'#28717a',15),text('brand',22,26,280,17,spec.brand,spec.accent,9),text('headline',22,75,310,35,spec.headline,spec.ink,18),text('sub',22,178,290,18,spec.sub,spec.muted,8)];
  back=commonBack;
 }
 if(spec.layout==='business'){
  front=[
   shape('business-top',0,0,340,9,spec.accent),
   shape('business-photo-frame',24,38,91,122,spec.accent,8),
   text('business-photo-label',31,91,77,16,'YOUR PHOTO',spec.bg,8),
   text('business-brand',135,35,184,18,spec.brand,spec.accent,8),
   text('business-name',135,68,190,38,spec.headline,spec.ink,19),
   text('business-role',136,111,184,29,spec.sub,spec.muted,8),
   shape('business-rule',136,151,66,2,spec.accent),
   text('business-contact',136,164,185,33,'hello@yourbrand.com\nwww.yourbrand.com',spec.muted,7),
   shape('business-corner',309,190,31,24,spec.accent)
  ];
  back=[
   shape('business-back-top',0,0,340,8,spec.accent),
   text('business-back-brand',24,29,290,20,spec.brand,spec.ink,11),
   text('business-back-tagline',24,62,290,25,'BUILDING IDEAS. CONNECTING PEOPLE.',spec.muted,8),
   shape('business-back-rule',24,105,292,1,spec.accent),
   text('business-back-contact',24,126,290,44,'Email  /  hello@yourbrand.com\nWebsite  /  yourbrand.com\nLinkedIn  /  linkedin.com/in/yourname',spec.ink,9),
   text('business-back-note',24,190,290,12,'PERSONAL NETWORKING CARD',spec.muted,7)
  ];
 } else if(spec.layout==='lanyard'){
  front=[
   shape('lanyard-header',0,0,214,58,spec.bg),
   shape('lanyard-notch',87,8,40,5,spec.accent,3),
   text('lanyard-brand',18,27,178,18,spec.brand,spec.accent,9),
   shape('lanyard-photo-frame',52,77,110,112,spec.accent,9),
   text('lanyard-photo-label',61,124,92,16,'YOUR PHOTO',spec.bg,8),
   text('lanyard-name',12,207,190,34,spec.headline,spec.ink,13),
   text('lanyard-role',12,247,190,30,spec.sub,spec.muted,8),
   shape('lanyard-footer',0,300,214,40,spec.accent),
   text('lanyard-footer-text',12,313,190,15,'TEAM  /  MEMBER  /  2026',spec.bg,8)
  ];
  back=[
   shape('lanyard-back-header',0,0,214,58,spec.accent),
   text('lanyard-back-brand',16,23,180,18,spec.brand, '#ffffff',9),
   text('lanyard-back-title',16,86,180,22,'CONTACT DETAILS',spec.ink,12),
   text('lanyard-back-copy',16,125,182,72,'Name  /  Your full name\nRole  /  Your position\nEmail  /  hello@company.com\nWebsite  /  company.com',spec.muted,8),
   shape('lanyard-back-rule',16,226,182,2,spec.accent),
   text('lanyard-back-note',16,245,184,32,'PLEASE RETURN TO THE\nORGANIZER IF FOUND',spec.ink,8),
   text('lanyard-disclaimer',16,316,184,12,'SAMPLE PERSONAL BADGE',spec.muted,7)
  ];
 } else if(spec.layout==='license'){
  front=[
   shape('license-header',0,0,214,48,spec.bg),
   shape('license-accent',0,48,214,5,spec.accent),
   text('license-title',14,17,186,18,spec.brand, '#ffffff',9),
   shape('license-photo-frame',14,72,72,94,spec.accent,5),
   text('license-photo-label',19,111,62,14,'PHOTO',spec.bg,7),
   text('license-name-label',98,76,100,12,'FULL NAME',spec.muted,6),
   text('license-name',98,91,105,31,spec.headline,spec.ink,13),
   text('license-id-label',98,132,100,12,'PROFILE NO.',spec.muted,6),
   text('license-id',98,146,105,16,'KL-000001',spec.ink,9),
   shape('license-rule',14,184,186,1,spec.accent),
   text('license-disclaimer',14,195,188,12,'PERSONAL DESIGN  ·  SAMPLE ONLY',spec.muted,6)
  ];
  back=[
   shape('license-back-top',0,0,214,12,spec.accent),
   text('license-back-title',14,36,186,22,'PROFILE INFORMATION',spec.ink,11),
   text('license-back-copy',14,82,186,100,'Name  /  Your full name\nCity  /  Your city\nOrganization  /  Your company\nPosition  /  Your role\nWebsite  /  yourwebsite.com',spec.muted,8),
   shape('license-back-rule',14,224,186,1,spec.accent),
   text('license-back-note',14,244,186,48,'THIS IS A PERSONAL DESIGN TEMPLATE.\nNOT A GOVERNMENT OR OFFICIAL ID.',spec.ink,7)
  ];
 }
 const isPortrait=spec.orientation==='portrait';
 const project:Project={name:spec.name,width:isPortrait?53.98:85.6,height:isPortrait?85.6:53.98,backgroundFront:spec.bg,backgroundBack:spec.back,front,back};
 return {id,name:spec.name,detail:spec.detail,swatch:'linear-gradient(135deg,'+spec.bg+' 0%, '+spec.accent+' 100%)',project};
};
const templateCatalog=templateSpecs.map(makeTemplate);
const designWidth = (p: Project) => p.width > p.height ? 340 : 214;
const designHeight = (p: Project) => p.width > p.height ? 214 : 340;
const mm = (px: number, total: number, base: number) => px * total / base;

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
  const previewHeight = project.width > project.height ? 214 : 340;
  const previewWidth = previewHeight * cardRatio;
  const baseWidth = designWidth(project);
  const baseHeight = designHeight(project);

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
      const dx = (event.clientX - drag.startX) * designWidth(project) / rect.width;
      const dy = (event.clientY - drag.startY) * designHeight(project) / rect.height;
      setProject(current => ({
        ...current,
        [drag.side]: current[drag.side].map(item => item.id === drag.id
          ? { ...item, x: Math.max(0, Math.min(designWidth(current) - item.w, drag.originX + dx)), y: Math.max(0, Math.min(designHeight(current) - item.h, drag.originY + dy)) }
          : item)
      }));
    };
    const end = (event: PointerEvent) => { if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
  }, [project.width, project.height]);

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
        const selectedItem = items.find(item => item.id === selected);
        const placeholder = selectedItem?.type === 'text' && selectedItem.text === 'YOUR PHOTO'
          ? items.find(item => item.id === selectedItem.id.replace('-photo-label', '-photo-frame'))
          : undefined;
        const existing = items.find(item => item.id === selected && (item.type === 'image' || item.type === 'shape')) || placeholder;
        if (existing) {
          const next = items
            .filter(item => !(placeholder && item.id === selectedItem?.id))
            .map(item => item.id === existing.id ? { ...item, type: 'image' as const, data, background: undefined } : item);
          updateItems(next);
          setSelected(existing.id);
          notify('Foto ditempatkan pada area template.');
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
          const baseW = designWidth(project), baseH = designHeight(project);
          const x = mm(item.x, project.width, baseW), y = item.y * project.height / baseH;
          const w = mm(item.w, project.width, baseW), h = item.h * project.height / baseH;
          if (item.type === 'shape') {
            pdf.setFillColor(...hexRgb(item.background || '#79a8ff'));
            pdf.roundedRect(x, y, w, h, mm(item.radius || 0, project.width, baseW), mm(item.radius || 0, project.width, baseW), 'F');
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
        <div className="tool-section templates"><div className="section-label">TEMPLATE KARTU</div><button className="open-template-picker" onClick={()=>setShowTemplatePicker(true)}><Layers3 size={17}/><span><b>Lihat semua template</b><small>17 desain profesional · horizontal & vertical</small></span><Plus size={16}/></button></div>
        <div className="panel-bottom"><div className="tip-card"><Sparkles size={17}/><div><b>Tips desain</b><p>Jaga teks penting tetap jauh dari tepi kartu agar aman saat dipotong.</p></div></div><div className="local-note">Project disimpan di browser perangkat ini.</div></div>
      </aside>
      <section className="canvas-area"><div className="canvas-head"><div><span className="eyebrow">LIVE CANVAS</span><h1>{side === 'front' ? 'Sisi depan' : 'Sisi belakang'} <span>· {project.width} × {project.height} mm</span></h1></div><div className="canvas-actions"><button className="btn btn-quiet" onClick={() => setSide(side === 'front' ? 'back' : 'front')}><ArrowLeftRight size={16}/> Balik sisi</button><button className="btn btn-quiet" onClick={saveProject}><Save size={16}/></button></div></div>
        <div className="canvas-stage"><div className="canvas-hint"><span className="hint-dot"/> PREVIEW SKALA VISUAL <span>·</span> CR80</div><div className="card-wrap"><div ref={cardRef} className="card" style={cardStyle}>
          {items.map(item => <div key={item.id} onPointerDown={event => { event.preventDefault(); event.stopPropagation(); setSelected(item.id); dragRef.current = { id:item.id, side, pointerId:event.pointerId, startX:event.clientX, startY:event.clientY, originX:item.x, originY:item.y }; }} onClick={() => setSelected(item.id)} className={'card-item '+(selected === item.id ? 'item-selected' : '')} style={{left:item.x/baseWidth*100+'%',top:item.y/baseHeight*100+'%',width:item.w/baseWidth*100+'%',height:item.h/baseHeight*100+'%',color:item.color,background:item.type === 'shape' ? item.background : 'transparent',borderRadius:item.radius ? item.radius/baseWidth*100+'cqw' : undefined,fontSize:(item.fontSize || 14)/baseWidth*100+'cqw',touchAction:'none',userSelect:'none'}}>{item.type === 'text' ? item.text : item.type === 'image' || item.type === 'qr' ? <img src={item.data} alt={item.type === 'qr' ? 'QR code' : 'Foto kartu'}/> : null}</div>)}
        </div></div><div className="canvas-caption"><span><span className="status-dot"/> Pilih elemen lalu geser langsung pada kartu</span><span>Rasio {project.width === 85.6 && project.height === 53.98 ? 'CR80 standar' : 'custom'}</span></div></div>
        <div className="canvas-footer"><div className="side-thumbs"><button className={side === 'front' ? 'thumb active' : 'thumb'} onClick={() => setSide('front')}><span className="mini-card front-mini">KL</span><span>Depan</span></button><button className={side === 'back' ? 'thumb active' : 'thumb'} onClick={() => setSide('back')}><span className="mini-card back-mini">INFO</span><span>Belakang</span></button></div><div className="footer-actions"><button className="btn btn-quiet" onClick={saveProject}><Save size={16}/> Simpan project</button><button className="btn btn-primary" onClick={exportPdf}><ArrowDownToLine size={16}/> Download PDF</button></div></div>
      </section>
      <aside className="right-panel"><div className="inspector-tabs"><button className={tab === 'design' ? 'selected-tab' : ''} onClick={() => setTab('design')}><WandSparkles size={15}/> Desain</button><button className={tab === 'settings' ? 'selected-tab' : ''} onClick={() => setTab('settings')}><Settings2 size={15}/> Ukuran</button></div>
        {tab === 'design' ? <>{active ? <div className="inspector-content"><div className="inspector-title"><div><span className="eyebrow">PROPERTIES</span><h3>Atur elemen</h3></div><button className="icon-btn danger" title="Hapus elemen" onClick={() => {updateItems(items.filter(i=>i.id!==active.id));setSelected(null);}}><Trash2 size={17}/></button></div>
          {active.type === 'text' && <><label className="field-label">Isi teks</label><textarea value={active.text || ''} rows={3} onChange={e=>patchActive({text:e.target.value})}/>{active.text === 'YOUR PHOTO' && <button className="duplicate-btn" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> Ganti placeholder dengan foto</button>}<label className="field-label">Ukuran teks <b>{active.fontSize}px</b></label><input type="range" min="8" max="30" value={active.fontSize || 14} onChange={e=>patchActive({fontSize:Number(e.target.value)})}/><label className="field-label">Warna teks</label><div className="color-control"><input type="color" value={active.color || '#172d59'} onChange={e=>patchActive({color:e.target.value})}/><code>{active.color || '#172d59'}</code></div></>}
          {active.type === 'shape' && <><button className="duplicate-btn" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> Isi area ini dengan foto</button><label className="field-label">Warna bentuk</label><div className="color-control"><input type="color" value={active.background || '#79a8ff'} onChange={e=>patchActive({background:e.target.value})}/><code>{active.background}</code></div><label className="field-label">Sudut membulat</label><input type="range" min="0" max="24" value={active.radius || 0} onChange={e=>patchActive({radius:Number(e.target.value)})}/></>}
          {(active.type === 'image' || active.type === 'qr') && <div className="asset-note"><FileImage size={19}/><span>{active.type === 'qr' ? 'QR Code siap digunakan' : 'Foto siap diedit'}<small>Geser langsung pada kartu atau atur posisi di bawah.</small></span></div>}
          {active.type === 'image' && <button className="duplicate-btn" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> Ganti foto</button>}
          <div className="field-divider"/><div className="field-label">Posisi & ukuran</div><div className="number-grid">{[['X',active.x,'x'],['Y',active.y,'y'],['W',active.w,'w'],['H',active.h,'h']].map(([label,value,key])=><label key={String(key)}><span>{label}</span><input type="number" min="0" max="340" value={value as number} onChange={e=>patchActive({[key as string]:Math.max(0,Math.min(key==='x'||key==='w'?baseWidth:baseHeight,Number(e.target.value)))} as Partial<Item>)}/></label>)}</div><button className="duplicate-btn" onClick={()=>{const copy={...active,id:uid(),x:Math.min(baseWidth-active.w,active.x+12),y:Math.min(baseHeight-active.h,active.y+12)};updateItems([...items,copy]);setSelected(copy.id);}}><Copy size={15}/> Duplikat elemen</button>
        </div> : <div className="empty-inspector"><div className="empty-icon"><Layers3/></div><h3>Pilih elemen</h3><p>Klik teks, foto, QR Code, atau bentuk di kartu untuk mengubah propertinya.</p></div>}</> : <div className="inspector-content"><span className="eyebrow">PRINT SETTINGS</span><h3>Ukuran kartu</h3><p className="muted-copy">CR80 adalah ukuran kartu yang umum digunakan untuk kartu PVC.</p><label className="field-label">Preset ukuran</label><select value={project.width === 85.6 && project.height === 53.98 ? 'cr80' : 'custom'} onChange={e=>{if(e.target.value==='cr80')setProject(p=>({...p,width:85.6,height:53.98}));}}><option value="cr80">CR80 · 85,60 × 53,98 mm</option><option value="custom">Ukuran kustom</option></select><div className="number-grid size-grid"><label><span>Lebar (mm)</span><input type="number" min="30" max="150" step="0.1" value={project.width} onChange={e=>setProject(p=>({...p,width:Number(e.target.value)}))}/></label><label><span>Tinggi (mm)</span><input type="number" min="20" max="100" step="0.1" value={project.height} onChange={e=>setProject(p=>({...p,height:Number(e.target.value)}))}/></label></div><div className="field-divider"/><label className="field-label">Latar sisi depan</label><div className="color-control"><input type="color" value={project.backgroundFront} onChange={e=>setProject(p=>({...p,backgroundFront:e.target.value}))}/><code>{project.backgroundFront}</code></div><label className="field-label">Latar sisi belakang</label><div className="color-control"><input type="color" value={project.backgroundBack} onChange={e=>setProject(p=>({...p,backgroundBack:e.target.value}))}/><code>{project.backgroundBack}</code></div><div className="print-warning"><CircleHelp size={17}/><p>Konfirmasi ukuran, bleed, orientasi, dan metode cetak dengan percetakan. PDF KartuLab dibuat pada ukuran halaman kartu, tanpa bleed tambahan.</p></div></div>}
      </aside>
    </main>
    {showTemplatePicker && <div className="template-overlay" role="dialog" aria-modal="true" aria-label="Pilih template kartu"><div className="template-modal"><div className="template-modal-head"><div><span className="eyebrow">KARTULAB DESIGN LIBRARY</span><h2>Pilih Template Kartu</h2><p>Mulai dari layout yang sudah dirancang. Ubah foto, teks, warna, dan detail sesuai kebutuhan.</p></div><button className="icon-btn" aria-label="Tutup galeri" onClick={()=>setShowTemplatePicker(false)}>×</button></div><div className="template-modal-grid"><button className="template-choice create-choice" onClick={()=>{setProject(clone(initial));setSide('front');setSelected(null);setShowTemplatePicker(false);}}><div className="template-thumb blank-thumb"><div className="blank-card-icon"><Plus size={26}/></div><span>Mulai dari kosong</span></div><b>Create New Card</b><small>Desain dari awal</small></button>{templateCatalog.map(template=><button key={template.id} className="template-choice" onClick={()=>{setProject(clone(template.project));setSide('front');setSelected(null);setShowTemplatePicker(false);notify('Template '+template.name+' diterapkan.');}}><div className="template-thumb"><div className="template-card-preview" style={{background:template.project.backgroundFront,aspectRatio:template.project.width+' / '+template.project.height,maxWidth:template.project.width>template.project.height?'100%':'72%',margin:'auto',position:'relative'}}>{template.project.front.map(item=>item.type==='text'?<span key={item.id} style={{left:item.x/(template.project.width>template.project.height?340:214)*100+'%',top:item.y/(template.project.width>template.project.height?214:340)*100+'%',width:item.w/(template.project.width>template.project.height?340:214)*100+'%',height:item.h/(template.project.width>template.project.height?214:340)*100+'%',color:item.color,fontSize:Math.max(3,(item.fontSize||10)*.22)+'px'}}>{item.text}</span>:item.type==='shape'?<i key={item.id} style={{left:item.x/(template.project.width>template.project.height?340:214)*100+'%',top:item.y/(template.project.width>template.project.height?214:340)*100+'%',width:item.w/(template.project.width>template.project.height?340:214)*100+'%',height:item.h/(template.project.width>template.project.height?214:340)*100+'%',background:item.background,borderRadius:2}}/>:null)}<em>SAMPLE DESIGN</em></div></div><b>{template.name}</b><small>{template.detail}</small></button>)}</div><div className="template-modal-foot"><span><span className="status-dot"/> Template dapat diedit setelah dipilih</span><button className="btn btn-quiet" onClick={()=>setShowTemplatePicker(false)}>Tutup</button></div></div></div>}
    {toast && <div className="toast"><BadgeCheck size={17}/>{toast}</div>}
    {installPrompt && <button className="install-fab" onClick={async()=>{await installPrompt.prompt();setInstallPrompt(null);}}><Download size={16}/> Instal KartuLab</button>}
    <footer className="app-footer">KartuLab <span>·</span> Desain kartu untuk kebutuhan kreatif dan personal.</footer>
  </div>;
}
function hexRgb(hex: string): [number,number,number] { const clean=hex.replace('#',''); const full=clean.length===3?clean.split('').map(c=>c+c).join(''):clean; const value=parseInt(full,16); return [(value>>16)&255,(value>>8)&255,value&255]; }
