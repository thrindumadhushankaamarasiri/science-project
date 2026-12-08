import type { LocalizedText } from './digestiveData';

export type AlveoliSectionId = 'cluster' | 'exchange';
export type AlveoliSimMode = 'explore' | 'both' | 'o2_only' | 'co2_only';

export interface AlveoliPartInfo {
  id: string;
  section: AlveoliSectionId;
  color: string;
  name: LocalizedText;
  sinhalaTerm: string;
  subtitle: LocalizedText;
  structure: LocalizedText;
  gasExchangeRole: LocalizedText;
  examTip: LocalizedText;
  pinAnchor: [number, number, number];
  zoomDistance: number;
}

export const ALVEOLI_LESSON_TITLE: LocalizedText = {
  en: 'Gas Exchange in Alveoli',
  si: 'ගර්ත තුළ සිදුවන වායු හුවමාරුව',
  ta: 'நுரையீரல் சிற்றறைகளில் வாயுப் பரிமாற்றம்',
};

export const ALVEOLI_SHORT_NAV: LocalizedText = {
  en: 'Alveoli',
  si: 'ගර්ත',
  ta: 'சிற்றறைகள்',
};

export const ALVEOLI_LESSON_SUBTITLE: LocalizedText = {
  en: 'Switch between two interactive 3D views in one lesson: (1) Alveolar Sacs & Capillaries cluster, and (2) Single Alveolus Gas Exchange with live O₂ / CO₂ diffusion.',
  si: 'එකම පාඩමක් තුළ 3D කොටස් දෙකක් තෝරා බලන්න: (1) වාතකෝෂ, ගර්ත හා රුධිර කේශනාලිකා, සහ (2) ගර්ත හා කේශනාලිකා අතර O₂ / CO₂ විසරණය.',
  ta: 'ஒரே பாடத்தில் இரு 3D பகுதிகளைத் தேர்ந்தெடுத்துப் பாருங்கள்: (1) சிற்றறைக் கொத்துகள் & குருதி மயிர்த்துளைக்குழாய்கள், (2) ஒற்றை சிற்றறை O₂ / CO₂ பரவல்.',
};

export const ALVEOLI_SECTIONS: Record<
  AlveoliSectionId,
  {
    id: AlveoliSectionId;
    tabLabel: LocalizedText;
    fullTitle: LocalizedText;
    shortDesc: LocalizedText;
    diagramPath: string;
  }
> = {
  cluster: {
    id: 'cluster',
    tabLabel: {
      en: '1. Alveolar Sacs & Capillaries',
      si: '1. වාතකෝෂ, ගර්ත හා කේශනාලිකා',
      ta: '1. சிற்றறைக் கொத்து & குழாய்கள்',
    },
    fullTitle: {
      en: 'Alveolar Sacs, Alveoli & Blood Capillaries Inside the Lungs',
      si: 'පෙනහලු තුළ ඇති වාතකෝෂ, ගර්ත හා ගර්ත මත ඇති රුධිර කේශනාලිකා',
      ta: 'நுரையீரலில் உள்ள காற்றுப்பைகள், சிற்றறைகள் & குருதி மயிர்த்துளைக்குழாய்கள்',
    },
    shortDesc: {
      en: 'Explore how bronchioles supported by cartilage rings branch into grape-like alveolar sacs wrapped tightly in a dense blood capillary mesh.',
      si: 'කාටිලේජ මුදු සහිත අනු ශ්වාසනාලිකා කෙළවර පිහිටි වාතකෝෂ, ගර්ත සහ ඒවා වටා ඇති රුධිර කේශනාලිකා ජාලය 3D හරහා පරීක්ෂා කරන්න.',
      ta: 'குருத்தெலும்பு வளையங்களுடன் கூடிய சிறு மூச்சுக்குழல்கள் திராட்சைக் கொத்து போன்ற சிற்றறைகளாகவும் குருதி வலைப்பின்னலாகவும் விரியும் விதத்தை ஆராயுங்கள்.',
    },
    diagramPath: '/diagrams/alveoli-cluster-diagram.svg',
  },
  exchange: {
    id: 'exchange',
    tabLabel: {
      en: '2. Gas Exchange in an Alveolus',
      si: '2. ගර්ත හා කේශනාලිකා වායු හුවමාරුව',
      ta: '2. சிற்றறையில் வாயுப் பரிமாற்றம்',
    },
    fullTitle: {
      en: 'Gas Exchange Between an Alveolus and a Blood Capillary',
      si: 'ගර්ත හා කේශනාලිකා අතර සිදුවන වායු හුවමාරුව',
      ta: 'சிற்றறைக்கும் குருதி மயிர்த்துளைக்குழாய்க்கும் இடையிலான வாயுப் பரிமாற்றம்',
    },
    shortDesc: {
      en: 'Watch O₂ diffuse from the alveolus into flowing red blood cells (turning them bright crimson) while CO₂ and water vapour diffuse out into exhaled air.',
      si: 'ගර්ත බිත්තිය හරහා විසරණය මගින් O₂ රුධිරයට ඇතුළු වී CO₂ හා ජල වාෂ්ප පිටවන ආකාරය සජීවීව බලන්න.',
      ta: 'சிற்றறைச் சுவர் வழியே பரவல் மூலம் O₂ குருதிக்குள் சென்று CO₂ மற்றும் நீராவி வெளியேறும் விதத்தை நேரடியாகப் பாருங்கள்.',
    },
    diagramPath: '/diagrams/alveolus-exchange-diagram.svg',
  },
};

export const ALVEOLI_PARTS: AlveoliPartInfo[] = [
  // ================= SECTION 1: CLUSTER PARTS =================
  {
    id: 'cartilage_rings',
    section: 'cluster',
    color: '#cbd5e1',
    name: {
      en: 'Cartilage Rings',
      si: 'කාටිලේජ මුදු',
      ta: 'குருத்தெலும்பு வளையங்கள்',
    },
    sinhalaTerm: 'කාටිලේජ මුදු',
    subtitle: {
      en: 'C-shaped supportive rings keeping airways open',
      si: 'ශ්වාස මාර්ගය හැකිළී නොයා විවෘතව තබයි',
      ta: 'காற்றுப் பாதை சுருங்காமல் திறந்திருக்க உதவும் வளையங்கள்',
    },
    structure: {
      en: 'Flexible C-shaped hyaline cartilage bands encircling the trachea, bronchi, and larger branching airways.',
      si: 'ශ්වාසනාලය හා ශ්වාසනාලිකා වටා පිහිටි නම්‍යශීලී කාටිලේජ මුදු සමූහයයි.',
      ta: 'மூச்சுக்குழல் மற்றும் கிளை மூச்சுக்குழல்களைச் சுற்றி அமைந்துள்ள நெகிழ்வான குருத்தெலும்பு வளையங்கள்.',
    },
    gasExchangeRole: {
      en: 'Prevents the airways from collapsing when chest pressure drops during inhalation, ensuring unobstructed airflow straight to the alveoli.',
      si: 'ආශ්වාසයේදී උරස් පීඩනය අඩු වන විට ශ්වාස මාර්ගය ඇලී හැකිළී යාම වළක්වා ගර්ත දක්වා අඛණ්ඩව වාතය ගෙන යයි.',
      ta: 'உட்சுவாசத்தின்போது அழுத்தம் குறையும் வேளையில் காற்றுப் பாதை ஒட்டிச் சுருங்காமல் தடுத்து சிற்றறைகளுக்குத் தடையின்றி காற்றுச் செல்ல உதவுகிறது.',
    },
    examTip: {
      en: 'O/L Exam Point: Why are cartilage rings present along the trachea & bronchi? To keep the airway permanently open so it does not collapse during breathing.',
      si: 'O/L විභාග කරුණ: ශ්වාස මාර්ගයේ කාටිලේජ මුදු පිහිටීමේ වැදගත්කම — ශ්වසනයේදී නාලය හැකිළී වැසී යාම වැළැක්වීමයි.',
      ta: 'O/L தேர்வுக் குறிப்பு: சுவாசத்தின்போது காற்றுக்குழாய் சுருங்கி மூடுவதைத் தடுக்கவே குருத்தெலும்பு வளையங்கள் உள்ளன.',
    },
    pinAnchor: [0.46, 0.92, 0.24],
    zoomDistance: 1.9,
  },
  {
    id: 'bronchiole',
    section: 'cluster',
    color: '#e5989b',
    name: {
      en: 'Bronchiole',
      si: 'අනු ශ්වාසනාලිකාව',
      ta: 'சிறு மூச்சுக்குழல் (Bronchiole)',
    },
    sinhalaTerm: 'අනු ශ්වාසනාලිකා',
    subtitle: {
      en: 'Fine branching airways ending in alveolar sacs',
      si: 'ගර්ත කෙළවර වන සියුම් ශ්වාසනාල ශාඛා',
      ta: 'சிற்றறைக் கொத்துகளில் முடியும் நுண்ணிய காற்றுக் கிளைகள்',
    },
    structure: {
      en: 'Microscopic air tubules branching repeatedly from the bronchi throughout both lungs and opening directly into clusters of alveolar sacs.',
      si: 'ශ්වාසනාලිකා පෙනහලු තුළ තවදුරටත් සියුම්ව බෙදී ගර්ත වෙත විවෘත වන නාලිකා වේ.',
      ta: 'கிளை மூச்சுக்குழல்களிலிருந்து மேலும் நுண்ணிய கிளைகளாகப் பிரிந்து சிற்றறைகளில் திறக்கும் குழல்கள்.',
    },
    gasExchangeRole: {
      en: 'Guides inhaled air from the nasal cavity, trachea, and bronchi straight into the terminal alveoli, and carries exhaled CO₂ & water vapour back out.',
      si: 'නාස් කුහරයේ සිට ශ්වාසනාලය හා ශ්වාසනාලිකා හරහා පැමිණෙන වාතය අවසානයේ ගර්ත තුළට ගෙන යයි.',
      ta: 'மூச்சுக்குழல் வழியே வரும் காற்றை இறுதியாக நுரையீரல் சிற்றறைகளுக்குள் கொண்டு சேர்க்கிறது.',
    },
    examTip: {
      en: 'Memorize the exact O/L Air Pathway: Nasal cavity → Pharynx → Larynx → Trachea → Bronchi → Bronchioles → Alveoli!',
      si: 'වායු ගමන් මාර්ගය පිළිවෙළින් මතක තබා ගන්න: නාස් කුහරය → ශ්වාසනාලය → ශ්වාසනාලිකා → අනු ශ්වාසනාලිකා → ගර්ත!',
      ta: 'காற்றுப் பாதை வரிசை: நாசிக்குழி → மூச்சுக்குழல் → கிளை மூச்சுக்குழல் → சிறு மூச்சுக்குழல் → சிற்றறைகள்!',
    },
    pinAnchor: [0.36, 0.44, 0.2],
    zoomDistance: 1.9,
  },
  {
    id: 'alveolar_sacs',
    section: 'cluster',
    color: '#f2a291',
    name: {
      en: 'Alveolar Sac (Cluster)',
      si: 'වාත කෝෂය',
      ta: 'காற்றுப்பை (சிற்றறைக் கொத்து)',
    },
    sinhalaTerm: 'වාත කෝෂය',
    subtitle: {
      en: 'Grape-like bunch of tiny alveoli at each bronchiole tip',
      si: 'අනු ශ්වාසනාලිකා කෙළවර මිදි පොකුරක් සේ පිහිටි ගර්ත සමූහය',
      ta: 'சிறு மூச்சுக்குழல் நுனியில் திராட்சைக் கொத்து போல் உள்ள சிற்றறைத் தொகுதி',
    },
    structure: {
      en: 'Grape-like clusters of microscopic air chambers located at the end of every bronchiole. Together, both lungs contain ~300–500 million alveoli.',
      si: 'අනු ශ්වාසනාලිකා කෙළවර ගර්ත රාශියක් එකතු වී සෑදුණු මිදි පොකුරු වැනි ව්‍යුහයයි.',
      ta: 'சிறு மூச்சுக்குழலின் நுனியில் பல சிற்றறைகள் இணைந்து அமைந்த திராட்சைக் கொத்து போன்ற அமைப்பு.',
    },
    gasExchangeRole: {
      en: 'Massively multiplies the total respiratory surface area of the lungs (about 70–100 m² — roughly the size of half a tennis court!) for rapid gas exchange.',
      si: 'පෙනහලු තුළ ගර්ත මිලියන ගණනක් පිහිටීම නිසා වායු හුවමාරුව සඳහා අති විශාල ශ්වසන පෘෂ්ඨ වර්ගඵලයක් සපයයි.',
      ta: 'கோடிக்கணக்கான சிற்றறைகள் உள்ளதால் வாயுப் பரிமாற்றத்திற்கு மிகப் பெரிய சுவாச மேற்பரப்பை உருவாக்குகிறது.',
    },
    examTip: {
      en: 'Look closely at how a grape cluster gives far more surface area than a single smooth hollow balloon of the same outer size!',
      si: 'තනි විශාල මල්ලකට වඩා කුඩා ගර්ත රාශියකින් සැදුණු වාතකෝෂයක පෘෂ්ඨ වර්ගඵලය අතිශයින් වැඩි වේ.',
      ta: 'ஒரே பெரிய பையை விட பல சிறிய சிற்றறைகள் கொண்ட கொத்து பலமடங்கு அதிக மேற்பரப்பைத் தரும்.',
    },
    pinAnchor: [-0.08, -0.32, 0.56],
    zoomDistance: 2.1,
  },
  {
    id: 'alveoli',
    section: 'cluster',
    color: '#e07a6e',
    name: {
      en: 'Alveoli (Cutaway Air Chambers)',
      si: 'ගර්ත',
      ta: 'சிற்றறைகள் (Alveoli)',
    },
    sinhalaTerm: 'ගර්ත',
    subtitle: {
      en: 'Tiny thin-walled air pockets where O₂ & CO₂ exchange',
      si: 'වායු හුවමාරුව සිදුවන කුඩා තුනී බිත්ති සහිත වායු කුටීර',
      ta: 'வாயுப் பரிமாற்றம் நடைபெறும் மெல்லிய சுவர் கொண்ட நுண்ணிய காற்றறைகள்',
    },
    structure: {
      en: 'Individual microscopic air pockets with extremely thin, single-cell-thick moist walls allowing gases to dissolve and diffuse effortlessly.',
      si: 'ඉතා තුනී සහ තෙතමනය සහිත බිත්තිවලින් යුත් කුඩා වායු කුටීර වේ. මිනිසාගේ ශ්වසන පෘෂ්ඨය වන්නේ ගර්ත බිත්තියයි.',
      ta: 'மிக மெல்லிய ஈரப்பதமான சுவர்களைக் கொண்ட தனித்தனி காற்றறைகள். இவற்றின் சுவரே மனிதனின் சுவாச மேற்பரப்பாகும்.',
    },
    gasExchangeRole: {
      en: 'High O₂ concentration inside the alveoli drives O₂ into surrounding blood capillaries by diffusion, while CO₂ and water vapour diffuse from blood into the alveoli.',
      si: 'ගර්ත වාතයේ O₂ සාන්ද්‍රණය වැඩි බැවින් O₂ රුධිර කේශනාලිකා වෙතත්, රුධිරයේ CO₂ හා ජල වාෂ්ප ගර්ත වෙතත් විසරණය වේ.',
      ta: 'சிற்றறைக்குள் O₂ செறிவு அதிகமாக இருப்பதால் O₂ குருதிக்குள் பரவுகிறது; குருதியிலுள்ள CO₂ மற்றும் நீராவி சிற்றறைக்குள் பரவுகின்றன.',
    },
    examTip: {
      en: 'Switch to Section 2 ("Gas Exchange in an Alveolus") at the top to zoom right inside one of these alveoli and watch O₂ & CO₂ diffusing across the wall!',
      si: 'තනි ගර්තයක් ඇතුළත O₂ සහ CO₂ විසරණය සමීපව බැලීමට ඉහළින් "2. ගර්ත හා කේශනාලිකා වායු හුවමාරුව" තෝරන්න!',
      ta: 'ஒற்றை சிற்றறைக்குள் O₂ மற்றும் CO₂ பரவுவதை அருகில் காண மேலே "2. சிற்றறையில் வாயுப் பரிமாற்றம்" என்பதைத் தேர்ந்தெடுக்கவும்!',
    },
    pinAnchor: [0.34, -0.78, 0.36],
    zoomDistance: 1.75,
  },
  {
    id: 'blood_capillaries',
    section: 'cluster',
    color: '#dc2626',
    name: {
      en: 'Blood Capillary Network',
      si: 'රුධිර කේශනාලිකා ජාලය',
      ta: 'குருதி மயிர்த்துளைக்குழாய் வலைப்பின்னல்',
    },
    sinhalaTerm: 'රුධිර කේශනාලිකා',
    subtitle: {
      en: 'Dense capillary mesh hugging every alveolar sac',
      si: 'ගර්ත මතුපිට තදින් එතී පවතින සියුම් රුධිර නාල දැල',
      ta: 'ஒவ்வொரு சிற்றறைக் கொத்தையும் இறுக்கமாகச் சூழ்ந்துள்ள குருதி வலை',
    },
    structure: {
      en: 'A rich mesh of one-cell-thick blood capillaries wrapping directly over the outer surface of every alveolar sac, carrying deoxygenated blood in and oxygenated blood out.',
      si: 'සෑම ගර්තයක්ම වටා දැලක් මෙන් විහිදුණු ඉතා සියුම් රුධිර කේශනාලිකා ජාලයකි.',
      ta: 'ஒவ்வொரு சிற்றறையின் வெளிப்புறத்தையும் வலைபோல் சூழ்ந்துள்ள ஒற்றைக் கலத் தடிப்பு குருதி மயிர்த்துளைக்குழாய்கள்.',
    },
    gasExchangeRole: {
      en: 'Maintains a steep concentration gradient by continuously carrying O₂-rich blood away to the heart and bringing fresh CO₂-rich blood from the body.',
      si: 'අඛණ්ඩ රුධිර ගලා යාම මගින් O₂ රැගෙන යාමත් CO₂ ගෙන ඒමත් සිදු කරමින් වේගවත් විසරණය පවත්වා ගනී.',
      ta: 'தொடர்ச்சியான குருதி ஓட்டத்தால் O₂-நிறைந்த குருதியை இதயத்திற்கும் CO₂-நிறைந்த குருதியைச் சிற்றறைக்கும் கொண்டுவந்து விரைவான பரவலைப் பேணுகிறது.',
    },
    examTip: {
      en: 'Drag the "Explode Layers" slider in the Tools menu to peel the capillary mesh gently away from the alveolar sac and inspect both layers!',
      si: 'වම්පස මෙවලම් මෙනුවේ "Explode Layers" ඇදීමෙන් රුධිර කේශනාලිකා දැල ගර්ත වලින් වෙන් කර පැහැදිලිව බැලිය හැකිය.',
      ta: 'கருவி மெனுவில் உள்ள "Explode Layers" சறுக்கியை இழுத்து குருதி வலைப்பின்னலைச் சிற்றறையிலிருந்து பிரித்துப் பார்க்கலாம்.',
    },
    pinAnchor: [-0.62, 0.25, 0.44],
    zoomDistance: 1.95,
  },

  // ================= SECTION 2: SINGLE ALVEOLUS GAS EXCHANGE PARTS =================
  {
    id: 'alveolar_wall',
    section: 'exchange',
    color: '#e57c8a',
    name: {
      en: 'Alveolar Wall (Respiratory Surface)',
      si: 'ගර්ත බිත්තිය (ශ්වසන පෘෂ්ඨය)',
      ta: 'சிற்றறைச் சுவர் (சுவாச மேற்பரப்பு)',
    },
    sinhalaTerm: 'ගර්ත බිත්තිය — ශ්වසන පෘෂ්ඨය',
    subtitle: {
      en: 'Single-cell-thick moist wall where diffusion happens',
      si: 'බාහිර පරිසරය හා රුධිරය අතර වායු හුවමාරු වන ස්ථානය',
      ta: 'வெளிச்சூழலுக்கும் குருதிக்கும் இடையே வாயுப் பரிமாற்றம் நிகழும் மெல்லிய சுவர்',
    },
    structure: {
      en: 'An ultra-thin, single-cell-thick epithelial membrane coated internally with a microscopic moisture film (water vapour layer).',
      si: 'තනි සෛල ස්තරයකින් යුත් ඉතා තුනී, තෙතමනය සහිත බිත්තියකි. මිනිසාගේ ශ්වසන පෘෂ්ඨය මෙයයි.',
      ta: 'ஒற்றைக் கலத் தடிப்புள்ள, உட்புறம் ஈரப்பதப் படலத்தால் மூடப்பட்ட மிக மெல்லிய சவ்வு. இதுவே மனிதனின் சுவாச மேற்பரப்பு.',
    },
    gasExchangeRole: {
      en: 'Serves as the human Respiratory Surface (ශ්වසන පෘෂ්ඨය). Gases dissolve in the moisture film and diffuse rapidly across the minimal 2-cell barrier (alveolar wall + capillary wall).',
      si: 'ගර්ත බිත්තියේ ඇති තෙතමනයේ වායූන් දිය වී, ඉතා කෙටි දුරක් හරහා වේගයෙන් විසරණය වීමට ඉඩ සලසයි.',
      ta: 'ஈரப்பதப் படலத்தில் வாயுக்கள் கரைந்து மிகக் குறைந்த தூரத்தை விரைவாகப் பரவல் மூலம் கடக்க உதவுகிறது.',
    },
    examTip: {
      en: 'O/L Definition to Memorize: The site where gas exchange takes place between the external environment and blood is the RESPIRATORY SURFACE — in humans, the ALVEOLAR WALL (ගර්ත බිත්තිය).',
      si: 'O/L අනිවාර්ය නිර්වචනය: බාහිර පරිසරය හා රුධිරය අතර වායු හුවමාරුව සිදුවන ස්ථානය "ශ්වසන පෘෂ්ඨය" නම් වේ. මිනිසාගේ ශ්වසන පෘෂ්ඨය වනුයේ ගර්ත බිත්තියයි!',
      ta: 'O/L முக்கிய வரையறை: வெளிச்சூழலுக்கும் குருதிக்கும் இடையே வாயுப் பரிமாற்றம் நிகழும் இடம் சுவாச மேற்பரப்பு எனப்படும் — மனிதனில் இது சிற்றறைச் சுவராகும்!',
    },
    pinAnchor: [0.36, 0.34, 0.25],
    zoomDistance: 2.0,
  },
  {
    id: 'capillary_wall',
    section: 'exchange',
    color: '#c084fc',
    name: {
      en: 'Blood Capillary & Red Blood Cells',
      si: 'රුධිර කේශනාලිකාව සහ රුධිර ධාරාව',
      ta: 'குருதி மயிர்த்துளைக்குழாய் & செங்குருதிக்கலங்கள்',
    },
    sinhalaTerm: 'රුධිර කේශනාලිකාව (රුධිර ධාරාව)',
    subtitle: {
      en: 'Deoxygenated blood enters blue-purple → exits bright red',
      si: 'ඔක්සිජන් අඩු රුධිරය ඇතුළු වී O₂ ලබාගෙන දීප්තිමත් රතු වේ',
      ta: 'ஒட்சிசன் குறைந்த குருதி நுழைந்து O₂ பெற்று சிவப்பாக வெளியேறும்',
    },
    structure: {
      en: 'A microscopic single-cell-thick blood capillary so narrow that biconcave Red Blood Cells (RBCs) squeeze through single-file right next to the alveolar wall.',
      si: 'රතු රුධිරාණු එක පෙළට ගමන් කරන තරම් සියුම්, තනි සෛල ස්තර බිත්තියකින් යුත් රුධිර කේශනාලිකාවයි.',
      ta: 'செங்குருதிக்கலங்கள் ஒற்றை வரிசையில் செல்லும் அளவிற்கு நுண்ணிய ஒற்றைக் கலத் தடிப்பு குருதி மயிர்த்துளைக்குழாய்.',
    },
    gasExchangeRole: {
      en: 'Haemoglobin inside Red Blood Cells binds diffusing O₂ (turning dark blue-purple venous blood into bright crimson oxygenated blood) while plasma releases CO₂.',
      si: 'රතු රුධිරාණුවල ඇති හිමොග්ලොබින් විසරණය වන O₂ සමඟ බැඳී ඔක්සිජන්කෘත රුධිරය බවට පත්වන අතර CO₂ ගර්තයට මුදා හරී.',
      ta: 'செங்குருதிக்கலங்களில் உள்ள ஹீமோகுளோபின் பரவி வரும் O₂-ஐப் பிணைத்து குருதியை ஒட்சிசனேற்றம் செய்கிறது; CO₂ சிற்றறைக்கு விடுவிக்கப்படுகிறது.',
    },
    examTip: {
      en: 'Notice in the 3D live view how the flowing Red Blood Cells literally change color from purple-blue (left) to bright crimson-red (right) as they pick up O₂!',
      si: 'සජීවී 3D දසුනේදී රතු රුධිරාණු වම්පසින් නිල්-දම් පැහැයෙන් ඇතුළු වී O₂ ලබාගත් පසු දකුණුපසින් දීප්තිමත් රතු පැහැයෙන් පිටවන ආකාරය බලන්න!',
      ta: 'நேரடி 3D காட்சியில் செங்குருதிக்கலங்கள் இடமிருந்து ஊதா-நீலமாக நுழைந்து O₂ பெற்றதும் வலதுபுறம் பிரகாசமான சிவப்பாக மாறுவதைப் பாருங்கள்!',
    },
    pinAnchor: [-0.88, -0.35, 0.2],
    zoomDistance: 2.15,
  },
  {
    id: 'o2_diffusion',
    section: 'exchange',
    color: '#ef4444',
    name: {
      en: 'Oxygen (O₂) Diffusion Into Blood',
      si: 'ඔක්සිජන් (O₂) රුධිරය වෙත විසරණය වීම',
      ta: 'ஒட்சிசன் (O₂) குருதிக்குள் பரவுதல்',
    },
    sinhalaTerm: 'O₂ රුධිරය වෙත විසරණය වීම',
    subtitle: {
      en: 'High O₂ in Alveolus → Low O₂ in Capillary Blood',
      si: 'ගර්තයේ වැඩි O₂ සාන්ද්‍රණය → රුධිරයේ අඩු O₂ සාන්ද්‍රණය',
      ta: 'சிற்றறையில் அதிக O₂ செறிவு → குருதியில் குறைந்த O₂ செறிவு',
    },
    structure: {
      en: 'Freshly inhaled alveolar air has a much higher concentration of Oxygen (O₂) than the deoxygenated capillary blood arriving from body tissues.',
      si: 'ගර්තික වාතයේ ඇති ඔක්සිජන් (O₂) සාන්ද්‍රණය, ගර්ත වටා ඇති කේශනාලිකා රුධිරයේ O₂ සාන්ද්‍රණයට වඩා වැඩිය.',
      ta: 'உட்சுவாசிக்கப்பட்ட சிற்றறைக் காற்றில் O₂ செறிவு, குருதி மயிர்த்துளைக்குழாய் குருதியை விட மிகவும் அதிகமாகும்.',
    },
    gasExchangeRole: {
      en: 'Because of this concentration gradient, O₂ passively diffuses from the alveolar cavity across the thin moist alveolar wall straight into the capillary blood.',
      si: 'එම සාන්ද්‍රණ අනුක්‍රමණය නිසා O₂ වායුව ගර්ත තුළ සිට ගර්ත බිත්තිය හරහා රුධිර කේශනාලිකා තුළට විසරණය වේ.',
      ta: 'இச்செறிவு வேறுபாடு காரணமாக O₂ வாயு சிற்றறையிலிருந்து மெல்லிய சுவர் வழியே குருதிக்குள் பரவுகிறது.',
    },
    examTip: {
      en: 'Key O/L Mechanism Word: Gas exchange occurs strictly by DIFFUSION (විසරණය) — movement from higher concentration to lower concentration with no energy needed!',
      si: 'O/L විභාගයේ අනිවාර්ය වචනය: ගර්ත බිත්තිය හරහා වායු හුවමාරුව සිදුවන ක්‍රියාවලිය "විසරණය" (Diffusion) වේ!',
      ta: 'O/L முக்கியச் சொல்: சிற்றறைச் சுவர் வழியே வாயுப் பரிமாற்றம் "பரவல்" (Diffusion) முறையிலேயே நடைபெறுகிறது!',
    },
    pinAnchor: [-0.14, -0.34, 0.25],
    zoomDistance: 1.9,
  },
  {
    id: 'co2_diffusion',
    section: 'exchange',
    color: '#3b82f6',
    name: {
      en: 'CO₂ & Water Vapour Diffusion Out',
      si: 'CO₂ හා ජල වාෂ්ප රුධිරයෙන් පිටතට විසරණය',
      ta: 'CO₂ & நீராவி குருதியிலிருந்து வெளியே பரவுதல்',
    },
    sinhalaTerm: 'CO₂ හා ජල වාෂ්ප විසරණය වීම',
    subtitle: {
      en: 'High CO₂ & Water Vapour in Blood → Out in Exhaled Air',
      si: 'රුධිරයේ වැඩි CO₂ හා ජල වාෂ්ප → ගර්තයට විසරණය වී ප්‍රශ්වාස වේ',
      ta: 'குருதியில் அதிக CO₂ & நீராவி → சிற்றறைக்குப் பரவி வெளிச்சுவாசத்தில் வெளியேறும்',
    },
    structure: {
      en: 'Blood returning from respiring body cells carries a higher concentration of Carbon Dioxide (CO₂) and moisture (water vapour) than alveolar air.',
      si: 'රුධිර කේශනාලිකා තුළ ඇති කාබන් ඩයොක්සයිඩ් (CO₂) සහ ජල වාෂ්ප සාන්ද්‍රණය ගර්තික වාතයේ සාන්ද්‍රණයට වඩා වැඩිය.',
      ta: 'உடல் கலங்களிலிருந்து திரும்பும் குருதியில் CO₂ மற்றும் நீராவி செறிவு சிற்றறைக் காற்றை விட அதிகமாகும்.',
    },
    gasExchangeRole: {
      en: 'CO₂ and water vapour diffuse from the capillary blood into the alveolus and are expelled out of the lungs with exhaled air.',
      si: 'එම නිසා රුධිර කේශනාලිකාවල සිට ගර්ත තුළට CO₂ හා ජල වාෂ්ප විසරණය වී ප්‍රශ්වාස වාතය සමඟ බැහැර කෙරේ.',
      ta: 'எனவே CO₂ மற்றும் நீராவி குருதியிலிருந்து சிற்றறைக்குள் பரவி வெளிச்சுவாசக் காற்றுடன் உடலிலிருந்து வெளியேற்றப்படுகின்றன.',
    },
    examTip: {
      en: 'Don’t forget WATER VAPOUR (ජල වාෂ්ප)! That’s why breathing onto a cool mirror forms mist — exhaled air contains both CO₂ and water vapour diffused from the alveoli.',
      si: 'O/L විභාගයේදී CO₂ සමඟම "ජල වාෂ්ප" ද සඳහන් කිරීමට මතක තබා ගන්න! කැඩපතකට ප්‍රශ්වාස කළ විට පිනි බැඳෙන්නේ එම ජල වාෂ්ප නිසාය.',
      ta: 'தேர்வில் CO₂ உடன் நீராவியையும் (Water vapour) குறிப்பிட மறக்காதீர்கள்! கண்ணாடியில் மூச்சு விடும்போது பனி படிவது இதனால்தான்.',
    },
    pinAnchor: [0.34, -0.18, 0.25],
    zoomDistance: 1.9,
  },
];

export const ALVEOLI_EXPLANATION = {
  buttonLabel: {
    en: 'Lesson Explanation',
    si: 'පාඩම් විස්තරය',
    ta: 'பாட விளக்கம்',
  },
  title: {
    en: 'Gas Exchange in Alveoli — O/L Complete Notes',
    si: 'ගර්ත තුළ සිදුවන වායු හුවමාරුව — සම්පූර්ණ විස්තරය',
    ta: 'சிற்றறைகளில் வாயுப் பரிமாற்றம் — முழு விளக்கம்',
  },
  pathway: {
    en: 'Inhaled air travels from the nasal cavity through the trachea, bronchi, and bronchioles, finally reaching millions of tiny air sacs called alveoli at the tips of bronchioles.',
    si: 'නාස් කුහරයේ සිට ශ්වාසනාලය, ශ්වාසනාලිකා හා අනු ශ්වාසනාලිකා හරහා ගමන් කරන වාතය අවසානයේ අනු ශ්වාසනාලිකා කෙළවර පිහිටි ගර්තවලට ඇතුළු වේ.',
    ta: 'மூச்சுக்காற்று நாசிக்குழியிலிருந்து மூச்சுக்குழல், கிளை மூச்சுக்குழல், சிறு மூச்சுக்குழல் வழியே சென்று இறுதியாகச் சிற்றறைகளை அடைகிறது.',
  },
  o2Rule: {
    en: 'Oxygen (O₂) concentration in alveolar air is HIGHER than in the surrounding capillary blood → O₂ diffuses from alveoli INTO the blood capillaries.',
    si: 'ගර්තික වාතයේ ඔක්සිජන් (O₂) සාන්ද්‍රණය ගර්ත වටා පිහිටි කේශනාලිකා රුධිරයේ O₂ සාන්ද්‍රණයට වඩා වැඩි බැවින් ගර්තවල සිට රුධිර කේශනාලිකා තුළට O₂ විසරණය වේ.',
    ta: 'சிற்றறைக் காற்றில் O₂ செறிவு குருதியை விட அதிகமாக இருப்பதால், O₂ சிற்றறைகளிலிருந்து குருதி மயிர்த்துளைக்குழாய்களுக்குள் பரவுகிறது.',
  },
  co2Rule: {
    en: 'Carbon dioxide (CO₂) and water vapour concentration in capillary blood is HIGHER than in alveolar air → CO₂ and water vapour diffuse from blood capillaries INTO the alveoli and are expelled during exhalation.',
    si: 'රුධිර කේශනාලිකා තුළ CO₂ හා ජල වාෂ්ප සාන්ද්‍රණය ගර්තික වාතයට වඩා වැඩි බැවින් රුධිර කේශනාලිකාවල සිට ගර්ත තුළට CO₂ හා ජල වාෂ්ප විසරණය වී ප්‍රශ්වාස වාතය සමඟ බැහැර කෙරේ.',
    ta: 'குருதியில் CO₂ மற்றும் நீராவி செறிவு அதிகமாக இருப்பதால், அவை குருதியிலிருந்து சிற்றறைக்குள் பரவி வெளிச்சுவாசத்துடன் வெளியேறுகின்றன.',
  },
  respiratorySurface: {
    en: 'The site where gas exchange occurs between the external environment and blood is called the RESPIRATORY SURFACE (ශ්වසන පෘෂ්ඨය). In humans, this is the thin, moist ALVEOLAR WALL (ගර්ත බිත්තිය), and exchange takes place by DIFFUSION (විසරණය).',
    si: 'බාහිර පරිසරය හා රුධිරය අතර වායු හුවමාරුව සිදුවන ස්ථානය "ශ්වසන පෘෂ්ඨය" ලෙස හැඳින්වේ. මිනිසාගේ ශ්වසන පෘෂ්ඨය වනුයේ ගර්ත බිත්තියයි. ගර්ත බිත්තිය හරහා වායු හුවමාරුව සිදුවන්නේ විසරණය මගිනි.',
    ta: 'வெளிச்சூழலுக்கும் குருதிக்கும் இடையே வாயுப் பரிமாற்றம் நிகழும் இடம் சுவாச மேற்பரப்பு எனப்படும். மனிதனின் சுவாச மேற்பரப்பு சிற்றறைச் சுவராகும்; இங்கு பரவல் மூலம் வாயுப் பரிமாற்றம் நிகழ்கிறது.',
  },
  adaptations: [
    {
      en: 'Extremely large total surface area (millions of grape-like alveoli).',
      si: 'ගර්ත මිලියන ගණනක් පිහිටීම නිසා විශාල පෘෂ්ඨ වර්ගඵලයක් තිබීම.',
      ta: 'கோடிக்கணக்கான சிற்றறைகள் உள்ளதால் மிகப் பெரிய மேற்பரப்பு.',
    },
    {
      en: 'Ultra-thin single-cell-thick walls for minimal diffusion distance.',
      si: 'ගර්ත බිත්ති සහ කේශනාලිකා බිත්ති ඉතා තුනී වීම.',
      ta: 'விரைவான பரவலுக்கு மிக மெல்லிய ஒற்றைக் கலச் சுவர்கள்.',
    },
    {
      en: 'Moist inner lining so O₂ and CO₂ dissolve easily before diffusing.',
      si: 'වායූන් දියවීමට හැකි වන සේ අභ්‍යන්තර බිත්තිය තෙතමනයෙන් යුක්ත වීම.',
      ta: 'வாயுக்கள் கரைவதற்கு ஈரப்பதமான உட்புறப் படலம்.',
    },
    {
      en: 'Dense blood capillary network maintaining steep concentration gradients.',
      si: 'ගර්ත වටා මනා රුධිර කේශනාලිකා සැපයුමක් තිබීම.',
      ta: 'அடர்த்தியான குருதி மயிர்த்துளைக்குழாய் வலைப்பின்னல்.',
    },
  ] as LocalizedText[],
};

export function getAlveoliPartById(id: string | null): AlveoliPartInfo | null {
  if (!id) return null;
  return ALVEOLI_PARTS.find((p) => p.id === id) ?? null;
}

export function getAlveoliPartsBySection(section: AlveoliSectionId): AlveoliPartInfo[] {
  return ALVEOLI_PARTS.filter((p) => p.section === section);
}
