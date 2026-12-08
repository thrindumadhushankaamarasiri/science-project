import type { LocalizedText } from './digestiveData';

export type BellJarMode = 'manual' | 'auto' | 'assembly' | 'leak_test';

export interface BellJarPartInfo {
  id: string;
  color: string;
  apparatusName: LocalizedText;
  humanEquivalent: LocalizedText;
  sinhalaApparatus: string;
  sinhalaBodyPart: string;
  functionInExperiment: LocalizedText;
  bodyParallel: LocalizedText;
  examTip: LocalizedText;
  pinAnchor: [number, number, number];
  zoomDistance: number;
}

export const BELL_JAR_SECTION_TITLE: LocalizedText = {
  en: 'Human Breathing (Ventilation) Using a Bell Jar Lung Model',
  si: 'ඝණ්ටා සරා ආකෘතිය මගින් මානව ශ්වසනය (වායු සංසරණය) ආදර්ශනය කිරීම',
  ta: 'மணிச்சாடி நுரையீரல் மாதிரியால் மனித சுவாசத்தை (காற்றோட்டம்) விளக்குதல்',
};

export const BELL_JAR_SHORT_NAV: LocalizedText = {
  en: 'Bell Jar Lab',
  si: 'ඝණ්ටා සරාව',
  ta: 'மணிச்சாடி',
};

export const BELL_JAR_SUBTITLE: LocalizedText = {
  en: 'Virtually assemble the bell jar apparatus, grab and pull the rubber diaphragm down/up to inflate the balloons, and test what happens with an air leak!',
  si: 'ඝණ්ටා සරා ඇටවුම අතථ්‍යව සකස් කර, පහළ බැලූන් පටලය ඇදීමෙන් හා තල්ලු කිරීමෙන් ආශ්වාස හා ප්‍රශ්වාස ක්‍රියාවලිය සජීවීව අත්හදා බලන්න.',
  ta: 'மணிச்சாடி உபகரணத்தை மெய்நிகராகப் பொருத்தி, கீழ் இறப்பர் சவ்வை இழுத்தும் தள்ளியும் சுவாச இயங்கமைப்பை நேரடியாகச் செய்து பாருங்கள்.',
};

export const BELL_JAR_PARTS: BellJarPartInfo[] = [
  {
    id: 'bell_jar',
    color: '#0284c7',
    apparatusName: {
      en: 'Glass Bell Jar',
      si: 'කුඩා ඝණ්ටා සරාව',
      ta: 'கண்ணாடி மணிச்சாடி',
    },
    humanEquivalent: {
      en: 'Thoracic Cavity / Rib Cage',
      si: 'උරස් කුහරය (ඉළ ඇට කූඩුව)',
      ta: 'மார்புக் குழி / விலா எலும்புக்கூடு',
    },
    sinhalaApparatus: 'ඝණ්ටා සරාව',
    sinhalaBodyPart: 'උරස් කුහරය',
    functionInExperiment: {
      en: 'Creates an airtight closed chamber surrounding the two balloons so pulling or pushing the bottom rubber sheet changes internal volume and air pressure.',
      si: 'බැලූන් දෙක වටා වායු රෝධක කුටීරයක් සාදන බැවින් පහළ රබර් පටලය චලනය කරන විට ඇතුළත පරිමාව සහ වායු පීඩනය වෙනස් වේ.',
      ta: 'இரு பலூன்களைச் சுற்றி காற்றுப்புகா அறையை உருவாக்கி, கீழ் சவ்வு நகரும்போது உள்ளக கனவளவையும் அழுத்தத்தையும் மாற்றுகிறது.',
    },
    bodyParallel: {
      en: 'Represents the airtight thoracic cavity enclosed by the rib cage and intercostal muscles that protects the lungs.',
      si: 'පෙනහලු ආරක්ෂා කරමින් වට කර පවතින ඉළ ඇට කූඩුව හා උරස් කුහරය නිරූපණය කරයි.',
      ta: 'நுரையீரல்களைப் பாதுகாக்கும் விலா எலும்புக்கூடு மற்றும் மார்புக் குழியைக் குறிக்கிறது.',
    },
    examTip: {
      en: 'Classic O/L Limitation Question: Unlike the human rib cage (which moves upward & outward using intercostal muscles), the glass bell jar wall is RIGID and cannot expand sideways!',
      si: 'O/L විභාගයේ නිතර අසන සීමාව: මිනිස් ඉළ ඇට කූඩුව අන්තර් පර්ශුක පේශි මගින් ඉහළට හා පිටතට චලනය වුවද, වීදුරු ඝණ්ටා සරා බිත්තිය දෘඪ බැවින් එය ප්‍රසාරණය නොවේ!',
      ta: 'O/L முக்கியக் கேள்வி (குறைபாடு): மனித விலா எலும்புக்கூடு வெளிப்புறமாக விரிவடையும், ஆனால் கண்ணாடி மணிச்சாடி திடமானது என்பதால் பக்கவாட்டில் விரிவடையாது!',
    },
    pinAnchor: [0.95, 0.25, 0.15],
    zoomDistance: 3.1,
  },
  {
    id: 'y_tube',
    color: '#0ea5e9',
    apparatusName: {
      en: 'Glass Y-Tube',
      si: 'වීදුරු Y නළය',
      ta: 'கண்ணாடி Y-குழாய்',
    },
    humanEquivalent: {
      en: 'Trachea (stem) & Bronchi (branches)',
      si: 'ශ්වාසනාලය හා ශ්වාසනාලිකා (ශාඛා)',
      ta: 'மூச்சுக்குழல் & கிளை மூச்சுக்குழல்கள்',
    },
    sinhalaApparatus: 'Y නළය',
    sinhalaBodyPart: 'ශ්වාසනාලය සහ ශ්වාසනාලිකා',
    functionInExperiment: {
      en: 'Provides the only open airway connecting outside atmospheric air to the inside of both balloons through its two lower branches.',
      si: 'පිටත වායුගෝලීය වාතය බැලූන් දෙක තුළට ඇතුළු වීමට හා පිටවීමට ඇති එකම මාර්ගය ලෙස ක්‍රියා කරයි.',
      ta: 'வெளிப்புற வளிமண்டலக் காற்று இரு பலூன்களுக்கும் உள்ளேயும் வெளியேயும் செல்லும் ஒரே பாதையாகச் செயல்படுகிறது.',
    },
    bodyParallel: {
      en: 'The single top tube represents the Trachea (windpipe), and the two lower branches represent the left and right Bronchi entering each lung.',
      si: 'ඉහළ තනි නළය ශ්වාසනාලයත්, පහළින් බෙදෙන ශාඛා දෙක වම් සහ දකුණු ශ්වාසනාලිකාත් නිරූපණය කරයි.',
      ta: 'மேல் தண்டு மூச்சுக்குழலையும் (Trachea), இரு கீழ் கிளைகள் இடது மற்றும் வலது கிளை மூச்சுக்குழல்களையும் (Bronchi) குறிக்கின்றன.',
    },
    examTip: {
      en: 'Because the top of the Y-tube is open to the atmosphere, air automatically flows from higher pressure to lower pressure whenever the diaphragm moves.',
      si: 'Y නළයේ ඉහළ කෙළවර වායුගෝලයට විවෘත බැවින් පීඩන වෙනස ඇති වූ විගස වාතය වැඩි පීඩනයේ සිට අඩු පීඩනය දෙසට ගලා යයි.',
      ta: 'Y-குழாயின் மேல்முனை வளிமண்டலத்திற்குத் திறந்திருப்பதால் அழுத்த வேறுபாடு உருவானதும் காற்று தானாகப் பாயும்.',
    },
    pinAnchor: [0.0, 0.72, 0.2],
    zoomDistance: 2.1,
  },
  {
    id: 'stopper',
    color: '#64748b',
    apparatusName: {
      en: 'One-Holed Rubber Stopper',
      si: 'සිදුරක් සහිත රබර් ඇබය',
      ta: 'ஒரு துளை இறப்பர் தக்கை',
    },
    humanEquivalent: {
      en: 'Airtight Upper Thoracic Seal (Neck)',
      si: 'උරස් කුහරයේ ඉහළ වායු රෝධක වැස්ම',
      ta: 'மேல் மார்புக் குழியின் காற்றுப்புகா அடைப்பு',
    },
    sinhalaApparatus: 'සිදුරක් සහිත ඇබය',
    sinhalaBodyPart: 'වායු රෝධක මුද්‍රාව',
    functionInExperiment: {
      en: 'Holds the Y-tube firmly in place and completely seals the top neck of the bell jar so no outside air can leak around the tube.',
      si: 'Y නළය ස්ථාවරව රඳවා තබා ගනිමින් ඝණ්ටා සරාවේ ඉහළ ගෙල වායු රෝධකව වසා තබයි.',
      ta: 'Y-குழாயை உறுதியாகப் பிடித்துக்கொண்டு மணிச்சாடியின் மேல் கழுத்தைக் காற்றுப் புகாமல் அடைக்கிறது.',
    },
    bodyParallel: {
      en: 'Ensures the pleural/thoracic space remains completely sealed from the outside atmosphere — just like the intact upper chest wall.',
      si: 'පිටත වාතය කෙලින්ම උරස් කුහරයට කාන්දු නොවන සේ මුද්‍රා තබන ආකාරය පෙන්වයි.',
      ta: 'வெளிப்புறக் காற்று நேரடியாக மார்புக் குழிக்குள் கசியாமல் தடுக்கும் அமைப்பைக் காட்டுகிறது.',
    },
    examTip: {
      en: 'If the stopper is loose and leaks air, pulling the bottom sheet will NOT lower pressure inside the jar, and the balloons will not inflate!',
      si: 'රබර් ඇබය බුරුල් වී වාතය කාන්දු වුවහොත් ඇතුළත පීඩනය අඩු නොවන බැවින් බැලූන් පිම්බෙන්නේ නැත!',
      ta: 'தக்கை தளர்ந்து காற்று கசிந்தால் உள்ளக அழுத்தம் குறையாது; எனவே பலூன்கள் விரியாது!',
    },
    pinAnchor: [0.0, 1.18, 0.22],
    zoomDistance: 1.9,
  },
  {
    id: 'balloons',
    color: '#dc2626',
    apparatusName: {
      en: 'Two Red Rubber Balloons',
      si: 'රබර් බැලූන් දෙක',
      ta: 'இரண்டு சிவப்பு இறப்பர் பலூன்கள்',
    },
    humanEquivalent: {
      en: 'Left & Right Lungs',
      si: 'වම් සහ දකුණු පෙනහලු',
      ta: 'இடது & வலது நுரையீரல்கள்',
    },
    sinhalaApparatus: 'රබර් බැලූන් දෙක',
    sinhalaBodyPart: 'පෙනහලු',
    functionInExperiment: {
      en: 'Elastic sacs tied tightly to the Y-tube branches with rubber bands. They inflate passively when internal jar pressure drops, and deflate when jar pressure rises.',
      si: 'රබර් බෑන්ඩ් මගින් Y නළයේ ශාඛාවලට ගැට ගැසූ ඉලාස්ටික් මලු දෙකයි. ඝණ්ටා සරාව තුළ පීඩනය අඩු වන විට මේවා පිම්බෙන අතර පීඩනය වැඩි වන විට හැකිළේ.',
      ta: 'Y-குழாயின் கிளைகளில் கட்டப்பட்ட மீள் தன்மையுள்ள பைகள். சாடியின் உள்ளே அழுத்தம் குறையும்போது விரிந்து, அதிகரிக்கும்போது சுருங்கும்.',
    },
    bodyParallel: {
      en: 'Represent the elastic spongy lungs inside the chest. Importantly, lungs have NO muscles of their own — they expand and contract solely due to chest pressure changes!',
      si: 'පෙනහලුවලට තනිවම හැකිළීමට පේශි නොමැති අතර, උරස් කුහරයේ පීඩන වෙනස්වීම් නිසා ඒවා පිම්බීම හා හැකිළීම සිදුවන බව පැහැදිලිව පෙන්වයි.',
      ta: 'நுரையீரல்களுக்குத் தனியாகத் தசைகள் இல்லை; மார்புக் குழியின் அழுத்த மாற்றங்களால் மட்டுமே அவை விரிந்து சுருங்குகின்றன.',
    },
    examTip: {
      en: 'Observation in Exam: Pulling rubber sheet DOWN → balloons INFLATE (Inspiration). Pushing rubber sheet UP → balloons DEFLATE (Expiration).',
      si: 'O/L විභාග නිරීක්ෂණය: රබර් පටලය පහළට ඇදීම → බැලූන් පිම්බේ (ආශ්වාසය). රබර් පටලය ඉහළට තල්ලු කිරීම/නිදහස් කිරීම → බැලූන් හැකිළේ (ප්‍රශ්වාසය).',
      ta: 'தேர்வு அவதானிப்பு: சவ்வை கீழே இழுத்தல் → பலூன்கள் விரியும் (உட்சுவாசம்). சவ்வை மேலே தள்ளுதல் → பலூன்கள் சுருங்கும் (வெளிச்சுவாசம்).',
    },
    pinAnchor: [0.36, 0.08, 0.34],
    zoomDistance: 2.15,
  },
  {
    id: 'rubber_sheet',
    color: '#059669',
    apparatusName: {
      en: 'Bottom Rubber Membrane (Pull Handle)',
      si: 'බැලූන් පටලය / පොලිතින් කැබැල්ල',
      ta: 'கீழ் இறப்பர் சவ்வு (இழுப்புப் பிடி)',
    },
    humanEquivalent: {
      en: 'Diaphragm (Muscular Floor)',
      si: 'මහා ප්‍රාචීරය (පේශිමය පතුල)',
      ta: 'பிரிமென்றகடு (Diaphragm)',
    },
    sinhalaApparatus: 'බැලූන් පටලය',
    sinhalaBodyPart: 'මහා ප්‍රාචීරය',
    functionInExperiment: {
      en: 'Stretched tightly across the open bottom of the bell jar with a rubber band. Pulling it DOWN increases chamber volume; pushing it UP decreases chamber volume.',
      si: 'ඝණ්ටා සරාවේ විවෘත පතුලට තදින් ගැට ගැසූ පටලයයි. මෙය පහළට ඇදීමෙන් පරිමාව වැඩි වේ; ඉහළට තල්ලු කිරීමෙන් පරිමාව අඩු වේ.',
      ta: 'மணிச்சாடியின் திறந்த அடிப்பகுதியில் இறுக்கமாகக் கட்டப்பட்ட சவ்வு. கீழே இழுப்பதால் கனவளவு அதிகரிக்கும்; மேலே தள்ளுவதால் குறையும்.',
    },
    bodyParallel: {
      en: 'Represents the dome-shaped Diaphragm muscle. During inhalation, the diaphragm contracts and flattens downward; during exhalation, it relaxes and domes upward.',
      si: 'ආශ්වාසයේදී මහා ප්‍රාචීරය හැකිළී පහළට පැතලි වීමත්, ප්‍රශ්වාසයේදී එය ඉහිල් වී ඉහළට ගෝලාකාර වීමත් නිරූපණය කරයි.',
      ta: 'உட்சுவாசத்தில் பிரிமென்றகடு சுருங்கி தட்டையாகக் கீழே இறங்கும்; வெளிச்சுவாசத்தில் தளர்ந்து குவிமாடம் போல மேலே உயரும்.',
    },
    examTip: {
      en: 'Grab the green pull-knot directly in 3D and drag it DOWN & UP to feel the exact cause-and-effect relationship between Diaphragm → Volume → Pressure → Airflow!',
      si: '3D ආකෘතියේ පහළ ගැටය මවුසයෙන් අල්ලා පහළට හා ඉහළට ඇද බලමින් මහා ප්‍රාචීරය → පරිමාව → පීඩනය → වායු ගලා යාම අතර සම්බන්ධය නිරීක්ෂණය කරන්න!',
      ta: '3D மாதிரியின் கீழ் முடிச்சை நேரடியாகப் பிடித்து கீழும் மேலும் இழுத்து பிரிமென்றகடு → கனவளவு → அழுத்தம் → காற்றோட்டம் தொடர்பை உணருங்கள்!',
    },
    pinAnchor: [0.0, -1.04, 0.25],
    zoomDistance: 2.3,
  },
];

export interface AssemblyStepInfo {
  step: number;
  partId: string;
  materialName: LocalizedText;
  actionText: LocalizedText;
}

export const ASSEMBLY_STEPS: AssemblyStepInfo[] = [
  {
    step: 1,
    partId: 'bell_jar',
    materialName: {
      en: '1. Small Bell Jar',
      si: '1. කුඩා ඝණ්ටා සරාව',
      ta: '1. சிறிய மணிச்சாடி',
    },
    actionText: {
      en: 'Place the transparent glass bell jar upright on the lab bench (Thoracic cavity).',
      si: 'වීදුරු ඝණ්ටා සරාව විද්‍යාගාර මේසය මත තබන්න (උරස් කුහරය).',
      ta: 'கண்ணாடி மணிச்சாடியை ஆய்வக மேசையில் வைக்கவும் (மார்புக் குழி).',
    },
  },
  {
    step: 2,
    partId: 'y_tube',
    materialName: {
      en: '2. Glass Y-Tube',
      si: '2. වීදුරු Y නළය',
      ta: '2. கண்ணாடி Y-குழாய்',
    },
    actionText: {
      en: 'Position the glass Y-tube through the neck (Trachea & Bronchi).',
      si: 'Y නළය සරාවේ ගෙල තුළින් ස්ථානගත කරන්න (ශ්වාසනාලය හා ශ්වාසනාලිකා).',
      ta: 'Y-குழாயை கழுத்து வழியாகப் பொருத்தவும் (மூச்சுக்குழல் & கிளைகள்).',
    },
  },
  {
    step: 3,
    partId: 'balloons',
    materialName: {
      en: '3. Two Balloons + Rubber Bands',
      si: '3. රබර් බැලූන් 2 + රබර් බෑන්ඩ්',
      ta: '3. இரு பலூன்கள் + இறப்பர் பட்டைகள்',
    },
    actionText: {
      en: 'Tie the two elastic red balloons tightly onto the Y-tube branches (Lungs).',
      si: 'රබර් බෑන්ඩ් මගින් බැලූන් දෙක Y නළයේ ශාඛා දෙකට ගැට ගසන්න (පෙනහලු).',
      ta: 'இரு பலூன்களையும் Y-குழாயின் கிளைகளில் இறுக்கமாகக் கட்டவும் (நுரையீரல்கள்).',
    },
  },
  {
    step: 4,
    partId: 'stopper',
    materialName: {
      en: '4. One-Holed Rubber Stopper',
      si: '4. සිදුරක් සහිත රබර් ඇබය',
      ta: '4. ஒரு துளை இறப்பர் தக்கை',
    },
    actionText: {
      en: 'Seal the top neck airtight around the Y-tube stem.',
      si: 'Y නළය වටා වාතය කාන්දු නොවන සේ සිදුරක් සහිත ඇබයෙන් ඉහළ මුද්‍රා තබන්න.',
      ta: 'Y-குழாயைச் சுற்றி காற்றுப் புகாமல் மேல் கழுத்தைத் தக்கையால் அடைக்கவும்.',
    },
  },
  {
    step: 5,
    partId: 'rubber_sheet',
    materialName: {
      en: '5. Bottom Rubber Membrane + Band',
      si: '5. පහළ බැලූන් පටලය + රබර් බෑන්ඩ්',
      ta: '5. கீழ் இறப்பர் சவ்வு + பட்டை',
    },
    actionText: {
      en: 'Stretch the rubber sheet tightly across the bottom base (Diaphragm) — ready to test!',
      si: 'පතුල ආවරණය වන සේ බැලූන් පටලය රබර් බෑන්ඩ් මගින් ගැට ගසන්න — දැන් පරීක්ෂා කළ හැකිය!',
      ta: 'அடிப்பகுதியில் இறப்பர் சவ்வை இறுக்கமாகக் கட்டவும் (பிரிமென்றகடு) — சோதனைக்குத் தயார்!',
    },
  },
];

export interface BellJarModeMeta {
  id: BellJarMode;
  badge: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  physicsStep: LocalizedText;
}

export const BELL_JAR_MODE_INFO: Record<BellJarMode, BellJarModeMeta> = {
  manual: {
    id: 'manual',
    badge: {
      en: 'Try Yourself (Interactive)',
      si: 'ඔබම අත්හදා බලන්න',
      ta: 'நீங்களே செய்து பாருங்கள்',
    },
    title: {
      en: 'Hands-On Virtual Bell Jar Experiment',
      si: 'අතථ්‍ය ඝණ්ටා සරා පරීක්ෂණය',
      ta: 'மெய்நிகர் மணிச்சாடி பரிசோதனை',
    },
    summary: {
      en: 'Grab and drag the bottom rubber pull-knot DOWN or UP directly in 3D (or use the bottom buttons/slider) to observe how the balloons react!',
      si: 'පහළ රබර් පටලයේ ගැටය මවුසයෙන් අල්ලා පහළට හා ඉහළට ඇද බලන්න (හෝ පහළ බොත්තම් භාවිතා කරන්න).',
      ta: 'கீழ் இறப்பர் சவ்வின் முடிச்சை நேரடியாகக் கீழும் மேலும் இழுத்து (அல்லது கீழ் பொத்தான்களைப் பயன்படுத்தி) பலூன்களின் மாற்றத்தை அவதானியுங்கள்!',
    },
    physicsStep: {
      en: 'Pull DOWN → Volume ↑ → Internal Pressure ↓ (< 101.3 kPa) → Air rushes IN → Balloons INFLATE. Push UP → Volume ↓ → Pressure ↑ → Air pushed OUT → Balloons DEFLATE.',
      si: 'පහළට ඇදීම → පරිමාව ↑ → පීඩනය ↓ → වාතය ඇතුළු වේ → බැලූන් පිම්බේ (ආශ්වාසය). ඉහළට තල්ලු කිරීම → පරිමාව ↓ → පීඩනය ↑ → වාතය පිට වේ → බැලූන් හැකිළේ (ප්‍රශ්වාසය).',
      ta: 'கீழே இழு → கனவளவு ↑ → அழுத்தம் ↓ → காற்று உள்ளே பாயும் → பலூன்கள் விரியும். மேலே தள்ளு → கனவளவு ↓ → அழுத்தம் ↑ → காற்று வெளியேறும் → பலூன்கள் சுருங்கும்.',
    },
  },
  auto: {
    id: 'auto',
    badge: {
      en: 'Auto Breathing Cycle',
      si: 'ස්වයංක්‍රීය ශ්වසන චක්‍රය',
      ta: 'தானியங்கி சுவாச சுழற்சி',
    },
    title: {
      en: 'Continuous Inspiration & Expiration Cycle',
      si: 'නිරන්තර ආශ්වාස හා ප්‍රශ්වාස චක්‍රය',
      ta: 'தொடர்ச்சியான உட்சுவாசம் & வெளிச்சுவாசம்',
    },
    summary: {
      en: 'Watch smooth rhythmic diaphragm cycles demonstrating alternating inspiration (inhalation) and expiration (exhalation) with live pressure telemetry.',
      si: 'මහා ප්‍රාචීරය රිද්මයානුකූලව පහළට හා ඉහළට චලනය වෙමින් ආශ්වාස හා ප්‍රශ්වාස සිදුවන ආකාරය නිරීක්ෂණය කරන්න.',
      ta: 'பிரிமென்றகடு சீராகக் கீழும் மேலும் நகர்வதால் உட்சுவாசமும் வெளிச்சுவாசமும் மாறி மாறி நிகழ்வதைப் பாருங்கள்.',
    },
    physicsStep: {
      en: 'A resting human performs ~12–16 breathing cycles per minute, driven primarily by rhythmic contraction and relaxation of the diaphragm and intercostal muscles.',
      si: 'විවේකීව සිටින නිරෝගී පුද්ගලයෙකු මිනිත්තුවකට ආසන්න වශයෙන් ශ්වසන චක්‍ර 12–16 ක් පමණ සිදු කරයි.',
      ta: 'ஓய்விலுள்ள ஒரு மனிதர் நிமிடத்திற்கு சுமார் 12–16 முறை சுவாச சுழற்சிகளை மேற்கொள்கிறார்.',
    },
  },
  assembly: {
    id: 'assembly',
    badge: {
      en: 'Build the Apparatus',
      si: 'ඇටවුම සකස් කරන්න',
      ta: 'உபகரணத்தைப் பொருத்துக',
    },
    title: {
      en: 'Virtual Lab Practical: Assemble Step-by-Step',
      si: 'අතථ්‍ය විද්‍යාගාරය: පියවරෙන් පියවර සකස් කිරීම',
      ta: 'மெய்நிகர் ஆய்வகம்: படிப்படியாகப் பொருத்துதல்',
    },
    summary: {
      en: 'Click each laboratory material in the bottom tray in order (1 → 5) to assemble the Bell Jar Lung Model yourself, then pull the membrane to test it!',
      si: 'පහළ ඇති උපකරණ පිළිවෙළින් (1 → 5) ක්ලික් කර ඝණ්ටා සරා ඇටවුම ඔබම සකස් කර පරීක්ෂා කර බලන්න.',
      ta: 'கீழே உள்ள ஆய்வகப் பொருட்களை வரிசையாக (1 → 5) கிளிக் செய்து மணிச்சாடி மாதிரியை நீங்களே உருவாக்கிச் சோதியுங்கள்!',
    },
    physicsStep: {
      en: 'Make sure every seal (rubber stopper at top, rubber bands on balloons & bottom membrane) is airtight — otherwise pressure differences cannot form!',
      si: 'ඉහළ රබර් ඇබය සහ පහළ රබර් පටලය වායු රෝධකව සවි කිරීම මෙම පරීක්ෂණය සාර්ථක වීමට අත්‍යවශ්‍ය වේ.',
      ta: 'மேல் தக்கை மற்றும் கீழ் இறப்பர் சவ்வு காற்றுப்புகாதவாறு பொருத்தப்பட வேண்டும்; இல்லாவிடில் அழுத்த வேறுபாடு உருவாகாது.',
    },
  },
  leak_test: {
    id: 'leak_test',
    badge: {
      en: 'Air Leak Test (Pneumothorax)',
      si: 'වායු කාන්දු පරීක්ෂණය',
      ta: 'காற்று கசிவு சோதனை',
    },
    title: {
      en: 'What If the Bell Jar Has a Hole / Air Leak?',
      si: 'ඝණ්ටා සරා බිත්තියේ සිදුරක් තිබුණහොත් කුමක් සිදුවේද?',
      ta: 'மணிச்சாடியில் துளை / காற்று கசிவு இருந்தால் என்ன நடக்கும்?',
    },
    summary: {
      en: 'Try pulling the bottom rubber sheet DOWN now! Notice that the balloons DO NOT INFLATE because outside air leaks straight in through the punctured glass wall!',
      si: 'දැන් පහළ රබර් පටලය පහළට ඇද බලන්න! සිදුර හරහා පිටත වාතය ඇතුළු වන නිසා අභ්‍යන්තර පීඩනය අඩු නොවී බැලූන් පිම්බීම සිදු නොවේ!',
      ta: 'இப்போது கீழ் இறப்பர் சவ்வை கீழே இழுத்துப் பாருங்கள்! துளை வழியாக வெளிக்காற்று உள்ளே புகுவதால் பலூன்கள் விரியாது!',
    },
    physicsStep: {
      en: 'Real-World Medical Link (Pneumothorax): If a chest injury punctures the airtight thoracic wall, air enters the chest cavity and the lung collapses — proving why an airtight chest is vital!',
      si: 'සැබෑ ලෝකයේ වෛද්‍ය සම්බන්ධය: අනතුරකින් පපු බිත්තිය සිදුරු වුවහොත් (Pneumothorax) උරස් කුහරයේ අඩු පීඩනය ඇති නොවී පෙනහලු පිම්බීමට නොහැකි වේ!',
      ta: 'மருத்துவத் தொடர்பு (Pneumothorax): மார்புச் சுவரில் துளை ஏற்பட்டால் மார்புக் குழியில் குறைந்த அழுத்தம் உருவாகாமல் நுரையீரல் சுருங்கிவிடும்!',
    },
  },
};

export interface BellJarExperimentExplanation {
  buttonLabel: LocalizedText;
  title: LocalizedText;
  aim: LocalizedText;
  materials: LocalizedText[];
  procedure: LocalizedText[];
  pullDownObservation: LocalizedText;
  pushUpObservation: LocalizedText;
  limitation: LocalizedText;
  conclusion: LocalizedText;
}

export const BELL_JAR_EXPERIMENT_EXPLANATION: BellJarExperimentExplanation = {
  buttonLabel: {
    en: 'Experiment Explanation',
    si: 'පරීක්ෂණ විස්තරය',
    ta: 'பரிசோதனை விளக்கம்',
  },
  title: {
    en: 'Explanation of the Bell Jar Experiment',
    si: 'ඝණ්ටා සරා පරීක්ෂණයේ විස්තරය',
    ta: 'மணிச்சாடி பரிசோதனையின் விளக்கம்',
  },
  aim: {
    en: 'To demonstrate how volume and air-pressure changes inside the thoracic cavity cause air to move into and out of the lungs during human breathing (ventilation).',
    si: 'උරස් කුහරයේ පරිමාව හා වායු පීඩනය වෙනස් වීම නිසා පෙනහලු තුළට වාතය ඇතුළු වන සහ පිටවන ආකාරය (වායු සංසරණය) ආදර්ශනය කිරීම.',
    ta: 'மார்புக் குழியின் கனவளவு மற்றும் காற்றழுத்த மாற்றங்களால் நுரையீரல்களுக்குள் காற்று எவ்வாறு உள்ளே செல்கிறது மற்றும் வெளியேறுகிறது என்பதை விளக்குதல்.',
  },
  materials: [
    {
      en: 'A small glass bell jar (Thoracic cavity)',
      si: 'කුඩා ඝණ්ටා සරාවක් (උරස් කුහරය)',
      ta: 'சிறிய கண்ணாடி மணிச்சாடி (மார்புக் குழி)',
    },
    {
      en: 'A glass Y-tube (Trachea & Bronchi)',
      si: 'Y නළයක් (ශ්වාසනාලය හා ශ්වාසනාලිකා)',
      ta: 'கண்ணாடி Y-குழாய் (மூச்சுக்குழல் & கிளைகள்)',
    },
    {
      en: 'A one-holed rubber stopper (Airtight neck seal)',
      si: 'සිදුරක් සහිත ඇබයක් (වායු රෝධක වැස්ම)',
      ta: 'ஒரு துளை இறப்பர் தக்கை (காற்றுப்புகா அடைப்பு)',
    },
    {
      en: 'Two elastic rubber balloons (Left & Right Lungs)',
      si: 'රබර් බැලූන් දෙකක් (වම් සහ දකුණු පෙනහලු)',
      ta: 'இரண்டு இறப்பர் பலூன்கள் (இடது & வலது நுரையீரல்கள்)',
    },
    {
      en: 'A rubber balloon membrane / polythene sheet (Diaphragm)',
      si: 'බැලූන් පටලයක් / පොලිතින් කැබැල්ලක් (මහා ප්‍රාචීරය)',
      ta: 'இறப்பர் சவ்வு / பொலித்தீன் துண்டு (பிரிமென்றகடு)',
    },
    {
      en: 'A few rubber bands (To tie balloons & seal base)',
      si: 'රබර් බෑන්ඩ් කිහිපයක්',
      ta: 'சில இறப்பர் பட்டைகள்',
    },
  ],
  procedure: [
    {
      en: 'Tie the two rubber balloons tightly to the two lower branches of the glass Y-tube using rubber bands.',
      si: 'රබර් බෑන්ඩ් භාවිතයෙන් රබර් බැලූන් දෙක Y නළයේ පහළ ශාඛා දෙකට තදින් ගැට ගසන්න.',
      ta: 'இரண்டு பலூன்களையும் Y-குழாயின் கீழ் கிளைகளில் இறப்பர் பட்டைகளால் இறுக்கமாகக் கட்டவும்.',
    },
    {
      en: 'Pass the upper stem of the Y-tube through the one-holed rubber stopper and fit it airtight into the neck of the bell jar.',
      si: 'Y නළයේ ඉහළ කෙළවර සිදුරක් සහිත ඇබය තුළින් යවා ඝණ්ටා සරාවේ ගෙලට වායු රෝධකව සවි කරන්න.',
      ta: 'Y-குழாயின் மேல் தண்டை ஒரு துளை தக்கையின் வழியே செலுத்தி மணிச்சாடியின் கழுத்தில் காற்றுப்புகாமல் பொருத்தவும்.',
    },
    {
      en: 'Stretch the rubber sheet tightly across the open bottom of the bell jar and secure it with a rubber band.',
      si: 'ඝණ්ටා සරාවේ පහළ විවෘත කෙළවරට බැලූන් පටලය තදින් අල්ලා රබර් බෑන්ඩ් මගින් ගැට ගසන්න.',
      ta: 'மணிச்சாடியின் திறந்த அடிப்பகுதியில் இறப்பர் சவ்வை இறுக்கமாக இழுத்து இறப்பர் பட்டையால் கட்டவும்.',
    },
    {
      en: 'Pull the bottom rubber membrane downward and then release / push it upward while observing the balloons inside.',
      si: 'පහළ බැලූන් පටලය පහළට ඇදීමෙන් හා නිදහස් කර ඉහළට තල්ලු කිරීමෙන් ඇතුළත බැලූන්වල ස්වභාවය නිරීක්ෂණය කරන්න.',
      ta: 'கீழ் இறப்பர் சவ்வைக் கீழே இழுத்தும் மேலே தள்ளியும் உள்ளேயுள்ள பலூன்களின் மாற்றத்தை அவதானிக்கவும்.',
    },
  ],
  pullDownObservation: {
    en: 'Pulling the rubber membrane DOWN increases the volume inside the bell jar, causing internal air pressure to DROP below outside atmospheric pressure (101.3 kPa). Outside air rushes IN through the Y-tube and BOTH BALLOONS INFLATE — demonstrating Inspiration (Inhalation).',
    si: 'බැලූන් පටලය පහළට ඇදීමේදී ඝණ්ටා සරාව ඇතුළත පරිමාව වැඩි වී වායු පීඩනය පිටත වායුගෝලීය පීඩනයට වඩා අඩු වේ. එවිට Y නළය ඔස්සේ වාතය ඇතුළු වී බැලූන් දෙක පිම්බේ — මෙය ආශ්වාසය (Inspiration) පෙන්වයි.',
    ta: 'இறப்பர் சவ்வைக் கீழே இழுக்கும்போது சாடியின் உள்ளே கனவளவு அதிகரித்து அழுத்தம் வெளிப்புற வளிமண்டல அழுத்தத்தை விடக் குறையும். இதனால் Y-குழாய் வழியே காற்று உள்ளே பாய்ந்து இரு பலூன்களும் விரியும் — இது உட்சுவாசத்தைக் (Inspiration) காட்டுகிறது.',
  },
  pushUpObservation: {
    en: 'Releasing or pushing the rubber membrane UP decreases the volume inside the bell jar, raising internal air pressure ABOVE atmospheric pressure. Air is forced OUT through the Y-tube and BOTH BALLOONS DEFLATE — demonstrating Expiration (Exhalation).',
    si: 'බැලූන් පටලය නිදහස් කිරීමේදී හෝ ඉහළට තල්ලු කිරීමේදී සරාව තුළ පරිමාව අඩු වී වායු පීඩනය වැඩි වේ. එවිට බැලූන් තුළ ඇති වාතය Y නළය ඔස්සේ පිටතට තල්ලු වී බැලූන් හැකිළේ — මෙය ප්‍රශ්වාසය (Expiration) පෙන්වයි.',
    ta: 'சவ்வை மேலே தள்ளும்போது உள்ளக கனவளவு குறைந்து அழுத்தம் வளிமண்டல அழுத்தத்தை விட அதிகரிக்கும். இதனால் பலூன்களில் உள்ள காற்று Y-குழாய் வழியே வெளியேற்றப்பட்டு பலூன்கள் சுருங்கும் — இது வெளிச்சுவாசத்தைக் (Expiration) காட்டுகிறது.',
  },
  limitation: {
    en: 'Model Limitation (O/L Exam Question): In the real human body, intercostal muscles also lift the rib cage upward and outward to increase thoracic volume, whereas the rigid glass bell jar wall cannot expand sideways.',
    si: 'ආකෘතියේ සීමාව (O/L විභාග ප්‍රශ්නය): සැබෑ මිනිස් සිරුරේදී අන්තර් පර්ශුක පේශි මගින් ඉළ ඇට කූඩුව ඉහළට හා පිටතට චලනය වන නමුත්, මෙම වීදුරු ඝණ්ටා සරා බිත්තිය දෘඪ බැවින් එය පිටතට ප්‍රසාරණය නොවේ.',
    ta: 'மாதிரியின் குறைபாடு (O/L தேர்வுக் கேள்வி): மனித உடலில் விலா எலும்புக்கூடு மேலும் வெளிப்புறமாகவும் விரிவடையும், ஆனால் திடமான கண்ணாடி மணிச்சாடி பக்கவாட்டில் விரிவடையாது.',
  },
  conclusion: {
    en: 'Human ventilation (breathing) occurs passively because movements of the diaphragm (and rib cage) alter thoracic volume and create air-pressure differences between the lungs and the atmosphere.',
    si: 'මහා ප්‍රාචීරයේ (හා ඉළ ඇට කූඩුවේ) චලන මගින් උරස් කුහරයේ පරිමාව හා වායු පීඩනය වෙනස් වීමෙන් පෙනහලු තුළට වාතය ඇතුළු වීම (ආශ්වාසය) සහ පිටවීම (ප්‍රශ්වාසය) සිදු වේ.',
    ta: 'பிரிமென்றகடு (மற்றும் விலா எலும்புக்கூடு) அசைவினால் மார்புக் குழியின் கனவளவும் அழுத்தமும் மாறுபடுவதாலேயே மனித சுவாசம் (காற்றோட்டம்) நிகழ்கிறது.',
  },
};

export function getBellJarPartById(id: string | null): BellJarPartInfo | null {
  if (!id) return null;
  return BELL_JAR_PARTS.find((p) => p.id === id) ?? null;
}
