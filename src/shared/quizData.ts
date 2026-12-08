export type GamePhase = 'LOBBY' | 'QUESTION' | 'REVEAL' | 'LEADERBOARD' | 'PODIUM';

export type AnswerIndex = 0 | 1 | 2 | 3;

export interface QuizQuestion {
  id: number;
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: AnswerIndex;
  explanation: string;
}

export interface PlayerAvatar {
  id: string;
  label: string;
}

export const PLAYER_AVATARS: PlayerAvatar[] = [
  { id: 'dreidel', label: 'סביבון' },
  { id: 'menorah', label: 'חנוכייה' },
  { id: 'sufganiya', label: 'סופגנייה' },
  { id: 'oil', label: 'כד שמן' },
  { id: 'coins', label: 'מטבעות' },
  { id: 'candle', label: 'נר מאיר' },
];

export interface AnswerTheme {
  index: AnswerIndex;
  name: string;
  shape: 'triangle' | 'diamond' | 'circle' | 'square';
  bg: string;
  hoverBg: string;
  activeBg: string;
  border: string;
  ring: string;
}

export const ANSWER_THEMES: [AnswerTheme, AnswerTheme, AnswerTheme, AnswerTheme] = [
  {
    index: 0,
    name: 'אדום',
    shape: 'triangle',
    bg: 'bg-[#E11D48]',
    hoverBg: 'hover:bg-[#BE123C]',
    activeBg: 'bg-[#9F1239]',
    border: 'border-[#FB7185]/40',
    ring: 'focus-visible:ring-[#FB7185]',
  },
  {
    index: 1,
    name: 'כחול',
    shape: 'diamond',
    bg: 'bg-[#2563EB]',
    hoverBg: 'hover:bg-[#1D4ED8]',
    activeBg: 'bg-[#1E40AF]',
    border: 'border-[#60A5FA]/40',
    ring: 'focus-visible:ring-[#60A5FA]',
  },
  {
    index: 2,
    name: 'כתום',
    shape: 'circle',
    bg: 'bg-[#D97706]',
    hoverBg: 'hover:bg-[#B45309]',
    activeBg: 'bg-[#92400E]',
    border: 'border-[#FBBF24]/40',
    ring: 'focus-visible:ring-[#FBBF24]',
  },
  {
    index: 3,
    name: 'ירוק',
    shape: 'square',
    bg: 'bg-[#059669]',
    hoverBg: 'hover:bg-[#047857]',
    activeBg: 'bg-[#065F46]',
    border: 'border-[#34D399]/40',
    ring: 'focus-visible:ring-[#34D399]',
  },
];

export const QUESTION_DURATION_SECONDS = 20;
export const QUESTION_DURATION_MS = QUESTION_DURATION_SECONDS * 1000;

export const HANUKKAH_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'יסודות החג',
    question: 'כמה ימים חוגגים את חג החנוכה?',
    options: ['שבעה ימים', 'שמונה ימים', 'עשרה ימים', 'שישה ימים'],
    correctIndex: 1,
    explanation: 'חג החנוכה נמשך שמונה ימים לזכר נס פך השמן שדלק שמונה ימים.',
  },
  {
    id: 2,
    category: 'נס פך השמן',
    question: 'לכמה ימים היה אמור להספיק פך השמן הטהור שמצאו המכבים?',
    options: ['יומיים', 'שלושה ימים', 'יום אחד בלבד', 'ארבעה ימים'],
    correctIndex: 2,
    explanation: 'בפך היה שמן להדלקת המנורה ליום אחד בלבד, ובנס הוא דלק שמונה ימים.',
  },
  {
    id: 3,
    category: 'לוח השנה העברי',
    question: 'באיזה תאריך עברי מדליקים את הנר הראשון של חנוכה?',
    options: ['כ"ה בכסלו', 'ט"ו בכסלו', 'כ"ה בחשוון', 'א׳ בטבת'],
    correctIndex: 0,
    explanation: 'חנוכה מתחיל בערב כ"ה בכסלו ונמשך עד ב׳ או ג׳ בטבת.',
  },
  {
    id: 4,
    category: 'הדלקת נרות',
    question: 'כמה נרות מדליקים בסך הכול בחנוכייה בכל שמונת ימי החנוכה, כולל השמש?',
    options: ['36 נרות', '40 נרות', '44 נרות', '48 נרות'],
    correctIndex: 2,
    explanation: 'בכל ערב מדליקים בין 1 ל-8 נרות (סה"כ 36) בתוספת שמש בכל ערב (8) = 44 נרות.',
  },
  {
    id: 5,
    category: 'היסטוריה',
    question: 'איזו משפחה הנהיגה את מרד היהודים נגד השלטון היווני-סלאוקי?',
    options: ['משפחת דוד', 'משפחת החשמונאים', 'משפחת שאול', 'משפחת בר כוכבא'],
    correctIndex: 1,
    explanation: 'מתתיהו החשמונאי וחמשת בניו הנהיגו את המרד שהביא לשחרור ירושלים והמקדש.',
  },
  {
    id: 6,
    category: 'היסטוריה',
    question: 'מי היה המלך היווני-סלאוקי שגזר גזירות קשות נגד שמירת המצוות?',
    options: ['אלכסנדר מוקדון', 'נבוכדנצר', 'אנטיוכוס הרביעי', 'הורדוס'],
    correctIndex: 2,
    explanation: 'אנטיוכוס הרביעי אפיפנס אסר על ברית מילה, שמירת שבת ולימוד תורה.',
  },
  {
    id: 7,
    category: 'מסורת ולשון',
    question: 'מהם ראשי התיבות המפורסמים של המילה "מכבי"?',
    options: [
      'מגן כל בני ישראל',
      'מי כמוכה באלים ה׳',
      'מלכות כהונה בישראל',
      'מנצח כל בוא יבוא',
    ],
    correctIndex: 1,
    explanation: 'האותיות מכב"י הן ראשי התיבות של הפסוק "מי כמוכה באלים ה׳" (שמות ט"ו).',
  },
  {
    id: 8,
    category: 'הדלקת נרות',
    question: 'מה שמו של הנר המיוחד בחנוכייה שבאמצעותו מדליקים את שאר הנרות?',
    options: ['המוביל', 'הראשון', 'השמש', 'המאור'],
    correctIndex: 2,
    explanation: 'השמש ממוקם לרוב מעל או בצד שאר הנרות ומשמש להדלקתם וכאור שמותר להשתמש בו.',
  },
  {
    id: 9,
    category: 'מנהגי הסביבון',
    question: 'אילו ארבע אותיות מופיעות על סביבון בארץ ישראל?',
    options: ['נ, ג, ה, ש', 'נ, ג, ה, פ', 'ח, נ, ו, כ', 'מ, כ, ב, י'],
    correctIndex: 1,
    explanation: 'בארץ ישראל מופיעות האותיות נ-ג-ה-פ: "נס גדול היה פה".',
  },
  {
    id: 10,
    category: 'מנהגי הסביבון',
    question: 'מה פירוש האות ש׳ שמופיעה על סביבונים בחוץ לארץ?',
    options: ['שמחה', 'שלום', 'שם (נס גדול היה שם)', 'שמונה'],
    correctIndex: 2,
    explanation: 'בחוץ לארץ כתוב נ-ג-ה-ש: "נס גדול היה שם", כי הנס התרחש בארץ ישראל.',
  },
  {
    id: 11,
    category: 'הלכה ומנהג',
    question: 'לפי פסק ההלכה (כבית הלל), כיצד מדליקים את נרות החנוכה מלילה ללילה?',
    options: [
      'פוחתים והולכים מ-8 ל-1',
      'מוסיפים והולכים מ-1 ל-8',
      'מדליקים 8 נרות בכל ערב',
      'מדליקים רק נר אחד בכל ערב',
    ],
    correctIndex: 1,
    explanation: 'בית הלל פסקו "מעלין בקודש ואין מורידין", ולכן מוסיפים נר בכל ערב.',
  },
  {
    id: 12,
    category: 'הלכה ומנהג',
    question: 'כשמניחים נרות מימין לשמאל, מאיזה צד מתחילים לברך ולהדליק בפועל?',
    options: [
      'מצד ימין אל השמאל',
      'מהאמצע לצדדים',
      'מצד שמאל — מהנר החדש של היום',
      'אין חשיבות לסדר ההדלקה',
    ],
    correctIndex: 2,
    explanation: 'מתחילים להדליק מהנר השמאלי ביותר (החדש שהוספנו הערב) וממשיכים ימינה.',
  },
  {
    id: 13,
    category: 'מאכלי החג',
    question: 'מדוע נהוג לאכול סופגניות ולביבות בחג החנוכה?',
    options: [
      'כי הן עשויות מתבואת החורף',
      'זכר לנס פך השמן שבמקדש',
      'כי המכבים אפו אותן בדרך לקרב',
      'זכר ללחם הפנים שבמשכן',
    ],
    correctIndex: 1,
    explanation: 'הטיגון בשמן עמוק מזכיר את נס השמן הטהור שדלק שמונה ימים במנורה.',
  },
  {
    id: 14,
    category: 'שירים ופיוטים',
    question: 'איזה פיוט מסורתי נהוג לשיר מיד לאחר הדלקת נרות חנוכה?',
    options: ['אדון עולם', 'מעוז צור ישועתי', 'לכה דודי', 'שלום עליכם'],
    correctIndex: 1,
    explanation: 'הפיוט "מעוז צור ישועתי" חובר בימי הביניים ומסכם את גאולות עם ישראל.',
  },
  {
    id: 15,
    category: 'דמויות מופת',
    question: 'מי הייתה הגיבורה מהמסורת הקשורה לחנוכה שהשקתה בחלב והכניעה את שר הצבא הולופרנס?',
    options: ['דבורה הנביאה', 'אסתר המלכה', 'יהודית', 'רות המואביה'],
    correctIndex: 2,
    explanation: 'סיפור יהודית והולופרנס נקשר לחנוכה ולמנהג אכילת מאכלי חלב בחג.',
  },
  {
    id: 16,
    category: 'שירי חנוכה',
    question: 'איזה שיר חנוכה ידוע כוללת השורה "כָּל אֶחָד הוּא אוֹר קָטָן, וְכֻלָּנוּ אוֹר אֵיתָן"?',
    options: ['מי ימלל', 'סביבון סוב סוב סוב', 'באנו חושך לגרש', 'ימי החנוכה'],
    correctIndex: 2,
    explanation: '"באנו חושך לגרש" נכתב על ידי שרה לוי-תנאי והפך לאחד משירי החג האהובים.',
  },
  {
    id: 17,
    category: 'הלכה ומנהג',
    question: 'כמה ברכות מברכים בהדלקת נרות חנוכה בלילה הראשון?',
    options: ['ברכה אחת', 'שתי ברכות', 'שלוש ברכות', 'ארבע ברכות'],
    correctIndex: 2,
    explanation: 'בלילה הראשון מברכים שלוש ברכות: להדליק נר, שעשה ניסים, ושהחיינו.',
  },
  {
    id: 18,
    category: 'הלכה ומנהג',
    question: 'כמה ברכות מברכים בהדלקת נרות חנוכה מהלילה השני ועד השמיני?',
    options: ['ברכה אחת', 'שתי ברכות', 'שלוש ברכות', 'חמש ברכות'],
    correctIndex: 1,
    explanation: 'מהלילה השני ואילך מברכים שתי ברכות בלבד (ללא ברכת שהחיינו).',
  },
  {
    id: 19,
    category: 'תפילה',
    question: 'איזו תפילת הודיה מוסיפים בתפילת העמידה ובברכת המזון בכל ימי החנוכה?',
    options: ['יעלה ויבוא', 'על הניסים', 'נחם', 'אבינו מלכנו'],
    correctIndex: 1,
    explanation: 'מוסיפים את קטע "על הניסים" המתאר את נצחון החשמונאים בימי מתתיהו.',
  },
  {
    id: 20,
    category: 'הלכה ומנהג',
    question: 'מה אסור לעשות לאורם של נרות החנוכה עצמם (מלבד השמש)?',
    options: [
      'להביט בהם',
      'לשיר לידם',
      'להשתמש באורם לעבודה או לקריאה',
      'להציב אותם ליד החלון',
    ],
    correctIndex: 2,
    explanation: 'על הנרות נאמר "ואין לנו רשות להשתמש בהם אלא לראותם בלבד".',
  },
  {
    id: 21,
    category: 'היסטוריה וגיאוגרפיה',
    question: 'באיזה יישוב התגורר מתתיהו הכהן ושם החל מרד החשמונאים?',
    options: ['צפת', 'מודיעין', 'יריחו', 'טבריה'],
    correctIndex: 1,
    explanation: 'מתתיהו ובניו התגוררו במודיעין, ושם הונף דגל המרד נגד שליחי אנטיוכוס.',
  },
  {
    id: 22,
    category: 'נס פך השמן',
    question: 'מה הוכיח לחשמונאים כי פך השמן שמצאו במקדש נותר טהור?',
    options: [
      'צבעו הזהוב של השמן',
      'שהיה חתום בחותמו של הכהן הגדול',
      'שהיה עשוי מזכוכית שקופה',
      'שריחו היה חזק במיוחד',
    ],
    correctIndex: 1,
    explanation: 'הפך נמצא מונח כשהוא חתום בחותמו של הכהן הגדול ולכן לא נטמא.',
  },
  {
    id: 23,
    category: 'הלכה ומנהג',
    question: 'בערב שבת של חנוכה, איזה סדר הדלקה הוא הנכון?',
    options: [
      'קודם נרות שבת ואחר כך חנוכה',
      'קודם נרות חנוכה ואחר כך נרות שבת',
      'מדליקים אותם יחד באותה דקה',
      'מדליקים חנוכייה רק במוצאי שבת',
    ],
    correctIndex: 1,
    explanation: 'מדליקים קודם נרות חנוכה, שכן לאחר הדלקת נרות שבת כבר נכנסה השבת ואסור להבעיר אש.',
  },
  {
    id: 24,
    category: 'היסטוריה',
    question: 'מי מבין חמשת בניו של מתתיהו הכהן זכה לכינוי "המכבי" והנהיג את הצבא?',
    options: ['יונתן', 'שמעון', 'יהודה', 'אלעזר'],
    correctIndex: 2,
    explanation: 'יהודה המכבי היה המפקד האגדי של צבא החשמונאים עד לנפילתו בקרב אלעשה.',
  },
  {
    id: 25,
    category: 'היסטוריה',
    question: 'איזה מבניו של מתתיהו גילה אומץ לב נדיר בקרב בית זכריה כשהסתער על פיל מלחמה?',
    options: ['יוחנן הגדי', 'אלעזר החורני', 'שמעון התרסי', 'יונתן הוופסי'],
    correctIndex: 1,
    explanation: 'אלעזר החורני דקר את הפיל שעליו חשב שרוכב המלך, ונמחץ תחתיו.',
  },
  {
    id: 26,
    category: 'מנהגי החג',
    question: 'איזו מתנה מסורתית נהוג להעניק לילדים בחנוכה, וקיבלה גם גרסה משוקולד?',
    options: ['אפיקומן', 'משלוח מנות', 'דמי חנוכה (געלט)', 'אתרוג'],
    correctIndex: 2,
    explanation: 'מנהג דמי החנוכה נועד לשמח את הילדים ולחנכם לצדקה, ומטבעות השוקולד הפכו לסמל מתוק שלו.',
  },
  {
    id: 27,
    category: 'שירי חנוכה',
    question: 'בשיר "מי ימלל גבורות ישראל", מי הגואל שהקים לעם בימים ההם?',
    options: ['שמשון', 'מכבי', 'גדעון', 'יהושע'],
    correctIndex: 1,
    explanation: '"בימים ההם בזמן הזה מכבי מושיע ופודה" — שורה מתוך שירו של מנשה רבינא.',
  },
  {
    id: 28,
    category: 'לשון ומסורת',
    question: 'מהו אחד ההסברים המפורסמים לשם "חנוכה"?',
    options: [
      'חניית העם במדבר',
      'חנו בכ"ה — נחו מאויביהם בכ"ה בכסלו וחנוכת המזבח',
      'חנון ורחום',
      'חינוך הבנים למצוות',
    ],
    correctIndex: 1,
    explanation: 'בספר המקבים ובחז"ל מוזכרת גם חנוכת המזבח וגם הדרשה "חנו כ"ה" — נחו מהמלחמה בכ"ה בכסלו.',
  },
  {
    id: 29,
    category: 'משחק הסביבון',
    question: 'במשחק סביבון קלאסי עם קופה, על איזו אות צריך ליפול כדי לזכות בכל הקופה?',
    options: ['נ׳ (נישט / כלום)', 'ג׳ (גאנץ / הכול)', 'ה׳ (האלב / חצי)', 'פ׳ / ש׳ (שטעל / שים)'],
    correctIndex: 1,
    explanation: 'האות ג׳ מייצגת ביידיש "גאנץ" (הכול) — המזכה את המסובב בכל תכולת הקופה.',
  },
  {
    id: 30,
    category: 'חגיגות ואמנות',
    question: 'בנוסף להדלקת הנרות, איזו תפילת שבח שלמה נאמרת בכל שמונת ימי החנוכה בבוקר?',
    options: ['הלל שלם', 'סליחות', 'תקיעת שופר', 'הבדלה'],
    correctIndex: 0,
    explanation: 'בכל שמונת ימי החנוכה אומרים הלל שלם בברכה בתפילת שחרית מתוך שמחה על הנס.',
  },
];

export interface PlayerPublic {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  correctCount: number;
  connected: boolean;
  hasAnswered: boolean;
}

export interface QuestionPublic {
  index: number;
  total: number;
  category: string;
  question: string;
  options: [string, string, string, string];
}

export interface RevealData {
  correctIndex: AnswerIndex;
  explanation: string;
  counts: [number, number, number, number];
}

export interface PlayerLastResult {
  questionIndex: number;
  selectedIndex: AnswerIndex | null;
  isCorrect: boolean;
  pointsEarned: number;
  streak: number;
  rank: number;
  totalPlayers: number;
}

export interface RoomPublicState {
  pin: string;
  phase: GamePhase;
  questionIndex: number;
  totalQuestions: number;
  question: QuestionPublic | null;
  questionEndsAt: number | null;
  serverNow: number;
  answeredCount: number;
  players: PlayerPublic[];
  reveal: RevealData | null;
}

export type ClientToServerMessage =
  | { type: 'host:create' }
  | { type: 'host:reconnect'; pin: string; hostToken: string }
  | { type: 'host:start'; pin: string; hostToken: string }
  | { type: 'host:skip'; pin: string; hostToken: string }
  | { type: 'host:reveal'; pin: string; hostToken: string }
  | { type: 'host:next'; pin: string; hostToken: string }
  | { type: 'host:restart'; pin: string; hostToken: string }
  | { type: 'player:join'; pin: string; name: string; avatar: string }
  | { type: 'player:reconnect'; pin: string; playerId: string }
  | { type: 'player:answer'; pin: string; playerId: string; answerIndex: AnswerIndex };

export type ServerToClientMessage =
  | { type: 'room:created'; pin: string; hostToken: string; state: RoomPublicState }
  | { type: 'player:joined'; playerId: string; state: RoomPublicState }
  | { type: 'room:state'; state: RoomPublicState; yourResult?: PlayerLastResult | null }
  | { type: 'player:answer_ack'; answerIndex: AnswerIndex }
  | { type: 'error'; message: string };
