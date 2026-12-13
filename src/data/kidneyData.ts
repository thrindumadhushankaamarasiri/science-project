import type { LocalizedText } from './digestiveData';

export type KidneySectionId = 'kidney_ls' | 'nephron_wedge' | 'nephron_detail';
export type KidneySimMode = 'explore' | 'both' | 'blood_only' | 'urine_only';

export interface KidneyPartInfo {
  id: string;
  section: KidneySectionId;
  color: string;
  name: LocalizedText;
  sinhalaTerm: string;
  subtitle: LocalizedText;
  structure: LocalizedText;
  excretionRole: LocalizedText;
  examTip: LocalizedText;
  pinAnchor: [number, number, number];
  zoomDistance: number;
}

export const KIDNEY_LESSON_TITLE: LocalizedText = {
  en: 'Kidney Longitudinal Section & Nephrons',
  si: 'වෘක්කයක දික්කඩ හා වෘක්කාණුවල පිහිටීම',
  ta: 'சிறுநீரக நீள்வெட்டுத் தோற்றம் & நெப்ரோன்கள்',
};

export const KIDNEY_SHORT_NAV: LocalizedText = {
  en: 'Kidney L.S. & Nephrons',
  si: 'වෘක්ක දික්කඩ හා වෘක්කාණු',
  ta: 'சிறுநீரக அமைப்பு & நெப்ரோன்',
};

export const KIDNEY_LESSON_SUBTITLE: LocalizedText = {
  en: 'Switch between three O/L 3D views: (1) Fig. 6.13 Kidney L.S., (2) Fig. 6.14 Arrangement of Nephrons, and (3) Fig. 6.15 Detailed Nephron & Glomerular Filtration.',
  si: 'එකම පාඩම තුළ 3D කොටස් තුනක් බලන්න: (1) 6.13 වෘක්ක දික්කඩ, (2) 6.14 වෘක්කාණු පිහිටීම සහ (3) 6.15 ගුච්ඡිකා පෙරණය ප්‍රාවරයට එක්වීම.',
  ta: 'ஒரே பாடத்தில் மூன்று 3D பகுதிகளைப் பாருங்கள்: (1) 6.13 சிறுநீரக நீள்வெட்டு, (2) 6.14 நெப்ரோன் அமைவிடம், (3) 6.15 குளோமருலசு வடிகட்டல்.',
};

export const KIDNEY_SECTIONS: Record<
  KidneySectionId,
  {
    id: KidneySectionId;
    tabLabel: LocalizedText;
    fullTitle: LocalizedText;
    shortDesc: LocalizedText;
    diagramPath: string;
  }
> = {
  kidney_ls: {
    id: 'kidney_ls',
    tabLabel: {
      en: '1. Kidney L.S. (Fig. 6.13)',
      si: '1. වෘක්ක දික්කඩ (6.13)',
      ta: '1. சிறுநீரக நீள்வெட்டு (6.13)',
    },
    fullTitle: {
      en: 'Longitudinal Section of a Human Kidney (Figure 6.13)',
      si: 'වෘක්කයක දික්කඩක් (6.13 රූපය)',
      ta: 'மனித சிறுநீரகத்தின் நீள்வெட்டுத் தோற்றம் (படம் 6.13)',
    },
    shortDesc: {
      en: 'Inspect the outer fibrous capsule, pale outer cortex, striped renal pyramids of the medulla, central renal pelvis, blood vessels, and ureter.',
      si: 'වෘක්කයක ප්‍රාවරය, වෘක්ක බාහිකය, වෘක්ක පිරමිඩ, ශ්‍රෝණිය, වෘක්කීය රුධිර නාල සහ මූත්‍ර වාහිනිය 3D හරස්කඩකින් පරීක්ෂා කරන්න.',
      ta: 'சிறுநீரக உறை, புறணி, சிறுநீரகக் கூம்புகள், சிறுநீரக இடுப்பு, குருதிக்குழாய்கள் மற்றும் சிறுநீர்க் குழாயை 3D வெட்டுமுகத்தில் ஆராயுங்கள்.',
    },
    diagramPath: '/diagrams/kidney-section-diagram.svg',
  },
  nephron_wedge: {
    id: 'nephron_wedge',
    tabLabel: {
      en: '2. Nephrons in Kidney (Fig. 6.14)',
      si: '2. වෘක්කාණු පිහිටීම (6.14)',
      ta: '2. நெப்ரோன் அமைவிடம் (6.14)',
    },
    fullTitle: {
      en: 'Arrangement of Nephrons Inside the Kidney (Figure 6.14)',
      si: 'වෘක්කය තුළ වෘක්කාණුවල පිහිටීම (6.14 රූපය)',
      ta: 'சிறுநீரகத்தினுள் நெப்ரோன்களின் அமைவிடம் (படம் 6.14)',
    },
    shortDesc: {
      en: 'Zoom into a renal pyramid wedge to see how nephrons span across the cortex and medulla — with live ultrafiltration, reabsorption, and urine drainage.',
      si: 'බාහිකය හා මජ්ජාව හරහා වෘක්කාණු පිහිටා ඇති ආකාරය සහ අතිපෙරීම, ප්‍රතිශෝෂණය හා මූත්‍ර සෑදීම සජීවීව බලන්න.',
      ta: 'புறணி மற்றும் மையவிழையம் ஊடாக நெப்ரோன்கள் அமைந்துள்ள விதத்தையும் மீவடிகட்டல், மீளுறிஞ்சல், சிறுநீர் வெளியேற்றத்தையும் பாருங்கள்.',
    },
    diagramPath: '/diagrams/nephron-arrangement-diagram.svg',
  },
  nephron_detail: {
    id: 'nephron_detail',
    tabLabel: {
      en: '3. Nephron & Filtration (Fig. 6.15)',
      si: '3. ගුච්ඡිකා පෙරණය (6.15)',
      ta: '3. நெப்ரோன் & வடிகட்டல் (6.15)',
    },
    fullTitle: {
      en: 'Structure of a Nephron & Glomerular Filtration (Figure 6.15)',
      si: 'ගුච්ඡිකා පෙරණය ප්‍රාවරයට එක්වීම හා වෘක්කාණුවක ව්‍යුහය (6.15 රූපය)',
      ta: 'நெப்ரோனின் அமைப்பு & குளோமருலசு வடிகட்டல் (படம் 6.15)',
    },
    shortDesc: {
      en: 'Explore all 13 parts of a single nephron in 3D — wider afferent vs narrower efferent arteriole, cutaway Bowman’s capsule & glomerulus, PCT, Loop of Henle, DCT, capillary network, and collecting duct.',
      si: 'අභිවාහී හා අපවාහී ධමනිකා, ගුච්ඡිකාව, බෝමන් ප්‍රාවරය, අවිදුර/විදුර සංවලිත නාලිකා, හෙන්ලේ පුඩුව, කේශනාලිකා ජාලය සහ සංග්‍රාහක නාලිකාව 3D මගින් බලන්න.',
      ta: 'உட்செல்லும்/வெளிச்செல்லும் நுண்நாடிகள், குளோமருலசு, போமனின் உறை, சுருண்ட குழாய்கள், ஹென்லே வளைவு, மயிர்த்துளை வலை மற்றும் சேகரிப்புக் குழாயை 3D இல் ஆராயுங்கள்.',
    },
    diagramPath: '/diagrams/nephron-detail-diagram.svg',
  },
};

export const KIDNEY_PARTS: KidneyPartInfo[] = [
  // ================= SECTION 1: FIGURE 6.13 LONGITUDINAL SECTION OF A KIDNEY =================
  {
    id: 'renal_capsule',
    section: 'kidney_ls',
    color: '#9b3e33',
    name: {
      en: 'Renal Capsule',
      si: 'ප්‍රාවරය',
      ta: 'சிறுநீரக உறை (Capsule)',
    },
    sinhalaTerm: 'ප්‍රාවරය',
    subtitle: {
      en: 'Tough fibrous protective outer covering of the kidney',
      si: 'වෘක්කය වටා පිහිටි ශක්තිමත් ආරක්ෂිත පිටත ආවරණය',
      ta: 'சிறுநீரகத்தைச் சூழ்ந்துள்ள உறுதியான பாதுகாப்பு வெளி உறை',
    },
    structure: {
      en: 'A thin, smooth, tough fibrous membrane closely enveloping the entire outer surface of the kidney.',
      si: 'සම්පූර්ණ වෘක්කයේම පිටත පෘෂ්ඨය තදින් ආවරණය කරන සුමට, ශක්තිමත් තන්තුමය පටලයකි.',
      ta: 'சிறுநீரகத்தின் முழு வெளிப்பரப்பையும் இறுக்கமாகச் சூழ்ந்திருக்கும் மெல்லிய, உறுதியான நார்ச்சவ்வு.',
    },
    excretionRole: {
      en: 'Protects the delicate underlying renal cortex from physical injury and infection, and helps maintain the kidney’s bean shape.',
      si: 'ඇතුළත ඇති සියුම් වෘක්ක බාහික පටකවලට යාන්ත්‍රික ආරක්ෂාව සපයා ආසාදනවලින් වළක්වයි.',
      ta: 'உள்ளே உள்ள மென்மையான புறணி இழையங்களைக் காயங்களிலிருந்தும் தொற்றுகளிலிருந்தும் பாதுகாக்கிறது.',
    },
    examTip: {
      en: 'Label at the very outer rim of Fig. 6.13: Renal Capsule (ප්‍රාවරය). Toggle "Cutaway: Closed" at the bottom to inspect the intact outer capsule!',
      si: '6.13 රූපයේ ඉහළම පිටත මායිම: ප්‍රාවරය (Renal Capsule). පහළ "Cutaway" බොත්තමෙන් සම්පූර්ණ ප්‍රාවරය බැලිය හැකිය.',
      ta: 'படம் 6.13 இன் மிக வெளிப்புற விளிம்பு: சிறுநீரக உறை (Capsule). கீழுள்ள "Cutaway" மூலம் முழு உறையும் பார்க்கலாம்.',
    },
    pinAnchor: [-0.34, 1.02, 0.06],
    zoomDistance: 2.3,
  },
  {
    id: 'renal_cortex',
    section: 'kidney_ls',
    color: '#df8c7e',
    name: {
      en: 'Renal Cortex',
      si: 'වෘක්ක බාහිකය',
      ta: 'சிறுநீரகப் புறணி (Cortex)',
    },
    sinhalaTerm: 'වෘක්ක බාහිකය',
    subtitle: {
      en: 'Lighter outer region containing millions of Bowman’s capsules',
      si: 'නෙෆ්‍රෝනවල බෝමන් කෝෂ හා ග්ලෝමරූලස පිහිටි පිටත කලාපය',
      ta: 'போமனின் கொள்கலங்கள் & குளோமருலசுகள் உள்ள வெளிப்புறப் பகுதி',
    },
    structure: {
      en: 'The paler reddish-pink outer band directly beneath the capsule, dipping inward between the pyramids as renal columns.',
      si: 'ප්‍රාවරයට ඇතුළතින් පිහිටි ලා රෝස-රතු පැහැති කලාපයයි; පිරමිඩ අතරට ද මෙය විහිදේ.',
      ta: 'உறைக்கு உட்புறமாக அமைந்துள்ள வெளிர் சிவப்புப் பகுதி; கூம்புகளுக்கு இடையிலும் நீண்டுள்ளது.',
    },
    excretionRole: {
      en: 'Houses the Malpighian corpuscles (Bowman’s capsule + glomerulus) and convoluted tubules of ~1 million nephrons — the primary site of ultrafiltration.',
      si: 'වෘක්කාණු මිලියනයක පමණ බෝමන් කෝෂ, ග්ලෝමරූලස සහ වක්‍ර නාලිකා මෙහි පිහිටයි; අති පෙරීම ප්‍රධාන වශයෙන් මෙහි සිදුවේ.',
      ta: 'ஏறத்தாழ ஒரு மில்லியன் நெப்ரோன்களின் போமனின் கொள்கலங்களும் சுருண்ட குழாய்களும் இங்குள்ளன — மீவடிகட்டல் இங்கு நிகழ்கிறது.',
    },
    examTip: {
      en: 'Remember why the cortex looks granular/dotted in diagrams: it is packed with glomeruli & Bowman’s capsules! Switch to Section 2 to see them inside the cortex.',
      si: 'O/L කරුණ: බාහිකය තුළ ග්ලෝමරූලස සහ බෝමන් කෝෂ පිහිටන නිසා අඳුරු හෝ කැටිති ස්වභාවයක් ගනී. 2 වන කොටසෙන් ඒවා ළඟින් බලන්න!',
      ta: 'O/L குறிப்பு: புறணியில் குளோமருலசுகளும் போமனின் கொள்கலங்களும் இருப்பதால் சிறுமணித் தோற்றம் கொண்டுள்ளது!',
    },
    pinAnchor: [-0.56, 0.52, 0.08],
    zoomDistance: 2.1,
  },
  {
    id: 'renal_pyramids',
    section: 'kidney_ls',
    color: '#b2413a',
    name: {
      en: 'Renal Pyramids (Medulla)',
      si: 'වෘක්ක පිරමිඩ (මජ්ජාව)',
      ta: 'சிறுநீரகக் கூம்புகள் (மையவிழையம்)',
    },
    sinhalaTerm: 'වෘක්ක පිරමිඩ / මජ්ජාව',
    subtitle: {
      en: 'Striated cone-shaped pyramids inside the inner medulla',
      si: 'මජ්ජා කලාපයේ පිහිටි ඉරි සහිත කේතු හැඩැති පිරමිඩ ව්‍යුහ',
      ta: 'உட்புற மையவிழையத்தில் வரிவரியாக உள்ள கூம்பு வடிவப் பகுதிகள்',
    },
    structure: {
      en: 'Darker reddish triangular/cone-shaped pyramids in the inner medulla, with broad bases facing the cortex and pointed papillae projecting toward the renal pelvis.',
      si: 'අභ්‍යන්තර මජ්ජාවේ පිහිටි තද රතු පැහැති ත්‍රිකෝණාකාර පිරමිඩ වේ; මේවායේ පළල් පාදම බාහිකය දෙසටත් මුදුන ශ්‍රෝණිය දෙසටත් යොමුවේ.',
      ta: 'உட்புற மையவிழையத்தில் அமைந்த அடர் சிவப்பு முக்கோணக் கூம்புகள்; அகன்ற அடிப்பகுதி புறணியையும் கூர்முனை இடுப்பையும் நோக்கியிருக்கும்.',
    },
    excretionRole: {
      en: 'Contain the straight Loops of Henle and collecting ducts (causing the fine striped lines!) that reabsorb water and drain urine from their tips into the renal pelvis.',
      si: 'හෙන්ලේ පුඩු සහ එකතු කිරීමේ නාල මෙහි පිහිටීම නිසා ඉරි ස්වභාවයක් පෙනේ; ජලය ප්‍රතිශෝෂණය වී මූත්‍ර ශ්‍රෝණියට වැගිරේ.',
      ta: 'ஹென்லே வளைவுகளும் சேகரிப்புக் குழாய்களும் இங்குள்ளதால் வரிகளாகத் தெரிகின்றன; நீரை மீளுறிஞ்சிச் சிறுநீரை இடுப்பில் வடிக்கின்றன.',
    },
    examTip: {
      en: 'Look at the fine stripes on the pyramids in Fig. 6.13 — those stripes are bundles of Loops of Henle and collecting ducts inside the medulla!',
      si: '6.13 රූපයේ පිරමිඩ මත ඇති සියුම් රේඛා යනු මජ්ජාව තුළ ඇති හෙන්ලේ පුඩු සහ එකතු කිරීමේ නාල වේ!',
      ta: 'படம் 6.13 இல் கூம்புகளின் வரிகள் மையவிழையத்தினுள் உள்ள ஹென்லே வளைவுகளும் சேகரிப்புக் குழாய்களுமாகும்!',
    },
    pinAnchor: [-0.46, 0.06, 0.08],
    zoomDistance: 1.9,
  },
  {
    id: 'renal_pelvis',
    section: 'kidney_ls',
    color: '#d8c3b2',
    name: {
      en: 'Renal Pelvis',
      si: 'ශ්‍රෝණිය',
      ta: 'சிறுநீரக இடுப்பு (Pelvis)',
    },
    sinhalaTerm: 'ශ්‍රෝණිය',
    subtitle: {
      en: 'Funnel-shaped cavity collecting urine from all pyramids',
      si: 'සියලුම වෘක්ක පිරමිඩවලින් මූත්‍ර එකතු කරන පුනීල හැඩැති කුහරය',
      ta: 'அனைத்துக் கூம்புகளிலிருந்தும் சிறுநீரைச் சேகரிக்கும் புனல் போன்ற குழி',
    },
    structure: {
      en: 'A wide, pale funnel-shaped chamber at the inner concave border (hilum) branching into cup-like calyces that receive urine from each pyramid apex.',
      si: 'වෘක්කයේ අභ්‍යන්තර අවතල පැත්තේ (නාභියේ) පිහිටි, සෑම පිරමිඩයකම තුඩින් මූත්‍ර ලබා ගන්නා පුනීල හැඩැති කුහරයයි.',
      ta: 'சிறுநீரகத்தின் உள் குழிவான பகுதியில் அமைந்து, ஒவ்வொரு கூம்பின் நுனியிலிருந்தும் சிறுநீரைப் பெறும் அகன்ற புனல் அறை.',
    },
    excretionRole: {
      en: 'Collects fully formed urine dripping from the collecting ducts of every renal pyramid and channels it directly into the ureter.',
      si: 'සෑම වෘක්ක පිරමිඩයකම එකතු කිරීමේ නාලවලින් වැගිරෙන මූත්‍ර රැස් කර මූත්‍ර වාහිනිය වෙත යොමු කරයි.',
      ta: 'அனைத்துக் கூம்புகளின் சேகரிப்புக் குழாய்களிலிருந்தும் வரும் சிறுநீரைச் சேகரித்துச் சிறுநீர்க் குழாய்க்குள் அனுப்புகிறது.',
    },
    examTip: {
      en: 'Do not confuse "Pelvis" (hip girdle) with "Renal Pelvis" (ශ්‍රෝණිය) — inside the kidney, it is the urine-collecting funnel leading into the ureter.',
      si: 'වෘක්ක දික්කඩේදී "ශ්‍රෝණිය" යනු පිරමිඩවලින් එන මූත්‍ර එකතු වී මූත්‍ර වාහිනියට විවෘත වන පුනීල කුහරයයි.',
      ta: 'சிறுநீரகத்தில் "இடுப்பு" (Renal Pelvis) என்பது சிறுநீரைச் சேகரித்துச் சிறுநீர்க் குழாய்க்கு அனுப்பும் புனல் குழியாகும்.',
    },
    pinAnchor: [0.06, -0.02, 0.14],
    zoomDistance: 1.75,
  },
  {
    id: 'renal_vein',
    section: 'kidney_ls',
    color: '#2563eb',
    name: {
      en: 'Renal Vein',
      si: 'වෘක්කීය ශිරාව',
      ta: 'சிறுநீரக நாளம்',
    },
    sinhalaTerm: 'වෘක්කීය ශිරාව',
    subtitle: {
      en: 'Blue vessel carrying filtered blood OUT of the kidney',
      si: 'පෙරූ පිරිසිදු රුධිරය වෘක්කයෙන් පිටතට ගෙන යන නාලය',
      ta: 'வடிகட்டிய சுத்தமான குருதியைச் சிறுநீரகத்திலிருந்து வெளியே கொண்டு செல்லும் நாளம்',
    },
    structure: {
      en: 'Large blue-coded blood vessel emerging from the upper-middle part of the hilum, formed by smaller veins draining the cortex and medulla.',
      si: 'වෘක්කයේ නාභියේ ඉහළ-මැද කොටසින් පිටතට පැමිණෙන නිල් පැහැයෙන් දැක්වෙන ප්‍රධාන රුධිර නාලයයි.',
      ta: 'சிறுநீரக வாயிலின் மேல்-நடுப்பகுதியிலிருந்து வெளிவரும் நீல நிறத்தால் காட்டப்படும் பெரிய குருதி நாளம்.',
    },
    excretionRole: {
      en: 'Carries cleaned blood — with urea, excess salts, and excess water removed — away from the kidney back into the inferior vena cava.',
      si: 'යූරියා, අතිරික්ත ලවණ හා ජලය ඉවත් කළ පෙරූ රුධිරය වෘක්කයෙන් අධර මහා ශිරාව වෙත ගෙන යයි.',
      ta: 'யூரியா, மிகை உப்புகள், நீர் நீக்கப்பட்ட சுத்தமான குருதியைக் கீழ்ப் பெருநாளத்திற்கு எடுத்துச் செல்கிறது.',
    },
    examTip: {
      en: 'O/L Comparison: Blood in the Renal Vein has MUCH LESS UREA than blood in the Renal Artery (and slightly less oxygen, since nephron cells respire).',
      si: 'විභාග ප්‍රශ්නය: වෘක්කීය ධමනියට වඩා වෘක්කීය ශිරාවේ රුධිරයේ යූරියා ප්‍රමාණය ඉතා අඩුය.',
      ta: 'தேர்வு ஒப்பீடு: சிறுநீரக நாடியை விடச் சிறுநீரக நாளத்தில் யூரியா அளவு மிகவும் குறைவு.',
    },
    pinAnchor: [0.56, 0.18, 0.14],
    zoomDistance: 1.85,
  },
  {
    id: 'renal_artery',
    section: 'kidney_ls',
    color: '#dc2626',
    name: {
      en: 'Renal Artery',
      si: 'වෘක්කීය ධමනිය',
      ta: 'சிறுநீரக நாடி',
    },
    sinhalaTerm: 'වෘක්කීය ධමනිය',
    subtitle: {
      en: 'Red vessel bringing urea-rich blood INTO the kidney',
      si: 'යූරියා බහුල රුධිරය වෘක්කය තුළට ගෙන එන රතු නාලය',
      ta: 'யூரியா மிகுந்த குருதியைச் சிறுநீரகத்துக்குள் கொண்டு வரும் சிவப்பு நாடி',
    },
    structure: {
      en: 'Thick-walled red blood vessel entering the hilum just below the renal vein and branching between the renal pyramids into the cortex.',
      si: 'වෘක්කීය ශිරාවට මඳක් පහළින් නාභියට ඇතුළු වී පිරමිඩ අතරින් බාහිකය දෙසට බෙදෙන රතු පැහැති ධමනියයි.',
      ta: 'சிறுநீரக நாளத்திற்குக் கீழே வாயிலினுள் நுழைந்து கூம்புகளுக்கு இடையே புறணிக்குப் பிரியும் தடித்த சிவப்பு நாடி.',
    },
    excretionRole: {
      en: 'Delivers oxygenated blood containing urea and metabolic waste under high pressure from the aorta to the glomeruli for ultrafiltration.',
      si: 'මහා ධමනියෙන් ලැබෙන යූරියා බහුල අධි පීඩන රුධිරය අති පෙරීම සඳහා ග්ලෝමරූලස වෙත රැගෙන එයි.',
      ta: 'பெருநாடியிலிருந்து யூரியா நிறைந்த உயர் அழுத்தக் குருதியை மீவடிகட்டலுக்காகக் குளோமருலசுகளுக்குக் கொண்டு வருகிறது.',
    },
    examTip: {
      en: 'In Fig. 6.13 notice the blue Renal Vein enters at the top of the hilum, the red Renal Artery just below it, and the Ureter exits downward.',
      si: '6.13 රූපයේ පිළිවෙළ: ඉහළින් වෘක්කීය ශිරාව (නිල්), මැදින් වෘක්කීය ධමනිය (රතු), පහළට මූත්‍ර වාහිනිය!',
      ta: 'படம் 6.13 வரிசை: மேலே சிறுநீரக நாளம் (நீலம்), நடுவில் சிறுநீரக நாடி (சிவப்பு), கீழே சிறுநீர்க் குழாய்!',
    },
    pinAnchor: [0.56, -0.1, 0.12],
    zoomDistance: 1.85,
  },
  {
    id: 'ureter',
    section: 'kidney_ls',
    color: '#d9c5b4',
    name: {
      en: 'Ureter',
      si: 'මූත්‍ර වාහිනිය',
      ta: 'சிறுநீர்க் குழாய் (Ureter)',
    },
    sinhalaTerm: 'මූත්‍ර වාහිනිය',
    subtitle: {
      en: 'Muscular tube carrying urine downward to the bladder',
      si: 'ශ්‍රෝණියේ සිට මූත්‍රාශය වෙත මූත්‍ර ගෙන යන නාලය',
      ta: 'சிறுநீரக இடுப்பிலிருந்து சிறுநீர்ப்பைக்குச் சிறுநீரைக் கொண்டு செல்லும் குழாய்',
    },
    structure: {
      en: 'A narrow pale muscular tube tapering directly from the lower end of the renal pelvis and descending out of the hilum.',
      si: 'ශ්‍රෝණියේ පහළ කෙළවරින් පටු වී නාභියෙන් පහළට විහිදෙන පේශීමය සිහින් නාලයයි.',
      ta: 'சிறுநீரக இடுப்பின் கீழ் முனையிலிருந்து குறுகி கீழ்நோக்கிச் செல்லும் தசைக் குழாய்.',
    },
    excretionRole: {
      en: 'Transports urine formed in the kidney downward by rhythmic peristaltic waves into the urinary bladder for temporary storage.',
      si: 'වෘක්කය තුළ සෑදුණු මූත්‍ර ක්‍රමාකුංචන තරංග මගින් පහළ මූත්‍රාශය වෙත ප්‍රවාහනය කරයි.',
      ta: 'சிறுநீரகத்தில் உருவான சிறுநீரை அலையியக்கம் மூலம் கீழே உள்ள சிறுநீர்ப்பைக்குக் கொண்டு செல்கிறது.',
    },
    examTip: {
      en: 'Path of urine leaving the kidney: Collecting Duct -> Renal Pyramid Papilla -> Renal Pelvis -> Ureter -> Bladder -> Urethra.',
      si: 'මූත්‍ර ගමන් මාර්ගය: එකතු කිරීමේ නාලය -> පිරමිඩ තුඩ -> ශ්‍රෝණිය -> මූත්‍ර වාහිනිය -> මූත්‍රාශය -> මූත්‍ර මාර්ගය.',
      ta: 'சிறுநீர்ப் பாதை: சேகரிப்புக் குழாய் -> கூம்பு முனை -> இடுப்பு -> சிறுநீர்க் குழாய் -> சிறுநீர்ப்பை -> சிறுநீர்த்தாரை.',
    },
    pinAnchor: [0.39, -0.82, 0.08],
    zoomDistance: 1.9,
  },

  // ================= SECTION 2: FIGURE 6.14 ARRANGEMENT OF NEPHRONS INSIDE THE KIDNEY =================
  {
    id: 'cortex_zone',
    section: 'nephron_wedge',
    color: '#eeb6a9',
    name: {
      en: 'Cortex (Outer Kidney Layer)',
      si: 'බාහිකය',
      ta: 'புறணி (Cortex)',
    },
    sinhalaTerm: 'බාහිකය',
    subtitle: {
      en: 'Upper layer holding Bowman’s capsules, glomeruli & convoluted tubules',
      si: 'වෘක්කාණුවල බෝමන් කෝෂ හා වක්‍ර නාලිකා පිහිටි පිටත කලාපය',
      ta: 'நெப்ரோன்களின் போமனின் கொள்கலங்கள் & சுருண்ட குழாய்கள் உள்ள மேல் அடுக்கு',
    },
    structure: {
      en: 'The lighter pink-peach outer band of the kidney lobe wedge directly above the darker medulla, bordered at its base by arcuate blood vessels.',
      si: 'තද රතු මජ්ජාවට ඉහළින් පිහිටි ලා රෝස පැහැති පිටත ස්තරයයි.',
      ta: 'அடர் சிவப்பு மையவிழையத்திற்கு மேலே அமைந்த வெளிர் இளஞ்சிவப்பு வெளிப்படை.',
    },
    excretionRole: {
      en: 'Every nephron begins here: Bowman’s capsules and coiled proximal/distal convoluted tubules sit inside the cortex, where ultrafiltration occurs.',
      si: 'සෑම වෘක්කාණුවක්ම ආරම්භ වන්නේ බාහිකය තුළයි; අති පෙරීම සහ ප්‍රධාන ප්‍රතිශෝෂණය මෙහි සිදුවේ.',
      ta: 'ஒவ்வொரு நெப்ரோனும் இங்குதான் தொடங்குகிறது; மீவடிகட்டலும் ஆரம்ப மீளுறிஞ்சலும் இங்கு நிகழ்கின்றன.',
    },
    examTip: {
      en: 'Fig. 6.14 Top Label: බාහිකය (Cortex). Remember: Bowman’s capsules and convoluted tubules are ALWAYS in the cortex!',
      si: '6.14 රූපයේ ඉහළ ලේබලය: බාහිකය. බෝමන් කෝෂ සහ වක්‍ර නාලිකා සැමවිටම බාහිකයේ පිහිටයි!',
      ta: 'படம் 6.14 மேல் பெயரிடல்: புறணி. போமனின் கொள்கலங்களும் சுருண்ட குழாய்களும் எப்போதும் புறணியிலேயே இருக்கும்!',
    },
    pinAnchor: [0.82, 0.72, 0.08],
    zoomDistance: 2.1,
  },
  {
    id: 'nephron_corpuscle',
    section: 'nephron_wedge',
    color: '#ef4444',
    name: {
      en: 'Nephrons — Bowman’s Capsule & Glomerulus',
      si: 'වෘක්කාණු (බෝමන් කෝෂය හා ග්ලෝමරූලසය)',
      ta: 'நெப்ரோன்கள் (போமனின் கொள்கலம் & குளோமருலசு)',
    },
    sinhalaTerm: 'වෘක්කාණු — මැල්පීජියන් දේහිකාව',
    subtitle: {
      en: 'Cup-shaped capsule enclosing the high-pressure capillary knot',
      si: 'අති පෙරීම සිදුවන කෝප්ප හැඩැති බෝමන් කෝෂය හා කේශනාලිකා ගුලිය',
      ta: 'மீவடிகட்டல் நிகழும் கிண்ண வடிவக் கொள்கலமும் குருதி முடிச்சும்',
    },
    structure: {
      en: 'A double-walled cup (Bowman’s capsule) in the cortex cradling a dense knot of blood capillaries called the glomerulus, supplied by a wider afferent arteriole.',
      si: 'බාහිකයේ පිහිටි, ග්ලෝමරූලසය නම් රුධිර කේශනාලිකා ජාලය වට කරගත් කෝප්ප හැඩැති බෝමන් කෝෂයයි.',
      ta: 'புறணியில் அமைந்துள்ள குளோமருலசு எனும் குருதி மயிர்த்துளை முடிச்சைச் சூழ்ந்துள்ள கிண்ண வடிவ போமனின் கொள்கலம்.',
    },
    excretionRole: {
      en: 'High pressure in the glomerulus forces water, urea, glucose, amino acids, and salts across the thin walls into Bowman’s capsule (Ultrafiltration). Large proteins and blood cells stay behind.',
      si: 'ග්ලෝමරූලසයේ අධි පීඩනය නිසා ජලය, යූරියා, ග්ලූකෝස් හා ලවණ බෝමන් කෝෂයට පෙරේ (අති පෙරීම). රුධිර සෛල හා විශාල ප්‍රෝටීන පෙරෙන්නේ නැත.',
      ta: 'குளோமருலசின் உயர் அழுத்தத்தால் நீர், யூரியா, குளுக்கோசு, உப்புகள் போமனின் கொள்கலத்தினுள் வடிகட்டப்படுகின்றன (மீவடிகட்டல்). புரதங்களும் இரத்தக் கலங்களும் தங்குவதில்லை.',
    },
    examTip: {
      en: 'Key O/L Concept: Afferent arteriole is WIDER than efferent arteriole -> creates high filtration pressure inside the glomerulus!',
      si: 'O/L විභාග රහස: අභිවාහී ධමනිකාව අපවාහී ධමනිකාවට වඩා පළල් වීම නිසා ග්ලෝමරූලසය තුළ අධි පීඩනයක් ඇති වේ!',
      ta: 'O/L முக்கிய குறிப்பு: உட்செல்லும் நுண்நாடி வெளிச்செல்லும் நுண்நாடியை விட அகலமானது -> குளோமருலசில் உயர் வடிகட்டல் அழுத்தம் உருவாகிறது!',
    },
    pinAnchor: [0.29, 0.74, 0.16],
    zoomDistance: 1.55,
  },
  {
    id: 'nephron_tubule',
    section: 'nephron_wedge',
    color: '#f1d39a',
    name: {
      en: 'Nephrons — Renal Tubule & Loop of Henle',
      si: 'වෘක්කාණු (නාලිකාව සහ හෙන්ලේ පුඩුව)',
      ta: 'நெப்ரோன்கள் (நுண்குழாய் & ஹென்லே வளைவு)',
    },
    sinhalaTerm: 'වෘක්කාණු',
    subtitle: {
      en: 'Coiled cortex tubules + U-shaped Loop of Henle dipping into medulla',
      si: 'බාහිකයේ වක්‍ර නාලිකා සහ මජ්ජාවට බසින U-හැඩැති හෙන්ලේ පුඩුව',
      ta: 'புறணியின் சுருண்ட குழாய்கள் + மையவிழையத்துள் இறங்கும் U-வடிவ ஹென்லே வளைவு',
    },
    structure: {
      en: 'The long continuous tubule emerging from Bowman’s capsule: Proximal Convoluted Tubule (cortex) -> U-shaped Loop of Henle dipping deep into the medulla -> Distal Convoluted Tubule (cortex).',
      si: 'බෝමන් කෝෂයෙන් පිටවන දිගු නාලිකාව: ආසන්න වක්‍ර නාලිකාව (බාහිකය) -> මජ්ජාවට බසින U-හැඩැති හෙන්ලේ පුඩුව -> දූරස්ථ වක්‍ර නාලිකාව (බාහිකය).',
      ta: 'போமனின் கொள்கலத்திலிருந்து தொடங்கும் நீண்ட குழாய்: அண்மைச் சுருண்ட குழாய் (புறணி) -> மையவிழையத்துள் இறங்கும் ஹென்லே வளைவு -> சேய்மைச் சுருண்ட குழாய் (புறணி).',
    },
    excretionRole: {
      en: 'Performs Selective Reabsorption: all glucose, amino acids, useful salts, and ~99% of filtered water are absorbed back into surrounding blood capillaries, leaving concentrated urine.',
      si: 'වරණීය ප්‍රතිශෝෂණය සිදු කරයි: සියලුම ග්ලූකෝස්, ඇමයිනෝ අම්ල, ප්‍රයෝජනවත් ලවණ සහ ජලයෙන් වැඩි කොටස නැවත රුධිරයට උරා ගනී.',
      ta: 'தெரிவுசெய் மீளுறிஞ்சல்: அனைத்துக் குளுக்கோசு, அமினோ அமிலங்கள், தேவையான உப்புகள், பெரும்பாலான நீர் மீண்டும் குருதிக்குள் உறிஞ்சப்படுகின்றன.',
    },
    examTip: {
      en: 'In Fig. 6.14, see how the Loop of Henle dips straight down from the pale cortex into the dark medulla and loops back up — that U-loop concentrates urine!',
      si: '6.14 රූපයේ හෙන්ලේ පුඩුව ලා බාහිකයේ සිට තද මජ්ජාව තුළට බැස ආපසු ඉහළ යන ආකාරය පැහැදිලිව බලන්න!',
      ta: 'படம் 6.14 இல் ஹென்லே வளைவு புறணியிலிருந்து மையவிழையத்திற்குள் இறங்கி மீண்டும் மேலேறுவதைக் காண்க!',
    },
    pinAnchor: [0.5, 0.22, 0.14],
    zoomDistance: 1.85,
  },
  {
    id: 'medulla_zone',
    section: 'nephron_wedge',
    color: '#9c4c47',
    name: {
      en: 'Medulla (Renal Pyramid Region)',
      si: 'මජ්ජාව',
      ta: 'மையவிழையம் (Medulla)',
    },
    sinhalaTerm: 'මජ්ජාව',
    subtitle: {
      en: 'Deep inner zone housing Loops of Henle & collecting ducts',
      si: 'හෙන්ලේ පුඩු සහ එකතු කිරීමේ නාල පිහිටි ඇතුළත කලාපය',
      ta: 'ஹென்லே வளைவுகளும் சேகரிப்புக் குழாய்களும் உள்ள உட்பகுதி',
    },
    structure: {
      en: 'The darker reddish-brown inner cone of the renal pyramid lying beneath the cortex, ending below at the rounded renal papilla inside the calyx cup.',
      si: 'බාහිකයට යටින් පිහිටි තද රතු-දුඹුරු පැහැති කේතු ආකාර මජ්ජා කලාපයයි; පහළින් පුනීල කුහරයකට විවෘත වේ.',
      ta: 'புறணிக்குக் கீழே உள்ள அடர் செம்பழுப்புக் கூம்புப் பகுதி; கீழே சிறுநீரகக் காப்பினுள் முடிகிறது.',
    },
    excretionRole: {
      en: 'Provides the high-salt concentration environment needed by the Loops of Henle and collecting ducts to reabsorb water and produce concentrated urine.',
      si: 'හෙන්ලේ පුඩු හා එකතු කිරීමේ නාල මගින් ජලය ප්‍රතිශෝෂණය කර සාන්ද්‍ර මූත්‍ර සෑදීමට අවශ්‍ය පරිසරය සපයයි.',
      ta: 'ஹென்லே வளைவுகளும் சேகரிப்புக் குழாய்களும் நீரை மீளுறிஞ்சிச் செறிவான சிறுநீரை உருவாக்க உதவும் சூழலைத் தருகிறது.',
    },
    examTip: {
      en: 'Fig. 6.14 Bottom Right Label: මජ්ජාව (Medulla). Remember: Each kidney contains ~1 million nephrons spanning both Cortex and Medulla!',
      si: '6.14 රූපයේ පහළ දකුණු ලේබලය: මජ්ජාව. එක් වෘක්කයක බාහිකය හා මජ්ජාව පුරා විහිදුණු වෘක්කාණු මිලියනයක් පමණ ඇත!',
      ta: 'படம் 6.14 கீழ் வலது பெயரிடல்: மையவிழையம். ஒவ்வொரு சிறுநீரகத்திலும் சுமார் 1 மில்லியன் நெப்ரோன்கள் உள்ளன!',
    },
    pinAnchor: [0.58, -0.14, 0.08],
    zoomDistance: 2.1,
  },
  {
    id: 'collecting_duct',
    section: 'nephron_wedge',
    color: '#e5c589',
    name: {
      en: 'Collecting Duct & Calyx (Pelvis Opening)',
      si: 'එකතු කිරීමේ නාලය හා ශ්‍රෝණි විවරය',
      ta: 'சேகரிப்புக் குழாய் & இடுப்புத் திறப்பு',
    },
    sinhalaTerm: 'එකතු කිරීමේ නාලය',
    subtitle: {
      en: 'Receives urine from several nephrons and drains into the renal pelvis',
      si: 'වෘක්කාණු කිහිපයකින් මූත්‍ර ලබාගෙන පිරමිඩ තුඩ හරහා ශ්‍රෝණියට මුදා හරියි',
      ta: 'பல நெப்ரோன்களிலிருந்து சிறுநீரைப் பெற்று இடுப்பில் வடிக்கிறது',
    },
    structure: {
      en: 'A straight vertical duct descending through the cortex and medulla to open at the tip (papilla) of the renal pyramid into the pale calyx cup.',
      si: 'බාහිකයේ සිට මජ්ජාව හරහා සෘජුව පහළට ගොස් පිරමිඩ තුඩෙන් ශ්‍රෝණියේ කුහරයට විවෘත වන නාලයයි.',
      ta: 'புறணியிலிருந்து மையவிழையம் வழியே நேராகக் கீழிறங்கி கூம்பு நுனியில் சிறுநீரகக் காப்பில் திறக்கும் குழாய்.',
    },
    excretionRole: {
      en: 'Collects final urine from multiple distal convoluted tubules, performs final water reabsorption under ADH control, and empties urine into the renal pelvis.',
      si: 'වෘක්කාණු කිහිපයකින් මූත්‍ර එක්රැස් කර අවසන් ජල ප්‍රතිශෝෂණයෙන් පසු ශ්‍රෝණියට වැගිරේ.',
      ta: 'பல நெப்ரோன்களிலிருந்து சிறுநீரைச் சேகரித்து இறுதி நீர் மீளுறிஞ்சலுக்குப் பின் சிறுநீரக இடுப்பில் வெளியேற்றுகிறது.',
    },
    examTip: {
      en: 'Notice at the bottom of Fig. 6.14 how collecting ducts open cleanly through the pyramid tip into the pale U-shaped pelvis cup leading to the ureter!',
      si: '6.14 රූපයේ පහළින් එකතු කිරීමේ නාල පිරමිඩ තුඩ හරහා ශ්‍රෝණියේ පුනීල කුහරයට විවෘත වන ආකාරය බලන්න!',
      ta: 'படம் 6.14 இன் அடிப்பகுதியில் சேகரிப்புக் குழாய்கள் கூம்பு நுனி வழியே இடுப்புக் காப்பில் திறப்பதைப் பாருங்கள்!',
    },
    pinAnchor: [-0.44, -0.25, 0.14],
    zoomDistance: 1.9,
  },
  {
    id: 'nephron_vessels',
    section: 'nephron_wedge',
    color: '#2563eb',
    name: {
      en: 'Renal Blood Vessels (Arcuate & Glomerular)',
      si: 'වෘක්කීය රුධිර නාල (ධමනි හා ශිරා ශාඛා)',
      ta: 'சிறுநீரகக் குருதிக்குழாய்கள்',
    },
    sinhalaTerm: 'වෘක්කීය රුධිර නාල',
    subtitle: {
      en: 'Red arteries & blue veins arching along the cortex-medulla boundary',
      si: 'බාහිකය හා මජ්ජාව අතර සීමාවේ වක්‍ර වී ග්ලෝමරූලස සපයන රුධිර නාල',
      ta: 'புறணி-மையவிழைய எல்லையில் வளைந்து குளோமருலசுகளுக்கு இரத்தம் வழங்கும் குழாய்கள்',
    },
    structure: {
      en: 'Paired red arterial and blue venous trunks running between cortex and medulla (arcuate vessels), sending vertical branches up into the cortex to supply every glomerulus.',
      si: 'බාහිකය හා මජ්ජාව අතර මායිම දිගේ විහිදෙන රතු (ධමනි) සහ නිල් (ශිරා) රුධිර නාල පද්ධතියයි.',
      ta: 'புறணிக்கும் மையவிழையத்திற்கும் இடையில் செல்லும் சிவப்பு (நாடி) மற்றும் நீல (நாளம்) குருதிக்குழாய்கள்.',
    },
    excretionRole: {
      en: 'Bring urea-rich blood from the renal artery to each glomerulus for filtration, then reabsorb useful nutrients/water and return clean blood to the renal vein.',
      si: 'පෙරීම සඳහා යූරියා බහුල රුධිරය ග්ලෝමරූලස වෙත ගෙන එන අතර, ප්‍රතිශෝෂණය වන පෝෂක හා ජලය ආපසු රුධිර ධාරාවට ලබා ගනී.',
      ta: 'வடிகட்டலுக்காக யூரியா நிறைந்த குருதியைக் குளோமருலசுக்குக் கொண்டுவந்து, மீளுறிஞ்சப்பட்ட பொருட்களுடன் சுத்தமான குருதியைத் திருப்புகின்றன.',
    },
    examTip: {
      en: 'Drag "Explode Layers" in the Tools menu to peel the nephrons and blood vessels cleanly away from the cortex and medulla blocks!',
      si: 'වම්පස මෙවලම් මෙනුවේ "Explode Layers" ඇදීමෙන් රුධිර නාල හා වෘක්කාණු බාහිකයෙන් වෙන් කර බලන්න!',
      ta: 'கருவி மெனுவில் "Explode Layers" சறுக்கியை இழுத்து நெப்ரோன்களையும் குருதிக்குழாய்களையும் பிரித்துப் பாருங்கள்!',
    },
    pinAnchor: [0.0, 0.4, 0.14],
    zoomDistance: 1.95,
  },

  // ================= SECTION 3: FIGURE 6.15 DETAILED NEPHRON & GLOMERULAR FILTRATION =================
  {
    id: 'fig15_renal_artery',
    section: 'nephron_detail',
    color: '#dc2626',
    name: {
      en: 'Renal Artery Branch',
      si: 'වෘක්කීය ධමනිය',
      ta: 'சிறுநீரக நாடி',
    },
    sinhalaTerm: 'වෘක්කීය ධමනිය',
    subtitle: {
      en: 'High-pressure arterial blood supply carrying urea to the nephron',
      si: 'යූරියා බහුල අධි පීඩන රුධිරය වෘක්කාණුව වෙත ගෙන එන ධමනිය',
      ta: 'நெப்ரோனுக்கு யூரியா நிறைந்த உயர் அழுத்தக் குருதியைக் கொண்டு வரும் நாடி',
    },
    structure: {
      en: 'Branch of the renal artery entering the cortex region and giving rise to the wider afferent arteriole feeding each nephron.',
      si: 'වෘක්කීය ධමනියෙන් බෙදී බාහිකය තුළට පැමිණ අභිවාහී ධමනිකාව හරහා වෘක්කාණුවට රුධිරය සපයන ශාඛාවයි.',
      ta: 'சிறுநீரக நாடியிலிருந்து பிரிந்து புறணிக்குள் சென்று உட்செல்லும் நுண்நாடி வழியே நெப்ரோனுக்குக் குருதி வழங்கும் கிளை.',
    },
    excretionRole: {
      en: 'Delivers oxygenated blood containing metabolic waste (urea), excess water, salts, glucose, and amino acids at high arterial pressure.',
      si: 'යූරියා, අතිරික්ත ජලය, ලවණ, ග්ලූකෝස් හා ඇමයිනෝ අම්ල රැගත් රුධිරය අධි පීඩනයෙන් ගෙන එයි.',
      ta: 'யூரியா, மிகை நீர், உப்புகள், குளுக்கோசு, அமினோ அமிலங்கள் கொண்ட குருதியை உயர் அழுத்தத்தில் கொண்டு வருகிறது.',
    },
    examTip: {
      en: 'Blood entering via the Renal Artery has the HIGHEST concentration of urea before entering the nephron.',
      si: 'වෘක්කීය ධමනිය තුළ රුධිරයේ යූරියා සාන්ද්‍රණය ඉහළම අගයක පවතී.',
      ta: 'சிறுநீரக நாடி வழியே நுழையும் குருதியில் யூரியா செறிவு மிக அதிகமாக இருக்கும்.',
    },
    pinAnchor: [-1.06, 0.14, 0.08],
    zoomDistance: 1.75,
  },
  {
    id: 'fig15_afferent',
    section: 'nephron_detail',
    color: '#ef4444',
    name: {
      en: 'Afferent Arteriole',
      si: 'අභිවාහී ධමනිකාව',
      ta: 'உட்செல்லும் நுண்நாடி (Afferent)',
    },
    sinhalaTerm: 'අභිවාහී ධමනිකාව',
    subtitle: {
      en: 'Noticeably WIDER arteriole bringing blood INTO the glomerulus',
      si: 'ගුච්ඡිකාව තුළට රුධිරය ගෙන එන පළල් ධමනිකාව',
      ta: 'குளோமருலசுக்குள் குருதியைக் கொண்டு வரும் அகன்ற நுண்நாடி',
    },
    structure: {
      en: 'A short arteriole with a significantly wider lumen leading directly from the renal artery branch into the glomerulus.',
      si: 'වෘක්කීය ධමනියේ සිට ගුච්ඡිකාව තුළට රුධිරය රැගෙන එන, අපවාහී ධමනිකාවට වඩා විෂ්කම්භයෙන් වැඩි නාලිකාවයි.',
      ta: 'சிறுநீரக நாடியிலிருந்து நேரடியாகக் குளோமருலசுக்குள் குருதியை எடுத்துச் செல்லும், வெளிச்செல்லும் நுண்நாடியை விட அகலமான நுண்நாடி.',
    },
    excretionRole: {
      en: 'Allows a large volume of blood to rush into the glomerulus rapidly; paired with the narrower exit vessel, this builds strong hydrostatic pressure for ultrafiltration.',
      si: 'අභිවාහී ධමනිකාවේ විෂ්කම්භය අපවාහී ධමනිකාවට වඩා වැඩි වීම නිසා ගුච්ඡිකාව තුළ අධි පීඩනයක් ගොඩනැගේ.',
      ta: 'அதிகளவு குருதி விரைவாக உள்நுழைய உதவுகிறது; ஒடுக்கமான வெளிச்செல்லும் குழாயுடன் சேர்ந்து மீவடிகட்டலுக்கான உயர் அழுத்தத்தை உருவாக்குகிறது.',
    },
    examTip: {
      en: 'Classic O/L Question: Why does high pressure build up in the glomerulus? Because the AFFERENT arteriole is WIDER in diameter than the EFFERENT arteriole!',
      si: 'අනිවාර්ය O/L ප්‍රශ්නය: ගුච්ඡිකාව තුළ අධි පීඩනයක් ඇති වීමට හේතුව — අභිවාහී ධමනිකාවේ විෂ්කම්භය අපවාහී ධමනිකාවට වඩා වැඩි වීමයි!',
      ta: 'முக்கிய O/L கேள்வி: குளோமருலசில் உயர் அழுத்தம் ஏற்படக் காரணம் — உட்செல்லும் நுண்நாடி வெளிச்செல்லும் நுண்நாடியை விட அகலமானது!',
    },
    pinAnchor: [-0.74, 0.86, 0.08],
    zoomDistance: 1.55,
  },
  {
    id: 'fig15_glomerulus',
    section: 'nephron_detail',
    color: '#b91c1c',
    name: {
      en: 'Glomerulus',
      si: 'ගුච්ඡිකාව',
      ta: 'குளோமருலசு (Glomerulus)',
    },
    sinhalaTerm: 'ගුච්ඡිකාව',
    subtitle: {
      en: 'High-pressure coiled capillary knot inside Bowman’s capsule',
      si: 'බෝමන් ප්‍රාවරය තුළ පිහිටි අධි පීඩන රුධිර කේශනාලිකා ගුලිය',
      ta: 'போமனின் உறைக்குள் அமைந்த உயர் அழுத்தக் குருதி மயிர்த்துளை முடிச்சு',
    },
    structure: {
      en: 'A tightly knotted tuft of porous, single-cell-thick blood capillaries nestled inside the cup of Bowman’s capsule.',
      si: 'බෝමන් ප්‍රාවරය නමැති කෝප්පය ඇතුළත දඟර ගැසී පිහිටි සියුම් රුධිර කේශනාලිකා ගුලියයි.',
      ta: 'போமனின் உறை எனும் கிண்ணத்திற்குள் சுருண்டு அமைந்துள்ள நுண்ணிய குருதி மயிர்த்துளைக்குழாய்த் தொகுதி.',
    },
    excretionRole: {
      en: 'Site of Ultrafiltration: high blood pressure squeezes water, urea, glucose, amino acids, vitamins, and mineral ions out of the blood into Bowman’s capsule as glomerular filtrate.',
      si: 'අති පෙරීම සිදුවන ස්ථානයයි: අධි පීඩනය නිසා ජලය, යූරියා, ග්ලූකෝස්, ඇමයිනෝ අම්ල හා ලවණ ගුච්ඡිකාවෙන් බෝමන් ප්‍රාවරයට පෙරේ.',
      ta: 'மீவடிகட்டல் நிகழும் இடம்: உயர் அழுத்தத்தால் நீர், யூரியா, குளுக்கோசு, அமினோ அமிலங்கள், உப்புகள் போமனின் உறைக்குள் வடிகட்டப்படுகின்றன.',
    },
    examTip: {
      en: 'What stays inside the glomerulus (NOT filtered)? Red blood cells, white blood cells, platelets, and large plasma proteins — they are too large to pass through!',
      si: 'ගුච්ඡිකාවෙන් පෙරී නොයන දෑ: රුධිර සෛල (RBC, WBC) සහ විශාල ප්ලාස්මා ප්‍රෝටීන — මේවා ප්‍රමාණයෙන් විශාල නිසා රුධිරයේම රැඳේ!',
      ta: 'வடிகட்டப்படாதவை: இரத்தக் கலங்களும் பெரிய பிளாஸ்மா புரதங்களும் — அளவில் பெரியவை என்பதால் குருதியிலேயே தங்குகின்றன!',
    },
    pinAnchor: [-0.34, 0.71, 0.14],
    zoomDistance: 1.25,
  },
  {
    id: 'fig15_bowman',
    section: 'nephron_detail',
    color: '#93c5fd',
    name: {
      en: 'Bowman’s Capsule',
      si: 'බෝමන් ප්‍රාවරය',
      ta: 'போமனின் உறை (Bowman’s Capsule)',
    },
    sinhalaTerm: 'බෝමන් ප්‍රාවරය',
    subtitle: {
      en: 'Cup-shaped funnel receiving glomerular filtrate',
      si: 'ගුච්ඡිකාවෙන් පෙරෙන ගුච්ඡිකා පෙරණය එකතු කරන කෝප්පය',
      ta: 'குளோமருலசு வடிதிரவத்தைப் பெறும் கிண்ண வடிவ உறை',
    },
    structure: {
      en: 'The blind, expanded cup-shaped beginning of the nephron tubule enclosing the glomerulus (cut open in 3D cutaway mode to reveal the glomerulus inside).',
      si: 'ගුච්ඡිකාව වට කරගනිමින් වෘක්කාණුව ආරම්භ වන ද්වි-බිත්ති කෝප්ප හැඩැති කොටසයි.',
      ta: 'குளோமருலசைச் சூழ்ந்து நெப்ரோன் ஆரம்பிக்கும் இரட்டைச் சுவர் கிண்ண வடிவப் பகுதி.',
    },
    excretionRole: {
      en: 'Collects the glomerular filtrate (water + urea + glucose + amino acids + salts) forced out of the glomerulus and funnels it into the proximal convoluted tubule.',
      si: 'ගුච්ඡිකාවෙන් පෙරෙන ගුච්ඡිකා පෙරණය එකතු කර අවිදුර සංවලිත නාලිකාව තුළට යොමු කරයි.',
      ta: 'குளோமருலசிலிருந்து வடிகட்டப்படும் வடிதிரவத்தைச் சேகரித்து அண்மைச் சுருண்ட குழாயினுள் செலுத்துகிறது.',
    },
    examTip: {
      en: 'Caption of Fig. 6.15: "ගුච්ඡිකා පෙරණය ප්‍රාවරයට එක්වීම" — Glomerular filtration into Bowman’s capsule (Ultrafiltration).',
      si: '6.15 රූපයේ මාතෘකාව: "ගුච්ඡිකා පෙරණය ප්‍රාවරයට එක්වීම" — මෙම ක්‍රියාවලිය "අති පෙරීම" (Ultrafiltration) නම් වේ.',
      ta: 'படம் 6.15 தலைப்பு: குளோமருலசு வடிதிரவம் போமனின் உறையில் சேர்தல் (மீவடிகட்டல்).',
    },
    pinAnchor: [-0.52, 0.56, 0.14],
    zoomDistance: 1.35,
  },
  {
    id: 'fig15_efferent',
    section: 'nephron_detail',
    color: '#f87171',
    name: {
      en: 'Efferent Arteriole',
      si: 'අපවාහී ධමනිකාව',
      ta: 'வெளிச்செல்லும் நுண்நாடி (Efferent)',
    },
    sinhalaTerm: 'අපවාහී ධමනිකාව',
    subtitle: {
      en: 'Noticeably NARROWER arteriole exiting the glomerulus',
      si: 'ගුච්ඡිකාවෙන් පිටතට රුධිරය ගෙන යන පටු ධමනිකාව',
      ta: 'குளோமருலசிலிருந்து வெளியேறும் ஒடுக்கமான நுண்நாடி',
    },
    structure: {
      en: 'A narrower arteriole leaving the glomerulus and branching downward into the dense peritubular capillary network wrapping the nephron tubules.',
      si: 'අභිවාහී ධමනිකාවට වඩා විෂ්කම්භයෙන් අඩු, ගුච්ඡිකාවෙන් පිටතට පැමිණ කේශනාලිකා ජාලය සාදන නාලිකාවයි.',
      ta: 'உட்செல்லும் நுண்நாடியை விடச் சிறிய விட்டமுடைய, குளோமருலசிலிருந்து வெளியேறி மயிர்த்துளை வலையாகப் பிரியும் குழாய்.',
    },
    excretionRole: {
      en: 'Its narrower diameter restricts outflow just enough to sustain high glomerular filtration pressure, then carries blood cells, proteins, and remaining plasma to reabsorb useful molecules.',
      si: 'පටු වීම නිසා ගුච්ඡිකාවේ පීඩනය රඳවා තබා ගන්නා අතර ඉතිරි රුධිරය කේශනාලිකා ජාලය වෙත ගෙන යයි.',
      ta: 'குறுகிய விட்டத்தால் குளோமருலசு அழுத்தத்தை நிலைநிறுத்தி, எஞ்சிய குருதியை மீளுறிஞ்சலுக்காக மயிர்த்துளை வலைக்குக் கொண்டு செல்கிறது.',
    },
    examTip: {
      en: 'Compare the two vessels in the 3D view right above Bowman’s capsule: Afferent (left) is THICK, Efferent (right) is THIN!',
      si: '3D රූපයේ බෝමන් ප්‍රාවරයට ඉහළින් ඇති නාල දෙක සසඳන්න: අභිවාහී (වම) පළල්, අපවාහී (දකුණ) පටු!',
      ta: '3D காட்சியில் போமனின் உறைக்கு மேலே ஒப்பிடுக: உட்செல்லும் நுண்நாடி (இடது) தடித்தது, வெளிச்செல்லும் நுண்நாடி (வலது) மெல்லியது!',
    },
    pinAnchor: [-0.05, 0.96, 0.08],
    zoomDistance: 1.55,
  },
  {
    id: 'fig15_pct',
    section: 'nephron_detail',
    color: '#eba08d',
    name: {
      en: 'Proximal Convoluted Tubule (PCT)',
      si: 'අවිදුර සංවලිත නාලිකාව',
      ta: 'அண்மைச் சுருண்ட நுண்குழாய் (PCT)',
    },
    sinhalaTerm: 'අවිදුර සංවලිත නාලිකාව',
    subtitle: {
      en: 'First coiled tubule — main site of selective reabsorption',
      si: 'වරණීය ප්‍රතිශෝෂණය ප්‍රධාන වශයෙන් සිදුවන පළමු වක්‍ර නාලිකාව',
      ta: 'தெரிவுசெய் மீளுறிஞ்சல் முதன்மையாக நிகழும் முதல் சுருண்ட குழாய்',
    },
    structure: {
      en: 'The highly coiled segment of the renal tubule directly connected to the neck of Bowman’s capsule in the cortex.',
      si: 'බෝමන් ප්‍රාවරයේ බෙල්ලෙන් ආරම්භ වී බාහිකය තුළ දඟර ගැසී ඇති නාලිකා කොටසයි.',
      ta: 'போமனின் உறையின் கழுத்திலிருந்து தொடங்கி புறணியில் சுருண்டு அமைந்த நுண்குழாய் பகுதி.',
    },
    excretionRole: {
      en: 'Reabsorbs 100% of glucose and amino acids, plus most useful mineral ions and water, back into the surrounding blood capillary network (Selective Reabsorption).',
      si: 'ග්ලූකෝස් හා ඇමයිනෝ අම්ල 100%ක්ම ද, අවශ්‍ය ලවණ හා ජලයෙන් වැඩි කොටසක් ද නැවත රුධිර කේශනාලිකාවලට උරා ගනී.',
      ta: 'குளுக்கோசு, அமினோ அமிலங்கள் 100% உம், தேவையான உப்புகளும் நீரின் பெரும்பகுதியும் மீண்டும் குருதிக்கு உறிஞ்சப்படுகின்றன.',
    },
    examTip: {
      en: 'Remember the two key Sinhala names: Near Bowman’s capsule = අවිදුර (Proximal); Far/near collecting duct = විදුර (Distal)!',
      si: 'නම් දෙක පටලවා නොගන්න: ප්‍රාවරය ළඟ = අවිදුර සංවලිත නාලිකාව; සංග්‍රාහක නාලිකාව ළඟ = විදුර සංවලිත නාලිකාව!',
      ta: 'நினைவில் கொள்க: போமனின் உறைக்கு அருகே = அண்மைச் சுருண்ட குழாய்; சேகரிப்புக் குழாய்க்கு அருகே = சேய்மைச் சுருண்ட குழாய்!',
    },
    pinAnchor: [-0.26, 0.28, 0.08],
    zoomDistance: 1.45,
  },
  {
    id: 'fig15_capillaries',
    section: 'nephron_detail',
    color: '#9b4f85',
    name: {
      en: 'Capillary Network (Peritubular & Vasa Recta)',
      si: 'කේශනාලිකා ජාලය',
      ta: 'மயிர்த்துளைக்குழாய் வலைப்பின்னல்',
    },
    sinhalaTerm: 'කේශනාලිකා ජාලය',
    subtitle: {
      en: 'Dense capillary mesh hugging tubules to reabsorb useful substances',
      si: 'ප්‍රතිශෝෂණය වන පෝෂක හා ජලය ලබා ගැනීමට නාලිකාව වටා එතී ඇති රුධිර දැල',
      ta: 'மீளுறிஞ்சப்படும் பொருட்களைப் பெற குழாய்களைச் சூழ்ந்துள்ள குருதி வலை',
    },
    structure: {
      en: 'Branching network of thin-walled blood capillaries formed by the efferent arteriole, weaving closely around the convoluted tubules and Loop of Henle before uniting into the renal vein.',
      si: 'අපවාහී ධමනිකාවෙන් බෙදී ගොස් සංවලිත නාලිකා හා හෙන්ලේ පුඩුව වටා දැලක් සේ එතී වෘක්කීය ශිරාවට එක් වන රුධිර නාල ජාලයයි.',
      ta: 'வெளிச்செல்லும் நுண்நாடியிலிருந்து பிரிந்து சுருண்ட குழாய்களையும் ஹென்லே வளைவையும் வலைபோல் சூழ்ந்து சிறுநீரக நாளத்தில் இணையும் குழாய் வலை.',
    },
    excretionRole: {
      en: 'Receives all reabsorbed glucose, amino acids, mineral salts, and water from the nephron tubule so these vital nutrients stay in the bloodstream.',
      si: 'වෘක්කාණු නාලිකාවෙන් වරණීයව ප්‍රතිශෝෂණය කරන ග්ලූකෝස්, ඇමයිනෝ අම්ල, ලවණ හා ජලය නැවත රුධිරයට එකතු කර ගනී.',
      ta: 'நெப்ரோன் குழாயிலிருந்து மீளுறிஞ்சப்படும் குளுக்கோசு, அமினோ அமிலங்கள், உப்புகள் மற்றும் நீரை மீண்டும் குருதியில் சேர்க்கிறது.',
    },
    examTip: {
      en: 'Use the "Explode Layers" slider in Tools to pull the Capillary Network gently forward and inspect the Loop of Henle & tubules cleanly behind it!',
      si: 'මෙවලම් මෙනුවේ "Explode Layers" ඇදීමෙන් කේශනාලිකා ජාලය ඉදිරියට වෙන් කර හෙන්ලේ පුඩුව පැහැදිලිව බලන්න!',
      ta: '"Explode Layers" சறுக்கியை இழுத்து மயிர்த்துளை வலையை முன்னால் பிரித்து ஹென்லே வளைவைத் தெளிவாகப் பாருங்கள்!',
    },
    pinAnchor: [0.16, 0.14, 0.14],
    zoomDistance: 1.75,
  },
  {
    id: 'fig15_descending',
    section: 'nephron_detail',
    color: '#e58e7c',
    name: {
      en: 'Descending Limb of Loop of Henle',
      si: 'අවරෝහණ බාහුව',
      ta: 'இறங்கும் புயம் (Descending Limb)',
    },
    sinhalaTerm: 'අවරෝහණ බාහුව',
    subtitle: {
      en: 'Downward limb carrying filtrate into the medulla — water reabsorption',
      si: 'පෙරණය මජ්ජාව තුළට ගෙන යන පහළට බසින බාහුව (ජලය ප්‍රතිශෝෂණය)',
      ta: 'வடிதிரவத்தை மையவிழையத்திற்குள் கீழே கொண்டு செல்லும் பகுதி',
    },
    structure: {
      en: 'The downward vertical arm extending from the proximal convoluted tubule deep into the renal medulla, narrowing into a thin-walled segment.',
      si: 'අවිදුර සංවලිත නාලිකාවේ සිට මජ්ජාව තුළට සෘජුව පහළට බසින සිහින් බාහුවයි.',
      ta: 'அண்மைச் சுருண்ட குழாயிலிருந்து மையவிழையத்திற்குள் நேராகக் கீழிறங்கும் மெல்லிய குழாய் பகுதி.',
    },
    excretionRole: {
      en: 'Permeable to water: water moves out by osmosis into the salty medulla and surrounding capillaries, concentrating the filtrate as it descends.',
      si: 'ජලයට පාරගම්‍ය වේ: මජ්ජාවේ අධි සාන්ද්‍ර පරිසරයට ජලය ආස්‍රැතිය මගින් පිටවී පෙරණය සාන්ද්‍ර වේ.',
      ta: 'நீர் ஊடுருவக்கூடியது: மையவிழையத்தின் அதிக உப்புச் சூழலுக்கு நீர் சவ்வூடு பரவலால் வெளியேறி வடிதிரவம் செறிவடைகிறது.',
    },
    examTip: {
      en: 'Notice the direction word: අවරෝහණ (Descending) = going DOWN on the left; ආරෝහණ (Ascending) = going UP on the right!',
      si: 'මතක තබා ගැනීමට: අවරෝහණ = පහළට බසින බාහුව; ආරෝහණ = ඉහළට නගින බාහුව!',
      ta: 'நினைவில் கொள்க: இறங்கும் புயம் = கீழ்நோக்கி (இடது); ஏறும் புயம் = மேல்நோக்கி (வலது)!',
    },
    pinAnchor: [-0.04, -0.4, 0.06],
    zoomDistance: 1.55,
  },
  {
    id: 'fig15_henle',
    section: 'nephron_detail',
    color: '#d97757',
    name: {
      en: 'Loop of Henle',
      si: 'හෙන්ලේ පුඩුව',
      ta: 'ஹென்லே வளைவு (Loop of Henle)',
    },
    sinhalaTerm: 'හෙන්ලේ පුඩුව',
    subtitle: {
      en: 'U-shaped hairpin bend in the medulla that conserves water',
      si: 'මජ්ජාව තුළ ජලය ඉතිරි කර සාන්ද්‍ර මූත්‍ර සෑදීමට උපකාරී වන U-හැඩැති පුඩුව',
      ta: 'மையவிழையத்தில் நீரைச் சேமித்துச் செறிவான சிறுநீரை உருவாக்கும் U-வடிவ வளைவு',
    },
    structure: {
      en: 'The tight U-shaped hairpin turn at the bottom of the nephron deep inside the renal medulla, connecting the descending and ascending limbs.',
      si: 'අවරෝහණ හා ආරෝහණ බාහු යා කරමින් මජ්ජාවේ පහළින් පිහිටි U-හැඩැති පුඩුවයි.',
      ta: 'இறங்கும் மற்றும் ஏறும் புயங்களை இணைத்து மையவிழையத்தின் அடியில் அமைந்த U-வடிவ வளைவு.',
    },
    excretionRole: {
      en: 'Creates a high salt concentration gradient in the surrounding medulla so water can be reabsorbed efficiently, preventing dehydration.',
      si: 'මජ්ජාව තුළ ලවණ සාන්ද්‍රණ අනුක්‍රමණයක් පවත්වා ගනිමින් ශරීරයෙන් අධික ලෙස ජලය ඉවත් වීම වළක්වයි.',
      ta: 'மையவிழையத்தில் உப்புச் செறிவு வேறுபாட்டை உருவாக்கி நீர் திறம்பட மீளுறிஞ்சப்பட உதவுகிறது.',
    },
    examTip: {
      en: 'Desert animals have extra-long Loops of Henle so they can reabsorb maximum water and excrete very concentrated urine!',
      si: 'වැදගත් කරුණ: කාන්තාර සතුන්ට ඉතා දිගු හෙන්ලේ පුඩු පිහිටන නිසා උපරිම ජලය ප්‍රතිශෝෂණය කර ගත හැකිය!',
      ta: 'பாலைவன விலங்குகளுக்கு மிக நீண்ட ஹென்லே வளைவு இருப்பதால் அதிகளவு நீரை மீளுறிஞ்சிச் சேமிக்கின்றன!',
    },
    pinAnchor: [0.18, -0.96, 0.06],
    zoomDistance: 1.45,
  },
  {
    id: 'fig15_ascending',
    section: 'nephron_detail',
    color: '#ee9b86',
    name: {
      en: 'Ascending Limb of Loop of Henle',
      si: 'ආරෝහණ බාහුව',
      ta: 'ஏறும் புயம் (Ascending Limb)',
    },
    sinhalaTerm: 'ආරෝහණ බාහුව',
    subtitle: {
      en: 'Upward limb climbing back to the cortex — salt reabsorption',
      si: 'ඉහළ බාහිකය වෙත නගින බාහුව (ලවණ අයන ප්‍රතිශෝෂණය)',
      ta: 'மேலே புறணியை நோக்கிச் செல்லும் பகுதி (உப்பு மீளுறிஞ்சல்)',
    },
    structure: {
      en: 'The upward arm rising from the Loop of Henle back into the cortex, widening into a thicker straight segment near the top.',
      si: 'හෙන්ලේ පුඩුවේ සිට ඉහළට නැග, උඩ කොටසේදී මඳක් මහත් වී විදුර සංවලිත නාලිකාවට සම්බන්ධ වන බාහුවයි.',
      ta: 'ஹென்லே வளைவிலிருந்து மேல்நோக்கி எழுந்து, மேற்பகுதியில் தடித்துச் சேய்மைச் சுருண்ட குழாயுடன் இணையும் பகுதி.',
    },
    excretionRole: {
      en: 'Impermeable to water; actively pumps sodium and chloride salts out into the medulla to keep the medulla hypertonic.',
      si: 'ජලයට අපාරගම්‍ය වේ; මජ්ජාව තුළට සෝඩියම් හා ක්ලෝරයිඩ් ලවණ පොම්ප කර මජ්ජාවේ අධි සාන්ද්‍රණය පවත්වා ගනී.',
      ta: 'நீருக்கு உட்புகவிடாதது; சோடியம், குளோரைடு அயனிகளை மையவிழையத்திற்குள் வெளியேற்றிச் செறிவைப் பேணுகிறது.',
    },
    examTip: {
      en: 'Look closely at the 3D thickness transition along the Ascending Limb — thin at the bottom U-turn, noticeably thicker higher up!',
      si: '3D ආකෘතියේ ආරෝහණ බාහුවේ පහළ සිහින් කොටස ඉහළදී මහත් වී ඇති ආකාරය නිරීක්ෂණය කරන්න!',
      ta: '3D மாதிரியில் ஏறும் புயம் கீழே மெல்லியதாகவும் மேலே தடித்தும் இருப்பதைக் கவனிக்கவும்!',
    },
    pinAnchor: [0.4, -0.25, 0.06],
    zoomDistance: 1.55,
  },
  {
    id: 'fig15_dct',
    section: 'nephron_detail',
    color: '#efa892',
    name: {
      en: 'Distal Convoluted Tubule (DCT)',
      si: 'විදුර සංවලිත නාලිකාව',
      ta: 'சேய்மைச் சுருண்ட நுண்குழாய் (DCT)',
    },
    sinhalaTerm: 'විදුර සංවලිත නාලිකාව',
    subtitle: {
      en: 'Final coiled tubule adjusting blood pH, salts & secretion',
      si: 'රුධිරයේ pH හා ලවණ තුලිතතාව සකස් කර සංග්‍රාහක නාලිකාවට විවෘත වන කොටස',
      ta: 'குருதி pH மற்றும் உப்புச் சமநிலையைச் சீர்செய்யும் இறுதி சுருண்ட குழாய்',
    },
    structure: {
      en: 'The second coiled segment in the renal cortex lying between the ascending limb of the Loop of Henle and the collecting duct.',
      si: 'ආරෝහණ බාහුව අවසානයේ බාහිකය තුළ නැවත දඟර ගැසී සංග්‍රාහක නාලිකාවට එක් වන නාලිකා කොටසයි.',
      ta: 'ஏறும் புயத்திற்குப் பின் புறணியில் சுருண்டு சேகரிப்புக் குழாயில் சேரும் பகுதி.',
    },
    excretionRole: {
      en: 'Fine-tunes salt and water reabsorption, secretes excess H⁺/K⁺ ions and drug/toxin wastes (Secretion) into the fluid, and delivers urine into the collecting duct.',
      si: 'ලවණ හා ජල ප්‍රතිශෝෂණය සියුම්ව සකස් කරන අතර අනවශ්‍ය අයන (H⁺, K⁺) හා ඖෂධ අපද්‍රව්‍ය ශ්‍රාවය (Secretion) කර සංග්‍රාහක නාලිකාවට යොමු කරයි.',
      ta: 'நீர்/உப்பு மீளுறிஞ்சலைச் சீர்செய்து, மிகையான H⁺/K⁺ அயனிகள் மற்றும் மருந்துக் கழிவுகளைச் சுரந்து (Secretion) சேகரிப்புக் குழாய்க்கு அனுப்புகிறது.',
    },
    examTip: {
      en: 'Three main processes in urine formation: 1. Ultrafiltration (Bowman’s capsule) -> 2. Selective Reabsorption (PCT & Henle) -> 3. Secretion (DCT).',
      si: 'මූත්‍ර සෑදීමේ පියවර 3: 1. අති පෙරීම -> 2. වරණීය ප්‍රතිශෝෂණය -> 3. ශ්‍රාවය (Secretion).',
      ta: 'சிறுநீர் உருவாக்கத்தின் 3 படிகள்: 1. மீவடிகட்டல் -> 2. தெரிவுசெய் மீளுறிஞ்சல் -> 3. சுரத்தல் (Secretion).',
    },
    pinAnchor: [0.36, 0.94, 0.08],
    zoomDistance: 1.5,
  },
  {
    id: 'fig15_collecting',
    section: 'nephron_detail',
    color: '#e7a994',
    name: {
      en: 'Collecting Duct',
      si: 'සංග්‍රාහක නාලිකාව',
      ta: 'சேகரிப்புக் குழாய் (Collecting Duct)',
    },
    sinhalaTerm: 'සංග්‍රාහක නාලිකාව',
    subtitle: {
      en: 'Vertical trunk receiving urine from many nephrons down to the pelvis',
      si: 'වෘක්කාණු කිහිපයකින් මූත්‍ර එක්රැස් කර වෘක්ක ශ්‍රෝණිය වෙත ගෙන යන නාලිකාව',
      ta: 'பல நெப்ரோன்களிலிருந்து சிறுநீரைப் பெற்று இடுப்புக்குக் கொண்டு செல்லும் குழாய்',
    },
    structure: {
      en: 'A wide, straight vertical duct with multiple side branches receiving distal convoluted tubules from several neighboring nephrons and widening slightly toward the renal papilla.',
      si: 'වෘක්කාණු කිහිපයක විදුර සංවලිත නාලිකා විවෘත වන පැති අතු සහිත, පහළට මඳක් පළල් වන සෘජු නාලිකාවයි.',
      ta: 'பல நெப்ரோன்களின் சேய்மைச் சுருண்ட குழாய்கள் திறக்கும் பக்கக் கிளைகளைக் கொண்ட நேரான குழாய்.',
    },
    excretionRole: {
      en: 'Performs final hormone-regulated (ADH) water reabsorption if the body is dehydrated, then drains final urine straight out into the renal pelvis -> ureter.',
      si: 'ශරීරය විජලනය වූ විට ADH හෝමෝනය මගින් අවසන් ජල ප්‍රතිශෝෂණය සිදු කර, සෑදුණු මූත්‍ර වෘක්ක ශ්‍රෝණියට මුදා හරී.',
      ta: 'உடலில் நீர் குறையும்போது ADH ஹோர்மோன் உதவியால் இறுதி நீர் மீளுறிஞ்சலைச் செய்து, சிறுநீரைச் சிறுநீரக இடுப்பில் வெளியேற்றுகிறது.',
    },
    examTip: {
      en: 'Look at the side stubs along the Collecting Duct in Fig. 6.15 — they show that ONE collecting duct serves MULTIPLE nephrons!',
      si: '6.15 රූපයේ සංග්‍රාහක නාලිකාවේ පැති අතුවලින් පෙන්වන්නේ වෘක්කාණු කිහිපයක්ම එකම සංග්‍රාහක නාලිකාවකට විවෘත වන බවයි!',
      ta: 'படம் 6.15 இல் சேகரிப்புக் குழாயின் பக்கக் கிளைகள் பல நெப்ரோன்கள் ஒரே குழாயில் இணைவதைக் காட்டுகின்றன!',
    },
    pinAnchor: [0.92, -0.02, 0.09],
    zoomDistance: 1.95,
  },
  {
    id: 'fig15_renal_vein',
    section: 'nephron_detail',
    color: '#9b6390',
    name: {
      en: 'Renal Vein Branch',
      si: 'වෘක්කීය ශිරාව',
      ta: 'சிறுநீரக நாளம்',
    },
    sinhalaTerm: 'වෘක්කීය ශිරාව',
    subtitle: {
      en: 'Drains filtered blood & reabsorbed nutrients back to the body',
      si: 'පෙරූ පිරිසිදු රුධිරය හා ප්‍රතිශෝෂිත පෝෂක ආපසු ගෙන යන ශිරාව',
      ta: 'வடிகட்டிய சுத்தமான குருதியையும் மீளுறிஞ்சப்பட்ட பொருட்களையும் எடுத்துச் செல்லும் நாளம்',
    },
    structure: {
      en: 'Collecting venous trunk on the lower-left receiving blood from the peritubular capillary network and carrying it toward the main renal vein and inferior vena cava.',
      si: 'කේශනාලිකා ජාලයෙන් රුධිරය රැස් කර ප්‍රධාන වෘක්කීය ශිරාව හරහා අධර මහා ශිරාව වෙත ගෙන යන නාලයයි.',
      ta: 'மயிர்த்துளை வலைப்பின்னலிலிருந்து குருதியைச் சேகரித்து பிரதான சிறுநீரக நாளம் வழியே கீழ்ப் பெருநாளத்திற்கு எடுத்துச் செல்லும் குழாய்.',
    },
    excretionRole: {
      en: 'Returns filtered blood — very low in urea, normal in glucose and salt balance — back into general circulation.',
      si: 'යූරියා ඉතා අඩු, නමුත් ග්ලූකෝස් හා අවශ්‍ය පෝෂක රැඳි පිරිසිදු රුධිරය නැවත රුධිර සංසරණයට එක් කරයි.',
      ta: 'யூரியா மிகக் குறைந்த, ஆனால் குளுக்கோசு மற்றும் சாதாரண உப்பு சமநிலையுள்ள குருதியை மீண்டும் உடல் சுற்றோட்டத்திற்குத் திருப்புகிறது.',
    },
    examTip: {
      en: 'Glucose concentration is almost the SAME in the Renal Artery and Renal Vein (because all filtered glucose is 100% reabsorbed back into the Renal Vein!), whereas UREA drops sharply!',
      si: 'විභාග ප්‍රශ්නය: වෘක්කීය ධමනියේ හා ශිරාවේ ග්ලූකෝස් ප්‍රමාණය සමාන වුවත් (100% ප්‍රතිශෝෂණය වන නිසා), ශිරාවේ යූරියා ප්‍රමාණය ඉතා අඩුය!',
      ta: 'தேர்வுக் கேள்வி: சிறுநீரக நாடி, நாளத்தில் குளுக்கோசு அளவு ஏறத்தாழ சமம் (100% மீளுறிஞ்சப்படுவதால்); ஆனால் யூரியா நாளத்தில் மிகவும் குறைவு!',
    },
    pinAnchor: [-1.06, -0.38, 0.08],
    zoomDistance: 1.75,
  },
];

export const KIDNEY_EXPLANATION = {
  buttonLabel: {
    en: 'Lesson Explanation',
    si: 'පාඩම් විස්තරය',
    ta: 'பாட விளக்கம்',
  },
  title: {
    en: 'Kidney Structure & Nephron Functioning — O/L Complete Notes',
    si: 'වෘක්කයේ ව්‍යුහය හා වෘක්කාණු ක්‍රියාකාරිත්වය — සම්පූර්ණ විස්තරය',
    ta: 'சிறுநீரக அமைப்பு & நெப்ரோன் தொழிற்பாடு — முழு விளக்கம்',
  },
  longitudinalSummary: {
    en: 'In a longitudinal section (Fig. 6.13), a human kidney is enclosed by a fibrous Renal Capsule and divided into a paler outer Renal Cortex and a darker inner Renal Medulla made of cone-shaped Renal Pyramids. Urine drips from the pyramid tips into the funnel-shaped Renal Pelvis and exits through the Ureter.',
    si: 'වෘක්කයක දික්කඩක (6.13 රූපය) පිටතින් ප්‍රාවරය ද, ලා පැහැති පිටත වෘක්ක බාහිකය ද, ඇතුළතින් වෘක්ක පිරමිඩ සහිත මජ්ජාව ද, මැද පුනීල හැඩැති ශ්‍රෝණිය ද පිහිටයි. පිරමිඩවලින් එන මූත්‍ර ශ්‍රෝණිය හරහා මූත්‍ර වාහිනියට ගලා යයි.',
    ta: 'சிறுநீரக நீள்வெட்டில் (படம் 6.13) வெளிப்புற சிறுநீரக உறை, வெளிர் நிறப் புறணி, கூம்புகளைக் கொண்ட உட்புற மையவிழையம், புனல் போன்ற சிறுநீரக இடுப்பு ஆகியவை உள்ளன. சிறுநீர் கூம்புகளிலிருந்து இடுப்பு வழியே சிறுநீர்க் குழாய்க்குச் செல்கிறது.',
  },
  nephronArrangement: {
    en: 'Each kidney contains roughly 1 million microscopic functional units called Nephrons (Fig. 6.14). Their Bowman’s capsules, glomeruli, and convoluted tubules lie in the Cortex, while their U-shaped Loops of Henle and collecting ducts extend deep into the Medulla.',
    si: 'එක් වෘක්කයක මූලික කෘත්‍යමය ඒකක වන වෘක්කාණු (නෙෆ්‍රෝන) මිලියනයක් පමණ ඇත (6.14 රූපය). ඒවායේ බෝමන් කෝෂ, ග්ලෝමරූලස හා වක්‍ර නාලිකා බාහිකයේ ද, හෙන්ලේ පුඩු හා එකතු කිරීමේ නාල මජ්ජාවේ ද පිහිටයි.',
    ta: 'ஒவ்வொரு சிறுநீரகத்திலும் சுமார் 1 மில்லியன் நெப்ரோன்கள் உள்ளன (படம் 6.14). போமனின் கொள்கலம், குளோமருலசு, சுருண்ட குழாய்கள் புறணியிலும், ஹென்லே வளைவுகளும் சேகரிப்புக் குழாய்களும் மையவிழையத்திலும் அமைந்துள்ளன.',
  },
  ultrafiltration: {
    en: '1. Ultrafiltration (in Bowman’s Capsule): Because the afferent arteriole is wider than the efferent arteriole, high blood pressure builds up in the glomerulus, filtering water, urea, glucose, amino acids, and salts into Bowman’s capsule (leaving blood cells and plasma proteins behind).',
    si: '1. අති පෙරීම (බෝමන් කෝෂය තුළ): අභිවාහී ධමනිකාව අපවාහී ධමනිකාවට වඩා පළල් බැවින් ග්ලෝමරූලසයේ අධි පීඩනයක් ඇති වී ජලය, යූරියා, ග්ලූකෝස්, ඇමයිනෝ අම්ල හා ලවණ බෝමන් කෝෂයට පෙරේ (රුධිර සෛල හා ප්‍රෝටීන නොපෙරේ).',
    ta: '1. மீவடிகட்டல் (போமனின் கொள்கலத்தில்): உட்செல்லும் நுண்நாடி அகலமாக இருப்பதால் குளோமருலசில் உயர் அழுத்தம் ஏற்பட்டு நீர், யூரியா, குளுக்கோசு, அமினோ அமிலங்கள், உப்புகள் வடிகட்டப்படுகின்றன (இரத்தக் கலங்கள் & புரதங்கள் தங்கிவிடும்).',
  },
  reabsorption: {
    en: '2. Selective Reabsorption & Urine Formation (along Tubule & Loop of Henle): Useful substances — 100% of glucose and amino acids, needed mineral ions, and ~99% of water — are reabsorbed back into blood capillaries. Urea and excess water/salts remain as urine draining into the renal pelvis.',
    si: '2. වරණීය ප්‍රතිශෝෂණය හා මූත්‍ර සෑදීම (වෘක්කාණු නාලිකාවේදී): ග්ලූකෝස් හා ඇමයිනෝ අම්ල සම්පූර්ණයෙන්ම ද, අවශ්‍ය ලවණ හා ජලයෙන් 99%ක් පමණ ද නැවත රුධිරයට උරා ගැනේ. ඉතිරි යූරියා, අතිරික්ත ජලය හා ලවණ මූත්‍ර ලෙස ශ්‍රෝණියට එක් වේ.',
    ta: '2. தெரிவுசெய் மீளுறிஞ்சல் & சிறுநீர் உருவாக்கம் (நுண்குழாய் & ஹென்லே வளைவில்): குளுக்கோசு, அமினோ அமிலங்கள் முழுமையாகவும், தேவையான உப்புகள் மற்றும் ~99% நீரும் மீண்டும் குருதிக்கு உறிஞ்சப்படுகின்றன. எஞ்சிய யூரியா மற்றும் மிகை நீர்/உப்புகள் சிறுநீராக இடுப்பில் சேர்கின்றன.',
  },
  keyFacts: [
    {
      en: 'Structural & functional unit of the kidney = NEPHRON (වෘක්කාණුව).',
      si: 'වෘක්කයේ ව්‍යුහමය හා කෘත්‍යමය ඒකකය = වෘක්කාණුව (නෙෆ්‍රෝනය).',
      ta: 'சிறுநீரகத்தின் அமைப்பு மற்றும் தொழிற்பாட்டு அலகு = நெப்ரோன்.',
    },
    {
      en: 'Normal urine contains water (~95%), urea (~2%), and mineral salts — NO glucose and NO protein.',
      si: 'සාමාන්‍ය මූත්‍රවල ජලය (~95%), යූරියා (~2%) හා ලවණ ඇත — ග්ලූකෝස් හෝ ප්‍රෝටීන නොමැත.',
      ta: 'சாதாரண சிறுநீரில் நீர் (~95%), யூரியா (~2%), உப்புகள் உள்ளன — குளுக்கோசு அல்லது புரதம் இல்லை.',
    },
    {
      en: 'Renal Artery = high urea (inflow) ↔ Renal Vein = very low urea (filtered outflow).',
      si: 'වෘක්කීය ධමනිය = යූරියා වැඩි රුධිරය ↔ වෘක්කීය ශිරාව = යූරියා අඩු පෙරූ රුධිරය.',
      ta: 'சிறுநீரக நாடி = அதிக யூரியா ↔ சிறுநீரக நாளம் = மிகக் குறைந்த யூரியா.',
    },
    {
      en: 'Presence of glucose in urine indicates diabetes mellitus; blood/protein indicates glomerular damage.',
      si: 'මූත්‍රවල ග්ලූකෝස් පැවතීම දියවැඩියාවටත්, රුධිරය/ප්‍රෝටීන පැවතීම වෘක්ක හානිවලටත් ලකුණකි.',
      ta: 'சிறுநீரில் குளுக்கோசு காணப்படுவது நீரிழிவு நோயையும், புரதம்/இரத்தம் காணப்படுவது சிறுநீரகப் பாதிப்பையும் குறிக்கும்.',
    },
  ] as LocalizedText[],
};

export function getKidneyPartById(id: string | null): KidneyPartInfo | null {
  if (!id) return null;
  return KIDNEY_PARTS.find((p) => p.id === id) ?? null;
}

export function getKidneyPartsBySection(section: KidneySectionId): KidneyPartInfo[] {
  return KIDNEY_PARTS.filter((p) => p.section === section);
}
