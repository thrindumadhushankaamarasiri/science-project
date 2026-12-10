import type { OrganInfo } from './digestiveData';

/**
 * Human Excretory (Urinary) System — NIE Grade 11 Figure 6.12
 * "මිනිසාගේ මූත්‍ර වාහිනී පද්ධතිය"
 *
 * Positions are in the exported `urinary_system.glb` scene space (Y-up, +Z = anterior/front,
 * patient's RIGHT = viewer's LEFT = -X). Pin offsets were computed from real mesh vertices.
 */

const KIDNEY_COLOR = '#a33a2f';

export const URINARY_ORGANS: OrganInfo[] = [
  {
    id: 'right_kidney',
    system: 'urinary',
    color: KIDNEY_COLOR,
    explodeOffset: [-0.7, 0.2, 0.1],
    pullOffset: [-0.3, 0.0, 0.55],
    pinOffset: [-0.05, 0.1, 0.11],
    calloutSide: 'left',
    cameraOffset: [-0.12, 0.08, 1.25],
    posteriorCameraOffset: [0.12, 0.08, -1.25],
    revealGhostOrgans: ['renal_arteries', 'renal_veins'],
    name: {
      en: 'Right Kidney',
      si: 'දකුණු වෘක්කය',
      ta: 'வலது சிறுநீரகம்',
    },
    subtitle: {
      en: 'Main Organ of Nitrogenous Excretion',
      si: 'නයිට්‍රජනීය බහිස්ස්‍රාවයේ ප්‍රධාන ඉන්ද්‍රියය',
      ta: 'நைதரசன் கழிவு வெளியேற்றத்தின் முதன்மை உறுப்பு',
    },
    definition: {
      en: 'One of a pair of bean-shaped organs lying against the back wall of the abdomen on either side of the backbone, partly protected by the lower ribs. Each kidney contains about one million tiny filtering units called nephrons that clean the blood and form urine.',
      si: 'කොඳු නාරටියේ දෙපස, උදර කුහරයේ පිටුපස බිත්තිය ආසන්නයේ පිහිටි බෝංචි හැඩැති අවයව යුගලයකින් එකකි. එක් වෘක්කයක රුධිරය පෙරා මූත්‍ර සාදන නෙෆ්‍රෝන නම් ක්ෂුද්‍ර ඒකක මිලියනයක් පමණ ඇත.',
      ta: 'முதுகெலும்பின் இருபுறமும் வயிற்றறையின் பின் சுவரை அண்டி அமைந்துள்ள அவரை வடிவ உறுப்பு சோடியில் ஒன்று. ஒவ்வொரு சிறுநீரகத்திலும் குருதியை வடிகட்டிச் சிறுநீரை உருவாக்கும் நெப்ரோன்கள் எனப்படும் சுமார் ஒரு மில்லியன் நுண் அலகுகள் உள்ளன.',
    },
    functions: {
      en: [
        'Filters urea (nitrogenous waste), excess water and salts out of the blood to form urine.',
        'Regulates the water and salt balance of the body (osmoregulation).',
        'Helps keep the composition and pH of the blood steady.',
      ],
      si: [
        'රුධිරයෙන් යූරියා (නයිට්‍රජනීය අපද්‍රව්‍ය), අතිරික්ත ජලය සහ ලවණ පෙරා මූත්‍ර සෑදීම.',
        'ශරීරයේ ජල හා ලවණ සමතුලිතතාව පාලනය කිරීම (ආස්‍රැති නියාමනය).',
        'රුධිරයේ සංයුතිය සහ pH අගය ස්ථායීව පවත්වා ගැනීමට උපකාරී වීම.',
      ],
      ta: [
        'குருதியிலிருந்து யூரியா (நைதரசன் கழிவு), மிகையான நீர் மற்றும் உப்புகளை வடிகட்டிச் சிறுநீரை உருவாக்குகிறது.',
        'உடலின் நீர் மற்றும் உப்புச் சமநிலையைப் பேணுகிறது (சவ்வூடு பரவல் ஒழுங்குபடுத்தல்).',
        'குருதியின் இயைபையும் pH ஐயும் நிலையாக வைத்திருக்க உதவுகிறது.',
      ],
    },
    examTips: {
      en: [
        'Textbook statement: the KIDNEY is regarded as the main organ of nitrogenous excretion in humans.',
        'The right kidney sits slightly LOWER than the left because the large liver lies above it.',
        'Flow to remember: aorta → renal artery → kidney (filters) → renal vein → inferior vena cava.',
      ],
      si: [
        'පාඨ ග්‍රන්ථ ප්‍රකාශය: මිනිසාගේ නයිට්‍රජනීය බහිස්ස්‍රාවය සිදුවන ප්‍රධාන ඉන්ද්‍රියය වෘක්කයයි.',
        'දකුණු වෘක්කය ඉහළින් විශාල අක්මාව පිහිටන නිසා වම් වෘක්කයට වඩා තරමක් පහළින් පිහිටයි.',
        'මතක තබා ගන්න: මහා ධමනිය → වෘක්කීය ධමනිය → වෘක්කය (පෙරීම) → වෘක්කීය ශිරාව → අධර මහා ශිරාව.',
      ],
      ta: [
        'பாடநூல் கூற்று: மனிதனில் நைதரசன் கழிவு வெளியேற்றத்தின் முதன்மை உறுப்பாகக் கருதப்படுவது சிறுநீரகமாகும்.',
        'மேலே பெரிய கல்லீரல் இருப்பதால் வலது சிறுநீரகம் இடதை விடச் சற்றுக் கீழே அமைந்துள்ளது.',
        'நினைவில் கொள்க: பெருநாடி → சிறுநீரக நாடி → சிறுநீரகம் (வடிகட்டல்) → சிறுநீரக நாளம் → கீழ்ப் பெருநாளம்.',
      ],
    },
  },
  {
    id: 'left_kidney',
    system: 'urinary',
    color: KIDNEY_COLOR,
    explodeOffset: [0.7, 0.3, 0.1],
    pullOffset: [0.3, 0.0, 0.55],
    pinOffset: [0.05, 0.06, 0.11],
    calloutSide: 'right',
    cameraOffset: [0.12, 0.08, 1.25],
    posteriorCameraOffset: [-0.12, 0.08, -1.25],
    revealGhostOrgans: ['renal_arteries', 'renal_veins'],
    name: {
      en: 'Left Kidney',
      si: 'වම් වෘක්කය',
      ta: 'இடது சிறுநீரகம்',
    },
    subtitle: {
      en: 'Filters Blood & Forms Urine (Nephrons)',
      si: 'රුධිරය පෙරා මූත්‍ර සාදයි (නෙෆ්‍රෝන)',
      ta: 'குருதியை வடிகட்டிச் சிறுநீரை உருவாக்கும் (நெப்ரோன்கள்)',
    },
    definition: {
      en: 'The second of the paired kidneys, lying slightly higher than the right kidney. Blood enters through the renal artery, is filtered by the nephrons (ultrafiltration in the Bowman’s capsule, selective reabsorption in the tubule) and leaves through the renal vein. The urine formed drains into the ureter.',
      si: 'යුගල වෘක්ක දෙකෙන් දෙවැන්න වන අතර දකුණු වෘක්කයට වඩා තරමක් ඉහළින් පිහිටයි. රුධිරය වෘක්කීය ධමනිය හරහා ඇතුළු වී නෙෆ්‍රෝන මගින් පෙරනු ලැබේ (බෝමන් කෝෂයේ අති පෙරීම, නාලිකාවේ වරණීය ප්‍රතිශෝෂණය) සහ වෘක්කීය ශිරාව හරහා පිටවේ. සෑදෙන මූත්‍ර මූත්‍රවාහිනියට ගලා යයි.',
      ta: 'சோடிச் சிறுநீரகங்களில் இரண்டாவது; வலதை விடச் சற்று மேலே அமைந்துள்ளது. குருதி சிறுநீரக நாடி வழியே உள்நுழைந்து நெப்ரோன்களால் வடிகட்டப்படுகிறது (போமனின் கொள்கலத்தில் மீ வடிகட்டல், நுண்குழலில் தெரிவுசெய் மீளுறிஞ்சல்); பின் சிறுநீரக நாளம் வழியே வெளியேறும். உருவான சிறுநீர் சிறுநீர்க் குழாயினுள் செல்கிறது.',
    },
    functions: {
      en: [
        'Ultrafiltration: water, glucose, salts and urea leave the blood at the glomerulus (Bowman’s capsule).',
        'Selective reabsorption: useful substances such as glucose and most water return to the blood from the tubule.',
        'Urine (water + urea + excess salts) drains from the kidney into the ureter.',
      ],
      si: [
        'අති පෙරීම: ග්ලෝමරූලසයේදී (බෝමන් කෝෂය) ජලය, ග්ලූකෝස්, ලවණ සහ යූරියා රුධිරයෙන් ඉවත් වේ.',
        'වරණීය ප්‍රතිශෝෂණය: ග්ලූකෝස් සහ බොහෝ ජලය වැනි ප්‍රයෝජනවත් දෑ නාලිකාවෙන් නැවත රුධිරයට පැමිණේ.',
        'මූත්‍ර (ජලය + යූරියා + අතිරික්ත ලවණ) වෘක්කයෙන් මූත්‍රවාහිනියට ගලා යයි.',
      ],
      ta: [
        'மீ வடிகட்டல்: குளோமருலசில் (போமனின் கொள்கலம்) நீர், குளுக்கோசு, உப்புகள், யூரியா குருதியிலிருந்து வெளியேறுகின்றன.',
        'தெரிவுசெய் மீளுறிஞ்சல்: குளுக்கோசு, பெரும்பாலான நீர் போன்ற பயனுள்ளவை நுண்குழலிலிருந்து மீண்டும் குருதிக்குச் செல்கின்றன.',
        'சிறுநீர் (நீர் + யூரியா + மிகை உப்புகள்) சிறுநீரகத்திலிருந்து சிறுநீர்க் குழாயினுள் வடிகிறது.',
      ],
    },
    examTips: {
      en: [
        'Left kidney is slightly HIGHER than the right kidney.',
        'Urine contains water, urea and salts — normally NO glucose and NO protein (they are reabsorbed / not filtered).',
      ],
      si: [
        'වම් වෘක්කය දකුණු වෘක්කයට වඩා තරමක් ඉහළින් පිහිටයි.',
        'මූත්‍රවල ජලය, යූරියා සහ ලවණ අඩංගු වේ — සාමාන්‍යයෙන් ග්ලූකෝස් හෝ ප්‍රෝටීන් නොමැත.',
      ],
      ta: [
        'இடது சிறுநீரகம் வலதை விடச் சற்று உயரத்தில் உள்ளது.',
        'சிறுநீரில் நீர், யூரியா, உப்புகள் உண்டு — சாதாரணமாகக் குளுக்கோசு, புரதம் இல்லை.',
      ],
    },
  },
  {
    id: 'renal_arteries',
    system: 'urinary',
    color: '#d11f26',
    explodeOffset: [0, 0.5, 0.45],
    pullOffset: [0, 0.0, 0.5],
    pinOffset: [0.081, 0.076, 0.14],
    calloutSide: 'right',
    cameraOffset: [0.0, 0.05, 1.55],
    posteriorCameraOffset: [0.0, 0.05, -1.55],
    revealGhostOrgans: ['aorta', 'renal_veins', 'inferior_vena_cava'],
    name: {
      en: 'Renal Arteries',
      si: 'වෘක්කීය ධමනි',
      ta: 'சிறுநீரக நாடிகள்',
    },
    subtitle: {
      en: 'Blood IN to the Kidneys (rich in urea)',
      si: 'වෘක්කවලට රුධිරය ගෙන එයි (යූරියා බහුල)',
      ta: 'சிறுநீரகங்களுக்குக் குருதியைக் கொண்டு செல்கின்றன (யூரியா மிகுதி)',
    },
    definition: {
      en: 'A pair of short, wide arteries that branch directly from the abdominal aorta and enter the hilum of each kidney, carrying oxygenated blood that is rich in urea to be filtered. About one fifth of the blood pumped by the heart passes through them every minute.',
      si: 'උදර මහා ධමනියෙන් කෙලින්ම බෙදී ගොස් එක් එක් වෘක්කයේ නාභියට ඇතුළු වන කෙටි, පළල් ධමනි යුගලයකි. පෙරීම සඳහා ඔක්සිජන් සහිත, යූරියා බහුල රුධිරය රැගෙන යයි. හෘදයෙන් පොම්ප කරන රුධිරයෙන් පහෙන් එකක් පමණ විනාඩියකට මෙමගින් ගලා යයි.',
      ta: 'வயிற்றுப் பெருநாடியிலிருந்து நேரடியாகக் கிளைத்து ஒவ்வொரு சிறுநீரகத்தின் வாயிலினுள் நுழையும் குறுகிய, அகன்ற நாடிகளின் சோடி. வடிகட்டப்படுவதற்காக ஒட்சிசன் நிறைந்த, யூரியா மிகுந்த குருதியைக் கொண்டு செல்கின்றன. இதயம் செலுத்தும் குருதியில் ஏறத்தாழ ஐந்தில் ஒரு பங்கு ஒவ்வொரு நிமிடமும் இவற்றினூடாகச் செல்கிறது.',
    },
    functions: {
      en: [
        'Deliver blood carrying urea, excess water and salts to the kidneys for filtering.',
        'Supply the kidney tissue itself with oxygen and nutrients.',
        'Branch inside the kidney into tiny capillaries (glomeruli) where ultrafiltration happens.',
      ],
      si: [
        'පෙරීම සඳහා යූරියා, අතිරික්ත ජලය සහ ලවණ රැගත් රුධිරය වෘක්කවලට ගෙන එයි.',
        'වෘක්ක පටකවලටම ඔක්සිජන් සහ පෝෂක සපයයි.',
        'වෘක්කය තුළදී කේශනාලිකා (ග්ලෝමරූලස) බවට බෙදී අති පෙරීම සිදුවීමට ඉඩ සලසයි.',
      ],
      ta: [
        'வடிகட்டலுக்காக யூரியா, மிகை நீர், உப்புகள் கொண்ட குருதியைச் சிறுநீரகங்களுக்குக் கொண்டு செல்கின்றன.',
        'சிறுநீரகத் இழையத்துக்கே ஒட்சிசனையும் போசணையையும் வழங்குகின்றன.',
        'சிறுநீரகத்தினுள் நுண்புழைகளாகக் (குளோமருலசு) கிளைத்து மீ வடிகட்டல் நிகழ வழிசெய்கின்றன.',
      ],
    },
    examTips: {
      en: [
        'Renal ARTERY = blood going IN to the kidney = HIGH urea.',
        'Renal VEIN = blood coming OUT = LOW urea (this is the key comparison in exams).',
      ],
      si: [
        'වෘක්කීය ධමනිය = වෘක්කයට ඇතුළු වන රුධිරය = යූරියා ඉහළයි.',
        'වෘක්කීය ශිරාව = වෘක්කයෙන් පිටවන රුධිරය = යූරියා අඩුයි (විභාගයේ ප්‍රධාන සැසඳීම).',
      ],
      ta: [
        'சிறுநீரக நாடி = சிறுநீரகத்துக்குள் செல்லும் குருதி = யூரியா அதிகம்.',
        'சிறுநீரக நாளம் = வெளியேறும் குருதி = யூரியா குறைவு (தேர்வின் முக்கிய ஒப்பீடு).',
      ],
    },
  },
  {
    id: 'renal_veins',
    system: 'urinary',
    color: '#2447b8',
    explodeOffset: [0, -0.35, 0.55],
    pullOffset: [0, 0.0, 0.5],
    pinOffset: [-0.118, -0.014, 0.14],
    calloutSide: 'left',
    cameraOffset: [0.0, 0.05, 1.55],
    posteriorCameraOffset: [0.0, 0.05, -1.55],
    revealGhostOrgans: ['aorta', 'renal_arteries', 'inferior_vena_cava'],
    name: {
      en: 'Renal Veins',
      si: 'වෘක්කීය ශිරා',
      ta: 'சிறுநீரக நாளங்கள்',
    },
    subtitle: {
      en: 'Blood OUT of the Kidneys (urea removed)',
      si: 'වෘක්කවලින් රුධිරය රැගෙන යයි (යූරියා ඉවත්)',
      ta: 'சிறுநீரகங்களிலிருந்து குருதியை வெளியே கொண்டு செல்கின்றன (யூரியா அகற்றப்பட்டது)',
    },
    definition: {
      en: 'A pair of veins that leave the hilum of each kidney and drain cleaned (filtered) blood into the inferior vena cava, which returns it to the heart. The left renal vein is longer because it must cross in front of the aorta.',
      si: 'එක් එක් වෘක්කයේ නාභියෙන් පිටතට පැමිණ, පෙරූ (පිරිසිදු) රුධිරය අධර මහා ශිරාවට රැගෙන යන ශිරා යුගලයකි. අධර මහා ශිරාව මගින් එය හෘදයට ගෙන යයි. මහා ධමනියට ඉදිරියෙන් ගමන් කළ යුතු නිසා වම් වෘක්කීය ශිරාව දිගයි.',
      ta: 'ஒவ்வொரு சிறுநீரகத்தின் வாயிலிலிருந்தும் வெளிவந்து, வடிகட்டிச் சுத்திகரிக்கப்பட்ட குருதியைக் கீழ்ப் பெருநாளத்துக்குள் செலுத்தும் நாளங்களின் சோடி; அதன் மூலம் குருதி இதயத்துக்குத் திரும்புகிறது. பெருநாடிக்கு முன்புறமாகக் கடக்க வேண்டியதால் இடது சிறுநீரக நாளம் நீளமானது.',
    },
    functions: {
      en: [
        'Carry filtered blood — with much less urea — away from the kidneys.',
        'Empty into the inferior vena cava, returning blood to the right atrium of the heart.',
        'Blood in the renal vein also has less oxygen and adjusted water/salt content.',
      ],
      si: [
        'යූරියා බොහෝ සෙයින් අඩු පෙරූ රුධිරය වෘක්කවලින් පිටතට ගෙන යයි.',
        'අධර මහා ශිරාවට හිස් වී රුධිරය හෘදයේ දකුණු ඇතුළු කුටීරයට ගෙන යයි.',
        'වෘක්කීය ශිරාවේ රුධිරයේ ඔක්සිජන් අඩු වන අතර ජල/ලවණ ප්‍රමාණය සකස් වී ඇත.',
      ],
      ta: [
        'யூரியா மிகவும் குறைந்த வடிகட்டிய குருதியைச் சிறுநீரகங்களிலிருந்து வெளியே கொண்டு செல்கின்றன.',
        'கீழ்ப் பெருநாளத்தினுள் வடிந்து, குருதியை இதயத்தின் வலது மேலறைக்குத் திருப்புகின்றன.',
        'சிறுநீரக நாளக் குருதியில் ஒட்சிசன் குறைவு; நீர்/உப்பு அளவும் சீர்செய்யப்பட்டிருக்கும்.',
      ],
    },
    examTips: {
      en: [
        'Compare renal artery and renal vein: the vein has LESS urea (and less excess water/salts).',
        'Fig 6.12: the blue vessels are veins (renal vein + inferior vena cava).',
      ],
      si: [
        'වෘක්කීය ධමනිය සහ ශිරාව සසඳන්න: ශිරාවේ යූරියා (සහ අතිරික්ත ජලය/ලවණ) අඩුයි.',
        '6.12 රූපය: නිල් පැහැති නාල ශිරා වේ (වෘක්කීය ශිරාව + අධර මහා ශිරාව).',
      ],
      ta: [
        'சிறுநீரக நாடியையும் நாளத்தையும் ஒப்பிடுக: நாளத்தில் யூரியா (மிகை நீர்/உப்பும்) குறைவு.',
        'படம் 6.12: நீல நிறக் குழாய்கள் நாளங்கள் (சிறுநீரக நாளம் + கீழ்ப் பெருநாளம்).',
      ],
    },
  },
  {
    id: 'aorta',
    system: 'urinary',
    color: '#c4161c',
    explodeOffset: [0.55, 0.15, 0.25],
    pullOffset: [0.25, 0.0, 0.5],
    pinOffset: [0.051, 0.372, 0.09],
    calloutSide: 'right',
    cameraOffset: [0.0, 0.1, 2.1],
    posteriorCameraOffset: [0.0, 0.1, -2.1],
    revealGhostOrgans: ['inferior_vena_cava', 'renal_arteries', 'renal_veins'],
    name: {
      en: 'Aorta (Abdominal Aorta)',
      si: 'මහා ධමනිය (උදර කොටස)',
      ta: 'பெருநாடி (வயிற்றுப் பகுதி)',
    },
    subtitle: {
      en: 'Largest Artery — Gives Off the Renal Arteries',
      si: 'විශාලතම ධමනිය — වෘක්කීය ධමනි බෙදා හරියි',
      ta: 'மிகப் பெரிய நாடி — சிறுநீரக நாடிகளைக் கிளைக்கிறது',
    },
    definition: {
      en: 'The largest artery of the body. It carries oxygenated blood from the left ventricle of the heart down in front of the backbone. In the abdomen it gives off the two renal arteries and finally divides into two common iliac arteries that supply the pelvis and legs.',
      si: 'ශරීරයේ විශාලතම ධමනියයි. හෘදයේ වම් කශේරුකාවෙන් ඔක්සිජන් සහිත රුධිරය කොඳු නාරටියට ඉදිරියෙන් පහළට රැගෙන යයි. උදරයේදී වෘක්කීය ධමනි දෙක බෙදා හරින අතර අවසානයේ ශ්‍රෝණිය සහ පාද වෙත රුධිරය සපයන පොදු ඉලියැක් ධමනි දෙකකට බෙදෙයි.',
      ta: 'உடலின் மிகப் பெரிய நாடி. இதயத்தின் இடது இதயக்கீழறையிலிருந்து ஒட்சிசன் நிறைந்த குருதியை முதுகெலும்புக்கு முன்புறமாகக் கீழ்நோக்கிக் கொண்டு செல்கிறது. வயிற்றில் இரு சிறுநீரக நாடிகளைக் கிளைத்து, இறுதியில் இடுப்பு, கால்களுக்குக் குருதி வழங்கும் இரு பொது இலியாக் நாடிகளாகப் பிரிகிறது.',
    },
    functions: {
      en: [
        'Distributes oxygenated blood from the heart to the abdominal organs and legs.',
        'Supplies the kidneys through the renal arteries (high-pressure blood needed for filtering).',
        'Splits into the two common iliac arteries at its lower end.',
      ],
      si: [
        'හෘදයෙන් ඔක්සිජන් සහිත රුධිරය උදර ඉන්ද්‍රිය සහ පාද වෙත බෙදා හරියි.',
        'වෘක්කීය ධමනි හරහා වෘක්කවලට රුධිරය සපයයි (පෙරීමට අවශ්‍ය අධි පීඩන රුධිරය).',
        'පහළ කෙළවරේදී පොදු ඉලියැක් ධමනි දෙකකට බෙදේ.',
      ],
      ta: [
        'இதயத்திலிருந்து ஒட்சிசன் நிறைந்த குருதியை வயிற்று உறுப்புகள், கால்களுக்கு விநியோகிக்கிறது.',
        'சிறுநீரக நாடிகள் வழியே சிறுநீரகங்களுக்குக் குருதி வழங்குகிறது (வடிகட்டலுக்குத் தேவையான உயர் அழுத்தக் குருதி).',
        'கீழ் முனையில் இரு பொது இலியாக் நாடிகளாகப் பிரிகிறது.',
      ],
    },
    examTips: {
      en: [
        'Aorta = the main ARTERY (red in Fig 6.12). The renal arteries branch from it.',
        'It lies slightly to the LEFT of the midline, beside the inferior vena cava.',
      ],
      si: [
        'මහා ධමනිය = ප්‍රධාන ධමනිය (6.12 රූපයේ රතු). වෘක්කීය ධමනි එයින් බෙදේ.',
        'එය මධ්‍ය රේඛාවට තරමක් වම් පසින්, අධර මහා ශිරාව අසල පිහිටයි.',
      ],
      ta: [
        'பெருநாடி = பிரதான நாடி (படம் 6.12 இல் சிவப்பு). சிறுநீரக நாடிகள் இதிலிருந்து கிளைக்கின்றன.',
        'இது நடுக்கோட்டிற்குச் சற்று இடப்புறமாக, கீழ்ப் பெருநாளத்தின் அருகில் அமைந்துள்ளது.',
      ],
    },
  },
  {
    id: 'inferior_vena_cava',
    system: 'urinary',
    color: '#1f3f9e',
    explodeOffset: [-0.55, 0.15, 0.25],
    pullOffset: [-0.25, 0.0, 0.5],
    pinOffset: [-0.06, 0.342, 0.1],
    calloutSide: 'left',
    cameraOffset: [0.0, 0.1, 1.95],
    posteriorCameraOffset: [0.0, 0.1, -1.95],
    revealGhostOrgans: ['aorta', 'renal_arteries', 'renal_veins'],
    name: {
      en: 'Inferior Vena Cava',
      si: 'අධර මහා ශිරාව',
      ta: 'கீழ்ப் பெருநாளம்',
    },
    subtitle: {
      en: 'Largest Vein — Returns Blood to the Heart',
      si: 'විශාලතම ශිරාව — රුධිරය හෘදයට ගෙන යයි',
      ta: 'மிகப் பெரிய நாளம் — குருதியை இதயத்துக்குத் திருப்புகிறது',
    },
    definition: {
      en: 'The large vein that runs up the right side of the aorta. It collects blood from the legs, pelvis and abdomen — including the renal veins — and returns it to the right atrium of the heart.',
      si: 'මහා ධමනියේ දකුණු පස දිගේ ඉහළට ගමන් කරන විශාල ශිරාවයි. පාද, ශ්‍රෝණිය සහ උදරයෙන් (වෘක්කීය ශිරා ඇතුළුව) රුධිරය රැස් කර හෘදයේ දකුණු ඇතුළු කුටීරයට ගෙන යයි.',
      ta: 'பெருநாடியின் வலப்புறமாக மேல்நோக்கிச் செல்லும் பெரிய நாளம். கால்கள், இடுப்பு, வயிற்றுப் பகுதிகளிலிருந்து (சிறுநீரக நாளங்கள் உட்பட) குருதியைச் சேகரித்து இதயத்தின் வலது மேலறைக்குக் கொண்டு செல்கிறது.',
    },
    functions: {
      en: [
        'Collects blood from the lower body and carries it back to the heart.',
        'Receives the left and right renal veins carrying filtered blood from the kidneys.',
        'Blood inside carries less oxygen (deoxygenated) and flows upward.',
      ],
      si: [
        'සිරුරේ පහළ කොටසින් රුධිරය රැස් කර හෘදයට ආපසු ගෙන යයි.',
        'වෘක්කවලින් පෙරූ රුධිරය රැගෙන එන වම් හා දකුණු වෘක්කීය ශිරා ලබා ගනී.',
        'ඇතුළත රුධිරයේ ඔක්සිජන් අඩු වන අතර ඉහළට ගලා යයි.',
      ],
      ta: [
        'உடலின் கீழ்ப் பகுதியிலிருந்து குருதியைச் சேகரித்து இதயத்துக்குத் திருப்புகிறது.',
        'சிறுநீரகங்களிலிருந்து வடிகட்டிய குருதியைக் கொண்டுவரும் இடது, வலது சிறுநீரக நாளங்களை ஏற்கிறது.',
        'உள்ளே இருக்கும் குருதியில் ஒட்சிசன் குறைவு; மேல்நோக்கிப் பாய்கிறது.',
      ],
    },
    examTips: {
      en: [
        'Inferior vena cava = main VEIN (blue). It lies on the RIGHT of the aorta.',
        'Direction of blood in Fig 6.12: aorta flows DOWN, inferior vena cava flows UP.',
      ],
      si: [
        'අධර මහා ශිරාව = ප්‍රධාන ශිරාව (නිල්). එය මහා ධමනියේ දකුණු පසින් පිහිටයි.',
        '6.12 රූපයේ රුධිර ගමන: මහා ධමනිය පහළට, අධර මහා ශිරාව ඉහළට ගලයි.',
      ],
      ta: [
        'கீழ்ப் பெருநாளம் = பிரதான நாளம் (நீலம்). இது பெருநாடியின் வலப்புறம் உள்ளது.',
        'படம் 6.12 இல் குருதி ஓட்டம்: பெருநாடி கீழ்நோக்கி, கீழ்ப் பெருநாளம் மேல்நோக்கி.',
      ],
    },
  },
  {
    id: 'ureters',
    system: 'urinary',
    color: '#e7b94a',
    explodeOffset: [0, -0.12, 0.55],
    pullOffset: [0, 0.0, 0.5],
    pinOffset: [0.159, -0.078, 0.15],
    calloutSide: 'right',
    cameraOffset: [0.0, 0.05, 2.2],
    posteriorCameraOffset: [0.0, 0.05, -2.2],
    revealGhostOrgans: ['aorta', 'inferior_vena_cava', 'renal_arteries', 'renal_veins'],
    name: {
      en: 'Ureters',
      si: 'මූත්‍රවාහිනී',
      ta: 'சிறுநீர்க் குழாய்கள் (யூரேட்டர்கள்)',
    },
    subtitle: {
      en: 'Carry Urine from Kidneys to the Bladder',
      si: 'වෘක්කවලින් මූත්‍රාශයට මූත්‍ර ගෙන යයි',
      ta: 'சிறுநீரகங்களிலிருந்து சிறுநீர்ப்பைக்குச் சிறுநீரைக் கொண்டு செல்கின்றன',
    },
    definition: {
      en: 'A pair of narrow muscular tubes, each about 25 cm long, that connect the renal pelvis of each kidney to the urinary bladder. Waves of muscle contraction (peristalsis) push the urine down.',
      si: 'එක් එක් වෘක්කයේ වෘක්කීය කලාපය (renal pelvis) මූත්‍රාශයට සම්බන්ධ කරන, ආසන්න වශයෙන් සෙ.මී. 25ක් දිග, පේශීමය සිහින් නල යුගලයකි. පේශි සංකෝචන තරංග (ක්‍රමාකුංචනය) මගින් මූත්‍ර පහළට තල්ලු කරයි.',
      ta: 'ஒவ்வொரு சிறுநீரகத்தின் சிறுநீரகக் கலத்தையும் (renal pelvis) சிறுநீர்ப்பையுடன் இணைக்கும், ஏறத்தாழ 25 cm நீளமுள்ள குறுகிய தசைக் குழாய்களின் சோடி. தசைச் சுருக்க அலைகள் (அலையியக்கம்) சிறுநீரைக் கீழ்நோக்கித் தள்ளுகின்றன.',
    },
    functions: {
      en: [
        'Transport urine from each kidney down to the urinary bladder.',
        'Move urine by peristalsis (rhythmic muscle waves), not by gravity alone.',
        'Enter the bladder at a slant so urine cannot flow back up to the kidneys.',
      ],
      si: [
        'එක් එක් වෘක්කයෙන් මූත්‍රාශය දක්වා මූත්‍ර ප්‍රවාහනය කරයි.',
        'ගුරුත්වයෙන් පමණක් නොව ක්‍රමාකුංචනයෙන් (රිද්මයානුකූල පේශි තරංග) මූත්‍ර ගෙන යයි.',
        'මූත්‍ර නැවත වෘක්කවලට ගලා නොයන පරිදි ඇල ලෙස මූත්‍රාශයට විවෘත වේ.',
      ],
      ta: [
        'ஒவ்வொரு சிறுநீரகத்திலிருந்தும் சிறுநீர்ப்பைக்குச் சிறுநீரைக் கடத்துகின்றன.',
        'புவியீர்ப்பால் மட்டுமன்றி அலையியக்கத்தால் (தாள லயத் தசை அலைகள்) சிறுநீரை நகர்த்துகின்றன.',
        'சிறுநீர் மீண்டும் சிறுநீரகங்களுக்குப் பாயாதவாறு சாய்வாகச் சிறுநீர்ப்பையினுள் திறக்கின்றன.',
      ],
    },
    examTips: {
      en: [
        'URETERS carry urine from the kidneys to the bladder — the URETHRA carries it out of the body (do not mix them up!).',
        'Same peristalsis as the oesophagus: waves of contraction push the contents forward.',
      ],
      si: [
        'මූත්‍රවාහිනී වෘක්කවලින් මූත්‍රාශයට මූත්‍ර ගෙන යයි — මූත්‍ර මාර්ගය ශරීරයෙන් පිටතට ගෙන යයි (ව්‍යාකූල නොවන්න!).',
        'අන්නස්‍රෝතයේ මෙන්ම ක්‍රමාකුංචන තරංග මගින් අන්තර්ගතය ඉදිරියට තල්ලු වේ.',
      ],
      ta: [
        'சிறுநீர்க் குழாய்கள் சிறுநீரகங்களிலிருந்து சிறுநீர்ப்பைக்குக் கொண்டு செல்கின்றன — சிறுநீர்த்தாரை உடலுக்கு வெளியே கொண்டு செல்கிறது (குழப்பிக்கொள்ள வேண்டாம்!).',
        'உணவுக்குழாயைப் போலவே சுருக்க அலைகள் உள்ளடக்கத்தை முன்னே தள்ளும்.',
      ],
    },
  },
  {
    id: 'urinary_bladder',
    system: 'urinary',
    color: '#dc8a82',
    explodeOffset: [0, -0.28, 0.4],
    pullOffset: [0, 0.0, 0.5],
    pinOffset: [0.0, 0.054, 0.28],
    calloutSide: 'right',
    cameraOffset: [0.0, 0.1, 1.25],
    posteriorCameraOffset: [0.0, 0.1, -1.25],
    revealGhostOrgans: ['ureters', 'urethra'],
    name: {
      en: 'Urinary Bladder',
      si: 'මූත්‍රාශය',
      ta: 'சிறுநீர்ப்பை',
    },
    subtitle: {
      en: 'Stores Urine Until It Is Passed Out',
      si: 'මූත්‍ර පිට කරන තුරු ගබඩා කරයි',
      ta: 'சிறுநீரை வெளியேற்றும் வரை சேமிக்கிறது',
    },
    definition: {
      en: 'A hollow, elastic bag with a muscular wall lying in the pelvis. It stores urine received from the two ureters and can stretch to hold about 300–500 mL in an adult. Sphincter muscles keep its exit closed until urine is passed.',
      si: 'ශ්‍රෝණි කුහරයේ පිහිටි, පේශීමය බිත්තියක් සහිත, ප්‍රත්‍යාස්ථ හිස් මල්ලකි. මූත්‍රවාහිනී දෙකෙන් ලැබෙන මූත්‍ර ගබඩා කරන අතර වැඩිහිටියෙකුගේදී මි.ලී. 300–500ක් පමණ රඳවා ගැනීමට දිගහැරේ. මූත්‍ර පිට කරන තුරු සංවෘත පේශි (sphincter) මගින් පිටවීම වසා තබයි.',
      ta: 'இடுப்புக் குழியில் அமைந்த, தசைச் சுவரைக் கொண்ட, வெற்றான மீள்தன்மை உள்ள பை. இரு சிறுநீர்க் குழாய்களிலிருந்து வரும் சிறுநீரைச் சேமிக்கிறது; முதிர்ந்தவரில் ஏறத்தாழ 300–500 mL வரை விரிந்து தாங்கும். சிறுநீர் வெளியேற்றப்படும் வரை மூடுதசைகள் (sphincter) அதன் வெளிவாயிலை மூடியிருக்கும்.',
    },
    functions: {
      en: [
        'Temporarily stores urine so we do not have to pass it continuously.',
        'Its muscular wall stretches as it fills and contracts to expel urine.',
        'Nerves signal the brain when it is full, giving the urge to urinate.',
      ],
      si: [
        'මූත්‍ර නිරන්තරයෙන් පිට කිරීමට අවශ්‍ය නොවන පරිදි තාවකාලිකව ගබඩා කරයි.',
        'පිරෙන විට පේශීමය බිත්තිය දිගහැරෙන අතර මූත්‍ර පිට කිරීමට සංකෝචනය වේ.',
        'පිරුණු විට ස්නායු මගින් මොළයට සංඥා යවා මූත්‍ර පිට කිරීමේ ආශාව ඇති කරයි.',
      ],
      ta: [
        'சிறுநீரைத் தொடர்ந்து வெளியேற்ற வேண்டியிராதவாறு தற்காலிகமாகச் சேமிக்கிறது.',
        'நிரம்பும்போது தசைச் சுவர் விரிவடைந்து, சிறுநீரை வெளியேற்றச் சுருங்குகிறது.',
        'நிரம்பியதும் நரம்புகள் மூளைக்குச் சைகை அனுப்பி, சிறுநீர் கழிக்கும் உணர்வைத் தருகின்றன.',
      ],
    },
    examTips: {
      en: [
        'Function to memorise: the urinary bladder STORES urine (it does not make it).',
        'Urine passes: kidney → ureter → bladder → urethra → outside.',
      ],
      si: [
        'මතක තබා ගන්න: මූත්‍රාශය මූත්‍ර ගබඩා කරයි (නිපදවන්නේ නැත).',
        'මූත්‍ර ගමන: වෘක්කය → මූත්‍රවාහිනී → මූත්‍රාශය → මූත්‍ර මාර්ගය → පිටත.',
      ],
      ta: [
        'நினைவிற்கொள்க: சிறுநீர்ப்பை சிறுநீரைச் சேமிக்கிறது (உற்பத்தி செய்வதில்லை).',
        'சிறுநீர்ப் பாதை: சிறுநீரகம் → சிறுநீர்க் குழாய் → சிறுநீர்ப்பை → சிறுநீர்த்தாரை → வெளியே.',
      ],
    },
  },
  {
    id: 'urethra',
    system: 'urinary',
    color: '#eba85c',
    explodeOffset: [0, -0.4, 0.35],
    pullOffset: [0, 0.0, 0.35],
    pinOffset: [0.0, -0.134, 0.3],
    calloutSide: 'right',
    cameraOffset: [0.0, 0.1, 1.25],
    posteriorCameraOffset: [0.0, 0.1, -1.25],
    revealGhostOrgans: ['urinary_bladder'],
    name: {
      en: 'Urethra',
      si: 'මූත්‍ර මාර්ගය',
      ta: 'சிறுநீர்த்தாரை (யூரித்ரா)',
    },
    subtitle: {
      en: 'Carries Urine Out of the Body',
      si: 'මූත්‍ර ශරීරයෙන් පිටතට ගෙන යයි',
      ta: 'சிறுநீரை உடலுக்கு வெளியே கொண்டு செல்கிறது',
    },
    definition: {
      en: 'The narrow tube that leads from the neck of the urinary bladder to the outside of the body. Ring-shaped sphincter muscles at its start control when urine is released (about 4 cm long in females and about 20 cm in males).',
      si: 'මූත්‍රාශයේ බෙල්ලේ සිට ශරීරයෙන් පිටතට විහිදෙන සිහින් නලයකි. එහි ආරම්භයේ ඇති වළල්ලක් වැනි සංවෘත පේශි මගින් මූත්‍ර පිට කරන වේලාව පාලනය කරයි (ගැහැනු අයගේ දිග සෙ.මී. 4ක් පමණ, පිරිමි අයගේ සෙ.මී. 20ක් පමණ).',
      ta: 'சிறுநீர்ப்பையின் கழுத்திலிருந்து உடலுக்கு வெளியே செல்லும் குறுகிய குழாய். தொடக்கத்திலுள்ள வளைய வடிவ மூடுதசைகள் சிறுநீர் வெளியேறும் நேரத்தைக் கட்டுப்படுத்துகின்றன (பெண்களில் ஏறத்தாழ 4 cm, ஆண்களில் ஏறத்தாழ 20 cm நீளம்).',
    },
    functions: {
      en: [
        'Passes urine from the bladder to the outside of the body.',
        'Sphincter muscles keep it closed until we choose to urinate.',
        'In males it also carries semen (a shared urinary + reproductive passage).',
      ],
      si: [
        'මූත්‍රාශයෙන් ශරීරයෙන් පිටතට මූත්‍ර ගමන් කරවයි.',
        'අප මූත්‍ර පිට කිරීමට තීරණය කරන තුරු සංවෘත පේශි මගින් වසා තබයි.',
        'පිරිමි අයගේදී ශුක්‍රාණු ද රැගෙන යයි (මූත්‍ර සහ ප්‍රජනන මාර්ගය සඳහා පොදු නාලයකි).',
      ],
      ta: [
        'சிறுநீர்ப்பையிலிருந்து உடலுக்கு வெளியே சிறுநீரைச் செலுத்துகிறது.',
        'நாம் சிறுநீர் கழிக்கத் தீர்மானிக்கும் வரை மூடுதசைகள் அதை மூடி வைத்திருக்கும்.',
        'ஆண்களில் விந்தையும் கொண்டு செல்கிறது (சிறுநீர் + இனப்பெருக்கப் பொதுப் பாதை).',
      ],
    },
    examTips: {
      en: [
        'URETHRA = bladder → outside. URETER = kidney → bladder. Examiners love this pair!',
        'Last part of the urinary system in Fig 6.12 (bottom label).',
      ],
      si: [
        'මූත්‍ර මාර්ගය = මූත්‍රාශය → පිටත. මූත්‍රවාහිනී = වෘක්කය → මූත්‍රාශය. විභාගවල මෙම යුගලය නිතර ඇසේ!',
        '6.12 රූපයේ මූත්‍රවාහිනී පද්ධතියේ අවසාන කොටස (පහළ ලේබලය).',
      ],
      ta: [
        'சிறுநீர்த்தாரை = சிறுநீர்ப்பை → வெளியே. சிறுநீர்க் குழாய் = சிறுநீரகம் → சிறுநீர்ப்பை. தேர்வுகளில் இந்த இணை அடிக்கடி வரும்!',
        'படம் 6.12 இல் சிறுநீர்த் தொகுதியின் இறுதிப் பகுதி (கீழ் பெயரிடல்).',
      ],
    },
  },
];
