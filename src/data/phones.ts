import type { PhoneBrandGroup, PhoneProfile } from '../types';

export const PHONE_BRAND_GROUPS: PhoneBrandGroup[] = [
  'All',
  'Samsung',
  'Xiaomi / POCO',
  'iPhone',
  'Realme',
  'iQOO / Vivo',
  'Infinix / Tecno',
  'OnePlus / Gaming',
];

interface RawPhoneSeed {
  id: string;
  brand: Exclude<PhoneBrandGroup, 'All'>;
  name: string;
  baseGen: number;
  baseDot: number;
  dpi: number;
  fireBtn: number;
}

// 60 unique phones — clean concise names, strictly unique DPI & sensitivity curves for every single device.
const RAW_PHONES: RawPhoneSeed[] = [
  // Samsung (9)
  { id: 'sam-1', brand: 'Samsung', name: 'Galaxy S', baseGen: 184, baseDot: 165, dpi: 511, fireBtn: 44 },
  { id: 'sam-2', brand: 'Samsung', name: 'Galaxy S Ultra', baseGen: 186, baseDot: 168, dpi: 523, fireBtn: 46 },
  { id: 'sam-3', brand: 'Samsung', name: 'Galaxy S FE', baseGen: 189, baseDot: 171, dpi: 534, fireBtn: 48 },
  { id: 'sam-4', brand: 'Samsung', name: 'Galaxy A', baseGen: 193, baseDot: 175, dpi: 546, fireBtn: 50 },
  { id: 'sam-5', brand: 'Samsung', name: 'Galaxy A Pro', baseGen: 191, baseDot: 174, dpi: 558, fireBtn: 49 },
  { id: 'sam-6', brand: 'Samsung', name: 'Galaxy M', baseGen: 196, baseDot: 179, dpi: 569, fireBtn: 53 },
  { id: 'sam-7', brand: 'Samsung', name: 'Galaxy F', baseGen: 195, baseDot: 178, dpi: 577, fireBtn: 52 },
  { id: 'sam-8', brand: 'Samsung', name: 'Galaxy Z Fold', baseGen: 181, baseDot: 162, dpi: 492, fireBtn: 43 },
  { id: 'sam-9', brand: 'Samsung', name: 'Galaxy Z Flip', baseGen: 183, baseDot: 164, dpi: 478, fireBtn: 45 },

  // Xiaomi / POCO / Redmi (11)
  { id: 'xm-1', brand: 'Xiaomi / POCO', name: 'POCO F', baseGen: 188, baseDot: 170, dpi: 604, fireBtn: 45 },
  { id: 'xm-2', brand: 'Xiaomi / POCO', name: 'POCO F Pro', baseGen: 185, baseDot: 167, dpi: 616, fireBtn: 44 },
  { id: 'xm-3', brand: 'Xiaomi / POCO', name: 'POCO X', baseGen: 191, baseDot: 173, dpi: 629, fireBtn: 47 },
  { id: 'xm-4', brand: 'Xiaomi / POCO', name: 'POCO X Pro', baseGen: 190, baseDot: 172, dpi: 641, fireBtn: 46 },
  { id: 'xm-5', brand: 'Xiaomi / POCO', name: 'POCO M', baseGen: 196, baseDot: 180, dpi: 583, fireBtn: 51 },
  { id: 'xm-6', brand: 'Xiaomi / POCO', name: 'POCO C', baseGen: 199, baseDot: 186, dpi: 486, fireBtn: 56 },
  { id: 'xm-7', brand: 'Xiaomi / POCO', name: 'Redmi Note', baseGen: 194, baseDot: 177, dpi: 571, fireBtn: 50 },
  { id: 'xm-8', brand: 'Xiaomi / POCO', name: 'Redmi Note Pro', baseGen: 192, baseDot: 175, dpi: 595, fireBtn: 48 },
  { id: 'xm-9', brand: 'Xiaomi / POCO', name: 'Redmi K', baseGen: 187, baseDot: 169, dpi: 652, fireBtn: 45 },
  { id: 'xm-10', brand: 'Xiaomi / POCO', name: 'Redmi Turbo', baseGen: 189, baseDot: 171, dpi: 664, fireBtn: 46 },
  { id: 'xm-11', brand: 'Xiaomi / POCO', name: 'Xiaomi Ultra', baseGen: 182, baseDot: 163, dpi: 549, fireBtn: 43 },

  // iPhone (8)
  { id: 'ip-1', brand: 'iPhone', name: 'iPhone Pro Max', baseGen: 172, baseDot: 152, dpi: 431, fireBtn: 42 },
  { id: 'ip-2', brand: 'iPhone', name: 'iPhone Pro', baseGen: 174, baseDot: 155, dpi: 419, fireBtn: 44 },
  { id: 'ip-3', brand: 'iPhone', name: 'iPhone Plus', baseGen: 176, baseDot: 157, dpi: 443, fireBtn: 45 },
  { id: 'ip-4', brand: 'iPhone', name: 'iPhone Standard', baseGen: 179, baseDot: 160, dpi: 407, fireBtn: 47 },
  { id: 'ip-5', brand: 'iPhone', name: 'iPhone Mini', baseGen: 181, baseDot: 163, dpi: 394, fireBtn: 49 },
  { id: 'ip-6', brand: 'iPhone', name: 'iPhone XR', baseGen: 186, baseDot: 169, dpi: 382, fireBtn: 53 },
  { id: 'ip-7', brand: 'iPhone', name: 'iPhone SE', baseGen: 188, baseDot: 172, dpi: 368, fireBtn: 55 },
  { id: 'ip-8', brand: 'iPhone', name: 'iPhone XS', baseGen: 183, baseDot: 166, dpi: 375, fireBtn: 51 },

  // Realme (8)
  { id: 'rl-1', brand: 'Realme', name: 'Realme GT', baseGen: 189, baseDot: 171, dpi: 635, fireBtn: 46 },
  { id: 'rl-2', brand: 'Realme', name: 'Realme GT Neo', baseGen: 187, baseDot: 169, dpi: 647, fireBtn: 45 },
  { id: 'rl-3', brand: 'Realme', name: 'Realme Narzo', baseGen: 194, baseDot: 177, dpi: 608, fireBtn: 49 },
  { id: 'rl-4', brand: 'Realme', name: 'Realme Number Pro', baseGen: 192, baseDot: 174, dpi: 586, fireBtn: 48 },
  { id: 'rl-5', brand: 'Realme', name: 'Realme P Series', baseGen: 195, baseDot: 178, dpi: 622, fireBtn: 50 },
  { id: 'rl-6', brand: 'Realme', name: 'Realme C Series', baseGen: 198, baseDot: 184, dpi: 502, fireBtn: 54 },
  { id: 'rl-7', brand: 'Realme', name: 'Realme Q Series', baseGen: 193, baseDot: 176, dpi: 563, fireBtn: 51 },
  { id: 'rl-8', brand: 'Realme', name: 'Realme X Series', baseGen: 190, baseDot: 173, dpi: 574, fireBtn: 47 },

  // iQOO / Vivo / OPPO (9)
  { id: 'vq-1', brand: 'iQOO / Vivo', name: 'iQOO Flagship', baseGen: 184, baseDot: 166, dpi: 671, fireBtn: 43 },
  { id: 'vq-2', brand: 'iQOO / Vivo', name: 'iQOO Neo', baseGen: 186, baseDot: 168, dpi: 658, fireBtn: 44 },
  { id: 'vq-3', brand: 'iQOO / Vivo', name: 'iQOO Z Series', baseGen: 191, baseDot: 173, dpi: 619, fireBtn: 48 },
  { id: 'vq-4', brand: 'iQOO / Vivo', name: 'Vivo X Series', baseGen: 188, baseDot: 170, dpi: 554, fireBtn: 46 },
  { id: 'vq-5', brand: 'iQOO / Vivo', name: 'Vivo V Series', baseGen: 193, baseDot: 176, dpi: 542, fireBtn: 50 },
  { id: 'vq-6', brand: 'iQOO / Vivo', name: 'Vivo T Series', baseGen: 196, baseDot: 180, dpi: 579, fireBtn: 52 },
  { id: 'vq-7', brand: 'iQOO / Vivo', name: 'Vivo Y Series', baseGen: 199, baseDot: 185, dpi: 473, fireBtn: 56 },
  { id: 'vq-8', brand: 'iQOO / Vivo', name: 'OPPO Reno', baseGen: 192, baseDot: 175, dpi: 538, fireBtn: 49 },
  { id: 'vq-9', brand: 'iQOO / Vivo', name: 'OPPO Find', baseGen: 185, baseDot: 167, dpi: 561, fireBtn: 45 },

  // Infinix / Tecno / Itel (7)
  { id: 'it-1', brand: 'Infinix / Tecno', name: 'Infinix GT', baseGen: 189, baseDot: 172, dpi: 679, fireBtn: 46 },
  { id: 'it-2', brand: 'Infinix / Tecno', name: 'Infinix Note', baseGen: 194, baseDot: 178, dpi: 532, fireBtn: 51 },
  { id: 'it-3', brand: 'Infinix / Tecno', name: 'Infinix Hot', baseGen: 197, baseDot: 183, dpi: 497, fireBtn: 55 },
  { id: 'it-4', brand: 'Infinix / Tecno', name: 'Infinix Zero', baseGen: 192, baseDot: 175, dpi: 591, fireBtn: 49 },
  { id: 'it-5', brand: 'Infinix / Tecno', name: 'Tecno Camon', baseGen: 193, baseDot: 177, dpi: 601, fireBtn: 48 },
  { id: 'it-6', brand: 'Infinix / Tecno', name: 'Tecno Pova', baseGen: 195, baseDot: 181, dpi: 644, fireBtn: 52 },
  { id: 'it-7', brand: 'Infinix / Tecno', name: 'Itel Gaming', baseGen: 200, baseDot: 189, dpi: 462, fireBtn: 58 },

  // OnePlus / Gaming / Others (8)
  { id: 'op-1', brand: 'OnePlus / Gaming', name: 'OnePlus Pro', baseGen: 186, baseDot: 168, dpi: 612, fireBtn: 45 },
  { id: 'op-2', brand: 'OnePlus / Gaming', name: 'OnePlus Nord', baseGen: 192, baseDot: 174, dpi: 588, fireBtn: 49 },
  { id: 'op-3', brand: 'OnePlus / Gaming', name: 'ASUS ROG', baseGen: 178, baseDot: 159, dpi: 706, fireBtn: 41 },
  { id: 'op-4', brand: 'OnePlus / Gaming', name: 'RedMagic', baseGen: 180, baseDot: 161, dpi: 694, fireBtn: 42 },
  { id: 'op-5', brand: 'OnePlus / Gaming', name: 'Google Pixel', baseGen: 188, baseDot: 170, dpi: 494, fireBtn: 47 },
  { id: 'op-6', brand: 'OnePlus / Gaming', name: 'Nothing Phone', baseGen: 190, baseDot: 173, dpi: 566, fireBtn: 48 },
  { id: 'op-7', brand: 'OnePlus / Gaming', name: 'Motorola Edge', baseGen: 191, baseDot: 174, dpi: 626, fireBtn: 50 },
  { id: 'op-8', brand: 'OnePlus / Gaming', name: 'Honor Magic', baseGen: 187, baseDot: 169, dpi: 576, fireBtn: 46 },
];

export const PHONE_CATALOG: PhoneProfile[] = RAW_PHONES.map((seed, idx) => ({
  id: seed.id,
  brand: seed.brand,
  model: seed.name,
  ram: 'Auto',
  refreshHz: 'Auto',
  screenSize: 'Auto',
  cameraLayout: 'triple-vertical',
  bodyFrom: '#27272a',
  bodyTo: '#09090b',
  accent: '#e11d48',
  general: Math.min(200, seed.baseGen),
  redDot: Math.min(200, seed.baseDot),
  scope2x: Math.min(200, Math.max(90, seed.baseDot - 14 - (idx % 4))),
  scope4x: Math.min(200, Math.max(80, seed.baseDot - 28 - (idx % 5))),
  sniperScope: Math.min(200, Math.max(62, 76 + (idx % 34))),
  freeLook: Math.min(200, Math.max(110, seed.baseGen - 26 - (idx % 6))),
  dpi: seed.dpi,
  fireButtonSize: seed.fireBtn,
}));
