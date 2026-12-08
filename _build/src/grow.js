/* Bhasha growth data: role-play scenarios, audio stories, survival packs, grammar cards.
   Role-plays, stories and packs are built only from phrase ids that already exist in the phrasebook, so they work in all 17 languages.
   Grammar cards (rule text and examples) are drafts: they must be reviewed by native speakers (see README). */
(function (B) {
  'use strict';

  // ---------- Role-play: a partner line, then two or three replies. ok:false means the partner does not follow.
  // node: { s: partner phrase id, o: [[reply phrase id, ok, next node or null], ...] }   null = end of the scene
  B.ROLES = [
    { id: 'cafe', icon: '☕', start: 'a', nodes: {
      a: { s: 'tea-or-coffee', o: [['tea', 1, 'b'], ['coffee', 1, 'c'], ['toilet', 0, 'a']] },
      b: { s: 'milk-q', o: [['with-milk', 1, 'd'], ['two-nights', 0, 'b'], ['no-sugar', 1, 'd']] },
      c: { s: 'sugar-q', o: [['no-sugar', 1, 'd'], ['hotel', 0, 'c'], ['yes', 1, 'd']] },
      d: { s: 'eat-here-q', o: [['take-away', 1, 'e'], ['train-q', 0, 'd'], ['sit', 1, 'e']] },
      e: { s: 'here-bill', o: [['thanks', 1, 'f'], ['lost', 0, 'e']] },
      f: { s: 'come-again', o: [['bye', 1, null], ['thanks', 1, null]] } } },
    { id: 'market', icon: '🛍', start: 'a', nodes: {
      a: { s: 'help-you-q', o: [['price', 1, 'b'], ['fever', 0, 'a'], ['just-looking', 1, 'g']] },
      b: { s: 'price-500', o: [['expensive', 1, 'c'], ['take', 1, 'e'], ['doctor', 0, 'b']] },
      c: { s: 'price-400', o: [['take', 1, 'e'], ['reduce', 1, 'd'], ['sad', 0, 'c']] },
      d: { s: 'fixed-small', o: [['take', 1, 'e'], ['thanks', 1, 'e']] },
      e: { s: 'cash-or-card', o: [['pay-card', 1, 'f'], ['wake-up', 0, 'e']] },
      f: { s: 'bag-q', o: [['no-bag', 1, 'h'], ['yes-please', 1, 'h'], ['rain-tomorrow', 0, 'f']] },
      g: { s: 'this-good', o: [['price', 1, 'b'], ['thanks', 1, 'h']] },
      h: { s: 'nice-day', o: [['you-too', 1, null], ['thanks', 1, null]] } } },
    { id: 'lost', icon: '🧭', start: 'a', nodes: {
      a: { s: 'you-lost-q', o: [['lost', 1, 'b'], ['delicious', 0, 'a'], ['yes', 1, 'b']] },
      b: { s: 'where-go', o: [['station', 1, 'c'], ['airport', 1, 'c'], ['tired', 0, 'b']] },
      c: { s: 'straight-then-left', o: [['far', 1, 'd'], ['sorry', 0, 'c'], ['understand', 1, 'd']] },
      d: { s: 'five-min-walk', o: [['thanks-help', 1, 'e'], ['no', 0, 'd']] },
      e: { s: 'welcome', o: [['bye', 1, null], ['take-care', 1, null]] } } },
    { id: 'doctor', icon: '🩺', start: 'a', nodes: {
      a: { s: 'problem-q', o: [['headache', 1, 'b'], ['fever', 1, 'b'], ['stomachache', 1, 'b'], ['bus', 0, 'a']] },
      b: { s: 'since-when-q', o: [['three-days', 1, 'c'], ['since-yesterday', 1, 'c'], ['tomorrow', 0, 'b']] },
      c: { s: 'tablet', o: [['understand', 1, 'd'], ['thanks', 1, 'd'], ['milk', 0, 'c']] },
      d: { s: 'rest-water', o: [['thanks-help', 1, 'e'], ['rice', 0, 'd']] },
      e: { s: 'take-care', o: [['bye', 1, null], ['thanks', 1, null]] } } },
    { id: 'hotel', icon: '🏨', start: 'a', nodes: {
      a: { s: 'reservation-q', o: [['have-reservation', 1, 'b'], ['bill', 0, 'a']] },
      b: { s: 'passport-pls', o: [['passport', 1, 'c'], ['map', 0, 'b']] },
      c: { s: 'nights-q', o: [['two-nights', 1, 'd'], ['n-ten', 1, 'd'], ['tea', 0, 'c']] },
      d: { s: 'third-floor', o: [['breakfast-incl', 1, 'e'], ['wifi-q', 1, 'f'], ['happy', 0, 'd']] },
      e: { s: 'breakfast-8', o: [['thanks', 1, null], ['wifi-q', 1, 'f']] },
      f: { s: 'wifi-pass', o: [['thanks', 1, null], ['thank-so-much', 1, null]] } } },
    { id: 'dinner', icon: '🍛', start: 'a', nodes: {
      a: { s: 'come-dinner', o: [['thank-invite', 1, 'b'], ['yes-please', 1, 'b'], ['police', 0, 'a']] },
      b: { s: 'come-in', o: [['thanks', 1, 'c'], ['train-late', 0, 'b']] },
      c: { s: 'water-q', o: [['yes-please', 1, 'd'], ['no-thanks', 1, 'd'], ['five-oclock', 0, 'c']] },
      d: { s: 'dinner-ready', o: [['delicious', 1, 'e'], ['cold', 0, 'd']] },
      e: { s: 'more-q', o: [['enough', 1, 'f'], ['more', 1, 'f'], ['airport', 0, 'e']] },
      f: { s: 'visit-again', o: [['thank-so-much', 1, null], ['thanks', 1, null]] } } }
  ];

  // ---------- Audio stories: three levels, lines spoken one after another by two voices in turn
  // level 1: slow, text shown. level 2: normal speed, meaning hidden. level 3: audio only, then questions.
  B.TALES = [
    { id: 'morning', level: 1, icon: '🌅', lines: ['morning', 'how', 'fine', 'tea-or-coffee', 'tea', 'thanks'] },
    { id: 'shop', level: 1, icon: '🛒', lines: ['help-you-q', 'price', 'price-500', 'expensive', 'price-400', 'take'] },
    { id: 'visit', level: 1, icon: '🏡', lines: ['come-dinner', 'thank-invite', 'come-in', 'sit', 'water-q', 'yes-please'] },
    { id: 'train', level: 2, icon: '🚆', lines: ['train-q', 'leaves-six', 'platform-q', 'platform-two', 'tickets-two', 'seat-free', 'yes-please', 'train-late'] },
    { id: 'clinic', level: 2, icon: '🩺', lines: ['problem-q', 'headache', 'since-when-q', 'three-days', 'prescription-q', 'tablet', 'rest-water', 'thanks'] },
    { id: 'city', level: 2, icon: '🏙', lines: ['you-lost-q', 'lost', 'where-go', 'station', 'straight-then-left', 'five-min-walk', 'thanks-help', 'welcome'] },
    { id: 'job', level: 3, icon: '💼', lines: ['hello', 'intro-yourself', 'engineer', 'experience-q', 'experience-five', 'when-start', 'start-tomorrow', 'deadline-q', 'deadline-friday', 'well-done'] },
    { id: 'rain', level: 3, icon: '🌧', lines: ['raining', 'umbrella-q', 'take-mine', 'cold-outside', 'come-in', 'tea', 'power-cut', 'power-soon', 'dinner-ready', 'delicious'] },
    { id: 'fest', level: 3, icon: '🪔', lines: ['festival-q', 'festival-diwali', 'what-need', 'want-this', 'fixed-q', 'fixed-small', 'take', 'gift-q', 'gift-yes', 'nice-day'] }
  ];

  // ---------- Survival packs: the phrases you may need in a hurry, grouped by situation
  B.PACKS = [
    { id: 'emergency', icon: '🚨', ids: ['emergency', 'help', 'police', 'ambulance', 'call-doctor', 'lost', 'hurts', 'sick', 'stay-there', 'where-are-you', 'dont-understand', 'english-q', 'slowly', 'can-help'] },
    { id: 'health', icon: '🏥', ids: ['hospital', 'doctor', 'pharmacy', 'medicine', 'headache', 'fever', 'stomachache', 'cough', 'dizzy', 'sore-throat', 'toothache', 'allergic', 'allergic-nuts', 'since-yesterday', 'rest'] },
    { id: 'transport', icon: '🚆', ids: ['station', 'airport', 'bus', 'taxi', 'ticket', 'one-way', 'fare-q', 'which-bus', 'platform-q', 'meter', 'take-address', 'map', 'right-way-q', 'far', 'how-long', 'left', 'right', 'straight', 'stop'] },
    { id: 'stay', icon: '🏨', ids: ['hotel', 'have-reservation', 'passport', 'two-nights', 'breakfast-incl', 'wifi-q', 'wifi-pass', 'charge-phone', 'toilet', 'light-broken', 'fan-on', 'lock-door', 'leaving-today'] },
    { id: 'food', icon: '🍽', ids: ['hungry', 'water', 'glass-water', 'menu-pls', 'recommend', 'table-two', 'vegetarian', 'veg-dishes-q', 'notspicy', 'no-onion', 'allergic-nuts', 'more-water', 'take-away', 'delicious', 'enough', 'bill'] },
    { id: 'money', icon: '💱', ids: ['price', 'expensive', 'reduce', 'discount', 'cheaper', 'take', 'just-looking', 'card', 'pay-phone', 'receipt', 'atm', 'exchange-q', 'post-q', 'sim-card', 'no-bag'] },
    { id: 'talk', icon: '🗣', ids: ['hello', 'thanks', 'please', 'sorry', 'excuse', 'yes', 'no', 'dont-understand', 'repeat', 'slowly', 'write-down', 'how-say', 'what-mean', 'learning-lang', 'wait', 'call-me', 'phone-q'] },
    { id: 'time', icon: '⏱', ids: ['time', 'today', 'tomorrow', 'yesterday', 'five-min', 'open-q', 'close-q', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'n-one', 'n-two', 'n-three', 'n-five', 'n-ten', 'n-hundred'] }
  ];

  // ---------- Grammar cards: 60 seconds each. w = words of the example, g = what each word means, en = whole sentence.
  var C = function (r, w, g, en) { return { r: r, w: w, g: g, en: en }; };
  B.GRAM = {
    te: { wo: C('Telugu is Subject, Object, Verb. The verb comes last, and it carries the person: ending -ను means "I".', ['నేను', 'అన్నం', 'తింటాను'], ['I', 'rice', 'eat (I)'], 'I eat rice.'),
      pp: C('After the noun come short endings or words, not before it. లో = in, కి = to, నుండి = from.', ['నేను', 'ఇంటి', 'నుండి', 'వచ్చాను'], ['I', 'house’s', 'from', 'came'], 'I came from home.'),
      gn: C('Nouns take no gender word, but "he" and "she" differ: అతను, ఆమె. The verb ending follows: వెళ్ళాడు (he went), వెళ్ళింది (she went).', ['ఆమె', 'బడికి', 'వెళ్ళింది'], ['she', 'to school', 'went (she)'], 'She went to school.') },
    hi: { wo: C('Hindi is Subject, Object, Verb. The verb goes last, with the helping verb after it.', ['मैं', 'चावल', 'खाता', 'हूँ'], ['I', 'rice', 'eat', 'am'], 'I eat rice.'),
      pp: C('Hindi uses postpositions: they come after the noun. में = in, से = from, को = to, पर = on.', ['मैं', 'घर', 'से', 'आया'], ['I', 'house', 'from', 'came'], 'I came from home.'),
      gn: C('Every noun is masculine or feminine, and verbs and adjectives change to match: जाता (m), जाती (f).', ['लड़की', 'स्कूल', 'जाती', 'है'], ['girl', 'school', 'goes (f)', 'is'], 'The girl goes to school.') },
    kn: { wo: C('Kannada is Subject, Object, Verb. The verb sits at the end and shows who does it.', ['ನಾನು', 'ಅನ್ನ', 'ತಿನ್ನುತ್ತೇನೆ'], ['I', 'rice', 'eat (I)'], 'I eat rice.'),
      pp: C('Case endings join the noun: -ಲ್ಲಿ = in, -ಗೆ = to, -ಇಂದ = from.', ['ನಾನು', 'ಮನೆಯಿಂದ', 'ಬಂದೆ'], ['I', 'from home', 'came'], 'I came from home.'),
      gn: C('"He" is ಅವನು, "she" is ಅವಳು, "it" is ಅದು. The verb ending changes with them.', ['ಅವಳು', 'ಶಾಲೆಗೆ', 'ಹೋದಳು'], ['she', 'to school', 'went (she)'], 'She went to school.') },
    ta: { wo: C('Tamil is Subject, Object, Verb. The verb closes the sentence and carries the person.', ['நான்', 'சாதம்', 'சாப்பிடுகிறேன்'], ['I', 'rice', 'eat (I)'], 'I eat rice.'),
      pp: C('Endings and short words follow the noun: -இல் = in, -க்கு = to, இருந்து = from.', ['நான்', 'வீட்டில்', 'இருந்து', 'வந்தேன்'], ['I', 'in house', 'from', 'came'], 'I came from home.'),
      gn: C('Third person shows gender in the verb: அவன் சென்றான் (he went), அவள் சென்றாள் (she went), அது சென்றது (it went).', ['அவள்', 'பள்ளிக்குச்', 'சென்றாள்'], ['she', 'to school', 'went (she)'], 'She went to school.') },
    ml: { wo: C('Malayalam is Subject, Object, Verb. The verb comes last and is the same for every person.', ['ഞാൻ', 'ചോറ്', 'കഴിക്കുന്നു'], ['I', 'rice', 'eat'], 'I eat rice.'),
      pp: C('Endings join the noun: -ൽ = in, -ലേക്ക് = to. For "from" a word follows: നിന്ന്.', ['ഞാൻ', 'വീട്ടിൽ', 'നിന്ന്', 'വന്നു'], ['I', 'in house', 'from', 'came'], 'I came from home.'),
      gn: C('Verbs do not change for gender or person. Only pronouns do: അവൻ (he), അവൾ (she), അത് (it).', ['അവൾ', 'സ്കൂളിൽ', 'പോയി'], ['she', 'at school', 'went'], 'She went to school.') },
    bn: { wo: C('Bengali is Subject, Object, Verb. The verb comes last.', ['আমি', 'ভাত', 'খাই'], ['I', 'rice', 'eat'], 'I eat rice.'),
      pp: C('Endings join the noun: -তে = in, -কে = to. For "from" a word follows: থেকে.', ['আমি', 'বাড়ি', 'থেকে', 'এসেছি'], ['I', 'house', 'from', 'have come'], 'I have come from home.'),
      gn: C('Bengali has no grammatical gender. "সে" means he or she, and the verb is the same for both.', ['সে', 'স্কুলে', 'গেছে'], ['he or she', 'to school', 'has gone'], 'He or she has gone to school.') },
    mr: { wo: C('Marathi is Subject, Object, Verb. The verb sits last.', ['मी', 'भात', 'खातो'], ['I', 'rice', 'eat (m)'], 'I eat rice. (A woman says खाते.)'),
      pp: C('Endings join the noun: घर → घरात (in the house). Words like सोबत (with) follow the noun.', ['तो', 'माझ्या', 'सोबत', 'आला'], ['he', 'my', 'with', 'came'], 'He came with me.'),
      gn: C('Three genders: तो (m), ती (f), ते (n). The verb matches: गेला, गेली, गेले.', ['ती', 'शाळेत', 'गेली'], ['she', 'to school', 'went (she)'], 'She went to school.') },
    gu: { wo: C('Gujarati is Subject, Object, Verb. The verb comes last, with છું after it.', ['હું', 'ભાત', 'ખાઉં', 'છું'], ['I', 'rice', 'eat', 'am'], 'I eat rice.'),
      pp: C('Postpositions follow the noun: માં = in, થી = from, ને = to. Many join the noun: ઘરમાં.', ['તે', 'મારી', 'સાથે', 'આવ્યો'], ['he', 'my', 'with', 'came'], 'He came with me.'),
      gn: C('Three genders: ગયો (he went), ગઈ (she went), ગયું (it went). Verbs and adjectives match.', ['તે', 'શાળામાં', 'ગઈ'], ['she', 'in school', 'went (she)'], 'She went to school.') },
    as: { wo: C('Assamese is Subject, Object, Verb. The verb comes last.', ['মই', 'ভাত', 'খাওঁ'], ['I', 'rice', 'eat'], 'I eat rice.'),
      pp: C('Endings join the noun: -ত = in, -লৈ = to. For "from", পৰা follows the noun.', ['মই', 'ঘৰৰ', 'পৰা', 'আহিছোঁ'], ['I', 'of house', 'from', 'have come'], 'I have come from home.'),
      gn: C('Assamese has no grammatical gender. তেওঁ (respectful) and সি (familiar) mean he or she.', ['তেওঁ', 'স্কুললৈ', 'গ’ল'], ['he or she', 'to school', 'went'], 'He or she went to school.') },
    ko: { wo: C('Korean is Subject, Object, Verb, with small particles marking each role. The verb is last.', ['저는', '밥을', '먹어요'], ['I (topic)', 'rice (object)', 'eat'], 'I eat rice.'),
      pp: C('Particles follow the noun: 에 = to or at, 에서 = from or at (an action), 와/과 = with.', ['저는', '집에서', '왔어요'], ['I (topic)', 'from home', 'came'], 'I came from home.'),
      gn: C('Korean has no grammatical gender and no articles. 그녀 (she) exists, but names and titles are used more.', ['그녀는', '학교에', '갔어요'], ['she (topic)', 'to school', 'went'], 'She went to school.') },
    es: { wo: C('Spanish is Subject, Verb, Object. The subject is often dropped, and adjectives usually follow the noun.', ['Como', 'arroz', 'blanco'], ['I eat', 'rice', 'white'], 'I eat white rice.'),
      pp: C('Prepositions come before the noun: en = in, de = from or of, a = to, con = with.', ['Vengo', 'de', 'la', 'casa'], ['I come', 'from', 'the', 'house'], 'I come from the house.'),
      gn: C('Nouns are masculine or feminine, and articles and adjectives match: el libro rojo, la casa roja.', ['La', 'casa', 'es', 'roja'], ['the (f)', 'house', 'is', 'red (f)'], 'The house is red.') },
    de: { wo: C('In a main clause the verb is always second. If you start with a time word, the subject moves after the verb.', ['Heute', 'esse', 'ich', 'Reis'], ['today', 'eat', 'I', 'rice'], 'Today I eat rice.'),
      pp: C('Prepositions come before the noun and decide its case: mit (with) takes the dative, für (for) the accusative.', ['Ich', 'gehe', 'mit', 'meinem', 'Freund'], ['I', 'go', 'with', 'my (dative)', 'friend'], 'I go with my friend.'),
      gn: C('Three genders: der (m), die (f), das (n). Learn every noun together with its article.', ['Das', 'Mädchen', 'liest', 'die', 'Zeitung'], ['the (n)', 'girl', 'reads', 'the (f)', 'newspaper'], 'The girl reads the newspaper.') },
    fr: { wo: C('French is Subject, Verb, Object, but a pronoun object goes before the verb. Most adjectives follow the noun.', ['Je', 'le', 'mange'], ['I', 'it', 'eat'], 'I eat it.'),
      pp: C('Prepositions come before the noun: à = to or at, de = of or from, dans = in, avec = with.', ['Je', 'viens', 'de', 'la', 'maison'], ['I', 'come', 'from', 'the', 'house'], 'I come from the house.'),
      gn: C('Nouns are masculine or feminine, and articles and adjectives match: le livre rouge, la maison rouge.', ['La', 'maison', 'est', 'grande'], ['the (f)', 'house', 'is', 'big (f)'], 'The house is big.') },
    en: { wo: C('English is Subject, Verb, Object, and an adjective comes before its noun.', ['I', 'eat', 'white', 'rice'], ['subject', 'verb', 'adjective', 'object'], 'I eat white rice.'),
      pp: C('Prepositions come before the noun: in, on, at, from, with.', ['I', 'came', 'from', 'the', 'house'], ['I', 'came', 'from', 'the', 'house'], 'I came from the house.'),
      gn: C('English nouns have no grammatical gender. Only the pronouns he, she and it, and his and her, show it.', ['She', 'went', 'to', 'school'], ['she', 'went', 'to', 'school'], 'She went to school.') },
    or: { wo: C('Odia is Subject, Object, Verb. The verb comes last.', ['ମୁଁ', 'ଭାତ', 'ଖାଏ'], ['I', 'rice', 'eat'], 'I eat rice.'),
      pp: C('Endings join the noun: -ରେ = in, -କୁ = to, -ରୁ = from.', ['ମୁଁ', 'ଘରୁ', 'ଆସିଛି'], ['I', 'from home', 'have come'], 'I have come from home.'),
      gn: C('Odia has no grammatical gender. ସେ means he or she, and the verb is the same.', ['ସେ', 'ସ୍କୁଲକୁ', 'ଗଲା'], ['he or she', 'to school', 'went'], 'He or she went to school.') },
    ne: { wo: C('Nepali is Subject, Object, Verb. The verb comes last.', ['म', 'भात', 'खान्छु'], ['I', 'rice', 'eat'], 'I eat rice.'),
      pp: C('Postpositions follow the noun: मा = in, बाट = from, लाई = to. Many join the noun: घरमा.', ['म', 'घरबाट', 'आएँ'], ['I', 'from home', 'came'], 'I came from home.'),
      gn: C('Nouns have no gender, but a past verb can show it: गयो (he went), गई (she went).', ['उनी', 'स्कुल', 'गइन्'], ['she (respectful)', 'school', 'went'], 'She went to school.') },
    ja: { wo: C('Japanese is Subject, Object, Verb, with particles marking each role. The verb is last.', ['わたしは', 'ごはんを', 'たべます'], ['I (topic)', 'rice (object)', 'eat'], 'I eat rice.'),
      pp: C('Particles come after the noun: に = to or at, で = at or by, から = from, と = with.', ['わたしは', 'いえ', 'から', 'きました'], ['I (topic)', 'home', 'from', 'came'], 'I came from home.'),
      gn: C('Japanese has no grammatical gender and no articles. Verbs do not change for who does the action.', ['かのじょは', 'がっこうに', 'いきました'], ['she (topic)', 'to school', 'went'], 'She went to school.') }
  };
})(window.B = window.B || {});
