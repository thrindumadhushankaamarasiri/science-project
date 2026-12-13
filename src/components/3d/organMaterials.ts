import * as THREE from 'three';

type TissuePattern = 'smooth_organ' | 'lobular' | 'muscular' | 'marbled_lung' | 'cartilage_rings' | 'mucosa';

interface TissueRecipe {
  base: string;
  secondary: string;
  accent: string;
  pattern: TissuePattern;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  bumpScale: number;
  sheenColor: string;
  sheen: number;
}

const TISSUE_RECIPES: Record<string, TissueRecipe> = {
  // Digestive System — Realistic Anatomical Tissue Palette
  mouth: {
    base: '#c9686f',
    secondary: '#b3535b',
    accent: '#dfa0a4',
    pattern: 'mucosa',
    roughness: 0.36,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
    bumpScale: 0.008,
    sheenColor: '#f5b8bc',
    sheen: 0.3,
  },
  salivary_glands: {
    base: '#d89d76',
    secondary: '#bc7d58',
    accent: '#ecc0a1',
    pattern: 'lobular',
    roughness: 0.48,
    clearcoat: 0.28,
    clearcoatRoughness: 0.35,
    bumpScale: 0.018,
    sheenColor: '#f2ccb1',
    sheen: 0.25,
  },
  oesophagus: {
    base: '#bf595d',
    secondary: '#9e4146',
    accent: '#d87e80',
    pattern: 'muscular',
    roughness: 0.38,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28,
    bumpScale: 0.011,
    sheenColor: '#eca1a3',
    sheen: 0.32,
  },
  stomach: {
    base: '#c75b59',
    secondary: '#a34040',
    accent: '#df857e',
    pattern: 'muscular',
    roughness: 0.35,
    clearcoat: 0.5,
    clearcoatRoughness: 0.24,
    bumpScale: 0.012,
    sheenColor: '#f0a6a0',
    sheen: 0.35,
  },
  liver: {
    base: '#6e1e1d',
    secondary: '#521212',
    accent: '#8c3230',
    pattern: 'smooth_organ',
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    bumpScale: 0.007,
    sheenColor: '#b34b47',
    sheen: 0.28,
  },
  gallbladder: {
    base: '#2e6b3a',
    secondary: '#1d4c27',
    accent: '#4f8f58',
    pattern: 'smooth_organ',
    roughness: 0.28,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    bumpScale: 0.009,
    sheenColor: '#76b881',
    sheen: 0.3,
  },
  pancreas: {
    base: '#dfa84c',
    secondary: '#bd832f',
    accent: '#f2cb7e',
    pattern: 'lobular',
    roughness: 0.5,
    clearcoat: 0.26,
    clearcoatRoughness: 0.36,
    bumpScale: 0.022,
    sheenColor: '#f7dfa8',
    sheen: 0.25,
  },
  small_intestine: {
    base: '#cf7465',
    secondary: '#b05649',
    accent: '#e69b8c',
    pattern: 'muscular',
    roughness: 0.36,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
    bumpScale: 0.013,
    sheenColor: '#f2b8ac',
    sheen: 0.32,
  },
  large_intestine: {
    base: '#a6574f',
    secondary: '#823c36',
    accent: '#c4796f',
    pattern: 'mucosa',
    roughness: 0.44,
    clearcoat: 0.36,
    clearcoatRoughness: 0.3,
    bumpScale: 0.015,
    sheenColor: '#d99a91',
    sheen: 0.28,
  },

  // Respiratory System — Realistic Anatomical Tissue Palette
  nasal_cavity: {
    base: '#c9626a',
    secondary: '#a84750',
    accent: '#e28f96',
    pattern: 'mucosa',
    roughness: 0.34,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    bumpScale: 0.01,
    sheenColor: '#f2b1b6',
    sheen: 0.32,
  },
  larynx: {
    base: '#cfd7e3',
    secondary: '#aeb9ca',
    accent: '#e6ecf5',
    pattern: 'smooth_organ',
    roughness: 0.4,
    clearcoat: 0.3,
    clearcoatRoughness: 0.32,
    bumpScale: 0.008,
    sheenColor: '#ffffff',
    sheen: 0.2,
  },
  trachea: {
    base: '#d4dce8',
    secondary: '#b87d86',
    accent: '#edf2f8',
    pattern: 'cartilage_rings',
    roughness: 0.38,
    clearcoat: 0.34,
    clearcoatRoughness: 0.28,
    bumpScale: 0.018,
    sheenColor: '#f8fafc',
    sheen: 0.22,
  },
  bronchi: {
    base: '#a8c2d8',
    secondary: '#7d9db8',
    accent: '#d5e5f2',
    pattern: 'cartilage_rings',
    roughness: 0.36,
    clearcoat: 0.38,
    clearcoatRoughness: 0.26,
    bumpScale: 0.014,
    sheenColor: '#e2f1fc',
    sheen: 0.25,
  },
  right_lung: {
    base: '#c86f7c',
    secondary: '#9d4c5b',
    accent: '#df9aa4',
    pattern: 'marbled_lung',
    roughness: 0.44,
    clearcoat: 0.38,
    clearcoatRoughness: 0.3,
    bumpScale: 0.016,
    sheenColor: '#edb7bf',
    sheen: 0.3,
  },
  left_lung: {
    base: '#c26877',
    secondary: '#964756',
    accent: '#db939f',
    pattern: 'marbled_lung',
    roughness: 0.44,
    clearcoat: 0.38,
    clearcoatRoughness: 0.3,
    bumpScale: 0.016,
    sheenColor: '#e8b0ba',
    sheen: 0.3,
  },

  // Excretory (Urinary) System — Figure 6.12 Tissue Palette
  right_kidney: {
    base: '#8f2f27',
    secondary: '#6e1f1a',
    accent: '#b9564a',
    pattern: 'smooth_organ',
    roughness: 0.3,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    bumpScale: 0.008,
    sheenColor: '#c97a6f',
    sheen: 0.3,
  },
  left_kidney: {
    base: '#8f2f27',
    secondary: '#6e1f1a',
    accent: '#b9564a',
    pattern: 'smooth_organ',
    roughness: 0.3,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    bumpScale: 0.008,
    sheenColor: '#c97a6f',
    sheen: 0.3,
  },
  renal_arteries: {
    base: '#d11f26',
    secondary: '#9b1217',
    accent: '#ef5a5f',
    pattern: 'smooth_organ',
    roughness: 0.26,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
    bumpScale: 0.005,
    sheenColor: '#fecaca',
    sheen: 0.3,
  },
  renal_veins: {
    base: '#2447b8',
    secondary: '#1a3282',
    accent: '#5a7fe0',
    pattern: 'smooth_organ',
    roughness: 0.26,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
    bumpScale: 0.005,
    sheenColor: '#bfdbfe',
    sheen: 0.3,
  },
  aorta: {
    base: '#c4161c',
    secondary: '#8e0e13',
    accent: '#e8484d',
    pattern: 'muscular',
    roughness: 0.3,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    bumpScale: 0.007,
    sheenColor: '#fca5a5',
    sheen: 0.3,
  },
  inferior_vena_cava: {
    base: '#1f3f9e',
    secondary: '#162d73',
    accent: '#4a69cb',
    pattern: 'muscular',
    roughness: 0.3,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    bumpScale: 0.007,
    sheenColor: '#bfdbfe',
    sheen: 0.3,
  },
  ureters: {
    base: '#e0ae3a',
    secondary: '#b88a22',
    accent: '#f3d27a',
    pattern: 'muscular',
    roughness: 0.34,
    clearcoat: 0.5,
    clearcoatRoughness: 0.24,
    bumpScale: 0.01,
    sheenColor: '#fde9a8',
    sheen: 0.3,
  },
  urinary_bladder: {
    base: '#d9827a',
    secondary: '#b4605a',
    accent: '#efaba4',
    pattern: 'mucosa',
    roughness: 0.34,
    clearcoat: 0.52,
    clearcoatRoughness: 0.22,
    bumpScale: 0.01,
    sheenColor: '#f9c9c3',
    sheen: 0.34,
  },
  urethra: {
    base: '#e39a48',
    secondary: '#bd7728',
    accent: '#f4c283',
    pattern: 'muscular',
    roughness: 0.36,
    clearcoat: 0.46,
    clearcoatRoughness: 0.26,
    bumpScale: 0.009,
    sheenColor: '#fbdcb0',
    sheen: 0.28,
  },

  // Figure 6.3 — Epiglottis & Swallowing Cutaway Materials
  epiglottis: {
    base: '#e08b28',
    secondary: '#b86814',
    accent: '#f5b864',
    pattern: 'smooth_organ',
    roughness: 0.3,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    bumpScale: 0.009,
    sheenColor: '#fde68a',
    sheen: 0.35,
  },
  soft_palate: {
    base: '#c95c6b',
    secondary: '#a3404f',
    accent: '#e28894',
    pattern: 'mucosa',
    roughness: 0.34,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    bumpScale: 0.008,
    sheenColor: '#f5b3bc',
    sheen: 0.32,
  },
  tongue: {
    base: '#d46b75',
    secondary: '#b04e58',
    accent: '#eb9ba2',
    pattern: 'lobular',
    roughness: 0.42,
    clearcoat: 0.44,
    clearcoatRoughness: 0.28,
    bumpScale: 0.014,
    sheenColor: '#f7bec3',
    sheen: 0.32,
  },
  pharynx: {
    base: '#e09aa8',
    secondary: '#c27484',
    accent: '#f2c2cc',
    pattern: 'mucosa',
    roughness: 0.46,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    bumpScale: 0.008,
    sheenColor: '#fce7f3',
    sheen: 0.22,
  },
  larynx_trachea: {
    base: '#cfdce8',
    secondary: '#b3838e',
    accent: '#ebf2f8',
    pattern: 'cartilage_rings',
    roughness: 0.36,
    clearcoat: 0.36,
    clearcoatRoughness: 0.26,
    bumpScale: 0.018,
    sheenColor: '#f8fafc',
    sheen: 0.24,
  },
  skeletal_muscle: {
    base: '#a63632',
    secondary: '#761e1c',
    accent: '#d47c74',
    pattern: 'muscular',
    roughness: 0.44,
    clearcoat: 0.28,
    clearcoatRoughness: 0.34,
    bumpScale: 0.02,
    sheenColor: '#e69d95',
    sheen: 0.32,
  },

  // Peristalsis Oesophagus Cutaway Materials
  peristalsis_longitudinal: {
    base: '#c9656c',
    secondary: '#a4464e',
    accent: '#e4969b',
    pattern: 'muscular',
    roughness: 0.38,
    clearcoat: 0.42,
    clearcoatRoughness: 0.26,
    bumpScale: 0.014,
    sheenColor: '#f5b8bd',
    sheen: 0.34,
  },
  peristalsis_circular: {
    base: '#b83c48',
    secondary: '#8f2632',
    accent: '#df727c',
    pattern: 'cartilage_rings',
    roughness: 0.4,
    clearcoat: 0.36,
    clearcoatRoughness: 0.28,
    bumpScale: 0.018,
    sheenColor: '#f29aa3',
    sheen: 0.35,
  },
  peristalsis_mucosa: {
    base: '#df8591',
    secondary: '#bf606d',
    accent: '#f5b5be',
    pattern: 'mucosa',
    roughness: 0.28,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    bumpScale: 0.012,
    sheenColor: '#ffd1d8',
    sheen: 0.36,
  },
  food_bolus_textured: {
    base: '#c48332',
    secondary: '#8f5818',
    accent: '#e8b664',
    pattern: 'lobular',
    roughness: 0.48,
    clearcoat: 0.48,
    clearcoatRoughness: 0.26,
    bumpScale: 0.026,
    sheenColor: '#f6d89e',
    sheen: 0.25,
  },
  stomach_cardia: {
    base: '#bf5658',
    secondary: '#983a3e',
    accent: '#db8082',
    pattern: 'muscular',
    roughness: 0.35,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
    bumpScale: 0.013,
    sheenColor: '#f0a6a8',
    sheen: 0.34,
  },

  // Villus Cutaway Materials (Small Intestine Absorption)
  villus_epithelium: {
    base: '#e58a97',
    secondary: '#c46372',
    accent: '#f7bac3',
    pattern: 'lobular',
    roughness: 0.32,
    clearcoat: 0.56,
    clearcoatRoughness: 0.2,
    bumpScale: 0.014,
    sheenColor: '#ffd4db',
    sheen: 0.38,
  },
  villus_fold_base: {
    base: '#c96875',
    secondary: '#a34855',
    accent: '#e396a0',
    pattern: 'muscular',
    roughness: 0.38,
    clearcoat: 0.42,
    clearcoatRoughness: 0.26,
    bumpScale: 0.015,
    sheenColor: '#f2b3bc',
    sheen: 0.32,
  },
  villus_microvilli: {
    base: '#f0a3b2',
    secondary: '#cf7486',
    accent: '#ffd0da',
    pattern: 'mucosa',
    roughness: 0.26,
    clearcoat: 0.68,
    clearcoatRoughness: 0.16,
    bumpScale: 0.01,
    sheenColor: '#ffe4ea',
    sheen: 0.42,
  },
  villus_lacteal: {
    base: '#84cc16',
    secondary: '#4d7c0f',
    accent: '#bef264',
    pattern: 'smooth_organ',
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.15,
    bumpScale: 0.008,
    sheenColor: '#ecfccb',
    sheen: 0.36,
  },
  villus_arteriole: {
    base: '#dc2626',
    secondary: '#991b1b',
    accent: '#f87171',
    pattern: 'smooth_organ',
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
    bumpScale: 0.006,
    sheenColor: '#fecaca',
    sheen: 0.3,
  },
  villus_venule: {
    base: '#2563eb',
    secondary: '#1e3a8a',
    accent: '#60a5fa',
    pattern: 'smooth_organ',
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
    bumpScale: 0.006,
    sheenColor: '#bfdbfe',
    sheen: 0.3,
  },
  villus_capillary_mid: {
    base: '#9333ea',
    secondary: '#6b21a8',
    accent: '#c084fc',
    pattern: 'smooth_organ',
    roughness: 0.24,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
    bumpScale: 0.006,
    sheenColor: '#e9d5ff',
    sheen: 0.3,
  },

  // Gas Exchange in Alveoli Materials
  alveoli_sac: {
    base: '#ec9c8a',
    secondary: '#cc7464',
    accent: '#fbd0c3',
    pattern: 'lobular',
    roughness: 0.34,
    clearcoat: 0.52,
    clearcoatRoughness: 0.22,
    bumpScale: 0.012,
    sheenColor: '#ffe0d6',
    sheen: 0.36,
  },
  alveoli_bronchiole: {
    base: '#e2a39e',
    secondary: '#c27f7a',
    accent: '#f5cec9',
    pattern: 'mucosa',
    roughness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.26,
    bumpScale: 0.01,
    sheenColor: '#f8dcd8',
    sheen: 0.3,
  },
  alveoli_cartilage: {
    base: '#dbe4ef',
    secondary: '#b4c2d4',
    accent: '#f4f8fc',
    pattern: 'smooth_organ',
    roughness: 0.34,
    clearcoat: 0.42,
    clearcoatRoughness: 0.26,
    bumpScale: 0.007,
    sheenColor: '#ffffff',
    sheen: 0.22,
  },
  alveolus_moist_wall: {
    base: '#ea949e',
    secondary: '#c96f7b',
    accent: '#fbc5cc',
    pattern: 'mucosa',
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.15,
    bumpScale: 0.01,
    sheenColor: '#ffe0e5',
    sheen: 0.4,
  },

  // Kidney Longitudinal Section (Fig. 6.13) & Nephrons Wedge (Fig. 6.14)
  kidney_capsule: {
    base: '#9b3e33',
    secondary: '#72261e',
    accent: '#c26557',
    pattern: 'smooth_organ',
    roughness: 0.28,
    clearcoat: 0.66,
    clearcoatRoughness: 0.18,
    bumpScale: 0.008,
    sheenColor: '#e69d92',
    sheen: 0.3,
  },
  kidney_cortex: {
    base: '#df8c7e',
    secondary: '#c46c5f',
    accent: '#f2b3a8',
    pattern: 'lobular',
    roughness: 0.42,
    clearcoat: 0.34,
    clearcoatRoughness: 0.28,
    bumpScale: 0.013,
    sheenColor: '#fbd4cd',
    sheen: 0.28,
  },
  kidney_pyramid: {
    base: '#b2413a',
    secondary: '#852822',
    accent: '#d66960',
    pattern: 'muscular',
    roughness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
    bumpScale: 0.016,
    sheenColor: '#e9968e',
    sheen: 0.32,
  },
  kidney_pelvis: {
    base: '#e5d4c5',
    secondary: '#c4ae9b',
    accent: '#f6ede4',
    pattern: 'mucosa',
    roughness: 0.34,
    clearcoat: 0.48,
    clearcoatRoughness: 0.22,
    bumpScale: 0.008,
    sheenColor: '#ffffff',
    sheen: 0.26,
  },
  kidney_pelvis_inner: {
    base: '#947e77',
    secondary: '#695550',
    accent: '#bba49c',
    pattern: 'mucosa',
    roughness: 0.48,
    clearcoat: 0.32,
    clearcoatRoughness: 0.3,
    bumpScale: 0.012,
    sheenColor: '#d6c4be',
    sheen: 0.2,
  },
  kidney_nephron_tubule: {
    base: '#f1d39a',
    secondary: '#cfa663',
    accent: '#fbe9c2',
    pattern: 'smooth_organ',
    roughness: 0.3,
    clearcoat: 0.56,
    clearcoatRoughness: 0.2,
    bumpScale: 0.006,
    sheenColor: '#fef3c7',
    sheen: 0.34,
  },
  kidney_collecting_duct: {
    base: '#ebd2a4',
    secondary: '#c9a66b',
    accent: '#faeccb',
    pattern: 'smooth_organ',
    roughness: 0.32,
    clearcoat: 0.52,
    clearcoatRoughness: 0.22,
    bumpScale: 0.007,
    sheenColor: '#fef9c3',
    sheen: 0.3,
  },
  kidney_bowman: {
    base: '#9ec2de',
    secondary: '#769ec0',
    accent: '#cce4f6',
    pattern: 'mucosa',
    roughness: 0.26,
    clearcoat: 0.68,
    clearcoatRoughness: 0.16,
    bumpScale: 0.008,
    sheenColor: '#e0f2fe',
    sheen: 0.4,
  },
  kidney_tubule_pink: {
    base: '#eba08d',
    secondary: '#c87764',
    accent: '#fad0c3',
    pattern: 'smooth_organ',
    roughness: 0.32,
    clearcoat: 0.54,
    clearcoatRoughness: 0.2,
    bumpScale: 0.007,
    sheenColor: '#ffe4dc',
    sheen: 0.34,
  },
  kidney_capillary_mid: {
    base: '#9b4f85',
    secondary: '#753362',
    accent: '#c77eb3',
    pattern: 'smooth_organ',
    roughness: 0.26,
    clearcoat: 0.68,
    clearcoatRoughness: 0.16,
    bumpScale: 0.005,
    sheenColor: '#f5d0fe',
    sheen: 0.32,
  },
};

// Deterministic pseudo-random generator so procedural tissue looks consistent every load
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const materialCache = new Map<string, THREE.MeshPhysicalMaterial>();

function buildProceduralMaps(organId: string, recipe: TissueRecipe) {
  const size = 256;
  const rand = mulberry32(hashString(organId));

  // Color canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  // Bump canvas (grayscale heightmap)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = recipe.base;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  if (recipe.pattern === 'lobular') {
    // Cobblestone glandular lobules (Pancreas, Salivary Glands)
    for (let i = 0; i < 240; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 6 + rand() * 14;
      const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
      g.addColorStop(0, recipe.accent);
      g.addColorStop(0.65, recipe.base);
      g.addColorStop(1, recipe.secondary);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      const bg = bctx.createRadialGradient(x, y, r * 0.1, x, y, r);
      bg.addColorStop(0, '#e8e8e8');
      bg.addColorStop(0.75, '#8c8c8c');
      bg.addColorStop(1, '#323232');
      bctx.globalAlpha = 0.75;
      bctx.fillStyle = bg;
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }
  } else if (recipe.pattern === 'muscular') {
    // Subtle striated muscle fibers + fine capillaries (Stomach, Oesophagus, Small Intestine)
    for (let i = 0; i < 160; i++) {
      const y = rand() * size;
      const h = 2 + rand() * 5;
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = i % 2 === 0 ? recipe.secondary : recipe.accent;
      ctx.fillRect(0, y, size, h);

      bctx.globalAlpha = 0.25;
      bctx.fillStyle = i % 2 === 0 ? '#555555' : '#b8b8b8';
      bctx.fillRect(0, y, size, h);
    }
    // Delicate organic mottling & micro-vessels
    for (let i = 0; i < 70; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 10 + rand() * 24;
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = i % 3 === 0 ? recipe.accent : recipe.secondary;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = recipe.secondary;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 24; i++) {
      let vx = rand() * size;
      let vy = rand() * size;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        vx += (rand() - 0.5) * 38;
        vy += (rand() - 0.5) * 38;
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }
  } else if (recipe.pattern === 'marbled_lung') {
    // Secondary pulmonary lobule marbling (Healthy pinkish spongy lungs)
    for (let i = 0; i < 140; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 10 + rand() * 22;
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = i % 2 === 0 ? recipe.accent : recipe.secondary;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bctx.globalAlpha = 0.28;
      bctx.fillStyle = i % 2 === 0 ? '#b2b2b2' : '#585858';
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }
    // Fine lobular septa lines
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = '#6f4255';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 36; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 12 + rand() * 14;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const px = x + Math.cos(ang) * r;
        const py = y + Math.sin(ang) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  } else if (recipe.pattern === 'cartilage_rings') {
    // Alternating cartilage rings & pink annular ligaments (Trachea & Bronchi)
    const bandHeight = 16;
    for (let y = 0; y < size; y += bandHeight) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = recipe.accent;
      ctx.fillRect(0, y, size, bandHeight * 0.62);

      ctx.globalAlpha = 0.55;
      ctx.fillStyle = recipe.secondary;
      ctx.fillRect(0, y + bandHeight * 0.62, size, bandHeight * 0.38);

      bctx.globalAlpha = 0.9;
      bctx.fillStyle = '#dcdcdc';
      bctx.fillRect(0, y, size, bandHeight * 0.62);
      bctx.fillStyle = '#404040';
      bctx.fillRect(0, y + bandHeight * 0.62, size, bandHeight * 0.38);
    }
  } else {
    // Smooth glossy parenchymal tissue & subtle micro-vessels (Liver, Gallbladder, Mucosa)
    for (let i = 0; i < 150; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 8 + rand() * 26;
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = i % 2 === 0 ? recipe.secondary : recipe.accent;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bctx.globalAlpha = 0.2;
      bctx.fillStyle = i % 2 === 0 ? '#686868' : '#a4a4a4';
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = recipe.secondary;
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      let vx = rand() * size;
      let vy = rand() * size;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      for (let s = 0; s < 4; s++) {
        vx += (rand() - 0.5) * 44;
        vy += (rand() - 0.5) * 44;
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { colorMap, bumpMap };
}

/**
 * Generates planar/box UVs if a GLB mesh lacks UV coordinates so procedural organic textures map cleanly.
 */
export function ensureGeometryUVs(geometry: THREE.BufferGeometry) {
  if (geometry.attributes.uv) return;
  const pos = geometry.attributes.position;
  if (!pos) return;

  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);
  const scale = Math.max(size.x, size.y, size.z, 0.001);

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = (pos.getX(i) - box.min.x) / scale;
    const y = (pos.getY(i) - box.min.y) / scale;
    const z = (pos.getZ(i) - box.min.z) / scale;
    // Smooth cylindrical-like projection for seamless organic wrapping
    uvs[i * 2] = (x + z) * 1.1;
    uvs[i * 2 + 1] = y * 1.4;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

export function createRealisticOrganMaterial(
  organId: string,
  fallbackHex: string
): THREE.MeshPhysicalMaterial {
  const cached = materialCache.get(organId);
  if (cached) {
    return cached.clone();
  }

  const recipe: TissueRecipe = TISSUE_RECIPES[organId] ?? {
    base: fallbackHex,
    secondary: fallbackHex,
    accent: fallbackHex,
    pattern: 'smooth_organ',
    roughness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
    bumpScale: 0.01,
    sheenColor: '#ffffff',
    sheen: 0.25,
  };

  const { colorMap, bumpMap } = buildProceduralMaps(organId, recipe);

  const mat = new THREE.MeshPhysicalMaterial({
    map: colorMap,
    bumpMap,
    bumpScale: recipe.bumpScale,
    roughness: recipe.roughness,
    metalness: 0.02,
    clearcoat: recipe.clearcoat,
    clearcoatRoughness: recipe.clearcoatRoughness,
    sheen: recipe.sheen,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(recipe.sheenColor),
    side: THREE.DoubleSide,
    transparent: false,
    opacity: 1,
    depthWrite: true,
  });

  materialCache.set(organId, mat);
  return mat.clone();
}
