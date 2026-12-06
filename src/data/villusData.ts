import type { LocalizedText } from './digestiveData';

export type VillusMode = 'explore' | 'both_pathways' | 'blood_only' | 'lacteal_only';
export type VillusScaleLevel = 'fold' | 'villus' | 'microvilli';

export interface VillusPartInfo {
  id: string;
  color: string;
  name: LocalizedText;
  sinhalaTerm: string;
  subtitle: LocalizedText;
  structure: LocalizedText;
  absorptionRole: LocalizedText;
  examTip: LocalizedText;
  pinAnchor: [number, number, number];
  zoomDistance: number;
}

export const VILLUS_SECTION_TITLE: LocalizedText = {
  en: 'Structure of a villus in the small intestine',
  si: 'ක්ෂුද්‍රාන්ත්‍රයේ අංගුලිකාවක ව්‍යුහය',
  ta: 'சிறுகுடலின் சடைமுளையின் அமைப்பு',
};

export const VILLUS_SHORT_NAV: LocalizedText = {
  en: 'Villus',
  si: 'අංගුලිකාව',
  ta: 'சடைமுளை',
};

export const VILLUS_SUBTITLE: LocalizedText = {
  en: 'Explore the 3D cutaway of finger-like villi, microvilli, blood capillaries, and the central lacteal — and watch digested nutrients enter their exact pathways.',
  si: 'ක්ෂුද්‍රාන්ත්‍රයේ අංගුලිකාවක අපිච්ඡද සෛල, ක්ෂුද්‍ර අංගුලිකා, රුධිර කේශනාලිකා සහ පයෝලස නාලිකාව තුළට ජීර්ණ අන්තඵල අවශෝෂණය වන ආකාරය 3D හරස්කඩකින් බලන්න.',
  ta: 'சிறுகுடல் சடைமுளையின் மேலணி கலங்கள், நுண்சடைமுளைகள், குருதி மயிர்த்துளைக்குழாய்கள் மற்றும் பாற்குழாயை 3D வெட்டுமுகத்தில் ஆராயுங்கள்.',
};

export const SMALL_INTESTINE_ADAPTATIONS: LocalizedText[] = [
  {
    en: 'The small intestine is very long, giving ample time for absorption.',
    si: 'ක්ෂුද්‍රාන්ත්‍රය ඉතා දිගු වීම.',
    ta: 'சிறுகுடல் மிகவும் நீளமாக அமைந்திருத்தல்.',
  },
  {
    en: 'Circular folds (plicae) on the inner wall increase internal surface area.',
    si: 'ක්ෂුද්‍රාන්ත්‍රයේ අභ්‍යන්තර බිත්තිය මත වෘත්තාකාර නැමුම් හෙවත් නෙරීම් පිහිටා තිබීම.',
    ta: 'உட்புறச் சுவரில் வட்ட மடிப்புகள் காணப்படுதல்.',
  },
  {
    en: 'Millions of finger-like projections called villi cover the inner folds.',
    si: 'අභ්‍යන්තර බිත්තිවල රැළි මත අංගුලිකා නම් වූ ඇඟිලි වැනි නෙරීම් රාශියක් පිහිටා තිබීම.',
    ta: 'உட்புற மடிப்புகளில் சடைமுளைகள் எனும் விரல் போன்ற நீட்சிகள் அதிகளவில் இருத்தல்.',
  },
  {
    en: 'Microscopic microvilli on each villus multiply the absorbing surface even further.',
    si: 'අංගුලිකා මත ක්ෂුද්‍ර අංගුලිකා පිහිටා තිබීම.',
    ta: 'சடைமுளைகளின் மீது நுண்சடைமுளைகள் காணப்படுதல்.',
  },
  {
    en: 'Villus walls are extremely thin (one cell thick) for rapid nutrient diffusion.',
    si: 'අංගුලිකා බිත්ති ඉතා තුනී වීම.',
    ta: 'சடைமுளையின் சுவர்கள் மிகவும் மெல்லியதாக (ஒற்றைக் கலத் தடிப்பு) இருத்தல்.',
  },
  {
    en: 'Rich blood capillary network ensures rapid transport away into circulation.',
    si: 'අංගුලිකාවලට මනා රුධිර සැපයුමක් තිබීම.',
    ta: 'சடைமுளைகளுக்குச் சிறந்த குருதி விநியோகம் காணப்படுதல்.',
  },
];

export const VILLUS_PARTS: VillusPartInfo[] = [
  {
    id: 'epithelial_wall',
    color: '#e57c8a',
    name: {
      en: 'Epithelial Cells (Thin Wall)',
      si: 'අපිච්ඡද සෛල (තුනී බිත්තිය)',
      ta: 'மேலணி கலங்கள் (மெல்லிய சுவர்)',
    },
    sinhalaTerm: 'අපිච්ඡද සෛල',
    subtitle: {
      en: 'Single-cell-thick outer layer of the villus',
      si: 'එක් සෛල ස්තරයකින් සමන්විත අංගුලිකා බිත්තිය',
      ta: 'சடைமுளையின் ஒற்றைக் கலத் தடிப்பு வெளிச்சுவர்',
    },
    structure: {
      en: 'A single layer of columnar epithelial cells forming the ultra-thin outer boundary of every villus. Contains abundant mitochondria to supply energy for active nutrient transport.',
      si: 'අංගුලිකාවේ පිටත ආවරණය සාදන ඉතා තුනී එක් සෛල ස්තරයකින් යුත් අපිච්ඡද සෛල පෙළයි. ක්‍රියාකාරී පරිවහනය සඳහා ශක්තිය සපයන මයිටොකොන්ඩ්‍රියා රාශියක් මෙහි අඩංගු වේ.',
      ta: 'சடைமுளையின் மிக மெல்லிய வெளிப்புற எல்லையை உருவாக்கும் ஒற்றைப்படை தூண் மேலணி கலங்கள். உயிர்ப்புக் கடத்தலுக்கு சக்தி வழங்கும் இழைமணிகள் நிறைந்துள்ளன.',
    },
    absorptionRole: {
      en: 'Because the epithelial wall is only one cell thick, digested nutrients diffuse rapidly from the intestinal lumen straight into the underlying blood capillaries and central lacteal.',
      si: 'අංගුලිකා බිත්තිය ඉතා තුනී බැවින් ක්ෂුද්‍රාන්ත්‍ර කුහරයේ ඇති ජීර්ණ අන්තඵල වේගයෙන් රුධිර කේශනාලිකා සහ පයෝලස නාලිකාව තුළට අවශෝෂණය වේ.',
      ta: 'சுவர் ஒற்றைக் கலத் தடிப்பாக உள்ளதால், சமிபாடடைந்த போசணைப் பதார்த்தங்கள் விரைவாகக் குருதி மயிர்த்துளைக்குழாய்களுக்கும் பாற்குழாய்க்கும் பரவுகின்றன.',
    },
    examTip: {
      en: 'O/L Exam Point: Thin (1-cell-thick) villus walls shorten the diffusion distance — one of the 6 key adaptations for high absorption efficiency!',
      si: 'O/L විභාග කරුණ: අංගුලිකා බිත්ති ඉතා තුනී වීම අවශෝෂණ කාර්යක්ෂමතාව වැඩි කිරීමේ ප්‍රධාන අනුවර්තන 6න් එකකි.',
      ta: 'O/L தேர்வுக் குறிப்பு: சடைமுளை சுவர் மிகவும் மெல்லியதாக இருப்பது அகத்துறிஞ்சல் திறனை அதிகரிக்கும் 6 முக்கிய இசைவாக்கங்களில் ஒன்றாகும்.',
    },
    pinAnchor: [0.88, 0.25, 0.14],
    zoomDistance: 1.75,
  },
  {
    id: 'microvilli',
    color: '#d946ef',
    name: {
      en: 'Microvilli (Brush Border)',
      si: 'ක්ෂුද්‍ර අංගුලිකා',
      ta: 'நுண்சடைமுளைகள்',
    },
    sinhalaTerm: 'ක්ෂුද්‍ර අංගුලිකා',
    subtitle: {
      en: 'Microscopic finger-like bristles on epithelial cells',
      si: 'අපිච්ඡද සෛල මතුපිට පිහිටි අතිශය කුඩා නෙරීම්',
      ta: 'மேலணி கலங்களின் மேற்பரப்பில் உள்ள நுண்ணிய நீட்சிகள்',
    },
    structure: {
      en: 'Thousands of microscopic finger-like membrane folds crowning the outer surface of every single epithelial cell, forming a velvet-like "brush border".',
      si: 'සෑම අපිච්ඡද සෛලයකම නිදහස් මතුපිට පිහිටා ඇති අන්වීක්ෂීය ඇඟිලි වැනි නෙරීම් සමූහයයි.',
      ta: 'ஒவ்வொரு மேலணி கலத்தின் மேற்பரப்பிலும் அமைந்துள்ள ஆயிரக்கணக்கான நுண்ணிய விரல் போன்ற மடிப்புகள்.',
    },
    absorptionRole: {
      en: 'Multiplies the absorptive surface area of the small intestine by roughly 20-fold (bringing total absorbing surface area close to a tennis court!), allowing maximum contact with digested food.',
      si: 'අංගුලිකා මත ක්ෂුද්‍ර අංගුලිකා පිහිටීම නිසා පෝෂක අවශෝෂණය සිදුවන පෘෂ්ඨ වර්ගඵලය අති විශාල ලෙස වැඩි වී ජීර්ණ අන්තඵල කාර්යක්ෂමව අවශෝෂණය කරයි.',
      ta: 'சிறுகுடலின் அகத்துறிஞ்சல் மேற்பரப்பைப் பன்மடங்கு அதிகரித்து, சமிபாடடைந்த உணவுடன் அதிகபட்சத் தொடர்பை ஏற்படுத்துகிறது.',
    },
    examTip: {
      en: 'Remember the 3-level surface area hierarchy: Circular Folds → Villi → Microvilli!',
      si: 'මතක තබා ගන්න: පෘෂ්ඨ වර්ගඵලය වැඩි කරන මට්ටම් 3 — වෘත්තාකාර නැමුම් → අංගුලිකා → ක්ෂුද්‍ර අංගුලිකා.',
      ta: 'நினைவில் கொள்ளுங்கள்: மேற்பரப்பை அதிகரிக்கும் 3 நிலைகள் — வட்ட மடிப்புகள் → சடைமுளைகள் → நுண்சடைமுளைகள்.',
    },
    pinAnchor: [0.46, 1.18, 0.08],
    zoomDistance: 1.35,
  },
  {
    id: 'blood_capillaries',
    color: '#dc2626',
    name: {
      en: 'Blood Capillaries',
      si: 'රුධිර කේශනාලිකා',
      ta: 'குருதி மயிர்த்துளைக்குழாய்கள்',
    },
    sinhalaTerm: 'රුධිර කේශනාලිකා',
    subtitle: {
      en: 'Absorbs glucose, amino acids, vitamins & mineral salts',
      si: 'ග්ලූකෝස්, ඇමයිනෝ අම්ල, විටමින් හා ඛනිජ ලවණ අවශෝෂණය කරයි',
      ta: 'குளுக்கோஸ், அமினோ அமிலங்கள், விற்றமின்கள் & கனியுப்புகளை அகத்துறிஞ்சும்',
    },
    structure: {
      en: 'A dense 3D cage of ultra-fine blood capillaries (red arterial inflow branching into microscopic loops draining into a blue venule) wrapping closely around the central lacteal just beneath the epithelial cells.',
      si: 'අපිච්ඡද සෛලවලට යාබදව පයෝලස නාලිකාව වටා දැලක් සේ විහිදුණු ඉතා සියුම් රුධිර කේශනාලිකා ජාලයයි.',
      ta: 'மேலணி கலங்களுக்குக் கீழே பாற்குழாயைச் சுற்றி வலைபோல் பின்னப்பட்டுள்ள நுண்ணிய குருதி மயிர்த்துளைக்குழாய் வலைப்பின்னல்.',
    },
    absorptionRole: {
      en: 'Absorbs water-soluble end products: Monosaccharides (Glucose, Galactose, Fructose), Amino acids, Vitamins, and Mineral salts. Blood carries them to the liver (where excess glucose is stored as glycogen).',
      si: 'ඇමයිනෝ අම්ල, විටමින්, ඛනිජ ලවණ සහ මොනොසැකරයිඩ (ග්ලූකෝස් / ගැලැක්ටෝස් / ෆෲක්ටෝස්) රුධිර කේශනාලිකා තුළට අවශෝෂණය වේ. වැඩිපුර ග්ලූකෝස් අක්මාවේ ග්ලයිකොජන් ලෙස තැන්පත් වේ.',
      ta: 'அமினோ அமிலங்கள், விற்றமின்கள், கனியுப்புகள் மற்றும் ஒற்றைச்சர்க்கரைகள் (குளுக்கோஸ்/கலக்டோஸ்/பிரக்டோஸ்) இவற்றில் அகத்துறிஞ்சப்பட்டு ஈரலுக்குக் கொண்டு செல்லப்படும்.',
    },
    examTip: {
      en: 'O/L Must-Know List (Capillaries): Amino acids + Vitamins + Mineral salts + Monosaccharides (Glucose/Galactose/Fructose). Excess blood glucose → stored in Liver as Glycogen!',
      si: 'O/L අනිවාර්ය විභාග ලැයිස්තුව (රුධිර කේශනාලිකා): ඇමයිනෝ අම්ල, විටමින්, ඛනිජ ලවණ, මොනොසැකරයිඩ (ග්ලූකෝස්/ගැලැක්ටෝස්/ෆෲක්ටෝස්). වැඩි ග්ලූකෝස් → අක්මාවේ ග්ලයිකොජන්!',
      ta: 'O/L முக்கியப் பட்டியல்: அமினோ அமிலம் + விற்றமின் + கனியுப்பு + ஒற்றைச்சர்க்கரைகள். மேலதிக குளுக்கோஸ் → ஈரலில் கிளைக்கோஜனாகச் சேமிக்கப்படும்!',
    },
    pinAnchor: [0.14, 0.56, 0.24],
    zoomDistance: 1.55,
  },
  {
    id: 'lacteal',
    color: '#65a30d',
    name: {
      en: 'Lacteal (Lymphatic Vessel)',
      si: 'පයෝලස නාලිකාව (වසා වාහිනිය)',
      ta: 'பாற்குழாய் (நிணநீர் நாளம்)',
    },
    sinhalaTerm: 'පයෝලස නාලිකාව',
    subtitle: {
      en: 'Central lymph vessel absorbing fatty acids & glycerol',
      si: 'මේද අම්ල හා ග්ලිසරෝල් අවශෝෂණය කරන මධ්‍යම වසා වාහිනිය',
      ta: 'கொழுப்பமிலம் & கிளிசரோலை அகத்துறிஞ்சும் மைய நிணநீர் நாளம்',
    },
    structure: {
      en: 'A blind-ended green-yellow lymphatic capillary running right up the central core of every villus, surrounded by the blood capillary cage and connecting to larger lymphatic vessels at the base.',
      si: 'සෑම අංගුලිකාවකම මධ්‍යයේ ඉහළට විහිදුණු වසා වාහිනියකි. මෙය පහළින් විශාල වසා පද්ධතියට සම්බන්ධ වේ.',
      ta: 'ஒவ்வொரு சடைமுளையின் மையத்திலும் மேலே நீண்டுள்ள ஒரு நிணநீர் நாளமாகும்; இது கீழே நிணநீர் தொகுதியுடன் இணைகிறது.',
    },
    absorptionRole: {
      en: 'Absorbs lipid digestion end products — Fatty acids and Glycerol. From the lacteal, these lipids travel via the lymphatic system and eventually enter the blood circulatory system.',
      si: 'ලිපිඩ ජීර්ණයෙන් ඇතිවන මේද අම්ල හා ග්ලිසරෝල් පයෝලස නාලිකාවට අවශෝෂණය වේ. එම ද්‍රව්‍ය වසා පද්ධතිය ඔස්සේ අවසානයේදී රුධිර සංසරණ පද්ධතියට ඇතුළු වේ.',
      ta: 'லிப்பிட் சமிபாட்டின் இறுதி விளைபொருட்களான கொழுப்பமிலம் மற்றும் கிளிசரோல் பாற்குழாயில் அகத்துறிஞ்சப்பட்டு, நிணநீர் தொகுதி வழியே இறுதியில் குருதிச் சுற்றோட்டத்தை அடையும்.',
    },
    examTip: {
      en: 'O/L Classic Exam Trap: Fatty acids & Glycerol do NOT go directly into blood capillaries — they enter the LACTEAL (lymphatic vessel) first!',
      si: 'O/L විභාගයේ නිතර අසන ප්‍රශ්නය: මේද අම්ල හා ග්ලිසරෝල් අවශෝෂණය වන්නේ රුධිර කේශනාලිකාවලට නොව පයෝලස නාලිකාවට (වසා වාහිනියට) ය!',
      ta: 'O/L முக்கியத் தேர்வுக் கேள்வி: கொழுப்பமிலமும் கிளிசரோலும் நேரடியாக குருதி மயிர்த்துளைக்குழாய்க்குச் செல்லாமல் முதலில் பாற்குழாய்க்குள் (நிணநீர் நாளம்) செல்லும்!',
    },
    pinAnchor: [0.46, 0.12, 0.08],
    zoomDistance: 1.55,
  },
  {
    id: 'circular_fold',
    color: '#c25965',
    name: {
      en: 'Circular Fold & Villi Carpet',
      si: 'වෘත්තාකාර නැමුම සහ අංගුලිකා සමූහය',
      ta: 'வட்ட மடிப்பு & சடைமுளைத் தொகுதி',
    },
    sinhalaTerm: 'වෘත්තාකාර නැමුම් (අභ්‍යන්තර බිත්තිය)',
    subtitle: {
      en: 'Folded inner wall of the small intestine & base vessels',
      si: 'ක්ෂුද්‍රාන්ත්‍ර අභ්‍යන්තර බිත්තියේ නැමුම් හා පාදමේ නාල',
      ta: 'சிறுகுடலின் மடிந்த உட்புறச் சுவர் & அடிப்புற நாளங்கள்',
    },
    structure: {
      en: 'Permanent circular folds (plicae) along the inner wall of the small intestine, densely carpeted with millions of villi. Houses the main arterial, venous, and lymphatic collecting vessels underneath.',
      si: 'ක්ෂුද්‍රාන්ත්‍රයේ අභ්‍යන්තර බිත්තියේ පිහිටි වෘත්තාකාර නැමුම් මත අංගුලිකා මිලියන ගණනක් පිහිටා ඇත. ඒ යටින් රුධිර හා වසා ප්‍රධාන නාල ගමන් කරයි.',
      ta: 'சிறுகுடலின் உட்புறச் சுவரில் காணப்படும் வட்ட மடிப்புகள் கோடிக்கணக்கான சடைமுளைகளால் மூடப்பட்டுள்ளன. கீழே முக்கிய குருதி மற்றும் நிணநீர் நாளங்கள் ஓடுகின்றன.',
    },
    absorptionRole: {
      en: 'Slows down digested chyme as it spirals through the small intestine while providing a massive structural foundation for millions of villi. Anything unabsorbed passes on into the large intestine.',
      si: 'ආහාර ක්ෂුද්‍රාන්ත්‍රය තුළ රැඳෙන කාලය වැඩි කරමින් පෝෂක අවශෝෂණය උපරිම කරයි. මෙහිදී අවශෝෂණය නොවී ඉතිරි වන ද්‍රව්‍ය මහාන්ත්‍රයට ඇතුළු වේ.',
      ta: 'உணவு சிறுகுடலில் தங்கும் நேரத்தை அதிகரித்து அகத்துறிஞ்சலை மேம்படுத்துகிறது. அகத்துறிஞ்சப்படாத எஞ்சியவை பெருங்குடலுக்குச் செல்லும்.',
    },
    examTip: {
      en: 'Real-World Clinical Link: In Coeliac disease, gluten damages and flattens these finger-like villi — reducing surface area and causing poor nutrient absorption (malabsorption).',
      si: 'සැබෑ ලෝකයේ සම්බන්ධය: ඇතැම් ආහාර අසාත්මිකතා (Coeliac disease) හේතුවෙන් මෙම අංගුලිකා පැතලි වී හානි වුවහොත් පෝෂක අවශෝෂණය දැඩි ලෙස අඩාල වේ.',
      ta: 'மருத்துவத் தொடர்பு: சீலியாக் நோயின்போது சடைமுளைகள் தட்டையாகி சேதமடைவதால் போசணை அகத்துறிஞ்சல் கடுமையாகக் குறையும்.',
    },
    pinAnchor: [-0.58, 0.15, 0.36],
    zoomDistance: 2.1,
  },
];

export interface VillusModeMeta {
  id: VillusMode;
  badge: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  pathwayDetail: LocalizedText;
  liverNote: LocalizedText;
}

export const VILLUS_MODE_INFO: Record<VillusMode, VillusModeMeta> = {
  explore: {
    id: 'explore',
    badge: {
      en: 'Explore Only (Static)',
      si: 'නිරීක්ෂණය (නිශ්චල)',
      ta: 'ஆய்வு மட்டும் (நிலையானது)',
    },
    title: {
      en: 'Inspect Villus Anatomy & Layers',
      si: 'අංගුලිකාවේ ව්‍යුහය නිරීක්ෂණය',
      ta: 'சடைமுளை அமைப்பை ஆராய்தல்',
    },
    summary: {
      en: 'No ongoing motion — rotate 360°, hover over any part to highlight it, and click directly on it to zoom in, or slide Explode Layers.',
      si: 'නිරන්තර චලනයකින් තොරව අංගුලිකාව 360° කරකවා බලන්න. ඕනෑම කොටසක් මතට කර්සරය ගෙන ගොස් කෙලින්ම ක්ලික් කර සමීපව නිරීක්ෂණය කරන්න.',
      ta: 'தொடர் அசைவின்றி 360° சுழற்றிப் பாருங்கள். எந்தப் பகுதியையும் நேரடியாகக் கிளிக் செய்து அருகில் காணலாம்.',
    },
    pathwayDetail: {
      en: 'Compare the intact companion villus on the left with the sliced-open cutaway villus on the right to see how the capillary cage wraps around the central green lacteal.',
      si: 'වම්පස ඇති සම්පූර්ණ අංගුලිකාවත් දකුණුපස ඇති හරස්කඩ අංගුලිකාවත් සංසන්දනය කර රුධිර කේශනාලිකා හා පයෝලස නාලිකාව පිහිටි ආකාරය බලන්න.',
      ta: 'இடதுபுற முழு சடைமுளையையும் வலதுபுற வெட்டுமுக சடைமுளையையும் ஒப்பிட்டு குருதி மயிர்த்துளைக்குழாய் மற்றும் பாற்குழாய் அமைப்பைப் பாருங்கள்.',
    },
    liverNote: {
      en: 'Open the Simulation menu to watch live nutrient absorption splitting into Blood Capillaries vs. Central Lacteal!',
      si: 'පෝෂක අවශෝෂණය වන මාර්ග දෙක සජීවීව බැලීමට වම්පස Simulation මෙනුව විවෘත කරන්න.',
      ta: 'இரு அகத்துறிஞ்சல் பாதைகளையும் நேரடியாகக் காண இடதுபுற Simulation மெனுவைத் திறக்கவும்.',
    },
  },
  both_pathways: {
    id: 'both_pathways',
    badge: {
      en: 'Live Dual Absorption',
      si: 'සජීවී පෝෂක අවශෝෂණය',
      ta: 'நேரடி இருவழி அகத்துறிஞ்சல்',
    },
    title: {
      en: 'How End Products of Digestion Are Absorbed',
      si: 'ජීර්ණ අන්තඵල අවශෝෂණය වන ආකාරය',
      ta: 'சமிபாட்டு இறுதி விளைபொருட்கள் அகத்துறிஞ்சப்படும் விதம்',
    },
    summary: {
      en: 'Watch digested nutrients cross the single-cell-thick epithelial wall and split cleanly into two separate transport systems!',
      si: 'ජීර්ණ අන්තඵල තුනී අපිච්ඡද බිත්තිය හරහා ගමන් කර වෙනම ප්‍රවාහන පද්ධති දෙකකට බෙදී යන ආකාරය බලන්න.',
      ta: 'சமிபாடடைந்த போசணைப் பதார்த்தங்கள் மெல்லிய சுவரைக் கடந்து இரு வெவ்வேறு கடத்தல் பாதைகளில் பிரிந்து செல்வதைப் பாருங்கள்.',
    },
    pathwayDetail: {
      en: 'Sky-blue particles (Glucose, Amino acids, Vitamins, Minerals) → enter Blood Capillaries. Golden droplets (Fatty acids & Glycerol) → enter the central green Lacteal.',
      si: 'නිල් අංශු (ග්ලූකෝස්, ඇමයිනෝ අම්ල, විටමින්, ඛනිජ ලවණ) → රුධිර කේශනාලිකා තුළට. රන්වන් බිඳිති (මේද අම්ල හා ග්ලිසරෝල්) → මධ්‍යම පයෝලස නාලිකාව තුළට.',
      ta: 'நீலத் துகள்கள் (குளுக்கோஸ், அமினோ அமிலம், விற்றமின், கனியுப்பு) → குருதி மயிர்த்துளைக்குழாய்க்குள். பொன்னிறத் துளிகள் (கொழுப்பமிலம் & கிளிசரோல்) → மையப் பாற்குழாய்க்குள்.',
    },
    liverNote: {
      en: 'Excess blood glucose is stored in the Liver as Glycogen and broken back into glucose whenever blood sugar drops. Unabsorbed waste enters the Large Intestine.',
      si: 'රුධිරයේ වැඩිපුර ග්ලූකෝස් අක්මාවේ ග්ලයිකොජන් ලෙස තැන්පත් වී, අඩු වූ විට නැවත ග්ලූකෝස් ලෙස රුධිරයට එක් වේ. ඉතිරි ද්‍රව්‍ය මහාන්ත්‍රයට යයි.',
      ta: 'மேலதிக குளுக்கோஸ் ஈரலில் கிளைக்கோஜனாகச் சேமிக்கப்பட்டுத் தேவையானபோது மீண்டும் குளுக்கோஸாக மாற்றப்படும். எஞ்சியவை பெருங்குடலுக்குச் செல்லும்.',
    },
  },
  blood_only: {
    id: 'blood_only',
    badge: {
      en: 'Blood Capillaries Route',
      si: 'රුධිර කේශනාලිකා මාර්ගය',
      ta: 'குருதி மயிர்த்துளைக்குழாய் பாதை',
    },
    title: {
      en: 'Absorption into Blood Capillaries',
      si: 'රුධිර කේශනාලිකා තුළට අවශෝෂණය',
      ta: 'குருதி மயிர்த்துளைக்குழாய்களில் அகத்துறிஞ்சல்',
    },
    summary: {
      en: 'Water-soluble digestion end products diffuse directly across the epithelial cells into the dense red-to-blue capillary network.',
      si: 'ජලයේ ද්‍රාව්‍ය ජීර්ණ අන්තඵල අපිච්ඡද සෛල හරහා කෙලින්ම රුධිර කේශනාලිකා ජාලය තුළට අවශෝෂණය වේ.',
      ta: 'நீரில் கரையும் சமிபாட்டு விளைபொருட்கள் நேரடியாகக் குருதி மயிர்த்துளைக்குழாய்களில் அகத்துறிஞ்சப்படுகின்றன.',
    },
    pathwayDetail: {
      en: '4 O/L Exam Items entering Blood Capillaries: (1) Amino acids, (2) Vitamins, (3) Mineral salts, (4) Monosaccharides (Glucose, Galactose, Fructose).',
      si: 'රුධිර කේශනාලිකා තුළට අවශෝෂණය වන ප්‍රධාන ද්‍රව්‍ය 4: (1) ඇමයිනෝ අම්ල, (2) විටමින්, (3) ඛනිජ ලවණ, (4) මොනොසැකරයිඩ (ග්ලූකෝස් / ගැලැක්ටෝස් / ෆෲක්ටෝස්).',
      ta: 'குருதி மயிர்த்துளைக்குழாய்களில் அகத்துறிஞ்சப்படும் 4 முக்கிய பதார்த்தங்கள்: (1) அமினோ அமிலங்கள், (2) விற்றமின்கள், (3) கனியுப்புகள், (4) ஒற்றைச்சர்க்கரைகள்.',
    },
    liverNote: {
      en: 'Nutrient-rich venous blood travels via the hepatic portal vein directly to the liver, which regulates blood glucose by converting excess glucose into glycogen.',
      si: 'මෙම පෝෂක සහිත රුධිරය අක්මාව වෙත ගෙන ගොස් වැඩිපුර ග්ලූකෝස් ග්ලයිකොජන් ලෙස ගබඩා කර රුධිර ග්ලූකෝස් මට්ටම පාලනය කරයි.',
      ta: 'இக்குருதி ஈரலுக்குச் சென்று மேலதிக குளுக்கோஸை கிளைக்கோஜனாகச் சேமித்து குருதி குளுக்கோஸ் அளவைக் கட்டுப்படுத்துகிறது.',
    },
  },
  lacteal_only: {
    id: 'lacteal_only',
    badge: {
      en: 'Lacteal (Lipid Route)',
      si: 'පයෝලස නාලිකා මාර්ගය',
      ta: 'பாற்குழாய் (கொழுப்புப் பாதை)',
    },
    title: {
      en: 'Absorption of Lipids into the Lacteal',
      si: 'මේද අම්ල හා ග්ලිසරෝල් පයෝලස නාලිකාවට අවශෝෂණය',
      ta: 'பாற்குழாயில் கொழுப்பு அகத்துறிஞ்சல்',
    },
    summary: {
      en: 'Fatty acids and glycerol produced by lipid digestion bypass the blood capillaries and enter the central lymphatic lacteal.',
      si: 'ලිපිඩ ජීර්ණයෙන් සෑදෙන මේද අම්ල හා ග්ලිසරෝල් රුධිර කේශනාලිකා වෙනුවට අංගුලිකාවේ මධ්‍යම පයෝලස නාලිකාව (වසා වාහිනිය) තුළට ඇතුළු වේ.',
      ta: 'லிப்பிட் சமிபாட்டினால் உருவாகும் கொழுப்பமிலம் மற்றும் கிளிசரோல் மையப் பாற்குழாய்க்குள் (நிணநீர் நாளம்) நுழைகின்றன.',
    },
    pathwayDetail: {
      en: '2 O/L Exam Items entering the Lacteal: Fatty acids + Glycerol → Lymphatic system (වසා පද්ධතිය) → eventually join the blood circulatory system.',
      si: 'පයෝලස නාලිකාවට ඇතුළු වන ද්‍රව්‍ය 2: මේද අම්ල + ග්ලිසරෝල් → වසා පද්ධතිය ඔස්සේ → අවසානයේ රුධිර සංසරණ පද්ධතියට ඇතුළු වේ.',
      ta: 'பாற்குழாய்க்குள் செல்லும் 2 பதார்த்தங்கள்: கொழுப்பமிலம் + கிளிசரோல் → நிணநீர் தொகுதி வழியே → குருதிச் சுற்றோட்டத்தை அடையும்.',
    },
    liverNote: {
      en: 'Because lipid droplets give lymph a milky-white appearance after a fatty meal, this central lymphatic tube is called a "lacteal" (Latin lactis = milk / පයෝලස)!',
      si: 'මේද බහුල ආහාරයකින් පසු මෙම වසා වාහිනිය කිරි පැහැයට හුරු වන නිසා එයට "පයෝලස නාලිකාව" (Lacteal) යන නම ලැබී ඇත.',
      ta: 'கொழுப்புணவுக்குப் பின் இதில் உள்ள நிணநீர் பால் போன்ற நிறத்தைப் பெறுவதால் இதற்கு பாற்குழாய் (Lacteal) எனப் பெயர் வந்தது.',
    },
  },
};

export function getVillusPartById(id: string | null): VillusPartInfo | null {
  if (!id) return null;
  return VILLUS_PARTS.find((p) => p.id === id) ?? null;
}
