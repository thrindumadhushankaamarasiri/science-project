import type { Language } from '../store/useAppStore';
import type { LocalizedText } from './digestiveData';

export type MealType = 'full' | 'starch' | 'protein' | 'lipids';

export type JourneyEffectType =
  | 'saliva'
  | 'peristalsis'
  | 'gastric'
  | 'bile'
  | 'pancreatic'
  | 'absorption'
  | 'water_reabsorption';

export interface NutrientStage {
  active: boolean;
  label: LocalizedText;
  action: LocalizedText;
}

export interface RealWorldCase {
  tag: LocalizedText;
  title: LocalizedText;
  scenario: LocalizedText;
  takeaway: LocalizedText;
}

export interface LabFoodTest {
  nutrient: LocalizedText;
  reagent: LocalizedText;
  positiveResult: LocalizedText;
}

export interface StepCheckQuestion {
  question: LocalizedText;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: LocalizedText;
}

export interface JourneyStepData {
  index: number;
  id: string;
  organIds: string[];
  effect: JourneyEffectType;
  foodColor: string;
  foodScale: number;
  durationSec: number;
  /** Live physiological telemetry displayed in the clinical HUD */
  phValue: number;
  phRange: string;
  phMedium: 'acidic' | 'neutral' | 'alkaline';
  transitTime: LocalizedText;
  digestionProgress: number; // 0-100%
  chemicalEquation?: string;
  /** 3D Catmull-Rom curve waypoints inside the actual GLB organ coordinates */
  pathPoints: [number, number, number][];
  emitterOrigins?: [number, number, number][];
  emitterColor?: string;
  cameraTarget: [number, number, number];
  cameraPos: [number, number, number];
  stepBadge: LocalizedText;
  title: LocalizedText;
  foodForm: LocalizedText;
  summary: LocalizedText;
  processDetails: Record<Language, string[]>;
  nutrients: {
    starch: NutrientStage;
    protein: NutrientStage;
    lipids: NutrientStage;
  };
  realWorldCase: RealWorldCase;
  labTest: LabFoodTest;
  checkQuestion: StepCheckQuestion;
}

export const MEAL_OPTIONS: { id: MealType; emoji: string; label: LocalizedText; sub: string }[] = [
  {
    id: 'full',
    emoji: '🍛',
    label: { en: 'Full Meal', si: 'සම්පූර්ණ ආහාරය', ta: 'முழு உணவு' },
    sub: 'Rice + Fish + Oil',
  },
  {
    id: 'starch',
    emoji: '🍚',
    label: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
    sub: 'Rice / Bread',
  },
  {
    id: 'protein',
    emoji: '🐟',
    label: { en: 'Protein', si: 'ප්‍රෝටීන්', ta: 'புரதம்' },
    sub: 'Fish / Egg',
  },
  {
    id: 'lipids',
    emoji: '🥥',
    label: { en: 'Lipids', si: 'ලිපිඩ', ta: 'கொழுப்பு' },
    sub: 'Coconut Oil',
  },
];

export const DIGESTION_JOURNEY_STEPS: JourneyStepData[] = [
  {
    index: 0,
    id: 'mouth-ingestion',
    organIds: ['mouth', 'salivary_glands'],
    effect: 'saliva',
    foodColor: '#d9a441',
    foodScale: 0.062,
    durationSec: 8,
    phValue: 6.8,
    phRange: 'pH 6.5 – 7.0',
    phMedium: 'neutral',
    transitTime: { en: '30 – 60 sec', si: 'තත්. 30 – 60', ta: '30 – 60 வினாடி' },
    digestionProgress: 12,
    chemicalEquation: 'Starch  ──[ Salivary Amylase (Ptyalin) ]──▶  Maltose',
    pathPoints: [
      [0.0, 1.07, 0.34],
      [0.0, 1.06, 0.21],
      [0.0, 1.05, 0.13],
      [0.0, 1.02, 0.06],
      [0.01, 0.96, 0.0],
    ],
    emitterOrigins: [
      [-0.18, 1.15, 0.08],
      [0.18, 1.15, 0.08],
    ],
    emitterColor: '#0284c7',
    cameraTarget: [0.0, 1.06, 0.1],
    cameraPos: [0.42, 1.18, 1.25],
    stepBadge: { en: 'Stage 1 • Ingestion', si: 'පියවර 1 • ආහාර ගැනීම', ta: 'நிலை 1 • உள்ளெடுத்தல்' },
    title: {
      en: 'Mouth & Salivary Glands',
      si: 'මුඛ කුහරය සහ ඛේට ග්‍රන්ථි',
      ta: 'வாய்க்குழி & உமிழ்நீர்ச் சுரப்பிகள்',
    },
    foodForm: {
      en: 'Solid Bite → Soft Bolus',
      si: 'ඝන ආහාර → මෘදු ගුළිය (Bolus)',
      ta: 'திட உணவு → மென் உருண்டை (Bolus)',
    },
    summary: {
      en: 'Mastication (chewing) breaks the solid meal into smaller fragments to drastically increase surface area for enzymes, while three pairs of salivary glands secrete saliva containing Salivary Amylase (Ptyalin).',
      si: 'ආහාර සැපීම මගින් ඝන ආහාර කුඩා කැබලිවලට කඩා එන්සයිම ක්‍රියාකාරිත්වය සඳහා පෘෂ්ඨ වර්ගඵලය වැඩි කරයි. ඛේට ග්‍රන්ථි ඛේට ඇමයිලේස් (ටයලින්) ශ්‍රාවය කර පිෂ්ටය ජීර්ණය අරඹයි.',
      ta: 'மெல்லுதல் மூலம் உணவு சிறிய துண்டுகளாகி நொதியச் செயற்பாட்டிற்கான மேற்பரப்பை அதிகரிக்கிறது. உமிழ்நீர்ச் சுரப்பிகள் அமைலேஸைச் சுரந்து மாப்பொருள் சமிபாட்டைத் தொடங்குகின்றன.',
    },
    processDetails: {
      en: [
        'Mechanical digestion: Incisors cut, canines tear, and molars grind the meal into a lubricated bolus.',
        'Chemical digestion: Salivary Amylase works at ~pH 6.8 to partially convert insoluble Starch into Maltose.',
        'Swallowing reflex: The epiglottis folds over the trachea (glottis) so food enters the oesophagus safely.',
      ],
      si: [
        'යාන්ත්‍රික ජීර්ණය: කෘන්තක, රදනක හා චාර්වක දත් මගින් ආහාර කඩා අඹරා ඛේටය සමඟ ගුළියක් සාදයි.',
        'රසායනික ජීර්ණය: pH 6.8 පමණ මාධ්‍යයේදී ඛේට ඇමයිලේස් පිෂ්ටය අර්ධ ලෙස මෝල්ටෝස් බවට බිඳ හෙළයි.',
        'ගිලීමේ ප්‍රතීකය: අපිජිහ්විකාව ශ්වාසනාල විවරය වසා ආහාර අන්නස්‍රෝතයට යොමු කරයි.',
      ],
      ta: [
        'பொறிமுறை சமிபாடு: பற்கள் உணவை அரைத்து உமிழ்நீருடன் மென் உருண்டையாக மாற்றுகின்றன.',
        'இரசாயன சமிபாடு: pH 6.8 இல் உமிழ்நீர் அமைலேஸ் மாப்பொருளை பகுதியளவு மோல்டோஸாக்குகிறது.',
        'விழுங்கும் அனிச்சை: மூச்சுக்குழல் மூடி மூச்சுக்குழாயை மூடி உணவை உணவுக்குழாய்க்கு அனுப்புகிறது.',
      ],
    },
    nutrients: {
      starch: {
        active: true,
        label: { en: 'Starch (Rice)', si: 'පිෂ්ටය (බත්)', ta: 'மாப்பொருள் (சோறு)' },
        action: {
          en: 'Starch → Maltose (partial) by Salivary Amylase',
          si: 'පිෂ්ටය → මෝල්ටෝස් (අර්ධ) • ඛේට ඇමයිලේස්',
          ta: 'மாப்பொருள் → மோல்டோஸ் (பகுதி) • உமிழ்நீர் அமைலேஸ்',
        },
      },
      protein: {
        active: false,
        label: { en: 'Protein (Fish/Egg)', si: 'ප්‍රෝටීන් (මාළු/බිත්තර)', ta: 'புரதம் (மீன்/முட்டை)' },
        action: {
          en: 'Mechanically crushed only (chemical digestion starts in stomach)',
          si: 'යාන්ත්‍රිකව කුඩා කැබලි වේ (රසායනික ජීර්ණය ආමාශයේදී ඇරඹේ)',
          ta: 'பொறிமுறை உடைப்பு மட்டுமே (இரசாயன சமிபாடு இரைப்பையில்)',
        },
      },
      lipids: {
        active: false,
        label: { en: 'Lipids (Oil)', si: 'ලිපිඩ (තෙල්)', ta: 'கொழுப்பு (எண்ணெய்)' },
        action: {
          en: 'Coated with saliva only (emulsification happens in duodenum)',
          si: 'ඛේටය සමඟ මිශ්‍ර වීම පමණි (තෛලෝදකරණය ග්‍රහණියේදී)',
          ta: 'உமிழ்நீருடன் கலக்கப்படும் (பால்மமாக்கல் முன்சிறுகுடலில்)',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'Everyday Science & Health', si: 'එදිනෙදා විද්‍යාව සහ සෞඛ්‍යය', ta: 'அன்றாட அறிவியல் & நலம்' },
      title: {
        en: 'Why Plain Rice Tastes Sweet When Chewed Slowly',
        si: 'බත් හොඳින් සපන විට පැණි රසක් දැනෙන්නේ ඇයි?',
        ta: 'சோற்றை மெதுவாக மென்றால் இனிப்பாகத் தெரிவது ஏன்?',
      },
      scenario: {
        en: 'If you chew plain boiled rice or bread for 60 seconds without swallowing, it begins tasting faintly sweet! Salivary amylase breaks tasteless starch molecules into sweet-tasting maltose sugar right inside your mouth. Also, talking or laughing while swallowing can briefly delay the epiglottis reflex, causing choking.',
        si: 'පිසූ බත් කටක් නොගිල තත්පර 60ක් පමණ හොඳින් සැපුවහොත් මඳ පැණි රසක් දැනේ! එයට හේතුව රසයක් නැති පිෂ්ටය ඛේට ඇමයිලේස් මගින් පැණි රසැති මෝල්ටෝස් සීනි බවට පත් වීමයි. ආහාර ගිලින විට කතා කිරීම අපිජිහ්විකාවේ ක්‍රියාවට බාධා කර සිරවීම ඇති කළ හැක.',
        ta: 'சோற்றை 60 வினாடிகள் மெதுவாக மென்றால் இலேசான இனிப்பு சுவை தெரியும்! சுவையற்ற மாப்பொருளை உமிழ்நீர் அமைலேஸ் இனிப்பான மோல்டோஸாக மாற்றுவதே காரணம். சாப்பிடும்போது பேசுவது மூச்சுக்குழல் மூடி செயற்பாட்டைத் தடுத்து புரையேற வைக்கும்.',
      },
      takeaway: {
        en: 'Practical health habit: Chew thoroughly (20–30 times) to maximize surface area and ease digestion downstream.',
        si: 'සෞඛ්‍ය පුරුද්ද: ආහාර හොඳින් සැපීමෙන් පෘෂ්ඨ වර්ගඵලය වැඩි වී ඉදිරි ජීර්ණ ක්‍රියාවලිය පහසු වේ.',
        ta: 'நலப் பழக்கம்: நன்றாக மென்று சாப்பிடுவது சமிபாட்டுத் திறனை பெரிதும் அதிகரிக்கும்.',
      },
    },
    labTest: {
      nutrient: { en: 'Starch Test (O/L Practical)', si: 'පිෂ්ට පරීක්ෂාව (O/L ප්‍රායෝගික)', ta: 'மாப்பொருள் சோதனை' },
      reagent: { en: 'Iodine Solution (I₂/KI)', si: 'අයඩින් ද්‍රාවණය (I₂/KI)', ta: 'அயடீன் கரைசல் (I₂/KI)' },
      positiveResult: {
        en: 'Yellow-brown turns Deep Blue-Black (confirming starch presence).',
        si: 'කහ-දුඹුරු පැහැය තද නිල්-කළු පැහැයට හැරේ.',
        ta: 'மஞ்சள்-பழுப்பு நிறம் கடும் நீல-கருப்பு நிறமாக மாறும்.',
      },
    },
    checkQuestion: {
      question: {
        en: 'Why does chewing plain rice thoroughly make it taste slightly sweet?',
        si: 'බත් හොඳින් සැපීමේදී මඳ පැණි රසක් දැනෙන්නේ කුමන ක්‍රියාවලිය නිසාද?',
        ta: 'சோற்றை நன்றாக மெல்லும்போது இனிப்புச் சுவை ஏற்படக் காரணம் என்ன?',
      },
      options: {
        en: [
          'Salivary amylase converts starch into sweet maltose',
          'Pepsin breaks rice proteins into glucose',
          'Hydrochloric acid dissolves the rice grains',
        ],
        si: [
          'ඛේට ඇමයිලේස් මගින් පිෂ්ටය පැණි රසැති මෝල්ටෝස් බවට පත් කිරීම',
          'පෙප්සින් මගින් ප්‍රෝටීන ග්ලූකෝස් බවට පත් කිරීම',
          'හයිඩ්‍රොක්ලෝරික් අම්ලය බත් දිය කිරීම',
        ],
        ta: [
          'உமிழ்நீர் அமைலேஸ் மாப்பொருளை இனிப்பான மோல்டோஸாக மாற்றுகிறது',
          'பெப்சின் புரதத்தை குளுக்கோஸாக மாற்றுகிறது',
          'HCl அமிலம் சோற்றைக் கரைக்கிறது',
        ],
      },
      correctIndex: 0,
      explanation: {
        en: 'Spot on! Salivary amylase (ptyalin) partially hydrolyses insoluble starch into sweet-tasting maltose in the mouth.',
        si: 'නිවැරදියි! ඛේට ඇමයිලේස් (ටයලින්) මුඛ කුහරයේදීම පිෂ්ටය මෝල්ටෝස් බවට බිඳ හෙළයි.',
        ta: 'மிகச் சரி! உமிழ்நீர் அமைலேஸ் மாப்பொருளை மோல்டோஸாக மாற்றுகிறது.',
      },
    },
  },
  {
    index: 1,
    id: 'oesophagus-peristalsis',
    organIds: ['oesophagus'],
    effect: 'peristalsis',
    foodColor: '#d99648',
    foodScale: 0.052,
    durationSec: 7,
    phValue: 6.8,
    phRange: 'pH 6.8 (Neutral)',
    phMedium: 'neutral',
    transitTime: { en: '5 – 8 sec', si: 'තත්. 5 – 8', ta: '5 – 8 வினாடி' },
    digestionProgress: 18,
    chemicalEquation: 'Muscular Peristalsis Wave (No New Enzymes Secreted)',
    pathPoints: [
      [0.01, 0.94, -0.02],
      [0.015, 0.72, -0.07],
      [0.017, 0.49, -0.08],
      [0.025, 0.26, -0.06],
      [0.045, 0.06, 0.01],
    ],
    cameraTarget: [0.02, 0.5, -0.05],
    cameraPos: [0.52, 0.56, 1.55],
    stepBadge: { en: 'Stage 2 • Propulsion', si: 'පියවර 2 • පරිවහනය', ta: 'நிலை 2 • கடத்தல்' },
    title: {
      en: 'Oesophagus (Peristalsis)',
      si: 'අන්නස්‍රෝතය (ක්‍රමාකුංචනය)',
      ta: 'உணவுக்குழாய் (அலை இயக்கம்)',
    },
    foodForm: {
      en: 'Lubricated Soft Bolus',
      si: 'තෙත් මෘදු ආහාර ගුළිය',
      ta: 'ஈரமான மென் உணவு உருண்டை',
    },
    summary: {
      en: 'Involuntary smooth muscles in the oesophageal wall perform Peristalsis — circular muscles contract behind the bolus while longitudinal muscles relax ahead, propelling food into the stomach through the cardiac sphincter.',
      si: 'අන්නස්‍රෝත බිත්තියේ ඇති අනිච්ඡානුග සිනිඳු පේශි මගින් ක්‍රමාකුංචනය සිදු කරයි — ගුළියට පිටුපසින් වෘත්තාකාර පේශි සංකෝචනය වී ඉදිරියෙන් ඉහිල් වීමෙන් ආහාර ආමාශයට තල්ලු වේ.',
      ta: 'உணவுக்குழாயின் மென் தசைகள் அலை இயக்கம் மூலம் உணவு உருண்டையைக் கீழ்நோக்கித் தள்ளி இதயச் சுருக்குத்தசை வழியாக இரைப்பைக்குள் அனுப்புகின்றன.',
    },
    processDetails: {
      en: [
        'Observe the blue peristaltic contraction ring squeezing smoothly behind the bolus.',
        'Mucous glands line the oesophagus to prevent mechanical abrasion.',
        'The Lower Oesophageal (Cardiac) Sphincter opens to admit food, then closes to block stomach acid.',
      ],
      si: [
        'ආහාර ගුළිය පිටුපසින් ගමන් කරන නිල් පැහැති ක්‍රමාකුංචන පේශි රැල්ල නිරීක්ෂණය කරන්න.',
        'ශ්ලේෂ්මල මගින් අන්නස්‍රෝත බිත්තිය ඝර්ෂණයෙන් ආරක්ෂා කරයි.',
        'හෘත් චක්‍රපිධානය ආහාර ඇතුළු වූ පසු වැසී ආමාශ අම්ලය ඉහළට ඒම වළක්වයි.',
      ],
      ta: [
        'உணவு உருண்டைக்குப் பின்னால் நகரும் நீல அலை இயக்க வளையத்தைக் கவனிக்கவும்.',
        'சீதம் உணவுக்குழாயின் உட்புறத்தை உராய்விலிருந்து பாதுகாக்கிறது.',
        'இரைப்பை வாயில் சுருக்குத்தசை உணவு சென்றபின் மூடி அமிலம் மேலேறுவதைத் தடுக்கிறது.',
      ],
    },
    nutrients: {
      starch: {
        active: true,
        label: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
        action: {
          en: 'Salivary amylase briefly continues inside the neutral bolus',
          si: 'උදාසීන ගුළිය තුළ ඛේට ඇමයිලේස් තාවකාලිකව ක්‍රියා කරයි',
          ta: 'உமிழ்நீர் அமைலேஸ் சிறிது நேரம் தொடர்ந்து செயற்படும்',
        },
      },
      protein: {
        active: false,
        label: { en: 'Protein', si: 'ප්‍රෝටීන්', ta: 'புரதம்' },
        action: {
          en: 'Transported unchanged to the stomach',
          si: 'වෙනසකින් තොරව ආමාශයට පරිවහනය වේ',
          ta: 'மாற்றமின்றி இரைப்பைக்குக் கடத்தப்படும்',
        },
      },
      lipids: {
        active: false,
        label: { en: 'Lipids', si: 'ලිපිඩ', ta: 'கொழுப்பு' },
        action: {
          en: 'Transported unchanged to the stomach',
          si: 'වෙනසකින් තොරව ආමාශයට පරිවහනය වේ',
          ta: 'மாற்றமின்றி இரைப்பைக்குக் கடத்தப்படும்',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'Clinical & Space Medicine', si: 'වෛද්‍ය සහ අභ්‍යවකාශ විද්‍යාව', ta: 'மருத்துவ & விண்வெளி அறிவியல்' },
      title: {
        en: 'Acid Reflux (Heartburn) & Swallowing in Zero Gravity',
        si: 'අම්ල ප්‍රතිවාහය (Heartburn) සහ අභ්‍යවකාශයේ ආහාර ගැනීම',
        ta: 'அமில எதுக்களிப்பு & ஈர்ப்பு விசையற்ற விண்வெளியில் விழுங்குதல்',
      },
      scenario: {
        en: 'Because peristalsis is driven by muscular waves—not gravity—astronauts on the International Space Station can swallow food effortlessly while floating upside down! Clinically, if the lower oesophageal sphincter weakens (often after heavy late-night meals), stomach HCl splashes upward into the oesophagus, causing burning chest discomfort called Heartburn / GERD.',
        si: 'ක්‍රමාකුංචනය ගුරුත්වාකර්ෂණය මත නොව පේශි රැළි මත රඳා පවතින නිසා අභ්‍යවකාශගාමීන්ට ශුන්‍ය ගුරුත්වයේදී පවා ආහාර ගිලිය හැක! රාත්‍රී ආහාර ගත් විගස වැතිරීමෙන් ආමාශ අම්ලය අන්නස්‍රෝතයට ඉහළ නැගීමෙන් පපුවේ දැවිල්ල (Acid Reflux) ඇති වේ.',
        ta: 'அலை இயக்கம் தசைகளால் நடைபெறுவதால் விண்வெளி வீரர்கள் ஈர்ப்பு விசையின்றியும் உணவு விழுங்க முடியும்! இரவு உணவின் பின் உடனே படுப்பதால் இரைப்பை அமிலம் மேலேறி நெஞ்செரிச்சல் (Acid Reflux) ஏற்படும்.',
      },
      takeaway: {
        en: 'Clinical tip: Avoid lying flat right after a heavy meal so the lower sphincter keeps stomach acid sealed.',
        si: 'වෛද්‍ය උපදෙස: බර ආහාර වේලකින් පසු පැය 2ක් පමණ සෘජුව සිටීමෙන් අම්ල ප්‍රතිවාහය වළක්වා ගත හැක.',
        ta: 'மருத்துவ ஆலோசனை: உணவு உண்ட உடனே படுக்காமல் இருப்பது நெஞ்செரிச்சலைத் தடுக்கும்.',
      },
    },
    labTest: {
      nutrient: { en: 'Reducing Sugar Test (Maltose)', si: 'ඔක්සිහාරක සීනි පරීක්ෂාව (මෝල්ටෝස්)', ta: 'தாழ்த்தும் வெல்ல சோதனை' },
      reagent: { en: "Benedict's Solution + Heat", si: 'බෙනඩික්ට් ද්‍රාවණය + රත් කිරීම', ta: 'பெனடிக்ட் கரைசல் + வெப்பம்' },
      positiveResult: {
        en: 'Clear Blue → Green → Yellow → Brick-Red precipitate.',
        si: 'නිල් → කොළ → කහ → ගඩොල් රතු අවක්ෂේපයක් සෑදේ.',
        ta: 'நீலம் → பச்சை → மஞ்சள் → செங்கல் சிவப்பு வீழ்படிவு.',
      },
    },
    checkQuestion: {
      question: {
        en: 'Can a person swallow food safely while upside down or in zero gravity?',
        si: 'අභ්‍යවකාශයේ ශුන්‍ය ගුරුත්වයේදී පවා ආහාර ආමාශයට ගමන් කරන්නේ කෙසේද?',
        ta: 'ஈர்ப்பு விசையற்ற விண்வெளியில் உணவு இரைப்பைக்கு எவ்வாறு செல்கிறது?',
      },
      options: {
        en: [
          'Yes — involuntary muscular peristalsis pushes food independent of gravity',
          'No — gravity is strictly required to pull food down the oesophagus',
          'Yes — digestive enzymes pull food downward chemically',
        ],
        si: [
          'ඔව් — ගුරුත්වයෙන් ස්වායත්තව ක්‍රමාකුංචන පේශි සංකෝචන මගින් ආහාර තල්ලු වේ',
          'නැත — ආහාර පහළට යාමට ගුරුත්වාකර්ෂණය අනිවාර්ය වේ',
          'ඔව් — අන්නස්‍රෝතයේ එන්සයිම මගින් ආහාර ඇද ගනී',
        ],
        ta: [
          'ஆம் — ஈர்ப்பு விசையின்றி தசை அலை இயக்கம் (Peristalsis) உணவைத் தள்ளுகிறது',
          'இல்லை — ஈர்ப்பு விசை கட்டாயம் தேவை',
          'ஆம் — நொதியங்கள் உணவை இழுக்கின்றன',
        ],
      },
      correctIndex: 0,
      explanation: {
        en: 'Correct! Peristalsis is an active wave of smooth muscle contractions, not a passive gravity drop.',
        si: 'නිවැරදියි! ක්‍රමාකුංචනය සක්‍රීය පේශි රැල්ලක් නිසා ගුරුත්වාකර්ෂණය නොමැතිව වුවද සිදු වේ.',
        ta: 'சரி! அலை இயக்கம் தசைகளின் சுருங்கி விரியும் இயக்கத்தால் நடைபெறுகிறது.',
      },
    },
  },
  {
    index: 2,
    id: 'stomach-churning',
    organIds: ['stomach'],
    effect: 'gastric',
    foodColor: '#cf7d44',
    foodScale: 0.058,
    durationSec: 8,
    phValue: 1.8,
    phRange: 'pH 1.5 – 2.0',
    phMedium: 'acidic',
    transitTime: { en: '3 – 4 hours', si: 'පැය 3 – 4', ta: '3 – 4 மணி' },
    digestionProgress: 40,
    chemicalEquation: 'Proteins  ──[ Pepsin + Acidic HCl ]──▶  Polypeptides',
    pathPoints: [
      [0.05, 0.05, 0.03],
      [0.18, 0.0, 0.08],
      [0.24, -0.1, 0.11],
      [0.16, -0.19, 0.11],
      [0.04, -0.2, 0.08],
    ],
    emitterOrigins: [
      [0.22, 0.06, 0.09],
      [0.25, -0.08, 0.12],
      [0.13, -0.18, 0.12],
    ],
    emitterColor: '#e11d48',
    cameraTarget: [0.13, -0.08, 0.08],
    cameraPos: [0.46, 0.04, 1.15],
    stepBadge: { en: 'Stage 3 • Gastric Acid & Pepsin', si: 'පියවර 3 • ආමාශයික ජීර්ණය', ta: 'நிலை 3 • இரைப்பைச் சமிபாடு' },
    title: {
      en: 'Stomach (Churning & Protein Digestion)',
      si: 'ආමාශය (ඇඹරීම සහ ප්‍රෝටීන් ජීර්ණය)',
      ta: 'இரைப்பை (கடைதல் & புரத சமிபாடு)',
    },
    foodForm: {
      en: 'Bolus → Acidic Semi-Liquid Chyme',
      si: 'ආහාර ගුළිය → ආම්ලික කයිමය (Chyme)',
      ta: 'உருண்டை → அமிலக் கைம் (Chyme)',
    },
    summary: {
      en: 'Strong muscular churning mixes food with Gastric Juice at pH 1.5–2.0. Hydrochloric Acid (HCl) destroys foodborne pathogens and activates Pepsin to begin protein breakdown into polypeptides.',
      si: 'ප්‍රබල පේශි චලන මගින් ආහාර pH 1.5–2.0 වූ ආමාශයික යුෂය සමඟ අඹරයි. HCl අම්ලය රෝගකාරක බැක්ටීරියා නසන අතර පෙප්සින් සක්‍රීය කර ප්‍රෝටීන පොලිපෙප්ටයිඩ බවට බිඳ හෙළයි.',
      ta: 'இரைப்பைத் தசைகள் உணவை pH 1.5–2.0 இரைப்பைச் சாற்றுடன் கடைகின்றன. HCl கிருமிகளை அழித்து பெப்சினைச் செயற்படுத்தி புரத சமிபாட்டைத் தொடங்குகிறது.',
    },
    processDetails: {
      en: [
        'HCl dual role: (1) Sterilizes food by killing bacteria, (2) Provides optimal acidic pH (~1.8) for Pepsin.',
        'Pepsin hydrolyses large Proteins → Polypeptides; Rennin coagulates milk proteins in infants.',
        'Bicarbonate-rich Mucus coating shields the stomach wall from self-digestion by HCl and Pepsin.',
      ],
      si: [
        'HCl කෘත්‍යයන් දෙක: (1) බැක්ටීරියා නැසීම, (2) පෙප්සින් සඳහා ප්‍රශස්ත ආම්ලික මාධ්‍යය (pH ~1.8) සැපයීම.',
        'පෙප්සින් මගින් ප්‍රෝටීන → පොලිපෙප්ටයිඩ බවට පත් කරයි; ළදරුවන්ගේ රෙනින් කිරි ප්‍රෝටීන කැටි ගස්වයි.',
        'ඝන ශ්ලේෂ්මල ස්තරය ආමාශ බිත්තිය ස්වයං ජීර්ණයෙන් ආරක්ෂා කරයි.',
      ],
      ta: [
        'HCl இன் இரு தொழில்கள்: (1) பக்றீரியாக்களை அழித்தல், (2) பெப்சினுக்கு அமில pH (~1.8) வழங்குதல்.',
        'பெப்சின் புரதங்களை பொலிபெப்டைட்டுகளாக உடைக்கிறது.',
        'சீதப் படலம் இரைப்பைச் சுவரை அமிலத்திலிருந்து பாதுகாக்கிறது.',
      ],
    },
    nutrients: {
      starch: {
        active: false,
        label: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
        action: {
          en: 'Salivary amylase denatured by pH 1.8 HCl — pauses until duodenum',
          si: 'pH 1.8 ආම්ලික HCl නිසා ඛේට ඇමයිලේස් අක්‍රිය වේ',
          ta: 'pH 1.8 அமிலத்தால் உமிழ்நீர் அமைலேஸ் செயலற்றதாகும்',
        },
      },
      protein: {
        active: true,
        label: { en: 'Protein', si: 'ප්‍රෝටීන්', ta: 'புரதம்' },
        action: {
          en: 'Proteins → Polypeptides via Pepsin (optimal at pH 1.8)',
          si: 'ප්‍රෝටීන → පොලිපෙප්ටයිඩ • පෙප්සින් (pH 1.8)',
          ta: 'புரதம் → பொலிபெப்டைட்டுகள் • பெப்சின் (pH 1.8)',
        },
      },
      lipids: {
        active: false,
        label: { en: 'Lipids', si: 'ලිපිඩ', ta: 'கொழுப்பு' },
        action: {
          en: 'Warmed & churned physically (chemical digestion awaits bile & lipase)',
          si: 'භෞතිකව අඹරනු ලැබේ (ජීර්ණය ග්‍රහණියේදී සිදු වේ)',
          ta: 'பொறிமுறையாகக் கலக்கப்படும் (சமிபாடு முன்சிறுகுடலில்)',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'O/L Clinical Disorder', si: 'O/L රෝගී තත්ත්වය', ta: 'O/L மருத்துவ நிலை' },
      title: {
        en: 'Gastritis, Peptic Ulcers & How Antacids Work',
        si: 'ගැස්ට්‍රයිටිස් (ආමාශ ප්‍රදාහය) සහ ප්‍රතිඅම්ල ක්‍රියා කරන ආකාරය',
        ta: 'இரைப்பை அழற்சி (Gastritis) & அமிலநீக்கிகள் செயற்படும் விதம்',
      },
      scenario: {
        en: 'Skipping meals regularly, stress, excessive spicy/oily food, or Helicobacter pylori infection damages the stomach’s protective mucus layer. Exposed gastric cells get corroded by HCl (pH 1.8), causing Gastritis or Peptic Ulcers. Doctors prescribe weak bases like Magnesium Hydroxide (Milk of Magnesia) to neutralize excess HCl (Acid + Base → Salt + Water — linking Biology directly to O/L Chemistry!).',
        si: 'නියමිත වේලාවට ආහාර නොගැනීම, අධික මිරිස්/තෙල් සහිත ආහාර හෝ බැක්ටීරියා ආසාදන නිසා ආමාශයේ ශ්ලේෂ්මල ස්තරය හානි වී HCl මගින් බිත්තිය තුවාල වීම ගැස්ට්‍රයිටිස් / ආමාශික වණ ඇති කරයි. මෙය සමනය කිරීමට මැග්නීසියම් හයිඩ්‍රොක්සයිඩ් වැනි දුබල භෂ්ම (ප්‍රතිඅම්ල) ලබා දේ (අම්ල + භෂ්ම → ලවණ + ජලය).',
        ta: 'நேரத்திற்கு சாப்பிடாமை மற்றும் கார உணவுகளால் இரைப்பையின் சீதப் படலம் சேதமடைந்து HCl சுவரைப் பாதித்து Gastritis/புண் ஏற்படும். இதனை நடுநிலையாக்க Mg(OH)₂ போன்ற மென் கார அமிலநீக்கிகள் வழங்கப்படுகின்றன.',
      },
      takeaway: {
        en: 'Cross-subject O/L link: Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O (Chemistry neutralization in real medicine!).',
        si: 'රසායන විද්‍යා සම්බන්ධය: Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O (වෛද්‍ය විද්‍යාවේ උදාසීනීකරණ ප්‍රතික්‍රියාව).',
        ta: 'வேதியியல் தொடர்பு: Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O (நடுநிலையாக்கல் தாக்கம்).',
      },
    },
    labTest: {
      nutrient: { en: 'Protein Test (O/L Practical)', si: 'ප්‍රෝටීන් පරීක්ෂාව (O/L ප්‍රායෝගික)', ta: 'புரதச் சோதனை' },
      reagent: { en: 'Biuret Test (NaOH + dil. CuSO₄)', si: 'බියුරෙට් පරීක්ෂාව (NaOH + CuSO₄)', ta: 'பியூரெட் சோதனை (NaOH + CuSO₄)' },
      positiveResult: {
        en: 'Pale Blue turns Violet / Purple (confirming peptide bonds in protein).',
        si: 'ලා නිල් පැහැය දම් පැහැයට හැරේ.',
        ta: 'இளநீல நிறம் ஊதா (Violet) நிறமாக மாறும்.',
      },
    },
    checkQuestion: {
      question: {
        en: 'Why does the stomach wall normally NOT get digested by its own HCl and Pepsin?',
        si: 'ආමාශයේ ඇති HCl සහ පෙප්සින් මගින් ආමාශ බිත්තියම ජීර්ණය නොවන්නේ ඇයි?',
        ta: 'இரைப்பையில் உள்ள HCl மற்றும் பெப்சின் இரைப்பைச் சுவரை சமிபாடடையச் செய்யாதது ஏன்?',
      },
      options: {
        en: [
          'A thick protective mucus layer coats and shields the inner stomach lining',
          'The stomach wall is made of cartilage instead of protein',
          'Bile neutralizes all HCl inside the stomach immediately',
        ],
        si: [
          'ආමාශ බිත්තිය ඇතුළතින් ආරක්ෂිත ශ්ලේෂ්මල ස්තරයකින් ආවරණය වී ඇති නිසා',
          'ආමාශ බිත්තිය කාටිලේජ වලින් සෑදී ඇති නිසා',
          'පිත මගින් ආමාශය තුළදීම HCl උදාසීන කරන නිසා',
        ],
        ta: [
          'இரைப்பை உட்புறம் தடிப்பான பாதுகாப்புச் சீதப் படலத்தால் மூடப்பட்டுள்ளது',
          'இரைப்பைச் சுவர் குருத்தெலும்பால் ஆனது',
          'பித்தநீர் இரைப்பைக்குள்ளேயே HCl ஐ நடுநிலையாக்குகிறது',
        ],
      },
      correctIndex: 0,
      explanation: {
        en: 'Correct! Alkaline mucus secreted by gastric cells forms a physical & chemical barrier protecting the wall.',
        si: 'නිවැරදියි! ආමාශයික ශ්ලේෂ්මල ස්තරය HCl හා පෙප්සින් වලින් ආමාශ බිත්තිය ආරක්ෂා කරයි.',
        ta: 'சரி! சீதப் படலம் HCl மற்றும் பெப்சினிலிருந்து இரைப்பைச் சுவரைப் பாதுகாக்கிறது.',
      },
    },
  },
  {
    index: 3,
    id: 'liver-gallbladder-bile',
    organIds: ['liver', 'gallbladder', 'small_intestine'],
    effect: 'bile',
    foodColor: '#9db83c',
    foodScale: 0.052,
    durationSec: 8,
    phValue: 7.8,
    phRange: 'pH 7.6 – 8.2',
    phMedium: 'alkaline',
    transitTime: { en: '30 – 45 min', si: 'මිනි. 30 – 45', ta: '30 – 45 நிமிடம்' },
    digestionProgress: 55,
    chemicalEquation: 'Large Lipid Globules  ──[ Bile Salts (NO Enzymes!) ]──▶  Tiny Emulsified Droplets',
    pathPoints: [
      [0.03, -0.2, 0.08],
      [-0.02, -0.23, 0.07],
      [-0.04, -0.26, 0.06],
      [-0.03, -0.29, 0.06],
      [-0.01, -0.31, 0.07],
    ],
    emitterOrigins: [
      [-0.12, -0.05, 0.08],
      [-0.127, -0.209, 0.136],
    ],
    emitterColor: '#16a34a',
    cameraTarget: [-0.07, -0.18, 0.09],
    cameraPos: [-0.36, -0.16, 1.12],
    stepBadge: { en: 'Stage 4 • Bile Emulsification', si: 'පියවර 4 • පිත සහ තෛලෝදකරණය', ta: 'நிலை 4 • பித்தநீர் பால்மமாக்கல்' },
    title: {
      en: 'Liver & Gall Bladder (Bile)',
      si: 'අක්මාව සහ පිත්තාශය (පිත)',
      ta: 'கல்லீரல் & பித்தப்பை (பித்தநீர்)',
    },
    foodForm: {
      en: 'Neutralized Chyme + Emulsified Fat Droplets',
      si: 'උදාසීන කයිමය + කුඩා මේද බිංදු',
      ta: 'நடுநிலை கைம் + சிறு கொழுப்புத் துளிகள்',
    },
    summary: {
      en: 'Acidic chyme enters the Duodenum. Alkaline Bile—produced by the Liver and stored in the Gall Bladder—streams via the bile duct to neutralize acid and physically break large oil globules into microscopic droplets (Emulsification).',
      si: 'ආම්ලික කයිමය ග්‍රහණියට ඇතුළු වූ විට අක්මාව නිපදවා පිත්තාශයේ ගබඩා කළ ක්ෂාරීය පිත පිත්ත නාලය හරහා එක් වී අම්ලය උදාසීන කර විශාල ලිපිඩ බිංදු කුඩා බිංදු බවට තෛලෝදකරණය කරයි.',
      ta: 'அமிலக் கைம் முன்சிறுகுடலுக்கு வரும்போது கல்லீரல் உருவாக்கி பித்தப்பையில் சேமித்த பித்தநீர் அமிலத்தை நடுநிலையாக்கி பெரிய கொழுப்பைச் சிறிய துளிகளாகப் பால்மமாக்குகிறது.',
    },
    processDetails: {
      en: [
        'Bile contains ZERO digestive enzymes — emulsification is a physical surface-area boost like dish soap on grease!',
        'Bile pigments (bilirubin) come from recycled old red blood cells broken down in the liver.',
        'Shifting pH from 1.8 (acidic) to ~7.8 (alkaline) prepares the duodenum for pancreatic enzymes.',
      ],
      si: [
        'පිතෙහි එන්සයිම කිසිවක් නැත — එය සබන් මගින් තෙල් කඩන්නාක් මෙන් ලිපිඩ භෞතිකව කුඩා බිංදු කරයි!',
        'පිත්ත වර්ණක අක්මාවේදී බිඳ හෙළන පැරණි රතු රුධිරාණු වලින් සෑදේ.',
        'pH අගය 1.8 සිට ~7.8 ක්ෂාරීය තත්ත්වයට ගෙන ඒමෙන් අග්න්‍යාශයික එන්සයිම සඳහා මාධ්‍යය සකසයි.',
      ],
      ta: [
        'பித்தநீரில் நொதியங்கள் இல்லை — சவர்க்காரம் எண்ணெயை உடைப்பது போல் கொழுப்பை நுண்துளிகளாக்குகிறது!',
        'அமில pH 1.8 ஐ கார pH 7.8 ஆக மாற்றி சதையி நொதியங்களுக்கு வழிவகுக்கிறது.',
      ],
    },
    nutrients: {
      starch: {
        active: false,
        label: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
        action: {
          en: 'pH raised to ~7.8 so Pancreatic Amylase can work next',
          si: 'pH ~7.8 දක්වා ඉහළ නැංවී ඊළඟට ඇමයිලේස් ක්‍රියාවට සූදානම් වේ',
          ta: 'pH ~7.8 ஆக உயர்த்தப்பட்டு அமைலேஸுக்குத் தயாராகும்',
        },
      },
      protein: {
        active: false,
        label: { en: 'Protein', si: 'ප්‍රෝටීන්', ta: 'புரதம்' },
        action: {
          en: 'Pepsin stops in alkaline pH; Trypsin takes over next',
          si: 'ක්ෂාරීය මාධ්‍යයේදී පෙප්සින් නවතී; ට්‍රිප්සින් ඇරඹේ',
          ta: 'கார ஊடகத்தில் பெப்சின் நின்று டிரிப்சின் தொடங்கும்',
        },
      },
      lipids: {
        active: true,
        label: { en: 'Lipids (Oil)', si: 'ලිපිඩ (තෙල්)', ta: 'கொழுப்பு (எண்ணெய்)' },
        action: {
          en: 'Large fat globs → Microscopic droplets (Emulsification by Bile)',
          si: 'විශාල ලිපිඩ → කුඩා මේද බිංදු (පිත මගින් තෛලෝදකරණය)',
          ta: 'பெரிய கொழுப்பு → நுண்துளிகள் (பித்தநீர் பால்மமாக்கல்)',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'Clinical Surgery & Diet', si: 'වෛද්‍ය සායනික උදාහරණය', ta: 'மருத்துவ நடைமுறை' },
      title: {
        en: 'Gallstones, Jaundice & Life After Gall Bladder Removal',
        si: 'පිත්තාශයේ ගල්, කහ උණ (Jaundice) සහ පිත්තාශය ඉවත් කිරීම',
        ta: 'பித்தப்பைக் கற்கள், மஞ்சள் காமாலை & உணவுக் கட்டுப்பாடு',
      },
      scenario: {
        en: 'When cholesterol crystallizes inside the gall bladder, painful Gallstones can block the bile duct. Blocked bile pigments leak into the bloodstream, turning the eyes and skin yellow (Obstructive Jaundice). Patients whose gall bladder is surgically removed still live normal lives—because the Liver still produces bile—but doctors advise avoiding very fatty/oily meals since concentrated bile can no longer be stored in bulk.',
        si: 'පිත්තාශයේ කොලෙස්ටරෝල් ස්ඵටිකීකරණය වී පිත්තාශ ගල් සෑදී පිත්ත නාලය අවහිර වුවහොත්, පිත්ත වර්ණක රුධිරයට එක් වී ඇස් සහ සම කහ පැහැ වේ (Jaundice). පිත්තාශය සැත්කමකින් ඉවත් කළ රෝගීන්ට අක්මාව තවදුරටත් පිත නිපදවන නමුත් අධික තෙල් සහිත ආහාර අඩු කිරීමට වෛද්‍යවරු උපදෙස් දෙති.',
        ta: 'பித்தப்பைக் கற்கள் பித்தநாளத்தை அடைத்தால் பித்தநிறமி இரத்தத்தில் கலந்து கண்களும் தோலும் மஞ்சளாகும் (மஞ்சள் காமாலை). பித்தப்பை அகற்றப்பட்டாலும் கல்லீரல் பித்தநீரை உருவாக்கும்; ஆனால் அதிக எண்ணெய் உணவுகளைத் தவிர்க்க வேண்டும்.',
      },
      takeaway: {
        en: 'Real-world clinical takeaway: Liver MAKES bile; Gall Bladder STORES it for high-fat meals.',
        si: 'වැදගත් කරුණ: පිත නිපදවන්නේ අක්මාවයි; තෙල් ආහාර සඳහා සාන්ද්‍ර කර ගබඩා කරන්නේ පිත්තාශයයි.',
        ta: 'முக்கிய குறிப்பு: கல்லீரல் பித்தநீரை உற்பத்தி செய்கிறது; பித்தப்பை அதனைச் சேமிக்கிறது.',
      },
    },
    labTest: {
      nutrient: { en: 'Lipid / Fat Test (O/L Practical)', si: 'ලිපිඩ පරීක්ෂාව (O/L ප්‍රායෝගික)', ta: 'கொழுப்புச் சோதனை' },
      reagent: { en: 'Sudan III Reagent (or Filter Paper)', si: 'සුඩාන් III ප්‍රතිකාරකය (හෝ පෙරහන් කඩදාසි)', ta: 'சூடான் III (அல்லது வடிகட்டித் தாள்)' },
      positiveResult: {
        en: 'Bright Red lipid globules separate on top (or permanent translucent grease spot on paper).',
        si: 'රතු පැහැති මේද ගෝලිකා මතුපිට පාවේ (හෝ කඩදාසියේ පාරභාසක තෙල් පැල්ලමක්).',
        ta: 'சிவப்பு கொழுப்புத் துளிகள் மிதக்கும் (அல்லது தாளில் ஒளிபுகும் எண்ணெய்ப் புள்ளி).',
      },
    },
    checkQuestion: {
      question: {
        en: 'A patient had their gall bladder surgically removed due to gallstones. Which type of meal should they limit?',
        si: 'පිත්තාශ ගල් නිසා පිත්තාශය ඉවත් කළ රෝගියෙකු අඩු කළ යුතු ආහාර වර්ගය කුමක්ද?',
        ta: 'பித்தப்பை அகற்றப்பட்ட நோயாளி எந்த வகை உணவைக் குறைத்துக் கொள்ள வேண்டும்?',
      },
      options: {
        en: [
          'Deep-fried & high-fat oily meals (less stored bile for fat emulsification)',
          'Plain boiled rice (starch requires bile)',
          'Drinking plain water (water requires bile)',
        ],
        si: [
          'අධික තෙල් සහිත බැදපු ආහාර (ලිපිඩ තෛලෝදකරණයට ගබඩා කළ පිත අඩු නිසා)',
          'සුදු බත් (පිෂ්ටයට පිත අවශ්‍ය නිසා)',
          'ජලය පානය කිරීම',
        ],
        ta: [
          'அதிக எண்ணெய் & கொழுப்பு உணவுகள் (கொழுப்பு பால்மமாக்கலுக்குச் சேமித்த பித்தநீர் குறைவு)',
          'சாதாரண சோறு',
          'குடிநீர்',
        ],
      },
      correctIndex: 0,
      explanation: {
        en: 'Excellent clinical reasoning! Without the gall bladder to store concentrated bile, large fatty meals are harder to emulsify quickly.',
        si: 'ඉතා නිවැරදියි! සාන්ද්‍ර පිත ගබඩා කිරීමට පිත්තාශය නොමැති නිසා අධික තෙල් ආහාර ජීර්ණය මන්දගාමී වේ.',
        ta: 'மிகச் சிறந்த மருத்துவ விளக்கம்! செறிவூட்டப்பட்ட பித்தநீர் சேமிப்பு இல்லாததால் அதிக கொழுப்பு உணவைச் சமிப்பது கடினம்.',
      },
    },
  },
  {
    index: 4,
    id: 'pancreas-enzymes',
    organIds: ['pancreas', 'small_intestine'],
    effect: 'pancreatic',
    foodColor: '#eab308',
    foodScale: 0.048,
    durationSec: 8,
    phValue: 8.0,
    phRange: 'pH 7.8 – 8.4',
    phMedium: 'alkaline',
    transitTime: { en: '30 – 60 min', si: 'මිනි. 30 – 60', ta: '30 – 60 நிமிடம்' },
    digestionProgress: 74,
    chemicalEquation: 'Amylase (Starch→Maltose)  •  Trypsin (Protein→Polypeptides)  •  Lipase (Lipids→Fatty acids+Glycerol)',
    pathPoints: [
      [-0.02, -0.25, 0.06],
      [-0.03, -0.28, 0.06],
      [0.0, -0.32, 0.07],
      [0.05, -0.34, 0.08],
      [0.09, -0.36, 0.09],
    ],
    emitterOrigins: [
      [0.19, -0.21, 0.02],
      [0.09, -0.24, 0.03],
    ],
    emitterColor: '#eab308',
    cameraTarget: [0.04, -0.26, 0.05],
    cameraPos: [0.24, -0.18, 1.05],
    stepBadge: { en: 'Stage 5 • Pancreatic Enzymes', si: 'පියවර 5 • අග්න්‍යාශයික එන්සයිම', ta: 'நிலை 5 • சதையி நொதியங்கள்' },
    title: {
      en: 'Pancreas → Duodenum Enzymatic Surge',
      si: 'අග්න්‍යාශය → ග්‍රහණියේ ප්‍රධාන එන්සයිම',
      ta: 'சதையி → முன்சிறுகுடல் நொதியத் தாக்கம்',
    },
    foodForm: {
      en: 'Alkaline Digesting Chyme',
      si: 'ක්ෂාරීයව ජීර්ණය වන කයිමය',
      ta: 'கார ஊடகத்தில் சமிபாடடையும் கைம்',
    },
    summary: {
      en: 'The Pancreas injects alkaline Sodium Bicarbonate and three major enzymes—Pancreatic Amylase, Trypsin, and Lipase—directly into the duodenum to simultaneously digest carbohydrates, proteins, and emulsified lipids.',
      si: 'අග්න්‍යාශය ක්ෂාරීය බයිකාබනේට් සමඟ ප්‍රධාන එන්සයිම 3ක් (ඇමයිලේස්, ට්‍රිප්සින්, ලයිපේස්) ග්‍රහණියට මුදා හැර කාබෝහයිඩ්‍රේට, ප්‍රෝටීන සහ ලිපිඩ එකවර ජීර්ණය කරයි.',
      ta: 'சதையி கார பைகாபனேட் மற்றும் அமைலேஸ், டிரிப்சின், லைப்பேஸ் ஆகிய 3 நொதியங்களைச் சுரந்து கார்போவைதரேற்று, புரதம், கொழுப்பை ஒரே நேரத்தில் சமிபாடடையச் செய்கிறது.',
    },
    processDetails: {
      en: [
        'Pancreatic Amylase: Finishes converting remaining Starch → Maltose.',
        'Trypsin: Breaks intact Proteins & large chains → smaller Polypeptides.',
        'Pancreatic Lipase: Hydrolyses emulsified Lipids → Fatty Acids + Glycerol.',
      ],
      si: [
        'අග්න්‍යාශයික ඇමයිලේස්: ඉතිරි පිෂ්ටය → මෝල්ටෝස්.',
        'ට්‍රිප්සින්: ප්‍රෝටීන → කුඩා පොලිපෙප්ටයිඩ.',
        'ලයිපේස්: තෛලෝදකරණය වූ ලිපිඩ → මේද අම්ල + ග්ලිසරෝල්.',
      ],
      ta: [
        'அமைலேஸ்: எஞ்சிய மாப்பொருள் → மோல்டோஸ்.',
        'டிரிப்சின்: புரதங்கள் → சிறிய பொலிபெப்டைட்டுகள்.',
        'லைப்பேஸ்: பால்மமாக்கப்பட்ட கொழுப்பு → கொழுப்பமிலம் + கிளிசரோல்.',
      ],
    },
    nutrients: {
      starch: {
        active: true,
        label: { en: 'Starch', si: 'පිෂ්ටය', ta: 'மாப்பொருள்' },
        action: {
          en: 'Remaining Starch → Maltose via Pancreatic Amylase (pH 8.0)',
          si: 'ඉතිරි පිෂ්ටය → මෝල්ටෝස් • අග්න්‍යාශයික ඇමයිලේස්',
          ta: 'எஞ்சிய மாப்பொருள் → மோல்டோஸ் • சதையி அமைலேஸ்',
        },
      },
      protein: {
        active: true,
        label: { en: 'Protein', si: 'ප්‍රෝටීන්', ta: 'புரதம்' },
        action: {
          en: 'Proteins → Polypeptides via Trypsin (pH 8.0)',
          si: 'ප්‍රෝටීන → පොලිපෙප්ටයිඩ • ට්‍රිප්සින්',
          ta: 'புரதம் → பொலிபெப்டைட்டுகள் • டிரிப்சின்',
        },
      },
      lipids: {
        active: true,
        label: { en: 'Lipids', si: 'ලිපිඩ', ta: 'கொழுப்பு' },
        action: {
          en: 'Emulsified Lipids → Fatty Acids + Glycerol via Lipase',
          si: 'ලිපිඩ → මේද අම්ල + ග්ලිසරෝල් • ලයිපේස්',
          ta: 'கொழுப்பு → கொழுப்பமிலம் + கிளிசரோல் • லைப்பேஸ்',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'Endocrine & Diabetes Link', si: 'දියවැඩියාව සහ හෝමෝන සම්බන්ධය', ta: 'நீரிழிவு & ஓமோன் தொடர்பு' },
      title: {
        en: 'Dual-Role Gland: Digestion + Blood Sugar Control (Diabetes)',
        si: 'අග්න්‍යාශයේ ද්විත්ව කෘත්‍යය: ජීර්ණය සහ දියවැඩියා පාලනය',
        ta: 'இருதொழில் சுரப்பி: சமிபாடு & இரத்த வெல்லக் கட்டுப்பாடு',
      },
      scenario: {
        en: 'In Sri Lanka, Diabetes Mellitus is one of the most common non-communicable diseases. The Pancreas is unique because it serves BOTH as an exocrine gland (pumping digestive juice via ducts into the duodenum) AND an endocrine gland (releasing Insulin directly into blood after a carbohydrate meal to store excess glucose as glycogen in the liver).',
        si: 'ශ්‍රී ලංකාවේ බහුලව දක්නට ලැබෙන බෝ නොවන රෝගයක් වන දියවැඩියාව අග්න්‍යාශය සමඟ සෘජුව සම්බන්ධයි. මෙය බහිස්ස්‍රාවී ග්‍රන්ථියක් ලෙස ජීර්ණ එන්සයිම ශ්‍රාවය කරන අතරම අන්තරාසර්ග ග්‍රන්ථියක් ලෙස ඉන්සියුලින් ශ්‍රාවය කර රුධිර සීනි පාලනය කරයි.',
        ta: 'இலங்கையில் அதிகம் காணப்படும் நீரிழிவு நோய் சதையியுடன் நேரடித் தொடர்புடையது. சதையி சமிபாட்டு நொதியங்களைச் சுரப்பதோடு இன்சுலின் ஓமோனை இரத்தத்தில் சுரந்து வெல்ல அளவைக் கட்டுப்படுத்துகிறது.',
      },
      takeaway: {
        en: 'O/L exam link: Pancreas = Digestive enzymes (Exocrine) + Insulin & Glucagon (Endocrine).',
        si: 'O/L විභාග සම්බන්ධය: අග්න්‍යාශය = ජීර්ණ එන්සයිම + ඉන්සියුලින් / ග්ලුකගන් හෝමෝන.',
        ta: 'O/L தொடர்பு: சதையி = சமிபாட்டு நொதியங்கள் + இன்சுலின் & குளூக்ககோன்.',
      },
    },
    labTest: {
      nutrient: { en: 'Lipase Activity Lab (pH Drop)', si: 'ලයිපේස් ක්‍රියාකාරිත්ව පරීක්ෂාව', ta: 'லைப்பேஸ் சோதனை' },
      reagent: { en: 'Milk + Lipase + Phenolphthalein', si: 'කිරි + ලයිපේස් + ෆීනොල්ෆ්තැලීන්', ta: 'பால் + லைப்பேஸ் + பீனோல்ப்தலின்' },
      positiveResult: {
        en: 'Pink alkaline solution turns colorless as Fatty Acids lower the pH!',
        si: 'මේද අම්ල සෑදීම නිසා pH අඩු වී රෝස පැහැය අවර්ණ වේ!',
        ta: 'கொழுப்பமிலம் உருவாவதால் இளஞ்சிவப்பு நிறம் நிறமற்றதாக மாறும்!',
      },
    },
    checkQuestion: {
      question: {
        en: 'Which organ secretes enzymes that digest ALL THREE food groups (starch, protein, and lipids) in an alkaline medium?',
        si: 'ක්ෂාරීය මාධ්‍යයකදී පිෂ්ටය, ප්‍රෝටීන් සහ ලිපිඩ යන තුනම ජීර්ණය කරන එන්සයිම ශ්‍රාවය කරන අවයවය කුමක්ද?',
        ta: 'கார ஊடகத்தில் மாப்பொருள், புரதம், கொழுப்பு மூன்றையும் சமிபாடடையச் செய்யும் நொதியங்களைச் சுரப்பது எது?',
      },
      options: {
        en: ['Pancreas', 'Stomach', 'Oesophagus'],
        si: ['අග්න්‍යාශය', 'ආමාශය', 'අන්නස්‍රෝතය'],
        ta: ['சதையி (கணையம்)', 'இரைப்பை', 'உணவுக்குழாய்'],
      },
      correctIndex: 0,
      explanation: {
        en: 'Correct! Pancreatic juice contains Amylase (starch), Trypsin (proteins), and Lipase (lipids) working at ~pH 8.0.',
        si: 'නිවැරදියි! අග්න්‍යාශයික යුෂයේ ඇමයිලේස්, ට්‍රිප්සින් සහ ලයිපේස් යන එන්සයිම 3ම අඩංගු වේ.',
        ta: 'சரி! சதையிச் சாற்றில் அமைலேஸ், டிரிப்சின் மற்றும் லைப்பேஸ் மூன்றும் உள்ளன.',
      },
    },
  },
  {
    index: 5,
    id: 'small-intestine-absorption',
    organIds: ['small_intestine'],
    effect: 'absorption',
    foodColor: '#0284c7',
    foodScale: 0.044,
    durationSec: 9,
    phValue: 7.8,
    phRange: 'pH 7.5 – 8.0',
    phMedium: 'alkaline',
    transitTime: { en: '3 – 5 hours', si: 'පැය 3 – 5', ta: '3 – 5 மணி' },
    digestionProgress: 95,
    chemicalEquation: 'Glucose & Amino Acids ──▶ Blood Capillaries   |   Fatty Acids & Glycerol ──▶ Lacteal',
    pathPoints: [
      [0.08, -0.37, 0.1],
      [-0.12, -0.46, 0.12],
      [0.16, -0.56, 0.13],
      [-0.14, -0.68, 0.12],
      [0.14, -0.78, 0.12],
      [-0.08, -0.88, 0.11],
      [-0.24, -0.92, 0.08],
    ],
    emitterColor: '#06b6d4',
    cameraTarget: [0.03, -0.62, 0.1],
    cameraPos: [0.24, -0.56, 1.48],
    stepBadge: { en: 'Stage 6 • Villi Absorption', si: 'පියවර 6 • අංගුලිකා අවශෝෂණය', ta: 'நிலை 6 • சடல அகத்துறிஞ்சல்' },
    title: {
      en: 'Small Intestine (Final Digestion & Villi)',
      si: 'කුඩා අන්ත්‍රය (අවසන් ජීර්ණය සහ අවශෝෂණය)',
      ta: 'சிறுகுடல் (இறுதிச் சமிபாடு & அகத்துறிஞ்சல்)',
    },
    foodForm: {
      en: 'Soluble End-Products → Blood & Lymph',
      si: 'ද්‍රාව්‍ය අන්තඵල → රුධිරය සහ වසා',
      ta: 'கரையும் இறுதி விளைவுகள் → இரத்தம் & நிணநீர்',
    },
    summary: {
      en: 'Intestinal enzymes complete breakdown into small soluble molecules. Millions of finger-like Villi (total surface area ~250 m², the size of a tennis court!) absorb nutrients directly into blood capillaries and lacteals.',
      si: 'ආන්ත්‍රික යුෂය මගින් ජීර්ණය සම්පූර්ණ වේ. ටෙනිස් පිටියක තරම් විශාල පෘෂ්ඨ වර්ගඵලයක් සාදන මිලියන ගණනක් අංගුලිකා (Villi) මගින් පෝෂක රුධිරයට හා පයස්විනී නාලයට අවශෝෂණය කරයි.',
      ta: 'குடற்சாற்றால் சமிபாடு முழுமையடையும். மில்லியன் கணக்கான சடலங்கள் போசணைப் பொருட்களை இரத்த மயிர்த்துளைகளிலும் பாற்கலனிலும் வேகமாக அகத்துறிஞ்சுகின்றன.',
    },
    processDetails: {
      en: [
        'Cyan particles = Glucose & Violet = Amino Acids absorbing into blood capillaries (hepatic portal vein -> liver).',
        'Amber particles = Fatty Acids & Glycerol absorbing into the central Lacteal (lymphatic vessel).',
        '4 O/L Villi adaptations: 1-cell-thick wall, rich capillary network, central lacteal, huge folded surface area.',
      ],
      si: [
        'නිල් (ග්ලූකෝස්) සහ දම් (ඇමයිනෝ අම්ල) අංශු රුධිර කේශනාලිකාවලට අවශෝෂණය වේ.',
        'රන්වන් (මේද අම්ල හා ග්ලිසරෝල්) අංශු පයස්විනී නාලය (Lacteal) වෙත අවශෝෂණය වේ.',
        'අංගුලිකා අනුවර්තන 4: තුනී බිත්තිය, බහුල කේශනාලිකා, පයස්විනී නාලය, විශාල පෘෂ්ඨ වර්ගඵලය.',
      ],
      ta: [
        'நீலம் (குளுக்கோஸ்) & ஊதா (அமினோ அமிலம்) இரத்த மயிர்த்துளைகளில் அகத்துறிஞ்சப்படும்.',
        'மஞ்சள் (கொழுப்பமிலம் & கிளிசரோல்) பாற்கலனில் (Lacteal) அகத்துறிஞ்சப்படும்.',
        'சடலங்களின் 4 இசைவாக்கங்கள்: மெல்லிய சுவர், அதிக மயிர்த்துளைகள், பாற்கலன், பெரிய மேற்பரப்பு.',
      ],
    },
    nutrients: {
      starch: {
        active: true,
        label: { en: 'Starch → Glucose', si: 'පිෂ්ටය → ග්ලූකෝස්', ta: 'மாப்பொருள் → குளுக்கோஸ்' },
        action: {
          en: 'Maltose → Glucose (Maltase) → Absorbed into Blood Capillaries',
          si: 'මෝල්ටෝස් → ග්ලූකෝස් (මෝල්ටේස්) → රුධිර කේශනාලිකාවලට අවශෝෂණය',
          ta: 'மோல்டோஸ் → குளுக்கோஸ் → இரத்த மயிர்த்துளைகளில் அகத்துறிஞ்சல்',
        },
      },
      protein: {
        active: true,
        label: { en: 'Protein → Amino Acids', si: 'ප්‍රෝටීන් → ඇමයිනෝ අම්ල', ta: 'புரதம் → அமினோ அமிலம்' },
        action: {
          en: 'Polypeptides → Amino Acids (Peptidase) → Blood Capillaries',
          si: 'පොලිපෙප්ටයිඩ → ඇමයිනෝ අම්ල (පෙප්ටිඩේස්) → රුධිරයට අවශෝෂණය',
          ta: 'பொலிபெப்டைட்டுகள் → அமினோ அமிலங்கள் → இரத்தத்தில் அகத்துறிஞ்சல்',
        },
      },
      lipids: {
        active: true,
        label: { en: 'Lipids → Fatty Acids + Glycerol', si: 'ලිපිඩ → මේද අම්ල + ග්ලිසරෝල්', ta: 'கொழுப்பு → கொழுப்பமிலம் + கிளிசரோல்' },
        action: {
          en: 'Absorbed into Lacteal (Lymphatic Vessel) inside each Villus',
          si: 'අංගුලිකාවේ පයස්විනී නාලය (Lacteal) වෙත අවශෝෂණය වේ',
          ta: 'சடலத்தின் பாற்கலனில் (Lacteal) அகத்துறிஞ்சப்படும்',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'Life-Saving Public Health', si: 'ජීවිතාරක්ෂක වෛද්‍ය විද්‍යාව', ta: 'உயிர்காக்கும் மருத்துவம்' },
      title: {
        en: 'How Oral Rehydration Solution (Jeewani / ORS) Saves Lives',
        si: 'ජීවනී (ORS) පානය විජලනයෙන් ජීවිත බේරා ගන්නේ කෙසේද?',
        ta: 'ஜீவனி (ORS) கரைசல் நீரிழப்பிலிருந்து உயிரைக் காப்பது எப்படி?',
      },
      scenario: {
        en: 'During severe diarrhoea or typhoid, the body rapidly loses water and salts. Simple Glucose + Sodium Chloride in Jeewani (ORS) doesn’t require any digestion—small intestine villi immediately co-transport glucose and sodium across their 1-cell-thick wall, pulling water back into the bloodstream by osmosis within minutes!',
        si: 'උග්‍ර පාචනය හෝ උණසන්නිපාතයේදී ශරීරයෙන් ජලය හා ලවණ වේගයෙන් ඉවත් වේ. ජීවනී (ORS) වල ඇති සරල ග්ලූකෝස් සහ ලවණ ජීර්ණයකින් තොරවම කුඩා අන්ත්‍රයේ අංගුලිකා හරහා වහාම අවශෝෂණය වී ආස්‍රැතිය මගින් ජලය නැවත රුධිරයට ඇද ගනී!',
        ta: 'கடுமையான வயிற்றுப்போக்கின் போது ஜீவனி (ORS) கரைசலில் உள்ள குளுக்கோஸும் உப்பும் சமிபாடின்றி உடனடியாக சிறுகுடல் சடலங்களால் அகத்துறிஞ்சப்பட்டு பிரசாரணம் மூலம் நீரை இரத்தத்திற்குள் இழுக்கின்றன.',
      },
      takeaway: {
        en: 'Real-world impact: Understanding villi osmosis & glucose absorption is why ORS is one of the greatest medical breakthroughs of the 20th century.',
        si: 'විද්‍යාත්මක වැදගත්කම: අංගුලිකා අවශෝෂණය හා ආස්‍රැතිය ජීවිත මිලියන ගණනක් බේරා ගන්නා ORS ක්‍රමයේ පදනමයි.',
        ta: 'நடைமுறை முக்கியத்துவம்: சடல அகத்துறிஞ்சல் கோட்பாடே உயிர்காக்கும் ORS சிகிச்சையின் அடிப்படை.',
      },
    },
    labTest: {
      nutrient: { en: 'Visking Tubing Absorption Model', si: 'විස්කින් නල ආදර්ශ පරීක්ෂාව', ta: 'விஸ்கிங் குழாய் அகத்துறிஞ்சல் மாதிரி' },
      reagent: { en: 'Starch + Glucose inside Visking Tube', si: 'පිෂ්ටය + ග්ලූකෝස් මිශ්‍රණය', ta: 'மாப்பொருள் + குளுக்கோஸ் கலவை' },
      positiveResult: {
        en: 'Only small Glucose passes into outside water (Benedict +ve); large Starch stays inside (Iodine −ve outside).',
        si: 'කුඩා ග්ලූකෝස් පමණක් පිටත ජලයට විසරණය වේ; විශාල පිෂ්ටය ඇතුළත රැඳේ.',
        ta: 'சிறிய குளுக்கோஸ் மட்டுமே வெளியேறும்; பெரிய மாப்பொருள் உள்ளேயே தங்கும்.',
      },
    },
    checkQuestion: {
      question: {
        en: 'Inside an intestinal villus, which structure specifically absorbs Fatty Acids and Glycerol?',
        si: 'කුඩා අන්ත්‍රයේ අංගුලිකාවක් තුළ මේද අම්ල සහ ග්ලිසරෝල් අවශෝෂණය කරන ව්‍යුහය කුමක්ද?',
        ta: 'சிறுகுடல் சடலத்தினுள் கொழுப்பமிலம் மற்றும் கிளிசரோலை அகத்துறிஞ்சும் அமைப்பு எது?',
      },
      options: {
        en: ['Lacteal (lymphatic vessel)', 'Blood capillaries only', 'Epiglottis'],
        si: ['පයස්විනී නාලය (Lacteal)', 'රුධිර කේශනාලිකා පමණක්', 'අපිජිහ්විකාව'],
        ta: ['பாற்கலன் (Lacteal)', 'இரத்த மயிர்த்துளைகள் மட்டும்', 'மூச்சுக்குழல் மூடி'],
      },
      correctIndex: 0,
      explanation: {
        en: 'Spot on! Glucose & amino acids enter blood capillaries, whereas fatty acids & glycerol enter the central lacteal.',
        si: 'නිවැරදියි! ග්ලූකෝස් හා ඇමයිනෝ අම්ල රුධිර කේශනාලිකාවලටත්, මේද අම්ල හා ග්ලිසරෝල් පයස්විනී නාලයටත් අවශෝෂණය වේ.',
        ta: 'மிகச் சரி! குளுக்கோஸ் & அமினோ அமிலம் இரத்தத்திலும், கொழுப்பமிலம் & கிளிசரோல் பாற்கலனிலும் அகத்துறிஞ்சப்படும்.',
      },
    },
  },
  {
    index: 6,
    id: 'large-intestine-egestion',
    organIds: ['large_intestine'],
    effect: 'water_reabsorption',
    foodColor: '#7d5034',
    foodScale: 0.052,
    durationSec: 9,
    phValue: 6.7,
    phRange: 'pH 6.5 – 7.0',
    phMedium: 'neutral',
    transitTime: { en: '12 – 24 hours', si: 'පැය 12 – 24', ta: '12 – 24 மணி' },
    digestionProgress: 100,
    chemicalEquation: 'Undigested Residue − H₂O (Reabsorbed)  ──▶  Semi-Solid Faeces (Egestion)',
    pathPoints: [
      [-0.27, -0.92, 0.06],
      [-0.3, -0.66, 0.04],
      [-0.28, -0.4, 0.06],
      [0.0, -0.35, 0.14],
      [0.28, -0.38, 0.02],
      [0.3, -0.72, -0.04],
      [0.14, -1.02, -0.07],
      [0.0, -1.24, -0.09],
    ],
    emitterColor: '#2563eb',
    cameraTarget: [0.0, -0.74, 0.0],
    cameraPos: [0.0, -0.62, 1.85],
    stepBadge: { en: 'Stage 7 • Water & Egestion', si: 'පියවර 7 • ජල අවශෝෂණය සහ මල පහ කිරීම', ta: 'நிலை 7 • நீர் அகத்துறிஞ்சல் & கழிவகற்றல்' },
    title: {
      en: 'Large Intestine & Rectum (Egestion)',
      si: 'මහා අන්ත්‍රය සහ ගුද මාර්ගය',
      ta: 'பெருங்குடல் & நேர்குடல் (கழிவகற்றல்)',
    },
    foodForm: {
      en: 'Undigested Fibre → Semi-Solid Faeces',
      si: 'අජීර්ණ තන්තු → අර්ධ ඝන මල ද්‍රව්‍ය',
      ta: 'சமிபாடடையாத நார் → அரைத்திட மலம்',
    },
    summary: {
      en: 'The colon reabsorbs ~90% of remaining water and mineral salts from undigested plant fibre while symbiotic gut bacteria synthesize Vitamin K & B-complex. Semi-solid faeces are stored in the rectum and eliminated via Egestion.',
      si: 'මහා අන්ත්‍රය අජීර්ණ ආහාරවල ඉතිරි ජලය සහ ඛනිජ ලවණ අවශෝෂණය කරන අතර හිතකර බැක්ටීරියා විටමින් K සහ B සංකීර්ණය නිපදවයි. සෑදෙන මල ද්‍රව්‍ය ගුද මාර්ගයේ ගබඩා වී ගුදයෙන් බැහැර කෙරේ.',
      ta: 'பெருங்குடல் எஞ்சிய நீர் மற்றும் கனிம உப்புகளை அகத்துறிஞ்சுகிறது. நன்மை தரும் பக்றீரியாக்கள் விற்றமின் K, B ஐ உருவாக்குகின்றன. மலம் நேர்குடலில் சேமிக்கப்பட்டு வெளியேற்றப்படும்.',
    },
    processDetails: {
      en: [
        'Observe shimmering blue H₂O droplets absorbing outward across the colon wall into the body.',
        'Symbiotic gut microbiome produces Vitamin K (essential for blood clotting!) and Vitamin B12.',
        'Critical O/L term: Removing undigested faeces is EGESTION — NOT Excretion (metabolic waste like urea/CO₂).',
      ],
      si: [
        'මහා අන්ත්‍ර බිත්තියෙන් නිල් පැහැති ජල (H₂O) බිංදු පිටතට අවශෝෂණය වන ආකාරය බලන්න.',
        'හිතකර බැක්ටීරියා රුධිර කැටි ගැසීමට අත්‍යවශ්‍ය විටමින් K නිපදවයි.',
        'වැදගත් O/L කරුණ: මල පිට කිරීම "මල පහ කිරීම (Egestion)" මිස බහිස්ස්‍රාවය (Excretion) නොවේ.',
      ],
      ta: [
        'பெருங்குடல் சுவரிலிருந்து நீல நீர்த் துளிகள் அகத்துறிஞ்சப்படுவதைக் காண்க.',
        'நன்மை தரும் பக்றீரியாக்கள் இரத்தம் உறையத் தேவையான விற்றமின் K ஐ உருவாக்குகின்றன.',
        'O/L முக்கிய வேறுபாடு: மலம் வெளியேற்றுவது கழிவகற்றல் (Egestion) ஆகும்.',
      ],
    },
    nutrients: {
      starch: {
        active: false,
        label: { en: 'Plant Fibre (Cellulose)', si: 'ශාක තන්තු (සෙලියුලෝස්)', ta: 'நார்ப்பொருள் (செல்லுலோஸ்)' },
        action: {
          en: 'Humans lack cellulase — fibre retains water & stimulates colon peristalsis',
          si: 'සෙලියුලෝස් ජීර්ණය නොවන නිසා ජලය රඳවා මල බද්ධය වළක්වයි',
          ta: 'சமிபாடடையாத நார் நீரைத் தக்கவைத்து மலச்சிக்கலைத் தடுக்கிறது',
        },
      },
      protein: {
        active: false,
        label: { en: 'Water & Minerals', si: 'ජලය සහ ඛනිජ ලවණ', ta: 'நீர் & கனிம உப்புகள்' },
        action: {
          en: 'Reabsorbed into blood along the colon; gut flora synthesize Vitamin K',
          si: 'ජලය රුධිරයට නැවත අවශෝෂණය වේ; බැක්ටීරියා විටමින් K සාදයි',
          ta: 'நீர் இரத்தத்தில் அகத்துறிஞ்சப்படும்; பக்றீரியாக்கள் விற்றமின் K ஐ உருவாக்கும்',
        },
      },
      lipids: {
        active: true,
        label: { en: 'Final Egestion', si: 'අවසන් මල බැහැර කිරීම', ta: 'இறுதி கழிவகற்றல்' },
        action: {
          en: 'Stored in Rectum → Egested via Anal Sphincter (Total transit: ~24–36 hrs)',
          si: 'ගුද මාර්ගයේ ගබඩා කර ගුදයෙන් බැහැර කරයි (සම්පූර්ණ කාලය: පැය 24–36)',
          ta: 'நேர்குடலில் சேமித்து மலவாசல் வழியே வெளியேற்றப்படும் (மொத்த நேரம்: 24–36 மணி)',
        },
      },
    },
    realWorldCase: {
      tag: { en: 'Nutrition & Clinical Prevention', si: 'පෝෂණය සහ රෝග නිවාරණය', ta: 'ஊட்டச்சத்து & நோய் தடுப்பு' },
      title: {
        en: 'Constipation, Fibre-Rich Sri Lankan Diet & Appendicitis',
        si: 'මල බද්ධය, තන්තුමය ශ්‍රී ලාංකික ආහාර සහ උණ්ඩුකපුච්ඡ ප්‍රදාහය',
        ta: 'மலச்சிக்கல், நார்ச்சத்து உணவு & குடல்வால் அழற்சி',
      },
      scenario: {
        en: 'A modern fast-food diet low in plant fibre (cellulose) and water causes waste to stay too long in the colon—too much water gets reabsorbed, making faeces hard and painful (Constipation). Traditional Sri Lankan fibre-rich foods like red rice, leafy mallum, jakfruit (kos), and fruits keep the colon healthy and reduce colon cancer risk. Meanwhile, blockage of the tiny Appendix can trigger acute Appendicitis requiring urgent surgery.',
        si: 'තන්තු (සෙලියුලෝස්) සහ ජලය අඩු ක්ෂණික ආහාර ගැනීමෙන් අපද්‍රව්‍ය මහා අන්ත්‍රයේ වැඩි කාලයක් රැඳී අධිකව ජලය අවශෝෂණය වී මල බද්ධය ඇති වේ. රතු බත්, පලා මැල්ලුම්, කොස් සහ පලතුරු වැනි තන්තුමය ශ්‍රී ලාංකික ආහාර මහා අන්ත්‍රය නිරෝගීව තබයි.',
        ta: 'நார்ச்சத்து மற்றும் நீர் குறைந்த துரித உணவுகளால் மலம் பெருங்குடலில் நீண்ட நேரம் தங்கி மலச்சிக்கல் ஏற்படும். சிவப்பு அரிசி, கீரை, பலாக்காய் போன்ற நார்ச்சத்து உணவுகள் பெருங்குடலை ஆரோக்கியமாக வைத்திருக்கின்றன.',
      },
      takeaway: {
        en: 'Daily wellness rule: Drink plenty of water + include natural plant fibre in every meal.',
        si: 'දෛනික පුරුද්ද: ප්‍රමාණවත් ජලය පානය කර සෑම වේලකටම තන්තුමය ආහාර එක් කර ගන්න.',
        ta: 'அன்றாட விதி: போதிய நீர் அருந்தி நார்ச்சத்துள்ள உணவுகளைச் சேர்த்துக்கொள்ளுங்கள்.',
      },
    },
    labTest: {
      nutrient: { en: 'O/L Syllabus Key Distinction', si: 'O/L විභාග ප්‍රධාන වෙනස', ta: 'O/L முக்கிய வேறுபாடு' },
      reagent: { en: 'Egestion vs. Excretion', si: 'මල පහ කිරීම vs බහිස්ස්‍රාවය', ta: 'கழிவகற்றல் vs கழிவுநீக்கம்' },
      positiveResult: {
        en: 'Egestion = undigested food leaving anus. Excretion = metabolic wastes (urea, CO₂) from cells!',
        si: 'මල පහ කිරීම = අජීර්ණ ආහාර බැහැර කිරීම. බහිස්ස්‍රාවය = සෛලීය පරිවෘත්තීය අපද්‍රව්‍ය (යූරියා, CO₂) ඉවත් කිරීම!',
        ta: 'கழிவகற்றல் = சமிபாடடையாத உணவு. கழிவுநீக்கம் = கல வளர்சிதைமாற்றக் கழிவுகள் (யூரியா, CO₂)!',
      },
    },
    checkQuestion: {
      question: {
        en: 'Why is eliminating undigested faeces from the rectum classified as Egestion rather than Excretion?',
        si: 'ගුද මාර්ගයෙන් මල ද්‍රව්‍ය බැහැර කිරීම "බහිස්ස්‍රාවය" නොව "මල පහ කිරීම (Egestion)" ලෙස හඳුන්වන්නේ ඇයි?',
        ta: 'மலம் வெளியேற்றுவது கழிவுநீக்கம் (Excretion) அல்லாது கழிவகற்றல் (Egestion) எனப்படுவது ஏன்?',
      },
      options: {
        en: [
          'Faeces are undigested food that never entered body cells as metabolic waste',
          'Faeces only contain pure water and oxygen',
          'The large intestine is part of the respiratory system',
        ],
        si: [
          'මල ද්‍රව්‍ය යනු සෛල තුළ පරිවෘත්තීය ක්‍රියාවලින් සෑදුණු අපද්‍රව්‍ය නොව අජීර්ණ ආහාර නිසා',
          'මල ද්‍රව්‍යවල ජලය හා ඔක්සිජන් පමණක් ඇති නිසා',
          'මහා අන්ත්‍රය ශ්වසන පද්ධතියට අයත් නිසා',
        ],
        ta: [
          'மலம் என்பது கல வளர்சிதைமாற்றக் கழிவு அல்ல — அது சமிபாடடையாத உணவு மட்டுமே',
          'மலத்தில் நீரும் ஒட்சிசனும் மட்டுமே உள்ளன',
          'பெருங்குடல் சுவாசத் தொகுதியைச் சேர்ந்தது',
        ],
      },
      correctIndex: 0,
      explanation: {
        en: 'Perfect! Excretion refers strictly to removing metabolic waste produced inside body cells (like urea in kidneys and CO₂ in lungs).',
        si: 'අති විශිෂ්ටයි! බහිස්ස්‍රාවය යනු සෛල තුළ සිදුවන පරිවෘත්තීය ක්‍රියාවල අපද්‍රව්‍ය (යූරියා, CO₂) බැහැර කිරීමයි.',
        ta: 'மிகச் சரி! கழிவுநீக்கம் என்பது கலங்களில் உருவாகும் யூரியா, CO₂ போன்ற கழிவுகளை நீக்குவதாகும்.',
      },
    },
  },
];
