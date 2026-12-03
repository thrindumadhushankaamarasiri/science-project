import type { Language } from '../store/useAppStore';
import type { LocalizedText } from './digestiveData';

export type SwallowingMode = 'explore' | 'breathing' | 'swallowing' | 'choking';

export interface SwallowingPartInfo {
  id: string;
  color: string;
  explodeOffset: [number, number, number];
  pullOffset: [number, number, number];
  pinOffset: [number, number, number];
  calloutSide: 'left' | 'right';
  /** Ideal side-profile close-up camera offset from separated part center */
  cameraOffset: [number, number, number];
  /** Alternate front/oblique close-up camera offset */
  frontCameraOffset: [number, number, number];
  name: LocalizedText;
  sinhalaTextbookLabel: string;
  roleBreathing: LocalizedText;
  roleSwallowing: LocalizedText;
}

export const SWALLOWING_PARTS: SwallowingPartInfo[] = [
  {
    id: 'epiglottis',
    color: '#d97706',
    explodeOffset: [0.22, 0.04, 0.06],
    pullOffset: [0.42, 0.06, 0.08],
    pinOffset: [0.06, 0.14, -0.02],
    calloutSide: 'left',
    cameraOffset: [0.78, 0.12, 0.18],
    frontCameraOffset: [0.18, 0.18, 0.82],
    name: {
      en: 'Epiglottis',
      si: 'අපිජිහ්විකාව',
      ta: 'மூச்சுக்குழல் மூடி (Epiglottis)',
    },
    sinhalaTextbookLabel: 'අපිජිහ්විකාව',
    roleBreathing: {
      en: 'Stands upright (open) so inhaled air passes freely from the pharynx into the larynx and trachea.',
      si: 'කෙළින් සිට විවෘතව පවතින නිසා ආශ්වාස වාතය බාධාවකින් තොරව ශ්වාසනාලයට ඇතුළු වේ.',
      ta: 'நிமிர்ந்து திறந்திருப்பதால் காற்று தடையின்றி மூச்சுக்குழாய்க்குள் செல்லும்.',
    },
    roleSwallowing: {
      en: 'Folds downward like a protective flap over the glottis (trachea entrance) to guide the food bolus safely into the oesophagus.',
      si: 'පහළට නැමී ශ්වාසනාල විවරය වසා දමා ආහාර ගුලිය ආරක්ෂිතව අන්නස්‍රෝතය වෙත යොමු කරයි.',
      ta: 'கீழ்நோக்கி மடிந்து மூச்சுக்குழாய் வாயிலை மூடி உணவைப் பாதுகாப்பாக உணவுக்குழாய்க்கு அனுப்புகிறது.',
    },
  },
  {
    id: 'nasal_cavity',
    color: '#e0858f',
    explodeOffset: [0.05, 0.34, 0.32],
    pullOffset: [0.34, 0.12, 0.14],
    pinOffset: [0.08, 0.08, 0.15],
    calloutSide: 'left',
    cameraOffset: [1.15, 0.12, 0.18],
    frontCameraOffset: [0.22, 0.1, 1.18],
    name: {
      en: 'Nasal Cavity',
      si: 'නාස් කුහරය',
      ta: 'மூக்குக்குழி',
    },
    sinhalaTextbookLabel: 'නාස් කුහරය',
    roleBreathing: {
      en: 'Entry airway that warms, moistens, and filters incoming air before it enters the pharynx.',
      si: 'ආශ්වාස වාතය පෙරීම, උණුසුම් කිරීම හා තෙත් කර ග්‍රසනිකාව වෙත යොමු කරයි.',
      ta: 'காற்றை வடிகட்டி, வெப்பமாக்கி, ஈரமாக்கி தொண்டைக்கு அனுப்புகிறது.',
    },
    roleSwallowing: {
      en: 'Sealed off at the back by the rising soft palate so food and drinks cannot enter the nose.',
      si: 'මෘදු තල්ල ඉහළ එසවීමෙන් පිටුපසින් වැසී ආහාර හෝ ජලය නාසයට ඇතුළු වීම වළක්වයි.',
      ta: 'மென் அண்ணம் மேலே எழும்புவதால் உணவு மூக்குக்குழிக்குள் செல்லாமல் தடுக்கப்படுகிறது.',
    },
  },
  {
    id: 'soft_palate',
    color: '#c95c6b',
    explodeOffset: [0.1, 0.18, 0.05],
    pullOffset: [0.38, 0.06, 0.04],
    pinOffset: [0.08, 0.03, -0.14],
    calloutSide: 'right',
    cameraOffset: [0.95, 0.05, 0.12],
    frontCameraOffset: [0.28, 0.08, 0.96],
    name: {
      en: 'Soft Palate & Uvula',
      si: 'මෘදු තල්ල සහ අලිජිහ්විකාව',
      ta: 'மென் அண்ணம் & உள்நாக்கு',
    },
    sinhalaTextbookLabel: 'මුඛ කුහරය (ඉහළ තල්ල)',
    roleBreathing: {
      en: 'Hangs relaxed downward so air flows smoothly from the nasal cavity into the pharynx.',
      si: 'ලිහිල්ව පහළට එල්ලී සිටින නිසා නාස් කුහරයේ සිට වාතය පහසුවෙන් ග්‍රසනිකාවට ගමන් කරයි.',
      ta: 'தளர்வாக இருப்பதால் மூக்குக்குழியிலிருந்து காற்று எளிதாகத் தொண்டைக்குச் செல்லும்.',
    },
    roleSwallowing: {
      en: 'Lifts upward to seal the nasopharynx, preventing food or liquids from going up into the nasal cavity.',
      si: 'ඉහළට එසවී නාසා ග්‍රසනිකාව වසා ආහාර නාසය දෙසට යාම වළක්වයි.',
      ta: 'மேலே உயர்ந்து மூக்குத் தொண்டையை மூடி உணவு மூக்கிற்குள் செல்வதைத் தடுக்கிறது.',
    },
  },
  {
    id: 'tongue',
    color: '#d9727b',
    explodeOffset: [0.12, 0.02, 0.34],
    pullOffset: [0.36, 0.02, 0.16],
    pinOffset: [0.08, 0.04, 0.14],
    calloutSide: 'left',
    cameraOffset: [1.05, 0.08, 0.24],
    frontCameraOffset: [0.2, 0.1, 1.05],
    name: {
      en: 'Tongue (Buccal Cavity)',
      si: 'දිව (මුඛ කුහරය)',
      ta: 'நாக்கு (வாய்க்குழி)',
    },
    sinhalaTextbookLabel: 'මුඛ කුහරය',
    roleBreathing: {
      en: 'Rests on the floor of the mouth keeping the oral cavity clear.',
      si: 'මුඛ කුහරයේ පතුලේ විවේකීව පිහිටයි.',
      ta: 'வாய்க்குழியின் அடிப்பகுதியில் ஓய்வாக இருக்கும்.',
    },
    roleSwallowing: {
      en: 'Presses upward and backward against the palate to push the chewed food bolus (ආහාර ගුලිය) into the pharynx.',
      si: 'ඉහළට හා පසුපසට තෙරපී සැපූ ආහාර ගුලිය ග්‍රසනිකාව වෙත තල්ලු කරයි.',
      ta: 'மேலும் பின்னும் அழுத்தி உணவு உருண்டையைத் தொண்டைக்குள் தள்ளுகிறது.',
    },
  },
  {
    id: 'pharynx',
    color: '#e6a5b2',
    explodeOffset: [-0.26, 0.12, -0.2],
    pullOffset: [0.3, 0.04, -0.1],
    pinOffset: [0.02, 0.22, -0.22],
    calloutSide: 'right',
    cameraOffset: [1.45, 0.08, 0.1],
    frontCameraOffset: [0.25, 0.1, 1.48],
    name: {
      en: 'Pharynx (Crossroads)',
      si: 'ග්‍රසනිකාව',
      ta: 'தொண்டை',
    },
    sinhalaTextbookLabel: 'ග්‍රසනිකාව',
    roleBreathing: {
      en: 'Common chamber connecting nasal cavity to the larynx and trachea for air passage.',
      si: 'නාස් කුහරය සහ ශ්වාසනාලය සම්බන්ධ කරන පොදු වායු මාර්ගයයි.',
      ta: 'மூக்குக்குழியையும் மூச்சுக்குழாயையும் இணைக்கும் பொது வழி.',
    },
    roleSwallowing: {
      en: 'Shared crossroads of air and food! Contracts reflexively to direct the bolus past the closed epiglottis into the oesophagus.',
      si: 'වාතය සහ ආහාර යන දෙකටම පොදු මාර්ගයයි! වැසුණු අපිජිහ්විකාව පසු කර ආහාර ගුලිය අන්නස්‍රෝතයට යොමු කරයි.',
      ta: 'காற்றும் உணவும் கடக்கும் பொது சந்திப்பு! உணவை உணவுக்குழாய்க்குள் செலுத்துகிறது.',
    },
  },
  {
    id: 'larynx_trachea',
    color: '#9ec4de',
    explodeOffset: [0.05, -0.22, 0.22],
    pullOffset: [0.36, -0.04, 0.14],
    pinOffset: [0.08, -0.1, 0.12],
    calloutSide: 'left',
    cameraOffset: [1.5, 0.04, 0.28],
    frontCameraOffset: [0.22, 0.06, 1.52],
    name: {
      en: 'Larynx & Trachea',
      si: 'ස්වරාලය සහ ශ්වාසනාලය',
      ta: 'குரல்வளை & மூச்சுக்குழாய்',
    },
    sinhalaTextbookLabel: 'ශ්වාසනාලය',
    roleBreathing: {
      en: 'Stays open and reinforced by C-shaped cartilage rings to carry oxygen directly to the lungs.',
      si: 'C-හැඩැති කාටිලේජ වළලු මගින් විවෘතව තබා පෙනහළු වෙත ඔක්සිජන් ගෙන යයි.',
      ta: 'C-வடிவ குருத்தெலும்பு வளையங்களால் திறந்திருந்து நுரையீரலுக்குக் காற்றைக் கொண்டு செல்கிறது.',
    },
    roleSwallowing: {
      en: 'Lifts slightly upward (you can feel your Adam’s apple rise!) so the epiglottis tilts cleanly over its top opening.',
      si: 'තරමක් ඉහළට එසවේ (ගිලින විට උගුරු ඇටය ඉහළ යනු දැනේ!) එවිට අපිජිහ්විකාව මගින් ශ්වාසනාල විවරය සම්පූර්ණයෙන් වැසේ.',
      ta: 'சற்று மேலே உயரும்; அப்போது மூச்சுக்குழல் மூடி அதன் வாயிலை முழுமையாக மூடும்.',
    },
  },
  {
    id: 'oesophagus',
    color: '#c96267',
    explodeOffset: [0.05, -0.22, -0.3],
    pullOffset: [0.36, -0.04, -0.14],
    pinOffset: [0.08, -0.1, -0.1],
    calloutSide: 'right',
    cameraOffset: [1.5, 0.04, -0.16],
    frontCameraOffset: [-0.28, 0.06, -1.52],
    name: {
      en: 'Oesophagus',
      si: 'අන්නස්‍රෝතය',
      ta: 'உணவுக்குழாய்',
    },
    sinhalaTextbookLabel: 'අන්නස්‍රෝතය',
    roleBreathing: {
      en: 'Remains gently collapsed behind the trachea while air travels down the front windpipe.',
      si: 'ශ්වාසනාලයට පිටුපසින් විවේකීව පිහිටයි.',
      ta: 'மூச்சுக்குழாய்க்குப் பின்னால் ஓய்வாக இருக்கும்.',
    },
    roleSwallowing: {
      en: 'Opens directly behind the trachea to receive the food bolus and propel it to the stomach by Peristalsis.',
      si: 'ශ්වාසනාලයට පිටුපසින් විවෘත වී ආහාර ගුලිය ලබා ගෙන ක්‍රමාකුංචනය මගින් ආමාශයට ගෙන යයි.',
      ta: 'உணவு உருண்டையைப் பெற்று அலை இயக்கத்தின் மூலம் இரைப்பைக்குக் கொண்டு செல்கிறது.',
    },
  },
];

export function getSwallowingPartById(id: string | null): SwallowingPartInfo | undefined {
  if (!id) return undefined;
  return SWALLOWING_PARTS.find((p) => p.id === id);
}

export const SWALLOWING_MODE_INFO: Record<
  SwallowingMode,
  {
    title: LocalizedText;
    badge: LocalizedText;
    summary: LocalizedText;
    steps: Record<Language, string[]>;
  }
> = {
  explore: {
    title: {
      en: 'Explore 3D Anatomy (Fig. 6.3 Static View)',
      si: '3D ව්‍යුහය පරීක්ෂා කරන්න (6.3 රූපය)',
      ta: '3D உடற்கூறியலை ஆராய்க (படம் 6.3)',
    },
    badge: {
      en: 'Explore Mode • Click + to Separate & Zoom',
      si: 'පරීක්ෂා ක්‍රමය • වෙන් කර බැලීමට + ක්ලික් කරන්න',
      ta: 'ஆய்வு நிலை • பிரித்துப் பார்க்க + கிளிக் செய்க',
    },
    summary: {
      en: 'Inspect the upper airway and digestive crossroads calmly with no ongoing animation. Click any + pin (or structure below) to cleanly separate that part and zoom in 360°, or use the Explode slider.',
      si: 'චලන නොමැතිව ඉහළ ශ්වසන හා ආහාර මාර්ග හන්දිය නිදහසේ පරීක්ෂා කරන්න. ඕනෑම + සලකුණක් ක්ලික් කර එම කොටස වෙන් කර සමීපව බලන්න, නැතහොත් ඉහළින් ඇති Breathing / Swallowing ක්‍රියාකාරකම් තෝරන්න.',
      ta: 'அசைவுகள் இன்றி மேல் சுவாச மற்றும் உணவுப் பாதையை அமைதியாக ஆராயுங்கள். எந்த + குறியையும் கிளிக் செய்து அப்பகுதியைத் தனியாகப் பிரித்து நெருக்கமாகப் பார்க்கலாம்.',
    },
    steps: {
      en: [
        'Click any + pin on the 3D model to pull that structure cleanly outward and zoom right in.',
        'Drag the Explode slider below to separate all 7 structures of Figure 6.3 at once.',
        'Switch to Breathing, Swallowing, or Talking Risk above whenever you want to watch the live animation.',
      ],
      si: [
        'ඕනෑම + සලකුණක් ක්ලික් කර එම කොටස අනෙක් කොටස් වලින් වෙන් කර සමීපව බලන්න.',
        'පහළ Explode ස්ලයිඩරය ඇද 6.3 රූපයේ කොටස් 7ම එකවර වෙන් කර බලන්න.',
        'සජීවී ක්‍රියාවලිය බැලීමට අවශ්‍ය විට ඉහළින් Breathing හෝ Swallowing තෝරන්න.',
      ],
      ta: [
        'எந்த + குறியையும் கிளிக் செய்து அப்பகுதியைத் தனியாகப் பிரித்து நெருக்கமாகப் பாருங்கள்.',
        'கீழே உள்ள Explode ஸ்லைடரை இழுத்து 7 பகுதிகளையும் ஒரே நேரத்தில் பிரித்துப் பாருங்கள்.',
        'நேரடி அசைவைப் பார்க்க மேலே உள்ள Breathing அல்லது Swallowing ஐத் தேர்ந்தெடுக்கவும்.',
      ],
    },
  },
  breathing: {
    title: {
      en: 'Normal Breathing (Left Diagram — Fig. 6.3)',
      si: 'සාමාන්‍ය ශ්වසනය (6.3 වම් රූපය)',
      ta: 'சாதாரண சுவாசம் (படம் 6.3 இடது)',
    },
    badge: {
      en: 'Epiglottis OPEN • Airway Clear',
      si: 'අපිජිහ්විකාව විවෘතයි • වායු මාර්ගය නිදහස්',
      ta: 'மூச்சுக்குழல் மூடி திறந்துள்ளது',
    },
    summary: {
      en: 'During breathing, the Epiglottis stands upright and the Soft Palate hangs relaxed. Blue airflow travels from the Nasal Cavity through the Pharynx straight down into the Trachea.',
      si: 'ශ්වසනයේදී අපිජිහ්විකාව කෙළින් විවෘතව පවතින අතර මෘදු තල්ල ලිහිල්ව ඇත. නාස් කුහරයෙන් ඇතුළු වන වාතය ග්‍රසනිකාව හරහා කෙලින්ම ශ්වාසනාලයට ගමන් කරයි.',
      ta: 'சுவாசிக்கும்போது மூச்சுக்குழல் மூடி நிமிர்ந்து திறந்திருக்கும். மூக்குக்குழியில் நுழையும் காற்று தொண்டை வழியாக நேரடியாக மூச்சுக்குழாய்க்குச் செல்லும்.',
    },
    steps: {
      en: [
        'Air enters through the Nasal Cavity (warmed, moistened & filtered).',
        'Passes behind the relaxed Soft Palate into the Pharynx.',
        'Epiglottis remains upright/open -> air flows freely down the Trachea to the lungs.',
      ],
      si: [
        'වාතය නාස් කුහරයෙන් ඇතුළු වේ (පෙරී, උණුසුම් වී, තෙත් වේ).',
        'ලිහිල් මෘදු තල්ල පසු කර ග්‍රසනිකාවට පැමිණේ.',
        'අපිජිහ්විකාව විවෘත නිසා වාතය ශ්වාසනාලය ඔස්සේ පෙනහළු වෙත ගමන් කරයි.',
      ],
      ta: [
        'காற்று மூக்குக்குழி வழியாக உள்ளே நுழைகிறது.',
        'தளர்வான மென் அண்ணத்தைக் கடந்து தொண்டைக்குச் செல்கிறது.',
        'மூச்சுக்குழல் மூடி திறந்திருப்பதால் காற்று மூச்சுக்குழாயில் செல்கிறது.',
      ],
    },
  },
  swallowing: {
    title: {
      en: 'Swallowing Food Bolus (Right Diagram — Fig. 6.3)',
      si: 'ආහාර ගුලිය ගිලීම (6.3 දකුණු රූපය)',
      ta: 'உணவு உருண்டையை விழுங்குதல் (படம் 6.3 வலது)',
    },
    badge: {
      en: 'Epiglottis CLOSED • Safe Entry to Oesophagus',
      si: 'අපිජිහ්විකාව වැසී ඇත • අන්නස්‍රෝතයට ආරක්ෂිතව',
      ta: 'மூச்சுக்குழல் மூடி மூடியுள்ளது',
    },
    summary: {
      en: 'Notice the exact 3 coordinated movements shown by the black arrows in Figure 6.3: (1) Tongue pushes bolus back, (2) Soft Palate rises to block the nose, (3) Larynx lifts up and the Epiglottis folds down to seal the Trachea!',
      si: '6.3 රූපයේ ඊතල වලින් පෙන්වන ප්‍රධාන චලන 3 බලන්න: (1) දිව මගින් ආහාර ගුලිය පසුපසට තල්ලු කිරීම, (2) මෘදු තල්ල ඉහළ ගොස් නාස් කුහරය වැසීම, (3) ස්වරාලය ඉහළ ගොස් අපිජිහ්විකාව නැමී ශ්වාසනාලය වැසීම!',
      ta: 'படம் 6.3 இல் உள்ள 3 முக்கிய இயக்கங்களைப் பாருங்கள்: (1) நாக்கு உணவைப் பின்னோக்கித் தள்ளுதல், (2) மென் அண்ணம் மூக்குக்குழியை மூடுதல், (3) குரல்வளை உயர்ந்து மூச்சுக்குழல் மூடி மூச்சுக்குழாயை மூடுதல்!',
    },
    steps: {
      en: [
        'Tongue presses upward & backward pushing the food bolus (ආහාර ගුලිය) into the pharynx.',
        'Soft Palate elevates to seal the nasal cavity — stopping food entering the nose.',
        'Larynx moves upward and the Epiglottis folds DOWN over the glottis, sealing the Trachea.',
        'Food bolus slides smoothly over the closed epiglottis down into the Oesophagus, then breathing resumes!',
      ],
      si: [
        'දිව ඉහළට හා පසුපසට තෙරපී ආහාර ගුලිය ග්‍රසනිකාවට තල්ලු කරයි.',
        'මෘදු තල්ල ඉහළ එසවී නාස් කුහරය වසා දමයි.',
        'ස්වරාලය ඉහළට එසවී අපිජිහ්විකාව පහළට නැමී ශ්වාසනාල විවරය සම්පූර්ණයෙන් වසයි.',
        'ආහාර ගුලිය ආරක්ෂිතව අන්නස්‍රෝතයට ඇතුළු වූ පසු අපිජිහ්විකාව නැවත විවෘත වේ!',
      ],
      ta: [
        'நாக்கு உணவு உருண்டையைத் தொண்டைக்குள் தள்ளுகிறது.',
        'மென் அண்ணம் மேலே எழும்பி மூக்குக்குழியை மூடுகிறது.',
        'குரல்வளை உயர்ந்து மூச்சுக்குழல் மூடி கீழ்நோக்கி மடிந்து மூச்சுக்குழாயை மூடுகிறது.',
        'உணவு உணவுக்குழாய்க்குள் சென்றபின் மூச்சுக்குழல் மூடி மீண்டும் திறக்கிறது!',
      ],
    },
  },
  choking: {
    title: {
      en: 'Real-World Safety: Talking / Laughing While Swallowing',
      si: 'සැබෑ ජීවිත ආරක්ෂාව: ආහාර ගිලින විට කතා කිරීම (පිට උගුරේ යාම)',
      ta: 'பாதுகாப்பு: சாப்பிடும்போது பேசுதல் (புரையேறுதல்)',
    },
    badge: {
      en: 'WARNING • Epiglottis Incomplete Closure',
      si: 'අවවාදයයි • අපිජිහ්විකාව නිසි ලෙස නොවැසීම',
      ta: 'எச்சரிக்கை • மூச்சுக்குழல் மூடி முழுமையாக மூடவில்லை',
    },
    summary: {
      en: 'Speaking requires exhaled air vibrating the vocal cords in the larynx — which forces the Epiglottis OPEN! If you talk or laugh while swallowing, food can slip toward the Trachea, triggering an urgent Cough Reflex to blast it out.',
      si: 'කතා කිරීමේදී පෙනහළු වලින් වාතය ස්වරාලය හරහා පිට වීමට අපිජිහ්විකාව විවෘත විය යුතුය. ආහාර ගිලින විට කතා කළහොත් ආහාර ශ්වාසනාලය දෙසට ගොස් "පිට උගුරේ යාම" (කැස්ස ප්‍රතීකය) ඇති වේ!',
      ta: 'பேசும்போது காற்று வெளியேற மூச்சுக்குழல் மூடி திறந்திருக்க வேண்டும். விழுங்கும்போது பேசினால் உணவு மூச்சுக்குழாயில் நுழைய முயன்று கடுமையான இருமலை (புரையேறுதல்) ஏற்படுத்தும்!',
    },
    steps: {
      en: [
        'Talking forces air upward from the trachea, preventing the Epiglottis from fully closing.',
        'Food particles enter the larynx entrance instead of the oesophagus (aspiration / choking).',
        'Sensory nerves immediately trigger a forceful Cough Reflex to expel the particle out of the airway!',
      ],
      si: [
        'කතා කිරීමේදී ශ්වාසනාලයෙන් ඉහළ එන වාතය නිසා අපිජිහ්විකාව සම්පූර්ණයෙන් වැසීම වැළකේ.',
        'ආහාර කොටස් අන්නස්‍රෝතය වෙනුවට ශ්වාසනාල විවරයට ඇතුළු වීමට උත්සාහ කරයි.',
        'ස්නායු ප්‍රතීකයක් මගින් වහාම ප්‍රබල කැස්සක් ඇති කර ආහාර කොටස පිටතට තල්ලු කරයි!',
      ],
      ta: [
        'பேசும்போது காற்று மேலே வருவதால் மூச்சுக்குழல் மூடி முழுமையாக மூடாது.',
        'உணவுத் துகள் மூச்சுக்குழாய் வாயிலில் நுழைய முயலும்.',
        'உடனடியாக வலுவான இருமல் அனிச்சை ஏற்பட்டு அதனை வெளியேற்றும்!',
      ],
    },
  },
};
