import type { LocalizedText } from './digestiveData';

export type PeristalsisMode = 'explore' | 'peristalsis' | 'step_compare' | 'antigravity';

export interface PeristalsisPartInfo {
  id: string;
  color: string;
  name: LocalizedText;
  sinhalaTerm: string;
  subtitle: LocalizedText;
  structure: LocalizedText;
  roleInPeristalsis: LocalizedText;
  examTip: LocalizedText;
  /** Default anchor position on the cutaway model (updated dynamically for bolus) */
  pinAnchor: [number, number, number];
  /** Offset where the label card appears when expanded */
  pinLabelOffset: [number, number, number];
  /** Camera focus offset relative to part center when zoomed in */
  zoomDistance: number;
}

export const PERISTALSIS_SECTION_TITLE: LocalizedText = {
  en: 'How food moves through the oesophagus by peristalsis',
  si: 'අන්නස්‍රෝතය තුළ ක්‍රමාකුංචනය මගින් ආහාර ගමන් ගන්නා ආකාරය',
  ta: 'உணவுக்குழாயில் சுருங்கிவிரியும் அசைவு மூலம் உணவு நகரும் விதம்',
};

export const PERISTALSIS_SHORT_NAV: LocalizedText = {
  en: 'Peristalsis',
  si: 'ක්‍රමාකුංචනය',
  ta: 'பெரிஸ்டால்சிஸ்',
};

export const PERISTALSIS_SUBTITLE: LocalizedText = {
  en: 'Watch rhythmic muscular contraction and relaxation waves push a food bolus down the collapsed oesophagus into the stomach.',
  si: 'හැකිළී පවතින අන්නස්‍රෝතය තුළින් පේශි හැකිළීම් හා මහත්වීම් තරංග මගින් ආහාර ගුලිය ආමාශය දක්වා තල්ලු වන ආකාරය 3D හරස්කඩකින් බලන්න.',
  ta: 'சுருங்கிய உணவுக்குழாயின் வழியே தசைச் சுருக்கம் மற்றும் தளர்வு அலைகள் உணவுக் கவளத்தை இரைப்பைக்குத் தள்ளும் விதத்தை 3D இல் பாருங்கள்.',
};

export const PERISTALSIS_PARTS: PeristalsisPartInfo[] = [
  {
    id: 'circular_muscle',
    color: '#e11d48',
    name: {
      en: 'Circular Smooth Muscle Layer',
      si: 'වෘත්තාකාර සිනිඳු පේශි ස්තරය',
      ta: 'வட்ட மென்தசைப் படை',
    },
    sinhalaTerm: 'පේශිමය බිත්තිය (හැකිළීම / ඉහිල්වීම)',
    subtitle: {
      en: 'Squeezes behind the bolus & relaxes around it',
      si: 'ආහාර ගුලිය පිටුපසින් හැකිළී ඉදිරියට තෙරපුම සපයයි',
      ta: 'உணவுக் கவளத்திற்குப் பின்னால் சுருங்கி அழுத்தம் தருகிறது',
    },
    structure: {
      en: 'Ring-shaped smooth muscle fibers encircling the oesophageal lumen. When no food is present, these rings keep the oesophagus in a narrow, collapsed state.',
      si: 'අන්නස්‍රෝත කුහරය වටා වළලු ආකාරයෙන් පිහිටි සිනිඳු පේශි තන්තු ස්තරයකි. ආහාර නොමැති විට අන්නස්‍රෝතය හැකිළී පවතින්නේ මෙම පේශිමය ව්‍යුහය නිසාය.',
      ta: 'உணவுக்குழாயின் உட்குழியைச் சுற்றி வளைய வடிவில் அமைந்துள்ள மென்தசை நார்கள். உணவு இல்லாதபோது உணவுக்குழாயைச் சுருங்கிய நிலையில் வைத்திருக்கும்.',
    },
    roleInPeristalsis: {
      en: 'Behind (above) the food bolus, circular muscles CONTRACT tightly to narrow the lumen and generate pushing pressure. Around and ahead of the bolus, they RELAX so the tube widens smoothly.',
      si: 'ආහාර ගුලියට ඉහළින් (පිටුපසින්) ඇති පේශි තදින් හැකිළී නාලය පටු කරමින් ආහාර ගුලිය පහළට තල්ලු කිරීමට අවශ්‍ය තෙරපුම සපයයි. ආහාර ගුලිය වටා හා ඉදිරියෙන් ඇති පේශි ඉහිල් වී මහත් වේ.',
      ta: 'உணவுக் கவளத்திற்குப் பின்னால் உள்ள வட்டத் தசைகள் இறுக்கமாகச் சுருங்கி முன்னோக்கித் தள்ளும் அழுத்தத்தை உருவாக்குகின்றன; கவளத்தைச் சுற்றியும் முன்னாலும் உள்ள தசைகள் தளர்ந்து விரிவடைகின்றன.',
    },
    examTip: {
      en: 'O/L Exam Point: Peristalsis is an INVOLUNTARY smooth-muscle wave — alternating contraction behind and relaxation ahead pushes food strictly in one direction.',
      si: 'O/L විභාග කරුණ: ක්‍රමාකුංචනය අනිච්ඡානුග පේශි චලනයකි. පිටුපසින් හැකිළීමත් ඉදිරියෙන් මහත්වීමත් නිසා ආහාර ගුලිය එක් දිශාවකට පමණක් ගමන් කරයි.',
      ta: 'O/L தேர்வுக் குறிப்பு: பெரிஸ்டால்சிஸ் என்பது தன்னிச்சையற்ற (involuntary) தசை அலையாகும். பின்னால் சுருங்கி முன்னால் விரிவதால் உணவு ஒரே திசையில் நகரும்.',
    },
    pinAnchor: [0.34, 0.52, 0.06],
    pinLabelOffset: [0.68, 0.56, 0.08],
    zoomDistance: 1.55,
  },
  {
    id: 'longitudinal_muscle',
    color: '#c2414b',
    name: {
      en: 'Outer Longitudinal Muscle Wall',
      si: 'බාහිර දික් අතට පිහිටි පේශි බිත්තිය',
      ta: 'வெளிப்புற நீள்வசத் தசைச் சுவர்',
    },
    sinhalaTerm: 'අන්නස්‍රෝත බිත්තිය',
    subtitle: {
      en: 'Shortens & widens the tube ahead of the bolus',
      si: 'ආහාර ගුලිය ඉදිරියෙන් නාලය පළල් කර ගමන පහසු කරයි',
      ta: 'கவளத்திற்கு முன்னால் குழாயை விரிவாக்கி நகர்வை எளிதாக்கும்',
    },
    structure: {
      en: 'Outer muscular coat with fibers running lengthwise along the oesophagus (about 25 cm long from pharynx to stomach). Provides strength and coordinated wave motion.',
      si: 'ග්‍රසනිකාවේ සිට ආමාශය දක්වා (සෙ.මී. 25ක් පමණ) අන්නස්‍රෝතය දිගේ දික් අතට විහිදුණු බාහිර පේශි ආවරණයයි. බිත්තියට ශක්තිය හා නම්‍යශීලී බව ලබා දෙයි.',
      ta: 'தொண்டையிலிருந்து இரைப்பை வரை (சுமார் 25 செ.மீ) உணவுக்குழாயின் நீளவாக்கில் அமைந்துள்ள வெளிப்புறத் தசைப் படை.',
    },
    roleInPeristalsis: {
      en: 'Works antagonistically with the circular muscles: contracting longitudinally around the bolus shortens and widens that segment so the bolus glides forward effortlessly.',
      si: 'වෘත්තාකාර පේශි සමඟ සහයෝගීව ක්‍රියා කරමින් ආහාර ගුලිය ඇති ස්ථානය පළල් කරමින් ක්‍රමාකුංචන තරංගය පහළට ගෙන යාමට උපකාරී වේ.',
      ta: 'வட்டத் தசைகளுடன் ஒருங்கிணைந்து செயல்பட்டு, உணவுக் கவளம் இருக்கும் பகுதியை விரிவாக்கி அலை கீழ்நோக்கிச் செல்ல உதவுகிறது.',
    },
    examTip: {
      en: 'Note: The oesophagus performs NO chemical digestion and secretes NO digestive enzymes — its sole mechanical job is transporting the bolus by peristalsis.',
      si: 'වැදගත්: අන්නස්‍රෝතය තුළදී රසායනික ජීර්ණ එන්සයිම ස්‍රාවය නොවේ. එහි ප්‍රධාන කෘත්‍යය ක්‍රමාකුංචනය මගින් ආහාර ගුලිය ආමාශයට පරිවහනය කිරීමයි.',
      ta: 'குறிப்பு: உணவுக்குழாயில் சமிபாட்டு நொதியங்கள் சுரக்கப்படுவதில்லை; இதன் முக்கிய பணி பெரிஸ்டால்சிஸ் மூலம் உணவை இரைப்பைக்கு எடுத்துச் செல்வதாகும்.',
    },
    pinAnchor: [-0.36, 0.78, 0.08],
    pinLabelOffset: [-0.72, 0.84, 0.1],
    zoomDistance: 1.65,
  },
  {
    id: 'mucosa_lumen',
    color: '#e88b98',
    name: {
      en: 'Inner Mucosa & Lubricated Lumen',
      si: 'අභ්‍යන්තර ශ්ලේෂ්මල පටලය හා කුහරය',
      ta: 'உட்புற சளிச்சவ்வு & உட்குழி',
    },
    sinhalaTerm: 'හැකිළී තිබෙන නාල කුහරය',
    subtitle: {
      en: 'Folded moist inner lining that reduces friction',
      si: 'ඝර්ෂණය අඩු කරමින් ආහාර ගුලිය ලිස්සා යාම පහසු කරයි',
      ta: 'உராய்வைக் குறைத்து உணவு எளிதாக வழுக்கிச் செல்ல உதவும்',
    },
    structure: {
      en: 'A smooth, folded inner epithelial lining (rugae) coated with slippery mucus. The folds allow the collapsed tube to stretch wide without tearing when a large bolus passes.',
      si: 'ලිස්සන සුළු ශ්ලේෂ්මලයෙන් තෙත් වූ රැළි සහිත අභ්‍යන්තර ආස්තරණයයි. ආහාර ගුලියක් ගමන් කරන විට මෙම රැළි දිග හැරී නාලය පුළුල් වීමට ඉඩ සලසයි.',
      ta: 'வழுக்கும் சளியால் ஈரப்பதமாக உள்ள மடிப்புகளைக் கொண்ட உட்புறப் படலம். பெரிய உணவுக் கவளம் செல்லும்போது குழாய் கிழியாமல் விரிவடைய உதவுகிறது.',
    },
    roleInPeristalsis: {
      en: 'Mucus lubricates the bolus so the peristaltic pressure smoothly glides food downward while protecting the oesophageal wall from abrasion.',
      si: 'ශ්ලේෂ්මල ස්‍රාවය මගින් ආහාර ගුලිය ලිහිසි කර ඝර්ෂණය අඩු කරන බැවින් අන්නස්‍රෝත බිත්තියට හානි නොවී ආහාර පහසුවෙන් පහළට ගමන් කරයි.',
      ta: 'சளிச் சுரப்பு உணவுக் கவளத்தை வழுக்கச் செய்து உராய்வைக் குறைத்து, உணவுக்குழாய் சுவரைப் பாதுகாக்கிறது.',
    },
    examTip: {
      en: 'Why does the textbook say the oesophagus is a "collapsed tube"? Its inner mucosal walls lie folded together until a bolus stretches them open.',
      si: 'පෙළපොතේ අන්නස්‍රෝතය "හැකිළී තිබෙන නාලයක්" ලෙස හඳුන්වන්නේ ආහාර නොමැති විට එහි ඇතුළු බිත්ති එකට හැකිළී පවතින බැවිනි.',
      ta: 'உணவு இல்லாதபோது உட்புற சுவர்கள் மடிந்து ஒட்டியிருப்பதால் பாடநூலில் இது சுருங்கிய குழாய் என அழைக்கப்படுகிறது.',
    },
    pinAnchor: [-0.2, -0.35, 0.14],
    pinLabelOffset: [-0.66, -0.32, 0.14],
    zoomDistance: 1.5,
  },
  {
    id: 'food_bolus',
    color: '#d97706',
    name: {
      en: 'Food Bolus',
      si: 'ආහාර ගුලිය (Bolus)',
      ta: 'உணவுக் கவளம் (Bolus)',
    },
    sinhalaTerm: 'ආහාර ගුලිය',
    subtitle: {
      en: 'Chewed food mixed with saliva moving down the tube',
      si: 'ඛේටය සමඟ මිශ්‍ර වී සැකසුණු ගුලිය පහළට තල්ලු වේ',
      ta: 'உமிழ்நீருடன் கலந்த மென்ற உணவுக் கவளம்',
    },
    structure: {
      en: 'A soft, rounded mass of chewed food moistened with saliva and formed by the tongue during swallowing. Its size triggers stretch receptors in the oesophageal wall.',
      si: 'මුඛයේදී දත් මගින් අඹරා දිව හා ඛේටය ආධාරයෙන් සකස් කළ මෘදු ආහාර ගුලියයි. එය අන්නස්‍රෝතයට ඇතුළු වූ විගස පේශි බිත්තිය උත්තේජනය වේ.',
      ta: 'வாயில் மென்று உமிழ்நீருடன் நாக்கால் உருண்டையாக்கப்பட்ட மென்மையான உணவுத் திரள்.',
    },
    roleInPeristalsis: {
      en: 'Touching and stretching the inner oesophageal wall automatically triggers the peristaltic reflex wave behind it, propelling the bolus all the way to the stomach in about 5–8 seconds.',
      si: 'ආහාර ගුලිය අන්නස්‍රෝත බිත්තිය ස්පර්ශ කර ප්‍රසාරණය වීමත් සමඟම පිටුපසින් ක්‍රමාකුංචන තරංගය ස්වයංක්‍රීයව ආරම්භ වී තත්පර 5–8 කින් ආමාශයට ළඟා වේ.',
      ta: 'உணவுக் கவளம் சுவரைத் தொட்டு விரிவடையச் செய்தவுடன், பின்னால் தானாகவே பெரிஸ்டால்சிஸ் அலை தொடங்கி 5–8 வினாடிகளில் இரைப்பைக்குச் சேர்க்கும்.',
    },
    examTip: {
      en: 'Salivary amylase inside the moist bolus continues digesting starch into maltose while travelling down the oesophagus until stomach acid stops it.',
      si: 'මුඛයේදී මිශ්‍ර වූ ඛේට ඇමයිලේස් (ටයලින්) එන්සයිමය ආහාර ගුලිය අන්නස්‍රෝතය දිගේ ගමන් කරන අතරතුරත් පිෂ්ටය මෝල්ටෝස් බවට පත් කිරීම දිගටම සිදු කරයි.',
      ta: 'கவளத்தில் கலந்துள்ள உமிழ்நீர் அமிலேஸ், உணவு உணவுக்குழாயில் இறங்கும் போதும் மாப்பொருளை மோல்டோஸாகச் சமிபாடு செய்துகொண்டிருக்கும்.',
    },
    pinAnchor: [0.0, 0.1, 0.24],
    pinLabelOffset: [0.68, 0.08, 0.2],
    zoomDistance: 1.45,
  },
  {
    id: 'stomach_entry',
    color: '#b4484b',
    name: {
      en: 'Lower Oesophageal Sphincter & Stomach Entry',
      si: 'ආමාශ ද්වාරය (හෘත් චක්‍ර පේශිය)',
      ta: 'இரைப்பை நுழைவாயில் (கீழ் உணவுக்குழாய் சுருக்குத்தசை)',
    },
    sinhalaTerm: 'ආමාශයට ඇතුළු වන ද්වාරය',
    subtitle: {
      en: 'Opens for the bolus, then seals to stop acid reflux',
      si: 'ආහාර ගුලිය ආමාශයට ඇතුළු වීමට විවෘත වී ආපසු ඒම වළක්වයි',
      ta: 'உணவு இரைப்பைக்குள் செல்லத் திறந்து அமிலம் திரும்புவதைத் தடுக்கும்',
    },
    structure: {
      en: 'A muscular valve ring at the lower end of the oesophagus where it joins the upper stomach. Stays tightly closed when no bolus is arriving.',
      si: 'අන්නස්‍රෝතය ආමාශයට සම්බන්ධ වන පහළ කෙළවරේ පිහිටි වෘත්තාකාර පේශි කපාටයයි. සාමාන්‍ය අවස්ථාවලදී මෙය වසා පවතී.',
      ta: 'உணவுக்குழாய் இரைப்பையுடன் இணையும் கீழ் முனையில் உள்ள வளையத் தசை வால்வு.',
    },
    roleInPeristalsis: {
      en: 'As the peristaltic wave reaches the bottom, this sphincter relaxes and opens so the bolus drops cleanly into the stomach — then closes tightly to prevent acidic gastric juice (HCl) from rising back up.',
      si: 'ක්‍රමාකුංචන තරංගය පහළට ළඟා වූ විට මෙම ද්වාරය ඉහිල් වී විවෘත වන අතර ආහාර ගුලිය ආමාශයට ඇතුළු වේ. ඉන්පසු ආම්ලික ආමාශයික යුෂ ආපසු ඒම වැළැක්වීමට එය වැසේ.',
      ta: 'பெரிஸ்டால்சிஸ் அலை கீழே வந்ததும் இந்த சுருக்குத்தசை திறந்து உணவை இரைப்பைக்குள் அனுப்பிவிட்டு, அமிலம் மேலே வராமல் மூடிக்கொள்ளும்.',
    },
    examTip: {
      en: 'Real-World Clinical Link: If this sphincter weakens and lets stomach HCl rise into the oesophagus, it causes heartburn / acid reflux (GERD).',
      si: 'සැබෑ ලෝකයේ සම්බන්ධය: මෙම පේශි කපාටය දුර්වල වී ආමාශයේ HCl අම්ලය අන්නස්‍රෝතයට ඉහළ නැගීම නිසා පපුවේ දැවිල්ල (Gastritis / Acid Reflux) ඇති වේ.',
      ta: 'மருத்துவத் தொடர்பு: இச்சுருக்குத்தசை தளர்ந்து இரைப்பை அமிலம் மேலே ஏறினால் நெஞ்செரிச்சல் (Acid Reflux) ஏற்படும்.',
    },
    pinAnchor: [0.16, -1.16, 0.16],
    pinLabelOffset: [0.68, -1.12, 0.16],
    zoomDistance: 1.7,
  },
];

export interface PeristalsisModeMeta {
  id: PeristalsisMode;
  badge: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  keyMechanism: LocalizedText;
  realWorldNote: LocalizedText;
}

export const PERISTALSIS_MODE_INFO: Record<PeristalsisMode, PeristalsisModeMeta> = {
  explore: {
    id: 'explore',
    badge: {
      en: 'Explore Only (Static)',
      si: 'නිරීක්ෂණය (නිශ්චල)',
      ta: 'ஆய்வு மட்டும் (நிலையானது)',
    },
    title: {
      en: 'Inspect Oesophagus Cutaway Structure',
      si: 'අන්නස්‍රෝතයේ පේශිමය ව්‍යුහය නිරීක්ෂණය',
      ta: 'உணவுக்குழாயின் வெட்டுமுக அமைப்பை ஆராய்தல்',
    },
    summary: {
      en: 'No ongoing motion — rotate 360°, click any + pin to zoom into the muscle layers, or slide Explode Layers to separate the wall.',
      si: 'නිරන්තර චලනයකින් තොරව 3D ආකෘතිය 360° කරකවා බලන්න. ඕනෑම + සලකුණක් ක්ලික් කර එක් එක් පේශි ස්තරය සමීපව නිරීක්ෂණය කරන්න.',
      ta: 'தொடர் அசைவின்றி 3D மாதிரியை 360° சுழற்றிப் பாருங்கள். எந்த + குறியையும் கிளிக் செய்து தசைப் படைகளை அருகில் காணலாம்.',
    },
    keyMechanism: {
      en: 'Notice how the oesophagus wall above the bolus is tightly constricted while the wall around the bolus bulges outward.',
      si: 'ආහාර ගුලියට ඉහළින් අන්නස්‍රෝත බිත්තිය හැකිළී පවතින ආකාරයත්, ගුලිය වටා එය මහත් වී ඇති ආකාරයත් පැහැදිලිව නිරීක්ෂණය කළ හැකිය.',
      ta: 'உணவுக் கவளத்திற்கு மேலே குழாய்ச் சுவர் சுருங்கியும், கவளத்தைச் சுற்றி விரிந்தும் இருப்பதைக் கவனியுங்கள்.',
    },
    realWorldNote: {
      en: 'Switch between Cutaway and Full Tube in the Tools menu to compare how peristalsis looks from outside vs. inside the lumen.',
      si: 'පිටතින් සහ ඇතුළතින් ක්‍රමාකුංචනය පෙනෙන ආකාරය සංසන්දනය කිරීමට මෙවලම් මෙනුවෙන් Cutaway හෝ Full Tube තෝරන්න.',
      ta: 'வெளிப்புறமும் உட்புறமும் எவ்வாறு தெரிகிறது என்பதை ஒப்பிட கருவி மெனுவில் Cutaway / Full Tube மாற்றலாம்.',
    },
  },
  peristalsis: {
    id: 'peristalsis',
    badge: {
      en: 'Live Peristalsis Wave',
      si: 'සජීවී ක්‍රමාකුංචන තරංගය',
      ta: 'நேரடி பெரிஸ்டால்சிஸ் அலை',
    },
    title: {
      en: 'Peristalsis Pushing Food to the Stomach',
      si: 'ක්‍රමාකුංචනය මගින් ආහාර ආමාශයට ගමන් කිරීම',
      ta: 'பெரிஸ்டால்சிஸ் மூலம் உணவு இரைப்பைக்குச் செல்லுதல்',
    },
    summary: {
      en: 'Alternating contraction rings behind the bolus and relaxation ahead generate continuous pushing pressure (තෙරපුම) down the entire oesophagus.',
      si: 'අන්නස්‍රෝත බිත්තියේ පිටුපසින් ඇති වන හැකිළීම් සහ ඉදිරියෙන් ඇති වන මහත්වීම් තරංග මගින් ආහාර ගුලිය ආමාශය දක්වා තල්ලු කෙරේ.',
      ta: 'உணவுக் கவளத்திற்குப் பின்னால் ஏற்படும் சுருக்கமும் முன்னால் ஏற்படும் தளர்வும் தொடர்ச்சியான தள்ளும் அழுத்தத்தை உருவாக்கி உணவை இரைப்பைக்கு அனுப்புகின்றன.',
    },
    keyMechanism: {
      en: 'Red inward arrows = Circular muscle CONTRACTION (squeezing). Green outward arrows = Wall RELAXATION (widening). Blue arrow = Forward bolus propulsion.',
      si: 'රතු ඊතල = පේශි හැකිළීම (තෙරපුම සැපයීම). කොළ ඊතල = බිත්තිය ඉහිල් වී මහත්වීම. නිල් ඊතලය = ආහාර ගුලිය ඉදිරියට තල්ලු වන දිශාව.',
      ta: 'சிவப்பு அம்புகள் = தசைச் சுருக்கம் (அழுத்தம்). பச்சை அம்புகள் = சுவர் தளர்வு (விரிவு). நீல அம்பு = உணவு நகரும் திசை.',
    },
    realWorldNote: {
      en: 'A single bolus travels the full 25 cm oesophagus in ~5–8 seconds. Liquids move faster (~1–2 s), while dry food without enough saliva slows down.',
      si: 'සාමාන්‍ය ආහාර ගුලියක් සෙ.මී. 25ක් දිග අන්නස්‍රෝතය හරහා ආමාශයට යාමට තත්පර 5–8ක් පමණ ගත වේ. ප්‍රමාණවත් ඛේටය නොමැති වියළි ආහාර ගිලීම අපහසු වන්නේ ඝර්ෂණය වැඩි බැවිනි.',
      ta: 'ஒரு உணவுக் கவளம் 25 செ.மீ நீளமுள்ள உணவுக்குழாயைக் கடந்து இரைப்பையை அடைய சுமார் 5–8 வினாடிகள் ஆகும்.',
    },
  },
  step_compare: {
    id: 'step_compare',
    badge: {
      en: 'Step-by-Step Stages',
      si: 'පියවරෙන් පියවර සංසන්දනය',
      ta: 'படிப்படியான நிலைகள்',
    },
    title: {
      en: 'Upper → Mid → Stomach Entry Progression',
      si: 'ඉහළ → මැද → ආමාශයට ඇතුළු වීම (පියවර 3)',
      ta: 'மேல் → நடு → இரைப்பை நுழைவு (3 நிலைகள்)',
    },
    summary: {
      en: 'Scrub or jump between the 3 textbook stages to examine exactly how the contraction wave moves downward behind the food bolus.',
      si: 'පෙළපොතේ දැක්වෙන පරිදි ක්‍රමාකුංචන තරංගය පියවරෙන් පියවර පහළට ගමන් කරන ආකාරය නවතා පරීක්ෂා කරන්න.',
      ta: 'பாடநூலில் காட்டப்பட்டுள்ளபடி சுருக்க அலை எவ்வாறு படிப்படியாகக் கீழே நகர்கிறது என்பதை நிறுத்திப் பரிசோதிக்கவும்.',
    },
    keyMechanism: {
      en: 'Compare Stage 1 (bolus in upper oesophagus) with Stage 2 (bolus pushed lower as the constriction wave shifts down) and Stage 3 (sphincter opens into stomach).',
      si: 'පියවර 1 (ඉහළ අන්නස්‍රෝතයේ ගුලිය) → පියවර 2 (හැකිළීම පහළට පැමිණ ගුලිය තවදුරටත් තල්ලු කිරීම) → පියවර 3 (ආමාශ ද්වාරය විවෘත වී ආමාශයට ඇතුළු වීම).',
      ta: 'நிலை 1 (மேல் பகுதியில் கவளம்) → நிலை 2 (சுருக்க அலை கீழே நகர்ந்து கவளத்தைத் தள்ளுதல்) → நிலை 3 (சுருக்குத்தசை திறந்து இரைப்பைக்குள் செல்லுதல்).',
    },
    realWorldNote: {
      en: 'Peristalsis does not stop at the oesophagus — the exact same rhythmic wave continues along the stomach, small intestine, and large intestine!',
      si: 'ක්‍රමාකුංචනය අන්නස්‍රෝතයට පමණක් සීමා නොවේ — ආමාශය, කුඩා අන්ත්‍රය සහ මහා අන්ත්‍රය දිගේත් ආහාර ඉදිරියට ගෙන යන්නේ ක්‍රමාකුංචනය මගිනි!',
      ta: 'பெரிஸ்டால்சிஸ் உணவுக்குழாயுடன் நின்றுவிடாது — இரைப்பை, சிறுகுடல் மற்றும் பெருங்குடல் முழுவதும் உணவை நகர்த்துவதும் இதே அசைவுதான்!',
    },
  },
  antigravity: {
    id: 'antigravity',
    badge: {
      en: 'Gravity Test (Upside-Down)',
      si: 'ගුරුත්ව පරීක්ෂණය (උඩුයටිකුරු)',
      ta: 'புவியீர்ப்பு சோதனை (தலைகீழ்)',
    },
    title: {
      en: 'Proof: Peristalsis Works Even Against Gravity!',
      si: 'සාක්ෂිය: ගුරුත්වාකර්ෂණයට විරුද්ධව වුවද ආහාර ගමන් කරයි!',
      ta: 'நிரூபணம்: புவியீர்ப்புக்கு எதிராகவும் பெரிஸ்டால்சிஸ் செயல்படும்!',
    },
    summary: {
      en: 'Even if a person is upside-down or an astronaut floats in zero gravity, peristaltic muscle waves STILL push the food bolus straight into the stomach.',
      si: 'පුද්ගලයෙකු උඩුයටිකුරු වී සිටියදී හෝ අභ්‍යවකාශගාමියෙකු ශුන්‍ය ගුරුත්වයේ සිටියදී පවා ක්‍රමාකුංචන තරංග මගින් ආහාර ගුලිය ආමාශය වෙත තල්ලු කෙරේ.',
      ta: 'ஒருவர் தலைகீழாக இருந்தாலும் அல்லது விண்வெளி வீரர் பூஜ்ஜிய ஈர்ப்பில் இருந்தாலும், பெரிஸ்டால்சிஸ் தசை அலை உணவை இரைப்பைக்குத் தள்ளும்.',
    },
    keyMechanism: {
      en: 'Because the muscular wall actively squeezes behind the bolus (like squeezing toothpaste from a tube), food transport does NOT depend on falling by gravity.',
      si: 'දන්තාලේප නළයක් පිටුපසින් මිරිකා ඉදිරියට තල්ලු කරන ආකාරයටම පේශි තෙරපුම ක්‍රියා කරන බැවින් ආහාර ගමන් කිරීම ගුරුත්වාකර්ෂණය මත රඳා නොපවතී.',
      ta: 'பற்பசைக் குழாயைப் பின்புறம் அழுத்தி முன்னோக்கித் தள்ளுவது போல தசை அழுத்தம் செயல்படுவதால், உணவு நகர்வு புவியீர்ப்பைச் சார்ந்து இல்லை.',
    },
    realWorldNote: {
      en: 'Astronauts aboard the International Space Station eat normally thanks to peristalsis! That is also why hospital patients lying flat can still swallow.',
      si: 'අන්තර්ජාතික අභ්‍යවකාශ මධ්‍යස්ථානයේ සිටින අභ්‍යවකාශගාමීන්ට සහ ඇඳේ වැතිරී සිටින රෝගීන්ට ආහාර ගිලීමට හැකි වන්නේ ක්‍රමාකුංචනය නිසාය.',
      ta: 'சர்வதேச விண்வெளி நிலையத்தில் உள்ள வீரர்களும் படுத்திருக்கும் நோயாளிகளும் உணவு உண்ண முடிவது பெரிஸ்டால்சிஸ் காரணமாகவே.',
    },
  },
};

export interface PeristalsisStageInfo {
  progress: number;
  label: LocalizedText;
  caption: LocalizedText;
}

export const PERISTALSIS_STAGES: PeristalsisStageInfo[] = [
  {
    progress: 0.18,
    label: {
      en: '1. Upper Oesophagus',
      si: '1. ඉහළ අන්නස්‍රෝතය',
      ta: '1. மேல் உணவுக்குழாய்',
    },
    caption: {
      en: 'Bolus enters collapsed tube; upper circular muscles begin contracting behind it.',
      si: 'ආහාර ගුලිය ඇතුළු වූ විගස ඉහළ පේශි හැකිළීම ආරම්භ වී ගුලිය පහළට තෙරපයි.',
      ta: 'உணவுக் கவளம் நுழைந்ததும் மேல் வட்டத் தசைகள் பின்னால் சுருக்கத்தைத் தொடங்குகின்றன.',
    },
  },
  {
    progress: 0.52,
    label: {
      en: '2. Mid-Wave Push',
      si: '2. මැද ක්‍රමාකුංචන තරංගය',
      ta: '2. நடுப்பகுதி அலைத் தள்ளல்',
    },
    caption: {
      en: 'Strong contraction wave travels downward while the lumen around the bolus dilates.',
      si: 'පිටුපසින් ප්‍රබල හැකිළීමත්, ගුලිය වටා මහත්වීමත් සමඟ තරංගය පහළට ගමන් කරයි.',
      ta: 'பின்புறம் வலுவான சுருக்கமும் கவளத்தைச் சுற்றி விரிவும் கீழ்நோக்கி நகர்கின்றன.',
    },
  },
  {
    progress: 0.86,
    label: {
      en: '3. Entering Stomach',
      si: '3. ආමාශයට ඇතුළු වීම',
      ta: '3. இரைப்பைக்குள் நுழைதல்',
    },
    caption: {
      en: 'Lower oesophageal sphincter relaxes and opens, delivering the bolus into the stomach.',
      si: 'පහළ පේශි ද්වාරය විවෘත වී ආහාර ගුලිය ආමාශය තුළට ඇතුළු වේ.',
      ta: 'கீழ் சுருக்குத்தசை திறந்து உணவுக் கவளத்தை இரைப்பைக்குள் செலுத்துகிறது.',
    },
  },
];

export function getPeristalsisPartById(id: string | null): PeristalsisPartInfo | null {
  if (!id) return null;
  return PERISTALSIS_PARTS.find((p) => p.id === id) ?? null;
}
