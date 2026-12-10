import type { BodySystemId, Language } from '../store/useAppStore';
import { URINARY_ORGANS } from './urinaryData';

export type LocalizedText = Record<Language, string>;

export interface EnzymeEntry {
  enzyme: LocalizedText;
  substrate: LocalizedText;
  product: LocalizedText;
  medium: LocalizedText;
}

export interface OrganInfo {
  id: string;
  system: BodySystemId;
  color: string;
  /** Direction vector in Three.js world space (X right, Y up, Z front) when exploding */
  explodeOffset: [number, number, number];
  /** Extra pull offset when specifically clicked & separated */
  pullOffset: [number, number, number];
  /** Anchor offset from organ center for BioDigital '+' / '-' callout pin */
  pinOffset: [number, number, number];
  /** Side of the pin where the leader line & label box extend */
  calloutSide: 'left' | 'right';
  /** Ideal close-up camera offset from live organ center (anterior / front view) */
  cameraOffset: [number, number, number];
  /** Ideal close-up camera offset from live organ center (posterior / back view) */
  posteriorCameraOffset: [number, number, number];
  /** Optional blocking organs to gently fade semi-transparent during close-up zoom */
  revealGhostOrgans?: string[];
  name: LocalizedText;
  subtitle: LocalizedText;
  definition: LocalizedText;
  functions: Record<Language, string[]>;
  examTips: Record<Language, string[]>;
  enzymes?: EnzymeEntry[];
}

export interface SystemMetadata {
  id: BodySystemId;
  modelPath: string;
  diagramPath: string;
  gradeTag: string;
  name: LocalizedText;
  description: LocalizedText;
  accent: string;
}

export const SYSTEMS_META: Record<BodySystemId, SystemMetadata> = {
  digestive: {
    id: 'digestive',
    modelPath: '/models/digestive_system.glb',
    diagramPath: '/diagrams/digestive-diagram.svg',
    gradeTag: 'Grade 11 • Unit 6 (Human Body Processes)',
    name: {
      en: 'Human Digestive System',
      si: 'මිනිස් ආහාර ජීර්ණ පද්ධතිය',
      ta: 'மனித சமிபாட்டுத் தொகுதி',
    },
    description: {
      en: 'Breaks down complex insoluble food into simple soluble nutrients for absorption into blood and lymph.',
      si: 'සංකීර්ණ අද්‍රාව්‍ය ආහාර සරල ද්‍රාව්‍ය පෝෂක බවට බිඳ හෙළා රුධිරයට හා වසා තරලයට අවශෝෂණය කරන පද්ධතියයි.',
      ta: 'சிக்கலான கரையாத உணவை எளிய கரையும் போசணைப் பொருட்களாக உடைத்து இரத்தத்தில் அகத்துறிஞ்சும் தொகுதி.',
    },
    accent: 'from-rose-500 to-amber-500',
  },
  respiratory: {
    id: 'respiratory',
    modelPath: '/models/respiratory_system.glb',
    diagramPath: '/diagrams/respiratory-diagram.svg',
    gradeTag: 'Grade 11 • Unit 6 (Human Body Processes)',
    name: {
      en: 'Human Respiratory System',
      si: 'මිනිස් ශ්වසන පද්ධතිය',
      ta: 'மனித சுவாசத் தொகுதி',
    },
    description: {
      en: 'Supplies oxygen to the blood for cellular respiration and removes carbon dioxide from the body.',
      si: 'සෛලීය ශ්වසනය සඳහා රුධිරයට ඔක්සිජන් ලබා දෙන අතර කාබන් ඩයොක්සයිඩ් ශරීරයෙන් බැහැර කරයි.',
      ta: 'கலச்சுவாசத்திற்குத் தேவையான ஒட்சிசனை இரத்தத்திற்கு வழங்கி காபனீரொட்சைட்டை வெளியேற்றும் தொகுதி.',
    },
    accent: 'from-cyan-500 to-sky-500',
  },
  urinary: {
    id: 'urinary',
    modelPath: '/models/urinary_system.glb',
    diagramPath: '/diagrams/urinary-diagram.svg',
    gradeTag: 'Grade 11 • Unit 6 (Excretion • Figure 6.12)',
    name: {
      en: 'Human Excretory (Urinary) System',
      si: 'මිනිස් බහිස්ස්‍රාවී (මූත්‍රවාහිනී) පද්ධතිය',
      ta: 'மனித கழிவகற்றல் (சிறுநீர்த்) தொகுதி',
    },
    description: {
      en: 'Kidneys filter urea, excess water and salts from the blood; ureters, bladder and urethra carry the urine out of the body.',
      si: 'වෘක්ක මගින් රුධිරයෙන් යූරියා, අතිරික්ත ජලය සහ ලවණ පෙරා ඉවත් කරන අතර මූත්‍රවාහිනී, මූත්‍රාශය සහ මූත්‍ර මාර්ගය මගින් මූත්‍ර ශරීරයෙන් පිටතට ගෙන යයි.',
      ta: 'சிறுநீரகங்கள் குருதியிலிருந்து யூரியா, மிகை நீர், உப்புகளை வடிகட்டுகின்றன; சிறுநீர்க் குழாய்கள், சிறுநீர்ப்பை, சிறுநீர்த்தாரை ஆகியவை சிறுநீரை உடலுக்கு வெளியே கொண்டு செல்கின்றன.',
    },
    accent: 'from-rose-600 to-amber-500',
  },
};

export const DIGESTIVE_ORGANS: OrganInfo[] = [
  {
    id: 'mouth',
    system: 'digestive',
    color: '#e58e94',
    explodeOffset: [0, 0.45, 0.35],
    pullOffset: [0, 0.12, 0.32],
    pinOffset: [0.06, -0.02, 0.14],
    calloutSide: 'right',
    cameraOffset: [0.22, 0.08, 0.92],
    posteriorCameraOffset: [0.22, 0.08, -0.92],
    name: {
      en: 'Mouth (Buccal Cavity)',
      si: 'මුඛ කුහරය සහ ග්‍රසනිකාව',
      ta: 'வாய்க்குழி மற்றும் தொண்டை',
    },
    subtitle: {
      en: 'Ingestion & Start of Mechanical + Chemical Digestion',
      si: 'ආහාර ගැනීම සහ යාන්ත්‍රික + රසායනික ජීර්ණයේ ආරම්භය',
      ta: 'உணவு உள்ளெடுத்தல் & பொறிமுறை + இரசாயன சமிபாட்டின் ஆரம்பம்',
    },
    definition: {
      en: 'The entry chamber of the alimentary canal containing teeth, tongue, palate, and epiglottis. Mechanical chewing increases the surface area of food for enzyme action.',
      si: 'ආහාර මාර්ගයේ ආරම්භක කුහරය වන අතර දත්, දිව, තල්ල සහ අපිජිහ්විකාව අඩංගු වේ. ආහාර සැපීම මගින් එන්සයිම ක්‍රියාකාරිත්වය සඳහා පෘෂ්ඨ වර්ගඵලය වැඩි කරයි.',
      ta: 'உணவுக் கால்வாயின் ஆரம்ப அறையாகும். பற்கள், நாக்கு, அண்ணம் மற்றும் மூச்சுக்குழல் மூடி ஆகியவற்றைக் கொண்டுள்ளது.',
    },
    functions: {
      en: [
        'Teeth grind and break food into smaller pieces (mechanical digestion).',
        'Tongue mixes food with saliva to form a soft rounded mass called a bolus.',
        'Epiglottis closes the trachea entrance during swallowing to prevent food entering the windpipe.',
      ],
      si: [
        'දත් මගින් ආහාර කුඩා කැබලිවලට කඩා ඇඹරීම (යාන්ත්‍රික ජීර්ණය).',
        'දිව මගින් ආහාර ඛේටය සමඟ මිශ්‍ර කර ගුළියක් (bolus) සාදයි.',
        'ආහාර ගිලින විට අපිජිහ්විකාව ශ්වාසනාල විවරය වසා ආහාර ඇතුළු වීම වළක්වයි.',
      ],
      ta: [
        'பற்கள் உணவைச் சிறிய துண்டுகளாக உடைக்கின்றன (பொறிமுறை சமிபாடு).',
        'நாக்கு உணவை உமிழ்நீருடன் கலந்து உருண்டையாக (bolus) மாற்றுகிறது.',
        'விழுங்கும் போது உணவு மூச்சுக்குழாய்க்குள் செல்வதை மூச்சுக்குழல் மூடி தடுக்கிறது.',
      ],
    },
    examTips: {
      en: [
        'Remember: Starch digestion begins right in the mouth via salivary amylase (ptyalin).',
        'O/L favorite question: State the role of the epiglottis during swallowing.',
      ],
      si: [
        'මතක තබා ගන්න: පිෂ්ටය ජීර්ණය මුඛ කුහරයේදීම ඛේට ඇමයිලේස් (ටයලින්) මගින් ආරම්භ වේ.',
        'O/L විභාග ප්‍රශ්නය: ආහාර ගිලීමේදී අපිජිහ්විකාවේ කෘත්‍යය සඳහන් කරන්න.',
      ],
      ta: [
        'நினைவில் கொள்ளுங்கள்: மாப்பொருள் சமிபாடு வாய்க்குழியிலேயே உமிழ்நீர் அமைலேஸால் ஆரம்பமாகிறது.',
        'O/L முக்கிய கேள்வி: விழுங்கும் போது மூச்சுக்குழல் மூடியின் தொழிற்பாடு யாது?',
      ],
    },
  },
  {
    id: 'salivary_glands',
    system: 'digestive',
    color: '#edb875',
    explodeOffset: [0, 0.42, 0.55],
    pullOffset: [0, 0.1, 0.36],
    pinOffset: [-0.18, 0.02, 0.06],
    calloutSide: 'left',
    cameraOffset: [-0.55, 0.12, 0.9],
    posteriorCameraOffset: [-0.55, 0.12, -0.9],
    name: {
      en: 'Salivary Glands',
      si: 'ඛේට ග්‍රන්ථි',
      ta: 'உமிழ்நீர்ச் சுரப்பிகள்',
    },
    subtitle: {
      en: 'Parotid, Submandibular & Sublingual Glands',
      si: 'කර්ණමූල, අධෝහනුක සහ අධෝජිහ්වික ඛේට ග්‍රන්ථි',
      ta: 'காதடி, கீழ்த்தாடை மற்றும் நாவடிச் சுரப்பிகள்',
    },
    definition: {
      en: 'Three pairs of exocrine glands around the mouth that secrete saliva containing water, mucus, and salivary amylase (ptyalin) into the buccal cavity.',
      si: 'මුඛ කුහරය වටා පිහිටි ග්‍රන්ථි යුගල තුනකි. මේවා ජලය, ශ්ලේෂ්මල සහ ඛේට ඇමයිලේස් (ටයලින්) අඩංගු ඛේටය ශ්‍රාවය කරයි.',
      ta: 'வாய்க்குழியைச் சுற்றி அமைந்துள்ள மூன்று சோடி சுரப்பிகளாகும். இவை நீர், சீதம் மற்றும் அமைலேஸ் கொண்ட உமிழ்நீரைச் சுரக்கின்றன.',
    },
    functions: {
      en: [
        'Moistens and lubricates food with mucus for easy swallowing.',
        'Secretes salivary amylase (ptyalin) to partially digest starch into maltose.',
        'Provides a slightly alkaline/neutral medium (pH ~6.8–7.0) for amylase activity.',
      ],
      si: [
        'ආහාර තෙත් කර ගිලීම පහසු කරයි.',
        'ඛේට ඇමයිලේස් (ටයලින්) මගින් පිෂ්ටය මෝල්ටෝස් බවට අර්ධ ලෙස ජීර්ණය කරයි.',
        'ඇමයිලේස් ක්‍රියාකාරිත්වය සඳහා උදාසීන / මඳ ක්ෂාරීය මාධ්‍යයක් සපයයි.',
      ],
      ta: [
        'உணவை ஈரமாக்கி விழுங்குவதை எளிதாக்குகிறது.',
        'உமிழ்நீர் அமைலேஸ் மாப்பொருளை மோல்டோஸாகப் பகுதியளவு சமிபாடடையச் செய்கிறது.',
        'அமைலேஸ் தொழிற்பாட்டிற்கு நடுநிலை / இலேசான கார ஊடகத்தை வழங்குகிறது.',
      ],
    },
    enzymes: [
      {
        enzyme: { en: 'Salivary Amylase (Ptyalin)', si: 'ඛේට ඇමයිලේස් (ටයලින්)', ta: 'உமிழ்நீர் அமைலேஸ்' },
        substrate: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
        product: { en: 'Maltose', si: 'මෝල්ටෝස්', ta: 'மோல்டோஸ்' },
        medium: { en: 'Neutral / Slightly Alkaline', si: 'උදාසීන / මඳ ක්ෂාරීය', ta: 'நடுநிலை / மென் காரம்' },
      },
    ],
    examTips: {
      en: [
        'Starch -> Maltose happens ONLY partially in the mouth because food stays there briefly.',
      ],
      si: [
        'ආහාර මුඛයේ රැඳෙන කාලය කෙටි නිසා පිෂ්ටය මෝල්ටෝස් බවට පත් වන්නේ අර්ධ වශයෙනි.',
      ],
      ta: [
        'உணவு வாயில் குறுகிய நேரம் மட்டுமே இருப்பதால் மாப்பொருள் சமிபாடு பகுதியளவே நடைபெறும்.',
      ],
    },
  },
  {
    id: 'oesophagus',
    system: 'digestive',
    color: '#d67075',
    explodeOffset: [0, 0.25, -0.25],
    pullOffset: [0, 0.04, 0.28],
    pinOffset: [0.03, 0.08, 0.07],
    calloutSide: 'right',
    cameraOffset: [0.32, 0.06, 1.35],
    posteriorCameraOffset: [-0.32, 0.06, -1.35],
    name: {
      en: 'Oesophagus',
      si: 'අන්නස්‍රෝතය',
      ta: 'உணவுக்குழாய்',
    },
    subtitle: {
      en: 'Muscular Tube Connecting Pharynx to Stomach',
      si: 'ග්‍රසනිකාව ආමාශයට සම්බන්ධ කරන පේශිමය නාලය',
      ta: 'தொண்டையை இரைப்பையுடன் இணைக்கும் தசைக்குழாய்',
    },
    definition: {
      en: 'A muscular tube running behind the trachea through the diaphragm into the stomach. No digestive enzymes are secreted here.',
      si: 'ශ්වාසනාලයට පිටුපසින් ප්‍රාචීරය හරහා ආමාශය දක්වා දිවෙන පේශිමය නාලයයි. මෙහිදී ජීර්ණ එන්සයිම ශ්‍රාවය නොවේ.',
      ta: 'மூச்சுக்குழாய்க்குப் பின்னால் உதரவிதானத்தைக் கடந்து இரைப்பைக்குச் செல்லும் தசைக்குழாய். இங்கு சமிபாட்டு நொதியங்கள் சுரக்கப்படுவதில்லை.',
    },
    functions: {
      en: [
        'Pushes the food bolus downward to the stomach using rhythmic wave-like muscular contractions called peristalsis.',
        'Secretes mucus to reduce friction as food travels downward.',
      ],
      si: [
        'ක්‍රමාකුංචනය (peristalsis) නම් රිද්මයානුකූල පේශි සංකෝචන මගින් ආහාර ගුළිය ආමාශය වෙත ගෙන යයි.',
        'ඝර්ෂණය අඩු කිරීමට ශ්ලේෂ්මල ශ්‍රාවය කරයි.',
      ],
      ta: [
        'சுருங்கி விரியும் அலை இயக்கத்தின் (peristalsis) மூலம் உணவு உருண்டையை இரைப்பைக்குத் தள்ளுகிறது.',
        'உராய்வைக் குறைக்க சீதத்தைச் சுரக்கிறது.',
      ],
    },
    examTips: {
      en: [
        'Peristalsis works even against gravity (circular muscles contract behind the bolus while longitudinal muscles relax ahead).',
      ],
      si: [
        'ක්‍රමාකුංචනය යනු කුමක්දැයි අර්ථ දැක්වීම O/L විභාගයේ නිතර අසන ප්‍රශ්නයකි.',
      ],
      ta: [
        'உணவுக்குழாயின் அலை இயக்கம் (Peristalsis) O/L தேர்வில் அடிக்கடி கேட்கப்படும் முக்கிய பகுதி.',
      ],
    },
  },
  {
    id: 'stomach',
    system: 'digestive',
    color: '#db666b',
    explodeOffset: [0.42, 0.08, 0.35],
    pullOffset: [0.16, 0.03, 0.32],
    pinOffset: [0.13, 0.04, 0.16],
    calloutSide: 'right',
    cameraOffset: [0.42, 0.1, 1.05],
    posteriorCameraOffset: [0.35, 0.08, -1.08],
    name: {
      en: 'Stomach',
      si: 'ආමාශය',
      ta: 'இரைப்பை',
    },
    subtitle: {
      en: 'J-Shaped Muscular Sac • Protein Digestion Begins',
      si: 'J හැඩැති පේශිමය මල්ල • ප්‍රෝටීන් ජීර්ණයේ ආරම්භය',
      ta: 'J-வடிவ தசைப்பை • புரத சமிபாட்டின் ஆரம்பம்',
    },
    definition: {
      en: 'A J-shaped, thick-walled muscular organ that churns food with gastric juice (containing HCl, pepsin, rennin in infants, and mucus) for 3–4 hours to form acidic chyme.',
      si: 'J හැඩැති පේශිමය අවයවයකි. මෙහිදී ආහාර ආමාශයික යුෂය (HCl, පෙප්සින්, ළදරුවන්ගේ රෙනින් සහ ශ්ලේෂ්මල) සමඟ මිශ්‍ර කර පැය 3–4ක් අඹරා ආම්ලික කයිමය (chyme) සාදයි.',
      ta: 'J-வடிவ தசையாலான உறுப்பு. உணவை இரைப்பைச் சாற்றுடன் (HCl, பெப்சின், ரெனின், சீதம்) 3–4 மணி நேரம் கடைந்து அமிலத் தன்மையுள்ள கைமாக மாற்றுகிறது.',
    },
    functions: {
      en: [
        'Hydrochloric acid (HCl) kills bacteria in food and provides the acidic medium needed for pepsin.',
        'Pepsin breaks down proteins into polypeptides.',
        'Rennin (in infants) coagulates soluble milk protein (caseinogen) into insoluble casein.',
        'Mucus protects the stomach wall from being digested by HCl and pepsin.',
      ],
      si: [
        'හයිඩ්‍රොක්ලෝරික් අම්ලය (HCl) ආහාරයේ ඇති බැක්ටීරියා විනාශ කරන අතර පෙප්සින් සඳහා ආම්ලික මාධ්‍යය සපයයි.',
        'පෙප්සින් මගින් ප්‍රෝටීන පොලිපෙප්ටයිඩ බවට බිඳ හෙළයි.',
        'රෙනින් (ළදරුවන්ගේ) කිරි ප්‍රෝටීන කැටි ගස්වයි.',
        'ශ්ලේෂ්මල ස්තරය ආමාශ බිත්තිය HCl සහ පෙප්සින් වලින් ආරක්ෂා කරයි.',
      ],
      ta: [
        'ஐதரோகுளோரிக் அமிலம் (HCl) பக்றீரியாக்களை அழித்து பெப்சினுக்கு அமில ஊடகத்தை வழங்குகிறது.',
        'பெப்சின் புரதங்களை பொலிபெப்டைட்டுகளாக உடைக்கிறது.',
        'ரெனின் (குழந்தைகளில்) பால் புரதத்தைத் திரளச் செய்கிறது.',
        'சீதம் இரைப்பைச் சுவரை HCl மற்றும் பெப்சினிலிருந்து பாதுகாக்கிறது.',
      ],
    },
    enzymes: [
      {
        enzyme: { en: 'Pepsin', si: 'පෙප්සින්', ta: 'பெப்சின்' },
        substrate: { en: 'Proteins', si: 'ප්‍රෝටීන', ta: 'புரதங்கள்' },
        product: { en: 'Polypeptides', si: 'පොලිපෙප්ටයිඩ', ta: 'பொலிபெப்டைட்டுகள்' },
        medium: { en: 'Acidic (HCl)', si: 'ආම්ලික (HCl)', ta: 'அமிலம் (HCl)' },
      },
      {
        enzyme: { en: 'Rennin (infants)', si: 'රෙනින් (ළදරුවන්)', ta: 'ரெனின் (குழந்தைகள்)' },
        substrate: { en: 'Milk protein', si: 'කිරි ප්‍රෝටීන', ta: 'பால் புரதம்' },
        product: { en: 'Curdled casein', si: 'කැටි ගැසුණු කේසින්', ta: 'திரண்ட கேசின்' },
        medium: { en: 'Acidic (HCl)', si: 'ආම්ලික (HCl)', ta: 'அமிலம் (HCl)' },
      },
    ],
    examTips: {
      en: [
        'Two key roles of HCl in the stomach are almost guaranteed O/L exam points: (1) Kill germs, (2) Activate/provide acidic medium for pepsin.',
        'Only minimal absorption occurs here (water, glucose, some medicines).',
      ],
      si: [
        'ආමාශයේ HCl හි කෘත්‍යයන් දෙක (බැක්ටීරියා නැසීම සහ පෙප්සින් සඳහා ආම්ලික මාධ්‍යය සැපයීම) O/L විභාගයට අතිශය වැදගත් වේ.',
      ],
      ta: [
        'இரைப்பையில் HCl இன் இரு முக்கிய தொழில்கள் (கிருமிகளை அழித்தல் & பெப்சினுக்கு அமில ஊடகம்) O/L தேர்வில் மிகவும் முக்கியம்.',
      ],
    },
  },
  {
    id: 'liver',
    system: 'digestive',
    color: '#9c2d2a',
    explodeOffset: [-0.52, 0.25, 0.28],
    pullOffset: [-0.18, 0.08, 0.3],
    pinOffset: [-0.2, 0.08, 0.22],
    calloutSide: 'left',
    cameraOffset: [-0.45, 0.16, 1.25],
    posteriorCameraOffset: [-0.35, -0.1, -1.25],
    name: {
      en: 'Liver',
      si: 'අක්මාව',
      ta: 'கல்லீரல்',
    },
    subtitle: {
      en: 'Largest Internal Gland • Produces Bile',
      si: 'ශරීරයේ විශාලතම ග්‍රන්ථිය • පිත නිපදවයි',
      ta: 'மிகப்பெரிய உள் சுரப்பி • பித்தநீரை உற்பத்தி செய்கிறது',
    },
    definition: {
      en: 'The largest gland in the human body, located in the upper right abdomen beneath the diaphragm. It produces bile — which contains NO enzymes — to emulsify lipids.',
      si: 'මිනිස් සිරුරේ විශාලතම ග්‍රන්ථියයි. උදර කුහරයේ ඉහළ දකුණු පස ප්‍රාචීරයට පහළින් පිහිටයි. මෙය ලිපිඩ තෛලෝදකරණය කරන පිත නිපදවයි (පිතෙහි එන්සයිම අඩංගු නොවේ).',
      ta: 'மனித உடலின் மிகப்பெரிய சுரப்பியாகும். இது கொழுப்பைப் பால்மமாக்கும் பித்தநீரை உற்பத்தி செய்கிறது (பித்தநீரில் நொதியங்கள் இல்லை).',
    },
    functions: {
      en: [
        'Produces bile (containing bile pigments and bile salts) which emulsifies large fat droplets into tiny droplets, increasing surface area for lipase.',
        'Stores excess glucose as glycogen (regulated by insulin) and releases glucose when blood sugar drops.',
        'Detoxifies harmful substances and breaks down excess amino acids into urea (deamination).',
      ],
      si: [
        'ලිපිඩ කුඩා බිංදු බවට බිඳ හෙළන (තෛලෝදකරණය) පිත නිපදවයි.',
        'අතිරික්ත ග්ලූකෝස් ග්ලයිකොජන් ලෙස ගබඩා කරයි.',
        'විෂ ද්‍රව්‍ය හරණය කරන අතර අතිරික්ත ඇමයිනෝ අම්ල යූරියා බවට පත් කරයි.',
      ],
      ta: [
        'கொழுப்பைச் சிறிய துளிகளாகப் பால்மமாக்கும் பித்தநீரை உற்பத்தி செய்கிறது.',
        'மிகையான குளுக்கோஸை கிளைக்கோஜனாகச் சேமிக்கிறது.',
        'நச்சுப் பொருட்களை அகற்றி மேலதிக அமினோ அமிலங்களை யூரியாவாக மாற்றுகிறது.',
      ],
    },
    examTips: {
      en: [
        'Classic O/L trick question: Does bile contain digestive enzymes? NO! Bile only emulsifies fats physically (and helps neutralize stomach acid).',
        'Remember: Liver PRODUCES bile; Gall bladder STORES bile.',
      ],
      si: [
        'O/L උගුල් ප්‍රශ්නය: පිතෙහි එන්සයිම තිබේද? නැත! පිත ලිපිඩ භෞතිකව තෛලෝදකරණය පමණක් සිදු කරයි.',
        'මතක තබා ගන්න: පිත නිපදවන්නේ අක්මාවයි; ගබඩා කරන්නේ පිත්තාශයයි.',
      ],
      ta: [
        'O/L முக்கிய குறிப்பு: பித்தநீரில் நொதியங்கள் இல்லை! அது கொழுப்பைப் பால்மமாக்குகிறது மட்டுமே.',
        'கல்லீரல் பித்தநீரை உற்பத்தி செய்கிறது; பித்தப்பை அதனைச் சேமிக்கிறது.',
      ],
    },
  },
  {
    id: 'gallbladder',
    system: 'digestive',
    color: '#349449',
    explodeOffset: [-0.36, 0.02, 0.56],
    pullOffset: [-0.1, -0.02, 0.36],
    pinOffset: [-0.03, -0.04, 0.09],
    calloutSide: 'left',
    cameraOffset: [-0.26, -0.22, 0.72],
    posteriorCameraOffset: [-0.2, -0.05, -0.78],
    revealGhostOrgans: ['liver'],
    name: {
      en: 'Gall Bladder',
      si: 'පිත්තාශය සහ පිත්ත නාලය',
      ta: 'பித்தப்பை மற்றும் பித்தநாளம்',
    },
    subtitle: {
      en: 'Stores & Releases Bile into the Duodenum',
      si: 'පිත ගබඩා කර ග්‍රහණියට මුදා හරියි',
      ta: 'பித்தநீரைச் சேமித்து முன்சிறுகுடலுக்கு வெளியேற்றுகிறது',
    },
    definition: {
      en: 'A small pear-shaped green sac tucked beneath the liver that stores and concentrates bile produced by the liver, releasing it through the bile duct into the duodenum.',
      si: 'අක්මාවට යටින් පිහිටි පෙයාර්ස් හැඩැති කුඩා කොළ පැහැති මල්ලකි. අක්මාව නිපදවන පිත තාවකාලිකව ගබඩා කර පිත්ත නාලය ඔස්සේ ග්‍රහණියට මුදා හරියි.',
      ta: 'கல்லீரலின் கீழ் அமைந்துள்ள பச்சை நிறப் பையாகும். கல்லீரல் உற்பத்தி செய்யும் பித்தநீரைச் சேமித்து பித்தநாளம் வழியாக முன்சிறுகுடலுக்கு அனுப்புகிறது.',
    },
    functions: {
      en: [
        'Stores and concentrates bile produced by the liver.',
        'Releases bile via the bile duct into the duodenum whenever fatty food enters the small intestine.',
        'Bile neutralizes acidic chyme from the stomach and emulsifies lipids.',
      ],
      si: [
        'අක්මාව නිපදවන පිත ගබඩා කර සාන්ද්‍ර කරයි.',
        'මේදමය ආහාර ග්‍රහණියට පැමිණි විට පිත්ත නාලය හරහා පිත මුදා හරියි.',
        'පිත මගින් ආම්ලික කයිමය උදාසීන කර ලිපිඩ තෛලෝදකරණය කරයි.',
      ],
      ta: [
        'கல்லீரல் உருவாக்கும் பித்தநீரைச் சேமித்துச் செறிவூட்டுகிறது.',
        'கொழுப்பு உணவு சிறுகுடலுக்கு வரும்போது பித்தநாளம் மூலம் பித்தநீரை வெளியிடுகிறது.',
        'அமிலத் தன்மையை நடுநிலையாக்கி கொழுப்பைப் பால்மமாக்குகிறது.',
      ],
    },
    examTips: {
      en: [
        'Click the + pin on the Gall Bladder to zoom right beneath the liver — the liver automatically turns translucent so you can see the bile duct clearly!',
      ],
      si: [
        'අක්මාව යට සැඟවී ඇති පිත්තාශය සහ පිත්ත නාලය පැහැදිලිව දැකීමට + බොත්තම ක්ලික් කරන්න!',
      ],
      ta: [
        'கல்லீரலுக்குக் கீழ் உள்ள பித்தப்பையையும் பித்தநாளத்தையும் தெளிவாகப் பார்க்க + குறியை கிளிக் செய்யவும்!',
      ],
    },
  },
  {
    id: 'pancreas',
    system: 'digestive',
    color: '#ebc055',
    explodeOffset: [0.35, -0.05, 0.52],
    pullOffset: [0.12, -0.02, 0.36],
    pinOffset: [0.12, -0.02, 0.08],
    calloutSide: 'right',
    cameraOffset: [0.22, -0.05, 0.88],
    posteriorCameraOffset: [0.15, 0.04, -0.92],
    revealGhostOrgans: ['stomach', 'liver'],
    name: {
      en: 'Pancreas',
      si: 'අග්න්‍යාශය',
      ta: 'சதையி (கணையம்)',
    },
    subtitle: {
      en: 'Dual Gland • Secretes Pancreatic Juice & Hormones',
      si: 'ද්විත්ව ග්‍රන්ථිය • අග්න්‍යාශයික යුෂය සහ හෝමෝන ශ්‍රාවය',
      ta: 'இருதொழில் சுரப்பி • சதையிச் சாறு & ஓமோன்கள் சுரப்பு',
    },
    definition: {
      en: 'A leaf-shaped gland lying behind the stomach. It acts as both an exocrine gland (secreting pancreatic juice containing amylase, trypsin, and lipase into the duodenum) and an endocrine gland (secreting insulin and glucagon).',
      si: 'ආමාශයට පිටුපසින් පිහිටි පත්‍රයක හැඩැති ග්‍රන්ථියකි. මෙය අග්න්‍යාශයික යුෂය (ඇමයිලේස්, ට්‍රිප්සින්, ලයිපේස්) ග්‍රහණියට ශ්‍රාවය කරන අතර ඉන්සියුලින් සහ ග්ලුකගන් හෝමෝනද නිපදවයි.',
      ta: 'இரைப்பைக்குப் பின்னால் அமைந்துள்ள இலை வடிவச் சுரப்பி. சதையிச் சாற்றை (அமைலேஸ், டிரிப்சின், லைப்பேஸ்) முன்சிறுகுடலுக்குச் சுரப்பதோடு இன்சுலின், குளூக்ககோன் ஓமோன்களையும் சுரக்கிறது.',
    },
    functions: {
      en: [
        'Secretes pancreatic amylase (starch -> maltose).',
        'Secretes trypsin (proteins/polypeptides -> smaller polypeptides).',
        'Secretes lipase (emulsified lipids -> fatty acids + glycerol).',
        'Regulates blood glucose levels via insulin and glucagon hormones.',
      ],
      si: [
        'අග්න්‍යාශයික ඇමයිලේස්: පිෂ්ටය -> මෝල්ටෝස්.',
        'ට්‍රිප්සින්: ප්‍රෝටීන -> පොලිපෙප්ටයිඩ.',
        'ලයිපේස්: තෛලෝදකරණය වූ ලිපිඩ -> මේද අම්ල + ග්ලිසරෝල්.',
        'ඉන්සියුලින් සහ ග්ලුකගන් හරහා රුධිර ග්ලූකෝස් මට්ටම පාලනය කරයි.',
      ],
      ta: [
        'அமைலேஸ்: மாப்பொருள் -> மோல்டோஸ்.',
        'டிரிப்சின்: புரதங்கள் -> பொலிபெப்டைட்டுகள்.',
        'லைப்பேஸ்: பால்மமாக்கப்பட்ட கொழுப்பு -> கொழுப்பமிலம் + கிளிசரோல்.',
        'இன்சுலின் மற்றும் குளூக்ககோன் மூலம் இரத்த வெல்ல அளவைக் கட்டுப்படுத்துகிறது.',
      ],
    },
    enzymes: [
      {
        enzyme: { en: 'Pancreatic Amylase', si: 'ඇමයිලේස්', ta: 'அமைலேஸ்' },
        substrate: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
        product: { en: 'Maltose', si: 'මෝල්ටෝස්', ta: 'மோல்டோஸ்' },
        medium: { en: 'Alkaline', si: 'ක්ෂාරීය', ta: 'காரம்' },
      },
      {
        enzyme: { en: 'Trypsin', si: 'ට්‍රිප්සින්', ta: 'டிரிப்சின்' },
        substrate: { en: 'Proteins', si: 'ප්‍රෝටීන', ta: 'புரதங்கள்' },
        product: { en: 'Polypeptides', si: 'පොලිපෙප්ටයිඩ', ta: 'பொலிபெப்டைட்டுகள்' },
        medium: { en: 'Alkaline', si: 'ක්ෂාරීය', ta: 'காரம்' },
      },
      {
        enzyme: { en: 'Lipase', si: 'ලයිපේස්', ta: 'லைப்பேஸ்' },
        substrate: { en: 'Lipids (fats)', si: 'ලිපිඩ', ta: 'கொழுப்பு' },
        product: { en: 'Fatty acids + Glycerol', si: 'මේද අම්ල + ග්ලිසරෝල්', ta: 'கொழுப்பமிலம் + கிளிசரோல்' },
        medium: { en: 'Alkaline', si: 'ක්ෂාරීය', ta: 'காரம்' },
      },
    ],
    examTips: {
      en: [
        'Memorize the 3 pancreatic enzymes: Amylase, Trypsin, Lipase (all work in an ALKALINE medium in the duodenum!).',
      ],
      si: [
        'අග්න්‍යාශයික යුෂයේ එන්සයිම 3 (ඇමයිලේස්, ට්‍රිප්සින්, ලයිපේස්) සහ ඒවායේ ඵල O/L වගු ප්‍රශ්න සඳහා කටපාඩම් කරන්න.',
      ],
      ta: [
        'சதையிச் சாற்றின் 3 நொதியங்கள் (அமைலேஸ், டிரிப்சின், லைப்பேஸ்) கார ஊடகத்தில் செயற்படுகின்றன.',
      ],
    },
  },
  {
    id: 'small_intestine',
    system: 'digestive',
    color: '#e08d7b',
    explodeOffset: [0, -0.35, 0.45],
    pullOffset: [0, -0.06, 0.34],
    pinOffset: [0.1, -0.04, 0.14],
    calloutSide: 'right',
    cameraOffset: [0.22, -0.04, 1.38],
    posteriorCameraOffset: [-0.22, -0.04, -1.42],
    name: {
      en: 'Small Intestine',
      si: 'කුඩා අන්ත්‍රය (ග්‍රහණිය සහ ශේෂාන්ත්‍රය)',
      ta: 'சிறுகுடல் (முன்சிறுகுடல் & பின்சிறுகுடல்)',
    },
    subtitle: {
      en: 'Final Digestion & Main Site of Nutrient Absorption (Villi)',
      si: 'අවසන් ජීර්ණය සහ පෝෂක අවශෝෂණයේ ප්‍රධාන ස්ථානය (අංගුලිකා)',
      ta: 'இறுதிச் சமிபாடு & போசணை அகத்துறிஞ்சலின் பிரதான இடம் (சடலங்கள்)',
    },
    definition: {
      en: 'A long (~7 m), highly coiled tube where chemical digestion finishes completely using intestinal juice (succus entericus) and end-products are absorbed through millions of finger-like villi.',
      si: 'මීටර් 7ක් පමණ දිගැති දඟර ගැසුණු නාලයකි. ආන්ත්‍රික යුෂය මගින් ජීර්ණය සම්පූර්ණ වන අතර ඇතුළත බිත්තියේ ඇති මිලියන ගණනක් අංගුලිකා (villi) මගින් ජීර්ණ අන්තඵල අවශෝෂණය කරයි.',
      ta: 'சுமார் 7 மீட்டர் நீளமான சுருண்ட குழாயாகும். குடற்சாற்றால் சமிபாடு முழுமையடைந்து சடலங்கள் (villi) வழியாக இறுதி விளைவுகள் அகத்துறிஞ்சப்படுகின்றன.',
    },
    functions: {
      en: [
        'Completes digestion into absorbable end products: Glucose, Amino acids, Fatty acids & Glycerol.',
        'Finger-like projections called Villi enormously increase surface area for rapid absorption.',
        'Glucose & amino acids absorb into blood capillaries inside villi; fatty acids & glycerol absorb into lacteals (lymphatic vessels).',
      ],
      si: [
        'අවසන් ජීර්ණ ඵල නිපදවයි: ග්ලූකෝස්, ඇමයිනෝ අම්ල, මේද අම්ල සහ ග්ලිසරෝල්.',
        'අංගුලිකා (Villi) මගින් අවශෝෂණ පෘෂ්ඨ වර්ගඵලය අතිශයින් වැඩි කරයි.',
        'ග්ලූකෝස් සහ ඇමයිනෝ අම්ල රුධිර කේශනාලිකාවලටත්, මේද අම්ල සහ ග්ලිසරෝල් පයස්විනී නාලයටත් (lacteal) අවශෝෂණය වේ.',
      ],
      ta: [
        'இறுதி விளைவுகளை உருவாக்குகிறது: குளுக்கோஸ், அமினோ அமிலங்கள், கொழுப்பமிலம் & கிளிசரோல்.',
        'விரல் போன்ற சடலங்கள் (Villi) அகத்துறிஞ்சல் மேற்பரப்பைப் பெரிதும் அதிகரிக்கின்றன.',
        'குளுக்கோஸ் & அமினோ அமிலங்கள் இரத்த மயிர்த்துளைக் குழாய்களுக்கும், கொழுப்பமிலம் & கிளிசரோல் பாற்கலனுக்கும் (lacteal) அகத்துறிஞ்சப்படுகின்றன.',
      ],
    },
    enzymes: [
      {
        enzyme: { en: 'Maltase / Sucrase / Lactase', si: 'මෝල්ටේස් / සුක්‍රේස් / ලැක්ටේස්', ta: 'மோல்டேஸ் / சுக்ரேஸ் / லக்டேஸ்' },
        substrate: { en: 'Disaccharides', si: 'ඩයිසැකරයිඩ', ta: 'இருசக்கரைட்டுகள்' },
        product: { en: 'Glucose (+ Fructose/Galactose)', si: 'ග්ලූකෝස් (+ ෆ්‍රක්ටෝස්/ගැලැක්ටෝස්)', ta: 'குளுக்கோஸ் (+ பிரக்டோஸ்/கலக்டோஸ்)' },
        medium: { en: 'Alkaline', si: 'ක්ෂාරීය', ta: 'காரம்' },
      },
      {
        enzyme: { en: 'Peptidase', si: 'පෙප්ටිඩේස්', ta: 'பெப்டிடேஸ்' },
        substrate: { en: 'Polypeptides', si: 'පොලිපෙප්ටයිඩ', ta: 'பொலிபெப்டைட்டுகள்' },
        product: { en: 'Amino acids', si: 'ඇමයිනෝ අම්ල', ta: 'அமினோ அமிலங்கள்' },
        medium: { en: 'Alkaline', si: 'ක්ෂාරීය', ta: 'காரம்' },
      },
      {
        enzyme: { en: 'Intestinal Lipase', si: 'ආන්ත්‍රික ලයිපේස්', ta: 'குடல் லைப்பேஸ்' },
        substrate: { en: 'Lipids', si: 'ලිපිඩ', ta: 'கொழுப்பு' },
        product: { en: 'Fatty acids + Glycerol', si: 'මේද අම්ල + ග්ලිසරෝල්', ta: 'கொழுப்பமிலம் + கிளிசரோல்' },
        medium: { en: 'Alkaline', si: 'ක්ෂාරීය', ta: 'காரம்' },
      },
    ],
    examTips: {
      en: [
        '4 O/L adaptations of Villi for efficient absorption: (1) Very thin 1-cell-thick wall, (2) Rich blood capillary network, (3) Presence of lacteal, (4) Large surface area + microvilli.',
      ],
      si: [
        'අංගුලිකා වල අනුවර්තන 4 (තුනී බිත්තිය, බහුල රුධිර කේශනාලිකා ජාලය, පයස්විනී නාලය, විශාල පෘෂ්ඨ වර්ගඵලය) O/L රචනා ප්‍රශ්න සඳහා අනිවාර්යයෙන් මතක තබා ගන්න.',
      ],
      ta: [
        'சடலங்களின் 4 இசைவாக்கங்கள்: மெல்லிய சுவர், அதிக இரத்த மயிர்த்துளைகள், பாற்கலன், பெரிய மேற்பரப்பு — O/L தேர்விற்கு மிக முக்கியம்.',
      ],
    },
  },
  {
    id: 'large_intestine',
    system: 'digestive',
    color: '#b8625c',
    explodeOffset: [0, -0.45, -0.3],
    pullOffset: [0, -0.1, 0.25],
    pinOffset: [-0.28, -0.02, 0.14],
    calloutSide: 'left',
    cameraOffset: [-0.32, -0.05, 1.65],
    posteriorCameraOffset: [0.32, -0.05, -1.65],
    name: {
      en: 'Large Intestine & Rectum',
      si: 'මහා අන්ත්‍රය සහ ගුද මාර්ගය',
      ta: 'பெருங்குடல் மற்றும் நேர்குடல்',
    },
    subtitle: {
      en: 'Water Absorption & Egestion of Undigested Waste',
      si: 'ජලය අවශෝෂණය සහ අජීර්ණ අපද්‍රව්‍ය බැහැර කිරීම',
      ta: 'நீர் அகத்துறிஞ்சல் & சமிபாடடையாத கழிவு வெளியேற்றம்',
    },
    definition: {
      en: 'The wider final section of the alimentary canal (~1.5 m), consisting of the caecum & appendix, colon (ascending, transverse, descending, sigmoid), rectum, and anal sphincter.',
      si: 'ආහාර මාර්ගයේ අවසාන පළල් කොටසයි (~මීටර් 1.5). උණ්ඩුකය, උණ්ඩුකපුච්ඡය, මහා අන්ත්‍රය, ගුද මාර්ගය සහ ගුදය මීට අයත් වේ.',
      ta: 'உணவுக் கால்வாயின் அகன்ற இறுதிப் பகுதி (~1.5 மீ). குடல்வால், பெருங்குடல், நேர்குடல் மற்றும் மலவாசல் ஆகியவற்றைக் கொண்டுள்ளது.',
    },
    functions: {
      en: [
        'Absorbs remaining water and mineral salts from undigested food material.',
        'Useful gut bacteria synthesize Vitamin K and Vitamin B complex.',
        'Forms semi-solid faeces, stores them temporarily in the rectum, and egests them via the anus.',
      ],
      si: [
        'අජීර්ණ ආහාර කොටස්වල ඉතිරි ජලය සහ ඛනිජ ලවණ අවශෝෂණය කරයි.',
        'හිතකර බැක්ටීරියා මගින් විටමින් K සහ B සංකීර්ණය නිපදවයි.',
        'මල ද්‍රව්‍ය තාවකාලිකව ගුද මාර්ගයේ ගබඩා කර ගුදය හරහා බැහැර කරයි.',
      ],
      ta: [
        'சமிபாடடையாத உணவில் உள்ள எஞ்சிய நீர் மற்றும் கனிம உப்புகளை அகத்துறிஞ்சுகிறது.',
        'நன்மை தரும் பக்றீரியாக்கள் விற்றமின் K மற்றும் B ஆகியவற்றை உருவாக்குகின்றன.',
        'மலத்தை நேர்குடலில் தற்காலிகமாகச் சேமித்து மலவாசல் வழியாக வெளியேற்றுகிறது.',
      ],
    },
    examTips: {
      en: [
        'Important O/L distinction: Removing undigested faeces is EGESTION (not excretion!).',
        'A diet lacking fibre (cellulose) slows movement here and causes constipation.',
      ],
      si: [
        'වැදගත් O/L කරුණ: මල ද්‍රව්‍ය බැහැර කිරීම "බහිස්ස්‍රාවය" නොව "මල පහ කිරීම (Egestion)" ලෙස හැඳින්වේ.',
      ],
      ta: [
        'முக்கிய O/L வேறுபாடு: மலம் வெளியேற்றுவது "கழிவகற்றல்" (Egestion) ஆகும் — அது கழிவு நீக்கம் (Excretion) அல்ல!',
      ],
    },
  },
];

export const RESPIRATORY_ORGANS: OrganInfo[] = [
  {
    id: 'nasal_cavity',
    system: 'respiratory',
    color: '#e0858f',
    explodeOffset: [0, 0.45, 0.35],
    pullOffset: [0, 0.08, 0.28],
    pinOffset: [0.02, 0.02, 0.18],
    calloutSide: 'right',
    cameraOffset: [0.62, 0.12, 0.85],
    posteriorCameraOffset: [-0.62, 0.12, -0.85],
    name: {
      en: 'Nasal Cavity',
      si: 'නාස් කුහරය',
      ta: 'மூக்குக்குழி',
    },
    subtitle: {
      en: 'Filters, Warms & Moistens Inhaled Air',
      si: 'ආශ්වාස වාතය පෙරීම, උණුසුම් කිරීම සහ තෙත් කිරීම',
      ta: 'உட்சுவாசக் காற்றை வடிகட்டி, வெப்பமாக்கி, ஈரமாக்குதல்',
    },
    definition: {
      en: 'The air passage behind the nose lined with fine hairs (cilia), mucus-secreting cells, and a rich network of blood capillaries.',
      si: 'සියුම් රෝම (පක්ෂ්ම), ශ්ලේෂ්මල ශ්‍රාවී සෛල සහ රුධිර කේශනාලිකා ජාලයකින් සමන්විත වායු මාර්ගයයි.',
      ta: 'நுண்ணிய மயிர்கள், சீதச் சுரப்பிகள் மற்றும் இரத்த மயிர்த்துளைக் குழாய்களைக் கொண்ட காற்று வழிப்பாதை.',
    },
    functions: {
      en: [
        'Mucus and hairs trap dust particles and microbes from inhaled air.',
        'Warm blood in capillaries warms cold air to body temperature.',
        'Moisture evaporates from mucus to humidify air before reaching the lungs.',
      ],
      si: [
        'ශ්ලේෂ්මල සහ රෝම මගින් දූවිලි හා ක්ෂුද්‍ර ජීවීන් අල්ලා ගනී.',
        'රුධිර කේශනාලිකා මගින් ආශ්වාස වාතය ශරීර උෂ්ණත්වයට උණුසුම් කරයි.',
        'වාතය තෙත් කර පෙනහළු වෙත යවයි.',
      ],
      ta: [
        'சீதமும் மயிர்களும் தூசி மற்றும் நுண்ணங்கிகளை வடிகட்டுகின்றன.',
        'இரத்த மயிர்த்துளைகள் காற்றை உடல் வெப்பநிலைக்கு வெப்பமாக்குகின்றன.',
        'காற்றை ஈரப்பதமாக்கி நுரையீரலுக்கு அனுப்புகிறது.',
      ],
    },
    examTips: {
      en: ['O/L question: Give 3 reasons why breathing through the nose is better than through the mouth.'],
      si: ['O/L ප්‍රශ්නය: මුඛයෙන් හුස්ම ගැනීමට වඩා නාසයෙන් හුස්ම ගැනීම වඩා සුදුසු වීමට හේතු 3ක් ලියන්න.'],
      ta: ['O/L கேள்வி: வாயால் சுவாசிப்பதை விட மூக்கால் சுவாசிப்பது சிறந்ததற்கான 3 காரணங்கள் யாவை?'],
    },
  },
  {
    id: 'larynx',
    system: 'respiratory',
    color: '#c2cce0',
    explodeOffset: [0, 0.3, 0.35],
    pullOffset: [0, 0.06, 0.28],
    pinOffset: [-0.04, 0, 0.1],
    calloutSide: 'left',
    cameraOffset: [-0.35, 0.06, 0.88],
    posteriorCameraOffset: [0.35, 0.06, -0.88],
    name: {
      en: 'Larynx (Voice Box)',
      si: 'ස්වරාලය',
      ta: 'குரல்வளை',
    },
    subtitle: {
      en: 'Sound Production & Airway Protection',
      si: 'ශබ්දය නිපදවීම සහ ශ්වසන මාර්ගය ආරක්ෂා කිරීම',
      ta: 'ஒலி உருவாக்கம் & சுவாசப்பாதை பாதுகாப்பு',
    },
    definition: {
      en: 'A cartilaginous structure at the top of the trachea containing vocal cords and guarded above by the epiglottis.',
      si: 'ශ්වාසනාලයේ ඉහළින් පිහිටි කාටිලේජමය ව්‍යුහයයි. මෙහි ස්වර තන්තු පිහිටා ඇති අතර ඉහළින් අපිජිහ්විකාව ඇත.',
      ta: 'மூச்சுக்குழாயின் மேற்பகுதியில் அமைந்துள்ள குருத்தெலும்பு அமைப்பு. குரல் நாண்களைக் கொண்டுள்ளது.',
    },
    functions: {
      en: [
        'Produces voice when exhaled air vibrates the vocal cords.',
        'Directs air smoothly into the trachea while the epiglottis blocks swallowed food.',
      ],
      si: [
        'ප්‍රශ්වාස වාතය ස්වර තන්තු හරහා යන විට කම්පනය වී ශබ්දය නිපදවයි.',
        'ආහාර ගිලින විට අපිජිහ්විකාව මගින් ශ්වාසනාලය ආරක්ෂා කරයි.',
      ],
      ta: [
        'வெளிச்சுவாசக் காற்று குரல் நாண்களை அதிரச் செய்து ஒலியை உருவாக்குகிறது.',
        'உணவு உள்ளே செல்லாமல் சுவாசப்பாதையைப் பாதுகாக்கிறது.',
      ],
    },
    examTips: {
      en: ['Remember the sequence of air flow: Nasal cavity -> Pharynx -> Larynx -> Trachea -> Bronchi -> Bronchioles -> Alveoli.'],
      si: ['වායු ගමන් මාර්ගය පිළිවෙළින් මතක තබා ගන්න: නාස් කුහරය -> ග්‍රසනිකාව -> ස්වරාලය -> ශ්වාසනාලය -> ශ්වාසනාලිකා -> ගර්ත.'],
      ta: ['காற்றுப் பாதை வரிசை: மூக்குக்குழி -> தொண்டை -> குரல்வளை -> மூச்சுக்குழாய் -> சுவாசக்குழாய் -> சிற்றறைகள்.'],
    },
  },
  {
    id: 'trachea',
    system: 'respiratory',
    color: '#9ec4de',
    explodeOffset: [0, 0.15, 0.3],
    pullOffset: [0, 0.04, 0.28],
    pinOffset: [0.04, 0.05, 0.11],
    calloutSide: 'right',
    cameraOffset: [0.35, 0.06, 1.12],
    posteriorCameraOffset: [-0.35, 0.06, -1.12],
    name: {
      en: 'Trachea (Windpipe)',
      si: 'ශ්වාසනාලය',
      ta: 'மூச்சுக்குழாய்',
    },
    subtitle: {
      en: 'Supported by C-Shaped Cartilage Rings',
      si: 'C-හැඩැති කාටිලේජ වළලු මගින් සවිමත් කර ඇත',
      ta: 'C-வடிவ குருத்தெலும்பு வளையங்களால் தாங்கப்பட்டது',
    },
    definition: {
      en: 'A flexible tubular airway reinforced by C-shaped cartilaginous rings and lined internally with ciliated epithelium and mucus.',
      si: 'C-හැඩැති කාටිලේජ වළලු මගින් සවිමත් කර ඇති නාලයකි. ඇතුළත පක්ෂ්මධර අපිච්ඡදය සහ ශ්ලේෂ්මල සෛල පිහිටයි.',
      ta: 'C-வடிவ குருத்தெலும்பு வளையங்களால் வலுப்படுத்தப்பட்ட குழாய். உட்புறம் பிசிர் கொண்ட மேலணியால் மூடப்பட்டுள்ளது.',
    },
    functions: {
      en: [
        'C-shaped cartilage rings keep the trachea permanently open and prevent it from collapsing when air pressure drops.',
        'Cilia beat upward to sweep trapped dust and mucus out toward the throat.',
      ],
      si: [
        'C-හැඩැති කාටිලේජ වළලු මගින් වායු පීඩනය අඩු වූ විට ශ්වාසනාලය හැකිළීම වළක්වයි.',
        'පක්ෂ්ම මගින් දූවිලි සහිත ශ්ලේෂ්මල ඉහළට තල්ලු කරයි.',
      ],
      ta: [
        'C-வடிவ குருத்தெலும்பு வளையங்கள் காற்றழுத்தம் குறையும்போது குழாய் சுருங்காமல் திறந்து வைத்திருக்கின்றன.',
        'பிசிர்கள் தூசி படிந்த சீதத்தை மேல்நோக்கித் தள்ளி வெளியேற்றுகின்றன.',
      ],
    },
    examTips: {
      en: ['High-frequency O/L question: Why are the cartilage rings C-shaped instead of full O-rings? So the oesophagus behind it can expand when swallowing food!'],
      si: ['ඉතා වැදගත් O/L ප්‍රශ්නය: කාටිලේජ වළලු C-හැඩැති වීමට හේතුව පිටුපසින් ඇති අන්නස්‍රෝතය හරහා ආහාර ගමන් කිරීමට ඉඩ සැලසීමයි!'],
      ta: ['மிக முக்கிய O/L கேள்வி: குருத்தெலும்பு வளையங்கள் C-வடிவில் இருப்பதன் காரணம் பின்னால் உள்ள உணவுக்குழாய் உணவு செல்லும்போது விரிவடைய உதவுவதாகும்!'],
    },
  },
  {
    id: 'bronchi',
    system: 'respiratory',
    color: '#5cbddb',
    explodeOffset: [0, -0.05, 0.35],
    pullOffset: [0, 0, 0.35],
    pinOffset: [0, 0.24, 0.14],
    calloutSide: 'right',
    cameraOffset: [0.16, 0.08, 1.9],
    posteriorCameraOffset: [-0.16, 0.08, -1.9],
    revealGhostOrgans: ['right_lung', 'left_lung'],
    name: {
      en: 'Bronchial Tree',
      si: 'ශ්වාසනාලිකා (බ්‍රොන්කයි)',
      ta: 'சுவாசக்குழாய்க் கிளைகள்',
    },
    subtitle: {
      en: 'Branching Airways Leading to Alveoli',
      si: 'පෙනහළු තුළ ගර්ත දක්වා බෙදී යන වායු නාල',
      ta: 'நுரையீரல் சிற்றறைகளுக்குச் செல்லும் கிளைக் குழாய்கள்',
    },
    definition: {
      en: 'The trachea divides into the left and right primary bronchi, which branch repeatedly inside the lungs into smaller bronchioles ending in tiny air sacs called alveoli.',
      si: 'ශ්වාසනාලය වම් සහ දකුණු ප්‍රාථමික ශ්වාසනාලිකා දෙකකට බෙදී, පෙනහළු තුළ තවදුරටත් සියුම් අනුශ්වාසනාලිකා ලෙස බෙදී ගර්ත (alveoli) වලින් අවසන් වේ.',
      ta: 'மூச்சுக்குழாய் இடது மற்றும் வலது கிளைகளாகப் பிரிந்து, நுரையீரலுக்குள் நுண்கிளைகளாகி சிற்றறைகளில் (alveoli) முடிவடைகின்றன.',
    },
    functions: {
      en: [
        'Distributes inhaled air evenly across all lobes of both lungs.',
        'Delivers oxygen directly to millions of alveoli where gas exchange occurs.',
      ],
      si: [
        'පෙනහළු දෙකෙහිම සෑම කොටසකටම වාතය සමානව බෙදා හරියි.',
        'වායු හුවමාරුව සිදුවන ගර්ත වෙත ඔක්සිජන් ගෙන යයි.',
      ],
      ta: [
        'இரு நுரையீரல்களின் அனைத்துப் பகுதிகளுக்கும் காற்றைச் சீராகக் கொண்டு செல்கிறது.',
        'வாயுப் பரிமாற்றம் நடைபெறும் சிற்றறைகளுக்கு ஒட்சிசனை வழங்குகிறது.',
      ],
    },
    examTips: {
      en: ['Click the + pin on Bronchial Tree to fade both lungs translucent and inspect every branching airway inside!'],
      si: ['පෙනහළු ඇතුළත පිහිටි ශ්වාසනාලිකා ජාලය පැහැදිලිව බැලීමට + බොත්තම ක්ලික් කරන්න!'],
      ta: ['நுரையீரலுக்குள் உள்ள சுவாசக்குழாய்க் கிளைகளைப் பார்க்க + குறியை கிளிக் செய்யவும்!'],
    },
  },
  {
    id: 'right_lung',
    system: 'respiratory',
    color: '#db7a8a',
    explodeOffset: [-0.62, -0.05, 0.05],
    pullOffset: [-0.25, 0, 0.25],
    pinOffset: [-0.18, 0.06, 0.34],
    calloutSide: 'left',
    cameraOffset: [-0.82, 0.08, 1.9],
    posteriorCameraOffset: [-0.82, 0.08, -1.9],
    name: {
      en: 'Right Lung (3 Lobes)',
      si: 'දකුණු පෙනහැල්ල (ඛණ්ඩිකා 3)',
      ta: 'வலது நுரையீரல் (3 சோணைகள்)',
    },
    subtitle: {
      en: 'Spongy Elastic Organ Containing Millions of Alveoli',
      si: 'ගර්ත මිලියන ගණනක් අඩංගු ස්පොන්ජිමය ප්‍රත්‍යස්ථ අවයවය',
      ta: 'மில்லியன் கணக்கான சிற்றறைகளைக் கொண்ட மென்மையான உறுப்பு',
    },
    definition: {
      en: 'The right lung has 3 lobes (superior, middle, inferior) and houses millions of microscopic alveoli surrounded by blood capillaries for gas exchange.',
      si: 'දකුණු පෙනහැල්ල ඛණ්ඩිකා 3කින් සමන්විත වන අතර වායු හුවමාරුව සිදුවන මිලියන ගණනක් ගර්ත සහ රුධිර කේශනාලිකා මෙහි අඩංගු වේ.',
      ta: 'வலது நுரையீரல் 3 சோணைகளைக் கொண்டது. வாயுப் பரிமாற்றம் நிகழும் மில்லியன் கணக்கான சிற்றறைகளைக் கொண்டுள்ளது.',
    },
    functions: {
      en: [
        'Site of external gas exchange: O₂ diffuses from alveoli into blood; CO₂ diffuses from blood into alveoli.',
        'Expands during inhalation (diaphragm flattens, rib cage moves up & out) and recoils during exhalation.',
      ],
      si: [
        'වායු හුවමාරුව: ගර්ත වලින් O₂ රුධිරයටත්, රුධිරයෙන් CO₂ ගර්ත වෙතටත් විසරණය වේ.',
        'ආශ්වාසයේදී පෙනහළු ප්‍රසාරණය වන අතර ප්‍රශ්වාසයේදී සංකෝචනය වේ.',
      ],
      ta: [
        'வாயுப் பரிமாற்றம்: சிற்றறைகளிலிருந்து O₂ இரத்தத்திற்கும், இரத்தத்திலிருந்து CO₂ சிற்றறைகளுக்கும் பரவுகிறது.',
        'உட்சுவாசத்தில் விரிவடைந்து வெளிச்சுவாசத்தில் சுருங்குகிறது.',
      ],
    },
    examTips: {
      en: ['4 O/L adaptations of Alveoli: (1) Moist inner surface, (2) Extremely thin 1-cell wall, (3) Rich capillary network, (4) Huge total surface area.'],
      si: ['ගර්ත වල අනුවර්තන 4 (තෙතමනය, තුනී බිත්තිය, බහුල කේශනාලිකා, විශාල පෘෂ්ඨ වර්ගඵලය) O/L සඳහා ඉතා වැදගත් වේ.'],
      ta: ['சிற்றறைகளின் 4 இசைவாக்கங்கள்: ஈரப்பதன், மெல்லிய சுவர், அதிக இரத்த மயிர்த்துளைகள், பெரிய மேற்பரப்பு.'],
    },
  },
  {
    id: 'left_lung',
    system: 'respiratory',
    color: '#d17084',
    explodeOffset: [0.62, -0.05, 0.05],
    pullOffset: [0.25, 0, 0.25],
    pinOffset: [0.18, 0.06, 0.34],
    calloutSide: 'right',
    cameraOffset: [0.82, 0.08, 1.9],
    posteriorCameraOffset: [0.82, 0.08, -1.9],
    name: {
      en: 'Left Lung (2 Lobes)',
      si: 'වම් පෙනහැල්ල (ඛණ්ඩිකා 2)',
      ta: 'இடது நுரையீரல் (2 சோணைகள்)',
    },
    subtitle: {
      en: 'Slightly Smaller to Accommodate the Heart',
      si: 'හෘදය සඳහා ඉඩ සැලසීමට තරමක් කුඩා වේ',
      ta: 'இதயத்திற்கு இடம் அளிக்கச் சற்று சிறியது',
    },
    definition: {
      en: 'The left lung has 2 lobes (superior and inferior) and a slight indentation (cardiac notch) to make room for the heart in the thoracic cavity.',
      si: 'වම් පෙනහැල්ල ඛණ්ඩිකා 2කින් යුක්ත වන අතර උරස් කුහරය තුළ හෘදය පිහිටීම සඳහා තරමක් කුඩා හැඩයක් ගනී.',
      ta: 'இடது நுரையீரல் 2 சோணைகளைக் கொண்டது. மார்புக் குழியில் இதயத்திற்கு இடம் அளிக்கச் சற்று சிறியதாக இருக்கும்.',
    },
    functions: {
      en: [
        'Works together with the right lung to oxygenate blood and remove CO₂ continuously.',
        'Protected externally by the rib cage and double-layered pleural membrane containing pleural fluid.',
      ],
      si: [
        'දකුණු පෙනහැල්ල සමඟ එක්ව රුධිරය ඔක්සිජනීකරණය කර CO₂ බැහැර කරයි.',
        'පර්ශු කූඩුව සහ ප්ලූරා පටලය මගින් ආරක්ෂා වී ඇත.',
      ],
      ta: [
        'வலது நுரையீரலுடன் இணைந்து இரத்தத்திற்கு ஒட்சிசன் வழங்கி CO₂ ஐ நீக்குகிறது.',
        'விலா எலும்புக்கூடு மற்றும் நுரையீரல் உறையால் பாதுகாக்கப்படுகிறது.',
      ],
    },
    examTips: {
      en: ['Pleural fluid reduces friction between the lungs and the thoracic wall during breathing movements.'],
      si: ['ප්ලූරා තරලය මගින් ශ්වසන චලන වලදී ඇතිවන ඝර්ෂණය අඩු කරයි.'],
      ta: ['நுரையீரல் உறைத் திரவம் சுவாச இயக்கங்களின் போது உராய்வைக் குறைக்கிறது.'],
    },
  },
];

export const ALL_ORGANS_BY_SYSTEM: Record<BodySystemId, OrganInfo[]> = {
  digestive: DIGESTIVE_ORGANS,
  respiratory: RESPIRATORY_ORGANS,
  urinary: URINARY_ORGANS,
};

export function getOrganById(system: BodySystemId, organId: string | null): OrganInfo | undefined {
  if (!organId) return undefined;
  return ALL_ORGANS_BY_SYSTEM[system].find((o) => o.id === organId);
}

export const UI_TEXT = {
  nav: {
    home: { en: 'Home', si: 'මුල් පිටුව', ta: 'முகப்பு' },
    viewer: { en: '3D Lab', si: '3D විද්‍යාගාරය', ta: '3D ஆய்வகம்' },
    quiz: { en: '3D Quiz', si: '3D ප්‍රශ්නාවලිය', ta: '3D வினாடி வினா' },
  },
  dock: {
    explode: { en: 'Explode', si: 'වෙන් කරන්න', ta: 'பிரித்துப் பார்' },
    separate: { en: 'Pull on Click', si: 'ක්ලික් වෙන්කිරීම', ta: 'கிளிக் பிரிப்பு' },
    xray: { en: 'X-Ray', si: 'X-කිරණ', ta: 'X-ரே' },
    labels: { en: '3D Pins', si: '3D නම්', ta: '3D குறிகள்' },
    diagram: { en: '2D Diagram', si: '2D රූපසටහන', ta: '2D படம்' },
    reset: { en: 'Reset', si: 'මුල් පිහිටුම', ta: 'மீட்டமை' },
  },
  info: {
    selectHintTitle: {
      en: 'Click Any + Pin or 3D Organ',
      si: 'ඕනෑම + සලකුණක් හෝ 3D අවයවයක් ක්ලික් කරන්න',
      ta: 'எந்த + குறி அல்லது 3D உறுப்பையும் கிளிக் செய்யவும்',
    },
    selectHintBody: {
      en: 'Click a + pin on the model to smoothly zoom right into that organ (click − to zoom back out), or drag with your mouse to rotate in 360°.',
      si: 'අවයවය සමීපව බැලීමට + සලකුණ ක්ලික් කරන්න (ආපසු යාමට − ක්ලික් කරන්න), නැතහොත් මවුසයෙන් 360° කරකවා බලන්න.',
      ta: 'உறுப்பை நெருக்கமாகப் பார்க்க + குறியை கிளிக் செய்யவும் (வெளியே வர − கிளிக் செய்யவும்), அல்லது 360° சுழற்றிப் பார்க்கவும்.',
    },
    definition: { en: 'Definition', si: 'හැඳින්වීම', ta: 'விளக்கம்' },
    functions: { en: 'Main Functions', si: 'ප්‍රධාන කෘත්‍යයන්', ta: 'முக்கிய தொழில்கள்' },
    enzymes: { en: 'Enzymes & Digestion', si: 'එන්සයිම සහ ජීර්ණය', ta: 'நொதியங்கள் & சமிபாடு' },
    examTips: { en: 'O/L Exam Key Points', si: 'O/L විභාග වැදගත් කරුණු', ta: 'O/L தேர்வு முக்கிய குறிப்புகள்' },
    readAloud: { en: 'Listen', si: 'සවන් දෙන්න', ta: 'கேள்' },
    stopAudio: { en: 'Stop', si: 'නවත්වන්න', ta: 'நிறுத்து' },
  },
} as const;
