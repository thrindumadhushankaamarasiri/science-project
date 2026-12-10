import type { BodySystemId } from '../store/useAppStore';
import type { LocalizedText } from './digestiveData';

export interface QuizQuestion {
  id: string;
  system: BodySystemId;
  targetOrganId: string;
  prompt: LocalizedText;
  hint: LocalizedText;
  explanation: LocalizedText;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Digestive System O/L Exam Questions
  {
    id: 'dig-1',
    system: 'digestive',
    targetOrganId: 'liver',
    prompt: {
      en: 'Click the largest gland in the human body that PRODUCES bile (without enzymes) to emulsify fats.',
      si: 'ලිපිඩ තෛලෝදකරණය සඳහා පිත නිපදවන, මිනිස් සිරුරේ විශාලතම ග්‍රන්ථිය ක්ලික් කරන්න.',
      ta: 'கொழுப்பைப் பால்மமாக்கும் பித்தநீரை உற்பத்தி செய்யும் மனித உடலின் மிகப்பெரிய சுரப்பியைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look at the large reddish-brown organ on the upper right side of the abdomen.',
      si: 'උදරයේ ඉහළ දකුණු පස පිහිටි විශාල රතු-දුඹුරු පැහැති අවයවය බලන්න.',
      ta: 'வயிற்றின் மேல் வலது பகுதியில் உள்ள பெரிய செம்பழுப்பு நிற உறுப்பைப் பாருங்கள்.',
    },
    explanation: {
      en: 'Correct! The Liver produces bile and also stores excess glucose as glycogen.',
      si: 'නිවැරදියි! අක්මාව පිත නිපදවන අතර අතිරික්ත ග්ලූකෝස් ග්ලයිකොජන් ලෙස ගබඩා කරයි.',
      ta: 'சரி! கல்லீரல் பித்தநீரை உற்பத்தி செய்து மிகையான குளுக்கோஸை கிளைக்கோஜனாகச் சேமிக்கிறது.',
    },
  },
  {
    id: 'dig-2',
    system: 'digestive',
    targetOrganId: 'stomach',
    prompt: {
      en: 'Click the J-shaped organ where Hydrochloric Acid (HCl) kills bacteria and Pepsin starts protein digestion.',
      si: 'හයිඩ්‍රොක්ලෝරික් අම්ලය (HCl) බැක්ටීරියා විනාශ කරන සහ පෙප්සින් ප්‍රෝටීන් ජීර්ණය අරඹන J-හැඩැති අවයවය ක්ලික් කරන්න.',
      ta: 'HCl பக்றீரியாக்களை அழித்து பெப்சின் புரத சமிபாட்டைத் தொடங்கும் J-வடிவ உறுப்பைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It sits just below the oesophagus on the left side.',
      si: 'එය අන්නස්‍රෝතයට පහළින් වම් පසින් පිහිටයි.',
      ta: 'இது உணவுக்குழாய்க்குக் கீழே இடது பக்கத்தில் அமைந்துள்ளது.',
    },
    explanation: {
      en: 'Correct! The Stomach churns food into acidic chyme and breaks proteins into polypeptides using pepsin.',
      si: 'නිවැරදියි! ආමාශයේදී පෙප්සින් මගින් ප්‍රෝටීන පොලිපෙප්ටයිඩ බවට බිඳ හෙළයි.',
      ta: 'சரி! இரைப்பையில் பெப்சின் புரதங்களை பொலிபெப்டைட்டுகளாக மாற்றுகிறது.',
    },
  },
  {
    id: 'dig-3',
    system: 'digestive',
    targetOrganId: 'gallbladder',
    prompt: {
      en: 'Click the small green sac tucked beneath the liver that STORES and concentrates bile.',
      si: 'අක්මාවට යටින් පිහිටි, පිත ගබඩා කරන කුඩා කොළ පැහැති අවයවය ක්ලික් කරන්න.',
      ta: 'கல்லீரலின் கீழ் மறைந்துள்ள பித்தநீரைச் சேமிக்கும் சிறிய பச்சை நிறப் பையைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Tip: Use the Explode slider or rotate slightly upward under the liver to see the green sac!',
      si: 'ඉඟිය: අක්මාව යට පිහිටි කොළ පැහැති මල්ල දැකීමට Explode ස්ලයිඩරය භාවිතා කරන්න!',
      ta: 'குறிப்பு: கல்லீரலின் கீழ் உள்ள பச்சைப் பையைப் பார்க்க Explode ஸ்லைடரைப் பயன்படுத்துங்கள்!',
    },
    explanation: {
      en: 'Correct! The Gall Bladder stores bile produced by the liver and releases it into the duodenum via the bile duct.',
      si: 'නිවැරදියි! පිත්තාශය පිත ගබඩා කර පිත්ත නාලය හරහා ග්‍රහණියට මුදා හරියි.',
      ta: 'சரி! பித்தப்பை பித்தநீரைச் சேமித்து பித்தநாளம் வழியாக முன்சிறுகுடலுக்கு அனுப்புகிறது.',
    },
  },
  {
    id: 'dig-4',
    system: 'digestive',
    targetOrganId: 'pancreas',
    prompt: {
      en: 'Click the leaf-shaped gland behind the stomach that secretes Amylase, Trypsin, Lipase, and Insulin.',
      si: 'ඇමයිලේස්, ට්‍රිප්සින්, ලයිපේස් සහ ඉන්සියුලින් ශ්‍රාවය කරන, ආමාශයට පිටුපසින් පිහිටි ග්‍රන්ථිය ක්ලික් කරන්න.',
      ta: 'அமைலேஸ், டிரிப்சின், லைப்பேஸ் மற்றும் இன்சுலின் சுரக்கும் இரைப்பைக்குப் பின்னால் உள்ள சுரப்பியைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look for the golden-yellow gland tucked behind the stomach — try sliding Explode!',
      si: 'ආමාශයට පිටුපසින් ඇති කහ-රන්වන් ග්‍රන්ථිය බලන්න — Explode ස්ලයිඩරය භාවිතා කරන්න!',
      ta: 'இரைப்பைக்குப் பின்னால் உள்ள மஞ்சள் நிறச் சுரப்பியைப் பார்க்க Explode ஐப் பயன்படுத்துங்கள்!',
    },
    explanation: {
      en: 'Correct! The Pancreas secretes digestive enzymes into the duodenum and blood-sugar hormones into the blood.',
      si: 'නිවැරදියි! අග්න්‍යාශය ජීර්ණ එන්සයිම මෙන්ම ඉන්සියුලින් හෝමෝනයද නිපදවයි.',
      ta: 'சரி! சதையி சமிபாட்டு நொதியங்களையும் இன்சுலின் ஓமோனையும் சுரக்கிறது.',
    },
  },
  {
    id: 'dig-5',
    system: 'digestive',
    targetOrganId: 'small_intestine',
    prompt: {
      en: 'Click the long coiled organ lined with Villi where digestion finishes and nutrients are absorbed into blood & lymph.',
      si: 'අංගුලිකා (Villi) මගින් ජීර්ණ අන්තඵල රුධිරයට සහ වසා පද්ධතියට අවශෝෂණය වන දඟර ගැසුණු නාලය ක්ලික් කරන්න.',
      ta: 'சடலங்கள் (Villi) மூலம் போசணைப் பொருட்கள் இரத்தத்திலும் நிணநீரிலும் அகத்துறிஞ்சப்படும் சுருண்ட குழாயைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It fills the central lower abdomen inside the frame of the large intestine.',
      si: 'එය මහා අන්ත්‍රය මැදින් පහළ උදරයේ දඟර ගැසී පිහිටයි.',
      ta: 'இது பெருங்குடலின் நடுவில் சுருண்டு காணப்படும்.',
    },
    explanation: {
      en: 'Correct! The Small Intestine completes digestion and absorbs glucose, amino acids, fatty acids, and glycerol through villi.',
      si: 'නිවැරදියි! කුඩා අන්ත්‍රයේ අංගුලිකා මගින් ග්ලූකෝස්, ඇමයිනෝ අම්ල, මේද අම්ල හා ග්ලිසරෝල් අවශෝෂණය කෙරේ.',
      ta: 'சரி! சிறுகுடல் சடலங்கள் மூலம் குளுக்கோஸ், அமினோ அமிலங்கள், கொழுப்பமிலம் மற்றும் கிளிசரோலை அகத்துறிஞ்சுகிறது.',
    },
  },
  {
    id: 'dig-6',
    system: 'digestive',
    targetOrganId: 'large_intestine',
    prompt: {
      en: 'Click the wider outer tube where remaining water is absorbed and undigested faeces are formed for egestion.',
      si: 'ඉතිරි ජලය අවශෝෂණය වන සහ අජීර්ණ අපද්‍රව්‍ය මල බවට පත් වන පළල් අන්ත්‍ර කොටස ක්ලික් කරන්න.',
      ta: 'எஞ்சிய நீர் அகத்துறிஞ்சப்பட்டு மலம் உருவாகும் அகன்ற வெளிப்புறக் குழாயைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It arches around the outside of the small intestine like a frame.',
      si: 'එය කුඩා අන්ත්‍රය වටා රාමුවක් මෙන් පිහිටයි.',
      ta: 'இது சிறுகுடலைச் சுற்றி ஒரு சட்டம் போல அமைந்துள்ளது.',
    },
    explanation: {
      en: 'Correct! The Large Intestine absorbs water & mineral salts and stores faeces in the rectum before egestion.',
      si: 'නිවැරදියි! මහා අන්ත්‍රය ජලය හා ඛනිජ ලවණ අවශෝෂණය කර ගුද මාර්ගය හරහා මල බැහැර කරයි.',
      ta: 'சரி! பெருங்குடல் நீரை அகத்துறிஞ்சி மலத்தை நேர்குடல் வழியாக வெளியேற்றுகிறது.',
    },
  },
  {
    id: 'dig-7',
    system: 'digestive',
    targetOrganId: 'oesophagus',
    prompt: {
      en: 'Click the muscular tube that carries food from the throat to the stomach by wave-like Peristalsis.',
      si: 'ක්‍රමාකුංචනය (Peristalsis) මගින් ආහාර ගුළිය ග්‍රසනිකාවේ සිට ආමාශය දක්වා ගෙන යන පේශිමය නාලය ක්ලික් කරන්න.',
      ta: 'அலை இயக்கத்தின் (Peristalsis) மூலம் உணவைத் தொண்டையிலிருந்து இரைப்பைக்குக் கொண்டு செல்லும் குழாயைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It is the long vertical tube running straight down from the mouth to the stomach.',
      si: 'මුඛයේ සිට ආමාශය දක්වා සිරස්ව පහළට දිවෙන දිග නාලයයි.',
      ta: 'வாயிலிருந்து இரைப்பை வரை நேராகக் கீழே செல்லும் நீண்ட குழாய்.',
    },
    explanation: {
      en: 'Correct! The Oesophagus moves food downward using peristalsis and secretes no digestive enzymes.',
      si: 'නිවැරදියි! අන්නස්‍රෝතය ක්‍රමාකුංචනය මගින් ආහාර ගමන් කරවයි.',
      ta: 'சரி! உணவுக்குழாய் அலை இயக்கத்தால் உணவை இரைப்பைக்குக் கொண்டு செல்கிறது.',
    },
  },
  {
    id: 'dig-8',
    system: 'digestive',
    targetOrganId: 'salivary_glands',
    prompt: {
      en: 'Click the glands around the mouth that secrete Salivary Amylase (Ptyalin) to begin starch digestion.',
      si: 'පිෂ්ටය ජීර්ණය අරඹන ඛේට ඇමයිලේස් (ටයලින්) ශ්‍රාවය කරන මුඛය වටා පිහිටි ග්‍රන්ථි ක්ලික් කරන්න.',
      ta: 'மாப்பொருள் சமிபாட்டைத் தொடங்கும் உமிழ்நீர் அமைலேஸைச் சுரக்கும் சுரப்பிகளைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look at the warm peach/amber glands flanking the sides and bottom of the jaw.',
      si: 'හනුව දෙපස සහ යටින් පිහිටි තැඹිලි-රන්වන් පැහැති ග්‍රන්ථි ක්ලික් කරන්න.',
      ta: 'தாடையின் பக்கங்களிலும் கீழும் உள்ள சுரப்பிகளைப் பாருங்கள்.',
    },
    explanation: {
      en: 'Correct! Salivary glands secrete saliva containing salivary amylase, converting starch partially into maltose.',
      si: 'නිවැරදියි! ඛේට ග්‍රන්ථි මගින් ශ්‍රාවය කරන ඛේට ඇමයිලේස් පිෂ්ටය මෝල්ටෝස් බවට අර්ධ ලෙස බිඳ හෙළයි.',
      ta: 'சரி! உமிழ்நீர்ச் சுரப்பிகள் மாப்பொருளை மோல்டோஸாக மாற்றும் அமைலேஸைச் சுரக்கின்றன.',
    },
  },

  // Respiratory System O/L Exam Questions
  {
    id: 'resp-1',
    system: 'respiratory',
    targetOrganId: 'trachea',
    prompt: {
      en: 'Click the airway reinforced by C-shaped cartilage rings that prevent it from collapsing during inhalation.',
      si: 'ආශ්වාසයේදී හැකිළීම වළක්වන C-හැඩැති කාටිලේජ වළලු වලින් සමන්විත වායු නාලය ක්ලික් කරන්න.',
      ta: 'சுருங்காமல் தடுக்க C-வடிவ குருத்தெலும்பு வளையங்களைக் கொண்ட சுவாசக் குழாயைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look at the central vertical windpipe leading down from the larynx.',
      si: 'ස්වරාලයට පහළින් මැදින් පහළට දිවෙන ශ්වාසනාලය බලන්න.',
      ta: 'குரல்வளைக்குக் கீழே நடுவில் கீழே செல்லும் குழாயைப் பாருங்கள்.',
    },
    explanation: {
      en: 'Correct! The Trachea has C-shaped cartilage rings so it stays open while still letting the oesophagus behind it expand.',
      si: 'නිවැරදියි! ශ්වාසනාලයේ C-හැඩැති කාටිලේජ වළලු මගින් නාලය විවෘතව තබා ගනී.',
      ta: 'சரி! மூச்சுக்குழாயின் C-வடிவ குருத்தெலும்பு வளையங்கள் அதனை எப்போதும் திறந்து வைத்திருக்கின்றன.',
    },
  },
  {
    id: 'resp-2',
    system: 'respiratory',
    targetOrganId: 'bronchi',
    prompt: {
      en: 'Click the branching airway tree inside the lungs that carries air into millions of alveoli.',
      si: 'පෙනහළු තුළ ගර්ත වෙත වාතය ගෙන යන අතු බෙදුණු නාල පද්ධතිය ක්ලික් කරන්න.',
      ta: 'நுரையீரலுக்குள் சிற்றறைகளுக்குக் காற்றைக் கொண்டு செல்லும் கிளைக் குழாய்களைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Use the Explode slider or X-Ray mode to reveal the cyan branching tree inside the lungs!',
      si: 'පෙනහළු ඇතුළත නිල් පැහැති අතු බෙදුණු නාල දැකීමට Explode හෝ X-Ray භාවිතා කරන්න!',
      ta: 'நுரையீரலுக்குள் உள்ள நீல நிறக் கிளைகளைப் பார்க்க Explode அல்லது X-Ray ஐப் பயன்படுத்துங்கள்!',
    },
    explanation: {
      en: 'Correct! The Bronchi split from the trachea into left and right lungs and divide into smaller bronchioles.',
      si: 'නිවැරදියි! ශ්වාසනාලිකා පෙනහළු තුළ තවදුරටත් බෙදී ගර්ත වෙත වාතය සපයයි.',
      ta: 'சரி! சுவாசக்குழாய்க் கிளைகள் நுரையீரல் முழுவதும் காற்றை விநியோகிக்கின்றன.',
    },
  },
  {
    id: 'resp-3',
    system: 'respiratory',
    targetOrganId: 'right_lung',
    prompt: {
      en: 'Click the larger 3-lobed spongy organ where oxygen diffuses from alveoli into blood.',
      si: 'ඛණ්ඩිකා 3කින් සමන්විත, වායු හුවමාරුව සිදුවන විශාල පෙනහැල්ල ක්ලික් කරන්න.',
      ta: '3 சோணைகளைக் கொண்ட வாயுப் பரிமாற்றம் நிகழும் பெரிய நுரையீரலைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'In anatomical view facing you, the patient’s right lung is on the viewer’s left side.',
      si: 'ඔබ ඉදිරිපසින් බලන විට දකුණු පෙනහැල්ල තිරයේ වම් පසින් පෙනේ.',
      ta: 'திரையில் பார்க்கும்போது நோயாளியின் வலது நுரையீரல் இடது பக்கத்தில் தெரியும்.',
    },
    explanation: {
      en: 'Correct! The Right Lung has 3 lobes (superior, middle, inferior) packed with alveoli.',
      si: 'නිවැරදියි! දකුණු පෙනහැල්ල ඛණ්ඩිකා 3කින් සමන්විත වේ.',
      ta: 'சரி! வலது நுரையீரல் 3 சோணைகளைக் கொண்டது.',
    },
  },
  {
    id: 'resp-4',
    system: 'respiratory',
    targetOrganId: 'left_lung',
    prompt: {
      en: 'Click the 2-lobed lung that is slightly smaller to leave space for the heart.',
      si: 'හෘදය සඳහා ඉඩ සැලසීමට තරමක් කුඩා වන ඛණ්ඩිකා 2කින් යුත් පෙනහැල්ල ක්ලික් කරන්න.',
      ta: 'இதயத்திற்கு இடம் அளிக்கச் சற்று சிறியதாக உள்ள 2 சோணை நுரையீரலைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'In anatomical front view, the patient’s left lung is on the viewer’s right side.',
      si: 'ඉදිරිපසින් බලන විට වම් පෙනහැල්ල තිරයේ දකුණු පසින් පෙනේ.',
      ta: 'முன்புறப் பார்வையில் இடது நுரையீரல் திரையின் வலது பக்கத்தில் தெரியும்.',
    },
    explanation: {
      en: 'Correct! The Left Lung has 2 lobes and a cardiac notch accommodating the heart.',
      si: 'නිවැරදියි! වම් පෙනහැල්ල ඛණ්ඩිකා 2කින් යුක්ත වේ.',
      ta: 'சரி! இடது நுரையீரல் 2 சோணைகளைக் கொண்டது.',
    },
  },
  {
    id: 'resp-5',
    system: 'respiratory',
    targetOrganId: 'larynx',
    prompt: {
      en: 'Click the cartilaginous "voice box" at the top of the windpipe that contains the vocal cords.',
      si: 'ස්වර තන්තු අඩංගු වන ශ්වාසනාලයේ ඉහළින් පිහිටි ස්වරාලය ක්ලික් කරන්න.',
      ta: 'குரல் நாண்களைக் கொண்ட மூச்சுக்குழாயின் மேற்பகுதியில் உள்ள குரல்வளையைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look just above the trachea (silver-white cartilaginous box).',
      si: 'ශ්වාසනාලයට ඉහළින් පිහිටි සුදු-අළු පැහැති කොටස බලන්න.',
      ta: 'மூச்சுக்குழாய்க்கு மேலே உள்ள வெண்மையான பகுதியைப் பாருங்கள்.',
    },
    explanation: {
      en: 'Correct! The Larynx produces speech when exhaled air vibrates the vocal cords.',
      si: 'නිවැරදියි! ස්වරාලයේ ස්වර තන්තු කම්පනය වීමෙන් ශබ්දය නිපදවේ.',
      ta: 'சரி! குரல்வளையில் உள்ள குரல் நாண்கள் அதிர்வதால் ஒலி உருவாகிறது.',
    },
  },

  // Excretory (Urinary) System O/L Exam Questions — Textbook Figure 6.12
  {
    id: 'uri-1',
    system: 'urinary',
    targetOrganId: 'right_kidney',
    prompt: {
      en: 'Click the RIGHT kidney — the bean-shaped organ that sits slightly LOWER than its partner because the liver lies above it.',
      si: 'ඉහළින් අක්මාව පිහිටන නිසා අනෙක් වෘක්කයට වඩා තරමක් පහළින් පිහිටි බෝංචි හැඩැති දකුණු වෘක්කය ක්ලික් කරන්න.',
      ta: 'மேலே கல்லீரல் இருப்பதால் மற்றதை விடச் சற்றுக் கீழே அமைந்துள்ள அவரை வடிவ வலது சிறுநீரகத்தைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'The patient’s right side appears on the VIEWER’S LEFT. Pick the lower of the two bean-shaped organs.',
      si: 'රෝගියාගේ දකුණු පස තිරයේ වම් පසින් පෙනේ. බෝංචි හැඩැති අවයව දෙකෙන් පහළ එක තෝරන්න.',
      ta: 'நோயாளியின் வலப்புறம் திரையில் இடப்புறம் தெரியும். இரு அவரை வடிவ உறுப்புகளில் கீழே உள்ளதைத் தெரிவு செய்க.',
    },
    explanation: {
      en: 'Correct! The kidney is the main organ of nitrogenous excretion; the right kidney sits a little lower than the left.',
      si: 'නිවැරදියි! වෘක්කය නයිට්‍රජනීය බහිස්ස්‍රාවයේ ප්‍රධාන ඉන්ද්‍රියයයි; දකුණු වෘක්කය වම් වෘක්කයට වඩා තරමක් පහළින් පිහිටයි.',
      ta: 'சரி! சிறுநீரகம் நைதரசன் கழிவு வெளியேற்றத்தின் முதன்மை உறுப்பு; வலது சிறுநீரகம் இடதை விடச் சற்றுக் கீழே உள்ளது.',
    },
  },
  {
    id: 'uri-2',
    system: 'urinary',
    targetOrganId: 'left_kidney',
    prompt: {
      en: 'Click the LEFT kidney — the one that sits slightly HIGHER and filters urea out of the blood.',
      si: 'රුධිරයෙන් යූරියා පෙරා ඉවත් කරන, තරමක් ඉහළින් පිහිටි වම් වෘක්කය ක්ලික් කරන්න.',
      ta: 'குருதியிலிருந்து யூரியாவை வடிகட்டும், சற்று உயரத்தில் அமைந்துள்ள இடது சிறுநீரகத்தைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'The patient’s left side appears on the VIEWER’S RIGHT — choose the higher bean-shaped organ.',
      si: 'රෝගියාගේ වම් පස තිරයේ දකුණු පසින් පෙනේ — ඉහළ බෝංචි හැඩැති අවයවය තෝරන්න.',
      ta: 'நோயாளியின் இடப்புறம் திரையில் வலப்புறம் தெரியும் — உயரமான அவரை வடிவ உறுப்பைத் தெரிவு செய்க.',
    },
    explanation: {
      en: 'Correct! Each kidney contains about a million nephrons that filter the blood and form urine.',
      si: 'නිවැරදියි! එක් වෘක්කයක රුධිරය පෙරා මූත්‍ර සාදන නෙෆ්‍රෝන මිලියනයක් පමණ ඇත.',
      ta: 'சரி! ஒவ்வொரு சிறுநீரகத்திலும் குருதியை வடிகட்டிச் சிறுநீரை உருவாக்கும் ஏறத்தாழ ஒரு மில்லியன் நெப்ரோன்கள் உள்ளன.',
    },
  },
  {
    id: 'uri-3',
    system: 'urinary',
    targetOrganId: 'renal_arteries',
    prompt: {
      en: 'Click the red vessels that branch off the aorta and carry blood RICH IN UREA into the kidneys.',
      si: 'මහා ධමනියෙන් බෙදී ගොස් යූරියා බහුල රුධිරය වෘක්කවලට රැගෙන එන රතු පැහැති නාල ක්ලික් කරන්න.',
      ta: 'பெருநாடியிலிருந்து கிளைத்து யூரியா மிகுந்த குருதியைச் சிறுநீரகங்களுக்குள் கொண்டு செல்லும் சிவப்பு நிறக் குழாய்களைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look for the short red tubes running sideways from the aorta to the middle (hilum) of each kidney. Try the Explode slider!',
      si: 'මහා ධමනියේ සිට එක් එක් වෘක්කයේ මැද (නාභිය) දක්වා පැති අතට දිවෙන කෙටි රතු නල සොයන්න. Explode ස්ලයිඩරය භාවිතා කරන්න!',
      ta: 'பெருநாடியிலிருந்து ஒவ்வொரு சிறுநீரகத்தின் நடுப்பகுதிக்கும் (வாயில்) பக்கவாட்டில் செல்லும் குறுகிய சிவப்புக் குழாய்களைத் தேடுங்கள். Explode ஸ்லைடரைப் பயன்படுத்துங்கள்!',
    },
    explanation: {
      en: 'Correct! The renal arteries bring blood with a high urea content to the kidneys for filtering.',
      si: 'නිවැරදියි! වෘක්කීය ධමනි මගින් පෙරීම සඳහා යූරියා බහුල රුධිරය වෘක්කවලට ගෙන එයි.',
      ta: 'சரி! சிறுநீரக நாடிகள் வடிகட்டலுக்காக யூரியா மிகுந்த குருதியைச் சிறுநீரகங்களுக்குக் கொண்டு வருகின்றன.',
    },
  },
  {
    id: 'uri-4',
    system: 'urinary',
    targetOrganId: 'renal_veins',
    prompt: {
      en: 'Click the blue vessels that carry filtered blood (with LESS urea) away from the kidneys to the inferior vena cava.',
      si: 'පෙරූ (යූරියා අඩු) රුධිරය වෘක්කවලින් අධර මහා ශිරාව වෙත ගෙන යන නිල් පැහැති නාල ක්ලික් කරන්න.',
      ta: 'வடிகட்டிய (யூரியா குறைந்த) குருதியைச் சிறுநீரகங்களிலிருந்து கீழ்ப் பெருநாளத்துக்குக் கொண்டு செல்லும் நீல நிறக் குழாய்களைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'They run from the middle of each kidney towards the large blue vessel beside the aorta. The renal veins lie in FRONT of the renal arteries.',
      si: 'ඒවා එක් එක් වෘක්කයේ මැද සිට මහා ධමනිය අසල ඇති විශාල නිල් නාලය දෙසට දිවයයි. වෘක්කීය ශිරා වෘක්කීය ධමනිවලට ඉදිරියෙන් පිහිටයි.',
      ta: 'ஒவ்வொரு சிறுநீரகத்தின் நடுவிலிருந்து பெருநாடியின் அருகிலுள்ள பெரிய நீலக் குழாயை நோக்கிச் செல்லும். சிறுநீரக நாளங்கள் சிறுநீரக நாடிகளுக்கு முன்னால் அமைந்துள்ளன.',
    },
    explanation: {
      en: 'Correct! Renal veins drain blood with much less urea out of the kidneys into the inferior vena cava.',
      si: 'නිවැරදියි! වෘක්කීය ශිරා මගින් යූරියා බොහෝ සෙයින් අඩු රුධිරය වෘක්කවලින් අධර මහා ශිරාවට රැගෙන යයි.',
      ta: 'சரி! சிறுநீரக நாளங்கள் யூரியா மிகவும் குறைந்த குருதியைச் சிறுநீரகங்களிலிருந்து கீழ்ப் பெருநாளத்தினுள் வடிக்கின்றன.',
    },
  },
  {
    id: 'uri-5',
    system: 'urinary',
    targetOrganId: 'aorta',
    prompt: {
      en: 'Click the largest artery that runs down in front of the backbone and gives off the renal arteries.',
      si: 'කොඳු නාරටියට ඉදිරියෙන් පහළට දිවෙන, වෘක්කීය ධමනි බෙදා හරින විශාලතම ධමනිය ක්ලික් කරන්න.',
      ta: 'முதுகெலும்புக்கு முன்புறமாகக் கீழ்நோக்கிச் சென்று சிறுநீரக நாடிகளைக் கிளைக்கும் மிகப் பெரிய நாடியைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It is the big RED vessel in the middle, slightly to the viewer’s right of the midline, splitting into two at the bottom.',
      si: 'එය මැද ඇති විශාල රතු නාලයයි; මධ්‍ය රේඛාවට තරමක් දකුණු (තිරයේ) පසින් පිහිටා පහළින් දෙකට බෙදේ.',
      ta: 'நடுவில் உள்ள பெரிய சிவப்புக் குழாய்; நடுக்கோட்டிற்குச் சற்றுத் திரையின் வலப்புறம் அமைந்து, கீழே இரண்டாகப் பிரியும்.',
    },
    explanation: {
      en: 'Correct! The aorta carries oxygenated blood from the heart; the renal arteries branch from it.',
      si: 'නිවැරදියි! මහා ධමනිය හෘදයෙන් ඔක්සිජන් සහිත රුධිරය ගෙන යන අතර වෘක්කීය ධමනි එයින් බෙදේ.',
      ta: 'சரி! பெருநாடி இதயத்திலிருந்து ஒட்சிசன் நிறைந்த குருதியைக் கொண்டு செல்கிறது; சிறுநீரக நாடிகள் இதிலிருந்து கிளைக்கின்றன.',
    },
  },
  {
    id: 'uri-6',
    system: 'urinary',
    targetOrganId: 'inferior_vena_cava',
    prompt: {
      en: 'Click the large BLUE vein beside the aorta that returns blood from the lower body (and the renal veins) to the heart.',
      si: 'සිරුරේ පහළ කොටසින් (සහ වෘක්කීය ශිරාවලින්) රුධිරය හෘදයට ආපසු ගෙන යන, මහා ධමනිය අසල ඇති විශාල නිල් ශිරාව ක්ලික් කරන්න.',
      ta: 'உடலின் கீழ்ப் பகுதியிலிருந்தும் (சிறுநீரக நாளங்களிலிருந்தும்) குருதியை இதயத்துக்குத் திருப்பும், பெருநாடியின் அருகிலுள்ள பெரிய நீல நாளத்தைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It runs parallel to the aorta, on the patient’s RIGHT (viewer’s left of the aorta).',
      si: 'එය මහා ධමනියට සමාන්තරව රෝගියාගේ දකුණු පසින් (තිරයේ වම් පසින්) දිවයයි.',
      ta: 'இது பெருநாடிக்குச் சமாந்தரமாக நோயாளியின் வலப்புறம் (திரையில் இடப்புறம்) செல்கிறது.',
    },
    explanation: {
      en: 'Correct! The inferior vena cava is the main vein of the lower body and empties into the right atrium.',
      si: 'නිවැරදියි! අධර මහා ශිරාව පහළ සිරුරේ ප්‍රධාන ශිරාව වන අතර දකුණු ඇතුළු කුටීරයට හිස් වේ.',
      ta: 'சரி! கீழ்ப் பெருநாளம் உடலின் கீழ்ப் பகுதியின் பிரதான நாளமாகும்; வலது மேலறையினுள் வடிகிறது.',
    },
  },
  {
    id: 'uri-7',
    system: 'urinary',
    targetOrganId: 'ureters',
    prompt: {
      en: 'Click the pair of narrow muscular tubes that carry URINE from the kidneys down to the urinary bladder by peristalsis.',
      si: 'ක්‍රමාකුංචනය මගින් වෘක්කවලින් මූත්‍රාශයට මූත්‍ර රැගෙන යන සිහින් පේශීමය නල යුගලය ක්ලික් කරන්න.',
      ta: 'அலையியக்கத்தால் சிறுநீரகங்களிலிருந்து சிறுநீர்ப்பைக்குச் சிறுநீரைக் கொண்டு செல்லும் குறுகிய தசைக் குழாய்களின் சோடியைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Thin yellow tubes joining the middle of each kidney to the top of the bladder. Zoom in — they are very slim!',
      si: 'එක් එක් වෘක්කයේ මැද සිට මූත්‍රාශයේ මුදුනට සම්බන්ධ වන සිහින් කහ නල. විශාල කර බලන්න — ඒවා ඉතා සිහින්!',
      ta: 'ஒவ்வொரு சிறுநீரகத்தின் நடுவிலிருந்து சிறுநீர்ப்பையின் உச்சி வரை இணைக்கும் மெல்லிய மஞ்சள் குழாய்கள். பெரிதாக்குங்கள் — மிகவும் மெல்லியவை!',
    },
    explanation: {
      en: 'Correct! The ureters carry urine from the kidneys to the bladder (the urethra carries it out of the body).',
      si: 'නිවැරදියි! මූත්‍රවාහිනී වෘක්කවලින් මූත්‍රාශයට මූත්‍ර ගෙන යයි (මූත්‍ර මාර්ගය ශරීරයෙන් පිටතට ගෙන යයි).',
      ta: 'சரி! சிறுநீர்க் குழாய்கள் சிறுநீரகங்களிலிருந்து சிறுநீர்ப்பைக்குச் சிறுநீரைக் கொண்டு செல்கின்றன (சிறுநீர்த்தாரை உடலுக்கு வெளியே கொண்டு செல்கிறது).',
    },
  },
  {
    id: 'uri-8',
    system: 'urinary',
    targetOrganId: 'urinary_bladder',
    prompt: {
      en: 'Click the hollow, elastic, muscular bag in the pelvis that STORES urine until it is passed out.',
      si: 'මූත්‍ර පිට කරන තුරු ගබඩා කරන, ශ්‍රෝණි කුහරයේ පිහිටි හිස්, ප්‍රත්‍යාස්ථ, පේශීමය මල්ල ක්ලික් කරන්න.',
      ta: 'சிறுநீர் வெளியேற்றப்படும் வரை அதைச் சேமிக்கும், இடுப்புக் குழியிலுள்ள வெற்றான, மீள்தன்மையுள்ள தசைப் பையைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'Look at the bottom of the system — the rounded pink sac where both ureters end.',
      si: 'පද්ධතියේ පහළ කොටස බලන්න — මූත්‍රවාහිනී දෙකම අවසන් වන වටකුරු රෝස පැහැති මල්ල.',
      ta: 'தொகுதியின் அடிப்பகுதியைப் பாருங்கள் — இரு சிறுநீர்க் குழாய்களும் முடியும் உருண்ட இளஞ்சிவப்புப் பை.',
    },
    explanation: {
      en: 'Correct! The urinary bladder stores urine (about 300–500 mL in an adult) before it leaves through the urethra.',
      si: 'නිවැරදියි! මූත්‍රාශය මූත්‍ර මාර්ගය හරහා පිටවීමට පෙර මූත්‍ර (වැඩිහිටියෙකුට මි.ලී. 300–500ක් පමණ) ගබඩා කරයි.',
      ta: 'சரி! சிறுநீர்ப்பை, சிறுநீர்த்தாரை வழியே வெளியேறும் முன் சிறுநீரைச் (முதிர்ந்தவருக்கு ஏறத்தாழ 300–500 mL) சேமிக்கிறது.',
    },
  },
  {
    id: 'uri-9',
    system: 'urinary',
    targetOrganId: 'urethra',
    prompt: {
      en: 'Click the narrow tube at the very bottom that carries urine from the bladder OUT of the body.',
      si: 'මූත්‍රාශයෙන් මූත්‍ර ශරීරයෙන් පිටතට රැගෙන යන, ඉතාමත් පහළ ඇති සිහින් නලය ක්ලික් කරන්න.',
      ta: 'சிறுநீர்ப்பையிலிருந்து சிறுநீரை உடலுக்கு வெளியே கொண்டு செல்லும், மிகக் கீழே உள்ள குறுகிய குழாயைக் கிளிக் செய்யவும்.',
    },
    hint: {
      en: 'It starts at the neck of the bladder and curves forward. Use the Explode slider to pull it away.',
      si: 'එය මූත්‍රාශයේ බෙල්ලෙන් ආරම්භ වී ඉදිරියට වක්‍ර වේ. එය වෙන් කර බැලීමට Explode ස්ලයිඩරය භාවිතා කරන්න.',
      ta: 'இது சிறுநீர்ப்பையின் கழுத்தில் தொடங்கி முன்னோக்கி வளைகிறது. Explode ஸ்லைடரால் பிரித்துப் பாருங்கள்.',
    },
    explanation: {
      en: 'Correct! The urethra passes urine from the bladder to the outside — do not confuse it with the ureters.',
      si: 'නිවැරදියි! මූත්‍ර මාර්ගය මූත්‍රාශයෙන් පිටතට මූත්‍ර ගමන් කරවයි — මූත්‍රවාහිනී සමඟ පටලවා නොගන්න.',
      ta: 'சரி! சிறுநீர்த்தாரை சிறுநீர்ப்பையிலிருந்து வெளியே சிறுநீரைச் செலுத்துகிறது — சிறுநீர்க் குழாய்களுடன் குழப்பிக்கொள்ள வேண்டாம்.',
    },
  },
];
