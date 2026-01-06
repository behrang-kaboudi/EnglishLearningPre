const { ipaToTokenObjects } = require("./ipa/ipaTokenizer");
//با توجه به توابع زیر
// const ipaJobs = {
//   p: "پلیس",
//   b: "بدن ساز",
//   t: "تابلو فروش",
//   d: "دندان‌پزشک ",
//   k: "کشاورز",
//   ɡ: "گارسون",

//   f: "فضانورد",
//   v: "وکیل",
//   s: "سرباز",
//   z: "زنبوردار",
//   ʃ: "شکارچی",
//   h: "مدیر هتل",
//   m: "مکانیک",
//   n: "نجار",
//   l: "لوله‌کش",
//   r: "راننده",
//   j: "یراق فروش",
//   tʃ: "چوپان",
//   ʤ: "جواهرساز",
//   ʒ: "ژیمناست",
//   ʊ: "اُوستای بنا",
//   e: "اٍمتحان گیر", //job,
//   æ: "اّنبار دار",
//   ʌ: "آشپز",
//   o: "اُپراتور",
// };
// const wordsBySound = {
//   p: [
//     "پتو",
//     "پنجره",
//     "پیچ",
//     "پرچم",
//     "پنگوئن",
//     "پلنگ",
//     "پسته",
//     "پیاز",
//     "پلاک",
//     "پیکان",
//     "پشم",
//     "پشه",
//     "پول",
//     "پالتو",
//   ],

//   b: [
//     "ببر",
//     "برگ",
//     "بشقاب",
//     "بطری",
//     "بادکنک",
//     "بال",
//     "بوق",
//     "بند",
//     "بوته",
//     "بیل",
//     "بار",
//     "برف",
//     "بستنی",
//     "بغل",
//   ],

//   t: [
//     "توپ",
//     "تبر",
//     "تشت",
//     "تاج",
//     "تخت",
//     "تیر",
//     "تیشه",
//     "تله",
//     "تنگ",
//     "تنور",
//     "ترمز",
//     "ترازو",
//     "تپه",
//     "توت",
//   ],

//   d: [
//     "در",
//     "دیوار",
//     "درخت",
//     "دکمه",
//     "داس",
//     "دَف",
//     "دیگ",
//     "دست",
//     "دُم",
//     "دانه",
//     "دلفین",
//     "دندان",
//     "دوربین",
//   ],

//   k: [
//     "کاسه",
//     "کلاه",
//     "کتاب",
//     "کبوتر",
//     "کرگدن",
//     "کرم",
//     "کلید",
//     "کفش",
//     "کمد",
//     "کوزه",
//     "کلوخ",
//     "کاغذ",
//     "کبریت",
//     "کَندو",
//     "کاج",
//   ],

//   ɡ: [
//     "گربه",
//     "گوسفند",
//     "گوزن",
//     "گوجه",
//     "گلدان",
//     "گیره",
//     "گچ",
//     "گرز",
//     "گُل",
//     "گوش",
//     "گیتار",
//     "گهواره",
//     "گندم",
//     "گاو",
//     "گلابی",
//   ],

//   f: [
//     "فیل",
//     "فک",
//     "فنجان",
//     "فرش",
//     "فنر",
//     "فتیله",
//     "فندق",
//     "فشنگ",
//     "فرغون",
//     "فلاسک",
//     "فلش",
//     "فلوت",
//     "فریم",
//     "فانوس",
//     "فرفره",
//   ],

//   v: [
//     "وان",
//     "واکسن",
//     "واشر",
//     "واکمن",
//     "واکس",
//     "وال",
//     "وزغ",
//     "ورق",
//     "ویولن",
//     "ویترین",
//     "ویلچر",
//   ],

//   s: [
//     "سگ",
//     "سنگ",
//     "سکه",
//     "سبد",
//     "سیب",
//     "سوزن",
//     "ساعت",
//     "سطل",
//     "سقف",
//     "سفره",
//     "سنجاق",
//     "سایه",
//     "سرنگ",
//     "سمور",
//   ],

//   z: [
//     "زنبور",
//     "زرافه",
//     "زغال",
//     "زنجیر",
//     "زرشک",
//     "زردآلو",
//     "زمین",
//     "زنگ",
//     "زیتون",
//     "زین",
//     "زغال‌سنگ",
//     "زورق",
//   ],

//   ʃ: [
//     "شیر",
//     "شتر",
//     "شانه",
//     "شلوار",
//     "شمع",
//     "شیشه",
//     "شکوفه",
//     "شلنگ",
//     "شمشیر",
//     "شاخ",
//     "شکم",
//     "شهاب",
//     "شهاب‌سنگ",
//     "شاتل",
//   ],

//   h: [
//     "هواپیما",
//     "هندوانه",
//     "هفت‌تیر",
//     "هسته",
//     "هیزم",
//     "هُدهُد",
//     "هشت‌پا",
//     "هویه",
//     "هالتر",
//     "هواکش",
//     "هلو",
//     "هلیکوپتر",
//     "هویج",
//     "حوله",
//     "همبرگر",
//   ],

//   m: [
//     "میز",
//     "مگس",
//     "مار",
//     "ماه",
//     "مهر",
//     "موز",
//     "مرغ",
//     "موش",
//     "مخزن",
//     "ملخ",
//     "مروارید",
//     "مشعل",
//     "ملاقه",
//     "میکروفن",
//     "مته",
//   ],

//   n: [
//     "نان",
//     "نخ",
//     "نهنگ",
//     "نمک",
//     "نرده",
//     "نعل",
//     "نقاب",
//     "نرده",
//     "نردبان",
//     "نی",
//     "نیمکت",
//     "نیزه",
//     "نوار",
//     "نارنگی",
//     "نخود",
//   ],

//   l: [
//     "لاک",
//     "لوله",
//     "لیوان",
//     "لنگر",
//     "لکه",
//     "لانه",
//     "لباس",
//     "لامپ",
//     "لپتاپ",
//     "لواش",
//     "لپه",
//     "لانه",
//     "لگن",
//     "لبو",
//     "لک‌لک",
//   ],

//   r: [
//     "راه",
//     "ران",
//     "روباه",
//     "رگ",
//     "رود",
//     "ریش",
//     "ریسمان",
//     "رنگ",
//     "ریگ",
//     "رنده",
//     "رینگ",
//     "روکش",
//     "رکاب",
//     "روده",
//     "رعد",
//   ],

//   j: [
//     "یخ",
//     "یال",
//     "یخچال",
//     "یاسمین",
//     "یدک کش",
//     "یاقوت",
//     "یشم",
//     "یوزپلنگ",
//     "یارو",
//     "یونجه",
//     "یخچال",
//     "یقه",
//     "یادگار",
//   ],

//   tʃ: [
//     "چاقو",
//     "چتر",
//     "چنگال",
//     "چکش",
//     "چشم",
//     "چاه",
//     "چرخ",
//     "چراغ",
//     "چوب",
//     "چسب",
//     "چاهک",
//     "چنار",
//     "چرم",
//     "چاق",
//     "چنگ",
//   ],

//   ʤ: [
//     "جغد",
//     "جوجه",
//     "جعبه",
//     "جارو",
//     "جوشکار",
//     "جیرجیرک",
//     "جلو",
//     "جنگل",
//     "جسد",
//     "جگر",
//     "جوراب",
//     "جعبه‌ابزار",
//     "جنگی",
//     "جت",
//     "جغجغه",
//   ],

//   ʒ: [
//     "ژاکت",
//     "ژیلت",
//     "ژتون",
//     "ژله",
//     "ژامبون",
//     "ژنراتور",
//     "ژورنال",
//     "ژورنالیست",
//     "ژاندارم",
//     "ژیمناست",
//     "ژلاتین",
//     "ژنرال",
//   ],
//   ɣ: [
//     "غذا",
//     "غار",
//     "قوری",
//     "غلتک",
//     "غنچه",
//     "قاشق",
//     "قصر",
//     "قمقمه",
//     "قاصدک",
//     "قلم",
//     "قورباغه",
//   ],
//   x: [
//     "خر",
//     "خروس",
//     "خاک",
//     "خامه",
//     "خربزه",
//     "خرگوش",
//     "خزه",
//     "خشت",
//     "خنجر",
//     "خون",
//     "خودکار",
//     "خیاط",
//     "خیمه",
//   ],

//   o: [
//     "اُردک",
//     "اُپال",
//     "اُرگ",
//     "اُسطوانه",
//     "اوکالیپتوس",
//     "اوپراتور",
//     "اُتیل",
//     "اُپرا",
//     "اُتاق",
//     "اُزون",
//     "اُرکیده",
//     "اُرنج",
//     "اُفتاد",
//   ],

//   ʊ: ["اوتوبوس", "عُود", "اوورژانس", "اوزونبُرون"],

//   e: [
//     "اِستکان",
//     "اِسکناس",
//     "اِستخر",
//     "اِسکی",
//     "اِسپری",
//     "اِسکوتر",
//     "اِسکنر",
//     "اِسپیکر",
//     "اِستریو",
//     "اِسمارتیز",
//     "اِسلیپ",
//     "اِستند",
//     "اِسپا",
//   ],

//   æ: [
//     "اَبر",
//     "اَسب",
//     "اَرابه",
//     "اَنگشت",
//     "اَنبه",
//     "اَرز",
//     "عشایر",
//     "اَلماس",
//     "عطار",
//     "اَکلیل",
//     "اَشک",
//     "اَهریمن",
//     "اَپل",
//     "اَخبار",
//   ],

//   ʌ: [
//     "آب",
//     "آجر",
//     "آهن",
//     "آهو",
//     "آتش",
//     "آچار",
//     "آکواریوم",
//     "آمبولانس",
//     "آینه",
//     "آفتاب",
//     "آرنج",
//     "آسیا",
//     "آبشار",
//     "آویشن",
//     "آرد",
//   ],

//   ɪ: [
//     "ایلان ماسک",
//     "ایمیل",
//     "اینستاگرام",
//     "ایگِل",
//     "ایستگاه",
//     "ایزوگام",
//     "اینفلوئنسر",
//     "ایستک",
//     "ایل",
//     "ایکس",
//     "ایموجی",
//     "ایوانکا",
//     "اینترویو",
//   ],
// };
const wordsBySound = {
  p: [
    { fa: "پَتو", pinglish: "patu", num: 16001 },
    { fa: "پنجره", pinglish: "panjare", num: 16002 },
    { fa: "پیچ", pinglish: "pich", num: 16003 },
    { fa: "پرچم", pinglish: "parcham", num: 16004 },
    { fa: "پنگوئَن", pinglish: "penguen", num: 16005 },
    { fa: "پَلنگ", pinglish: "palang", num: 16006 },
    { fa: "پِسته", pinglish: "peste", num: 16007 },
    { fa: "پیاز", pinglish: "piaz", num: 16008 },
    { fa: "پلاک", pinglish: "pelak", num: 16009 },
    { fa: "پیکان", pinglish: "peikan", num: 16010 },
    { fa: "پَشْم", pinglish: "pashm", num: 16011 },
    { fa: "پَشه", pinglish: "pashe", num: 16012 },
    { fa: "پول", pinglish: "pul", num: 16013 },
    { fa: "پالتو", pinglish: "palto", num: 16014 },
  ],

  b: [
    { fa: "بَبْر", pinglish: "babr", num: 2001 },
    { fa: "برگ", pinglish: "barg", num: 2002 },
    { fa: "بُشقاب", pinglish: "boshghab", num: 2003 },
    { fa: "بطری", pinglish: "botri", num: 2004 },
    { fa: "بادکنک", pinglish: "badkonak", num: 2005 },
    { fa: "بال", pinglish: "bal", num: 2006 },
    { fa: "بوق", pinglish: "buq", num: 2007 },
    { fa: "بند", pinglish: "band", num: 2008 },
    { fa: "بوته", pinglish: "bute", num: 2009 },
    { fa: "بیل", pinglish: "bil", num: 2010 },
    { fa: "بانک", pinglish: "bank", num: 2011 },
    { fa: "برف", pinglish: "barf", num: 2012 },
    { fa: "بستنی", pinglish: "bastani", num: 2013 },
    { fa: "بُغچه", pinglish: "baghche", num: 2014 },
  ],

  t: [
    { fa: "توپ", pinglish: "tup", num: 20001 },
    { fa: "تبر", pinglish: "tabar", num: 20002 },
    { fa: "تشت", pinglish: "tasht", num: 20003 },
    { fa: "تاج", pinglish: "taj", num: 20004 },
    { fa: "تخت", pinglish: "takht", num: 20005 },
    { fa: "تیر", pinglish: "tir", num: 20006 },
    { fa: "تیشه", pinglish: "tishe", num: 20007 },
    { fa: "تله", pinglish: "tale", num: 20008 },
    { fa: "تُنگ", pinglish: "tang", num: 20009 },
    { fa: "تَنْ اور", pinglish: "tanur", num: 20010 },
    { fa: "طناب", pinglish: "tanb", num: 20011 },
    { fa: "تَرازو", pinglish: "tarazu", num: 20012 },
    { fa: "تپِّه", pinglish: "tappe", num: 20013 },
    { fa: "توت", pinglish: "tut", num: 20014 },
  ],

  d: [
    { fa: "در", pinglish: "dar", num: 4001 },
    { fa: "دیوار", pinglish: "divar", num: 4002 },
    { fa: "درخت", pinglish: "derakht", num: 4003 },
    { fa: "دکمه", pinglish: "dokme", num: 4004 },
    { fa: "داس", pinglish: "das", num: 4005 },
    { fa: "دَف", pinglish: "daf", num: 4006 },
    { fa: "دیگ", pinglish: "dig", num: 4007 },
    { fa: "دست", pinglish: "dast", num: 4008 },
    { fa: "دُم", pinglish: "dom", num: 4009 },
    { fa: "دانه", pinglish: "dane", num: 4010 },
    { fa: "دُلفین", pinglish: "delfin", num: 4011 },
    { fa: "دندان", pinglish: "dandan", num: 4012 },
    { fa: "دوربین", pinglish: "durbin", num: 4013 },
  ],

  k: [
    { fa: "کاسه", pinglish: "kase", num: 11001 },
    { fa: "کلاه", pinglish: "kolah", num: 11002 },
    { fa: "کتاب", pinglish: "ketab", num: 11003 },
    { fa: "کبوتَر", pinglish: "kabutar", num: 11004 },
    { fa: "کَرگَدن", pinglish: "kargadan", num: 11005 },
    { fa: "کِرِم", pinglish: "kerm", num: 11006 },
    { fa: "کلید", pinglish: "kelid", num: 11007 },
    { fa: "کفش", pinglish: "kafsh", num: 11008 },
    { fa: "کُمُد", pinglish: "komod", num: 11009 },
    { fa: "کوزه", pinglish: "kuze", num: 11010 },
    { fa: "کفگیر", pinglish: "kafgir", num: 11011 },
    { fa: "کاغَذ", pinglish: "kaghaz", num: 11012 },
    { fa: "کبریت", pinglish: "kabrit", num: 11013 },
    { fa: "کَنداو", pinglish: "kando", num: 11014 },
    { fa: "کاج", pinglish: "kaj", num: 11015 },
  ],

  ɡ: [
    { fa: "گربه", pinglish: "gorbe", num: 700001 },
    { fa: "گوسفند", pinglish: "gusfand", num: 700002 },
    { fa: "گَوَزْن", pinglish: "gavazn", num: 700003 },
    { fa: "گوجه", pinglish: "guje", num: 700004 },
    { fa: "گلدان", pinglish: "goldan", num: 700005 },
    { fa: "گیره", pinglish: "gire", num: 700006 },
    { fa: "گَچ", pinglish: "gach", num: 700007 },
    { fa: "گرز", pinglish: "garz", num: 700008 },
    { fa: "گُل", pinglish: "gol", num: 700009 },
    { fa: "گوش", pinglish: "gush", num: 700010 },
    { fa: "گیتار", pinglish: "gitar", num: 700011 },
    { fa: "گهواره", pinglish: "gahvare", num: 700012 },
    { fa: "گندُم", pinglish: "gandom", num: 700013 },
    { fa: "گاو", pinglish: "gav", num: 700014 },
    { fa: "گلابی", pinglish: "golabi", num: 700015 },
  ],

  f: [
    { fa: "فیل", pinglish: "fil", num: 6001 },
    { fa: "فُک", pinglish: "fok", num: 6002 },
    { fa: "فنجان", pinglish: "fenjan", num: 6003 },
    { fa: "فرش", pinglish: "farsh", num: 6004 },
    { fa: "فَنَر", pinglish: "fanar", num: 6005 },
    { fa: "فیتیله", pinglish: "fatile", num: 6006 },
    { fa: "فندُق", pinglish: "fandoq", num: 6007 },
    { fa: "فشنگ", pinglish: "fashang", num: 6008 },
    { fa: "فُرغون", pinglish: "farghun", num: 6009 },
    { fa: "فلاسک", pinglish: "felask", num: 6010 },
    { fa: "فلش", pinglish: "flash", num: 6011 },
    { fa: "فلوت", pinglish: "flut", num: 6012 },
    { fa: "فرمون", pinglish: "fermun", num: 6013 },
    { fa: "فانوس", pinglish: "fanus", num: 6014 },
    { fa: "فِرفِره", pinglish: "farfare", num: 6015 },
  ],

  v: [
    { fa: "وان", pinglish: "van", num: 22001 },
    { fa: "واکسن", pinglish: "vaksan", num: 22002 },
    { fa: "واشر", pinglish: "vasher", num: 22003 },
    { fa: "واکمن", pinglish: "vakmen", num: 22004 },
    { fa: "واکس", pinglish: "vaks", num: 22005 },
    { fa: "وال", pinglish: "val", num: 22006 },
    { fa: "وزغ", pinglish: "vazagh", num: 22007 },
    { fa: "ورَق", pinglish: "varagh", num: 22008 },
    { fa: "ویوُلُُن", pinglish: "violin", num: 22009 },
    { fa: "ویترین", pinglish: "vitrin", num: 22010 },
    { fa: "ویلچر", pinglish: "vilcher", num: 22011 },
  ],

  s: [
    { fa: "سگ", pinglish: "sag", num: 19001 },
    { fa: "سنگ", pinglish: "sang", num: 19002 },
    { fa: "سکّه", pinglish: "sekke", num: 19003 },
    { fa: "سبد", pinglish: "sabad", num: 19004 },
    { fa: "سیب", pinglish: "sib", num: 19005 },
    { fa: "سوزن", pinglish: "suzan", num: 19006 },
    { fa: "ساعت", pinglish: "saat", num: 19007 },
    { fa: "سطْل", pinglish: "satl", num: 19008 },
    { fa: "سقف", pinglish: "saghf", num: 19009 },
    { fa: "سفْره", pinglish: "sofreh", num: 19010 },
    { fa: "سنجاق", pinglish: "sanjagh", num: 19011 },
    { fa: "سایه", pinglish: "saye", num: 19012 },
    { fa: "سُرنگ", pinglish: "sorang", num: 19013 },
    { fa: "سَمور", pinglish: "samur", num: 19014 },
  ],
  z: [
    { fa: "زنبور", pinglish: "zanbur", num: 26001 },
    { fa: "زرّافه", pinglish: "zarafe", num: 26002 },
    { fa: "زغال", pinglish: "zoghal", num: 26003 },
    { fa: "زنجیر", pinglish: "zanjir", num: 26004 },
    { fa: "زرِشک", pinglish: "zereshk", num: 26005 },
    { fa: "زردآلو", pinglish: "zardalu", num: 26006 },
    { fa: "زمین", pinglish: "zamin", num: 26007 },
    { fa: "زنگ", pinglish: "zang", num: 26008 },
    { fa: "زِیتون", pinglish: "zeytun", num: 26009 },
    { fa: "زین", pinglish: "zin", num: 26010 },
    { fa: "زغال‌سنگ", pinglish: "zoghalsang", num: 26011 },
    { fa: "زورَََق", pinglish: "zowragh", num: 26012 },
  ],

  ʃ: [
    { fa: "شیر", pinglish: "shir", num: 1900001 },
    { fa: "شُتُر", pinglish: "shotor", num: 1900002 },
    { fa: "شانه", pinglish: "shane", num: 1900003 },
    { fa: "شلوار", pinglish: "shalvar", num: 1900004 },
    { fa: "شمع", pinglish: "sham", num: 1900005 },
    { fa: "شیشه", pinglish: "shishe", num: 1900006 },
    { fa: "شکوفه", pinglish: "shokufe", num: 1900007 },
    { fa: "شلنگ", pinglish: "shelang", num: 1900008 },
    { fa: "شمشیر", pinglish: "shamshir", num: 1900009 },
    { fa: "شاخ", pinglish: "shakh", num: 1900010 },
    { fa: "شکم", pinglish: "shekam", num: 1900011 },
    { fa: "شهاب", pinglish: "shahab", num: 1900012 },
    { fa: "شهاب‌سنگ", pinglish: "shahabsang", num: 1900013 },
    { fa: "شاتل", pinglish: "shatel", num: 1900014 },
  ],

  h: [
    { fa: "هواپیما", pinglish: "havapeyma", num: 8001 },
    { fa: "هندوانه", pinglish: "hendevane", num: 8002 },
    { fa: "هفت‌تیر", pinglish: "hafttir", num: 8003 },
    { fa: "هسته", pinglish: "haste", num: 8004 },
    { fa: "هیزُم", pinglish: "hizom", num: 8005 },
    { fa: "هُدْهُد", pinglish: "hodhod", num: 8006 },
    { fa: "هشت‌پا", pinglish: "hashtpa", num: 8007 },
    { fa: "هویه", pinglish: "hovye", num: 8008 },
    { fa: "هالتِر", pinglish: "halter", num: 8009 },
    { fa: "هواکش", pinglish: "havakesh", num: 8010 },
    { fa: "هلو", pinglish: "holu", num: 8011 },
    { fa: "هلیکوپتر", pinglish: "helikopter", num: 8012 },
    { fa: "هویج", pinglish: "havij", num: 8013 },
    { fa: "حوله", pinglish: "hole", num: 8014 },
    { fa: "همبرگر", pinglish: "hambargar", num: 8015 },
  ],

  m: [
    { fa: "میز", pinglish: "miz", num: 13001 },
    { fa: "مگس", pinglish: "magas", num: 13002 },
    { fa: "مار", pinglish: "mar", num: 13003 },
    { fa: "ماه", pinglish: "mah", num: 13004 },
    { fa: "مُهر", pinglish: "mehr", num: 13005 },
    { fa: "مُُز", pinglish: "moz", num: 13006 },
    { fa: "مرغ", pinglish: "morgh", num: 13007 },
    { fa: "موش", pinglish: "mush", num: 13008 },
    { fa: "مخزن", pinglish: "makhzan", num: 13009 },
    { fa: "مَلَخ", pinglish: "malakh", num: 13010 },
    { fa: "مُروارید", pinglish: "morvarid", num: 13011 },
    { fa: "مَشعَل", pinglish: "mashal", num: 13012 },
    { fa: "مَلاقه", pinglish: "malaqe", num: 13013 },
    { fa: "میکروفُن", pinglish: "mikrofon", num: 13014 },
    { fa: "مَتْه", pinglish: "mate", num: 13015 },
  ],

  n: [
    { fa: "نان", pinglish: "nan", num: 14001 },
    { fa: "نخ", pinglish: "nakh", num: 14002 },
    { fa: "نهنگ", pinglish: "nahang", num: 14003 },
    { fa: "نمک", pinglish: "namak", num: 14004 },
    { fa: "نرده", pinglish: "nerde", num: 14005 },
    { fa: "نعل", pinglish: "nal", num: 14006 },
    { fa: "نقاب", pinglish: "neghab", num: 14007 },
    { fa: "نردبان", pinglish: "nardeban", num: 14009 },
    { fa: "نِی", pinglish: "ni", num: 14010 },
    { fa: "نیمْکت", pinglish: "nimkat", num: 14011 },
    { fa: "نِِِِِیزه", pinglish: "nize", num: 14012 },
    { fa: "نوار", pinglish: "navar", num: 14013 },
    { fa: "نارنگی", pinglish: "narengi", num: 14014 },
    { fa: "نُُخود", pinglish: "nokhod", num: 14015 },
  ],

  l: [
    { fa: "لاک", pinglish: "lak", num: 12001 },
    { fa: "لوله", pinglish: "lule", num: 12002 },
    { fa: "لیوان", pinglish: "livan", num: 12003 },
    { fa: "لنگر", pinglish: "langar", num: 12004 },
    { fa: "لََََکِّه", pinglish: "lekke", num: 12005 },
    { fa: "لباس", pinglish: "lebas", num: 12007 },
    { fa: "لامپ", pinglish: "lamp", num: 12008 },
    { fa: "لَپتاپ", pinglish: "laptop", num: 12009 },
    { fa: "لواش", pinglish: "lavash", num: 12010 },
    { fa: "لپه", pinglish: "lope", num: 12011 },
    { fa: "لانه", pinglish: "lane", num: 12012 },
    { fa: "لَگن", pinglish: "lagan", num: 12013 },
    { fa: "لبو", pinglish: "labu", num: 12014 },
    { fa: "لَک‌لّک", pinglish: "laklak", num: 12015 },
  ],

  r: [
    { fa: "راه", pinglish: "rah", num: 18001 },
    { fa: "رانِِِ پا", pinglish: "ran", num: 18002 },
    { fa: "روباه", pinglish: "rubah", num: 18003 },
    { fa: "رگ", pinglish: "rag", num: 18004 },
    { fa: "رود", pinglish: "rud", num: 18005 },
    { fa: "ریش", pinglish: "rish", num: 18006 },
    { fa: "ریسمان", pinglish: "risman", num: 18007 },
    { fa: "رنگ", pinglish: "rang", num: 18008 },
    { fa: "ریگ", pinglish: "rig", num: 18009 },
    { fa: "رنده", pinglish: "rande", num: 18010 },
    { fa: "رینگ", pinglish: "ring", num: 18011 },
    { fa: "روکش", pinglish: "rukesh", num: 18012 },
    { fa: "رکاب", pinglish: "rekab", num: 18013 },
    { fa: "روده", pinglish: "rude", num: 18014 },
    { fa: "رعد", pinglish: "rad", num: 18015 },
  ],

  j: [
    { fa: "یَخ", pinglish: "yakh", num: 10001 },
    { fa: "یال", pinglish: "yal", num: 10002 },
    { fa: "یخچال", pinglish: "yakhchal", num: 10003 },
    { fa: "یاس", pinglish: "yasamin", num: 10004 },
    { fa: "یَدک کش", pinglish: "yadakkesh", num: 10005 },
    { fa: "یاقووت", pinglish: "yaqut", num: 10006 },
    { fa: "یََشْم", pinglish: "yashm", num: 10007 },
    { fa: "یوزپلنگ", pinglish: "yuzpalang", num: 10008 },
    { fa: "یار", pinglish: "yaru", num: 10009 },
    { fa: "یُونجه", pinglish: "yunje", num: 10010 },
    { fa: "یَقه", pinglish: "yaqe", num: 10012 },
    { fa: "یادگار", pinglish: "yadgar", num: 10013 },
  ],

  tʃ: [
    { fa: "چاقو", pinglish: "chaghu", num: 20001 },
    { fa: "چَتْر", pinglish: "chatr", num: 20002 },
    { fa: "چنگال", pinglish: "changâl", num: 20003 },
    { fa: "چَکُّش", pinglish: "chakosh", num: 20004 },
    { fa: "چِشْم", pinglish: "cheshm", num: 20005 },
    { fa: "چاه", pinglish: "chah", num: 20006 },
    { fa: "چرخ", pinglish: "charkh", num: 20007 },
    { fa: "چراغ", pinglish: "cheragh", num: 20008 },
    { fa: "چوب", pinglish: "chub", num: 20009 },
    { fa: "چسب", pinglish: "chasb", num: 20010 },
    { fa: "چشمه", pinglish: "chashmeh", num: 20011 },
    { fa: "چنار", pinglish: "chenar", num: 20012 },
    { fa: "چَرْم", pinglish: "charm", num: 20013 },
    { fa: "چاقو", pinglish: "chaghu", num: 20014 },
    { fa: "چنگ", pinglish: "chang", num: 20015 },
  ],

  ʤ: [
    { fa: "جُغد", pinglish: "joghd", num: 1000001 },
    { fa: "جوجه", pinglish: "juje", num: 1000002 },
    { fa: "جعبه", pinglish: "jobe", num: 1000003 },
    { fa: "جارو", pinglish: "jaru", num: 1000004 },
    { fa: "جوشکار", pinglish: "jushkar", num: 1000005 },
    { fa: "جیرجیرَک", pinglish: "jirjirk", num: 1000006 },
    { fa: "جمجمه", pinglish: "jemjeme", num: 1000007 },
    { fa: "جنگل", pinglish: "jangal", num: 1000008 },
    { fa: "جسد", pinglish: "jasad", num: 1000009 },
    { fa: "جگر", pinglish: "jegar", num: 100001000 },
    { fa: "جوراب", pinglish: "jurab", num: 1000011 },
    { fa: "جعبه‌ اَبزار", pinglish: "jobeabzar", num: 1000012 },
    { fa: "جزیره", pinglish: "jazire", num: 1000013 },
    { fa: "جت", pinglish: "jet", num: 1000014 },
    { fa: "جغجغه", pinglish: "jaghjaghe", num: 1000015 },
  ],

  ʒ: [
    { fa: "ژاکَت", pinglish: "zhaket", num: 2600001 },
    { fa: "ژیلت", pinglish: "zhilet", num: 2600002 },
    { fa: "ژتون", pinglish: "zheton", num: 2600003 },
    { fa: "ژله", pinglish: "zhele", num: 2600004 },
    { fa: "ژامبون", pinglish: "zhambon", num: 2600005 },
    { fa: "ژنراتور", pinglish: "zhenerator", num: 2600006 },
    { fa: "ژورنال", pinglish: "zhurnal", num: 2600007 },
    { fa: "ژورنالیست", pinglish: "zhurnalist", num: 2600008 },
    { fa: "ژاندارْم", pinglish: "zhandarm", num: 2600009 },
    { fa: "ژیمناست", pinglish: "zhimnast", num: 2600010 },
    { fa: "ژلاتین", pinglish: "zhelatin", num: 2600011 },
    { fa: "ژنرال", pinglish: "zheneral", num: 2600012 },
  ],

  ɣ: [
    { fa: "غذا", pinglish: "ghaza", num: 7001 },
    { fa: "غار", pinglish: "ghar", num: 7002 },
    { fa: "قوری", pinglish: "ghuri", num: 7003 },
    { fa: "غَلتک", pinglish: "ghaltak", num: 7004 },
    { fa: "غُنچه", pinglish: "ghonche", num: 7005 },
    { fa: "قاشُق", pinglish: "ghashogh", num: 7006 },
    { fa: "قصر", pinglish: "ghasr", num: 7007 },
    { fa: "قمقمه", pinglish: "ghomghome", num: 7008 },
    { fa: "قاصدک", pinglish: "ghasedak", num: 7009 },
    { fa: "قلم", pinglish: "ghalam", num: 7010 },
    { fa: "قورباغه", pinglish: "ghurbaghe", num: 7011 },
  ],

  x: [
    { fa: "خر", pinglish: "khar", num: 24001 },
    { fa: "خروس", pinglish: "khorus", num: 24002 },
    { fa: "خاک", pinglish: "khak", num: 24003 },
    { fa: "خامه", pinglish: "khame", num: 24004 },
    { fa: "خربُزه", pinglish: "kharboze", num: 24005 },
    { fa: "خرگوش", pinglish: "khargush", num: 24006 },
    { fa: "خندَق", pinglish: "khandagh", num: 24007 },
    { fa: "خشت", pinglish: "khesht", num: 24008 },
    { fa: "خنجر", pinglish: "khanjar", num: 24009 },
    { fa: "خون", pinglish: "khun", num: 24010 },
    { fa: "خودکار", pinglish: "khodkar", num: 24011 },
    { fa: "خَیاط", pinglish: "khayyat", num: 24012 },
    { fa: "خِیمه", pinglish: "kheyme", num: 24013 },
  ],

  o: [
    { fa: "اُردک", pinglish: "ordak", num: 15001 },
    { fa: "اُپال", pinglish: "opal", num: 15002 },
    { fa: "اُرگ", pinglish: "org", num: 15003 },
    { fa: "اُملت", pinglish: "omlet", num: 15004 },
    { fa: "اوکالیپتوس", pinglish: "okaliptus", num: 15005 },
    { fa: "اوپراتوُر", pinglish: "operator", num: 15006 },
    { fa: "اُسقُف", pinglish: "osqf", num: 15007 },
    { fa: "اُپرا", pinglish: "opera", num: 15008 },
    { fa: "اُتاق", pinglish: "otagh", num: 15009 },
    { fa: "اُاُزمپیک", pinglish: "ozmpik", num: 15010 },
    { fa: "اُرکیده", pinglish: "orkide", num: 15011 },
    { fa: "اُرنج", pinglish: "orange", num: 15012 },
    { fa: "اُجاق", pinglish: "ojagh", num: 15013 },
  ],

  ʊ: [
    { fa: "اوتوبوس", pinglish: "otobus", num: 2100001 },
    { fa: "اود", pinglish: "ud", num: 2100002 },
    { fa: "اوورژانس", pinglish: "overzhans", num: 2100003 },
    { fa: "اوزونبُرون", pinglish: "ozonborun", num: 2100004 },
  ],

  e: [
    { fa: "اِستکان", pinglish: "estekan", num: 5001 },
    { fa: "اِسکناس", pinglish: "eskenas", num: 5002 },
    { fa: "اِستخْر", pinglish: "estakhr", num: 5003 },
    { fa: "اِسکی", pinglish: "eski", num: 5004 },
    { fa: "اِسپِرِِی", pinglish: "espray", num: 5005 },
    { fa: "اِسکوتر", pinglish: "eskuter", num: 5006 },
    { fa: "اِسکنر", pinglish: "eskaner", num: 5007 },
    { fa: "اِسپیکر", pinglish: "espeaker", num: 5008 },
    { fa: "اِستریو", pinglish: "estereo", num: 5009 },
    { fa: "اِسمارتیز", pinglish: "esmartiz", num: 5010 },
    { fa: "اِنفجار", pinglish: "enfejar", num: 5011 },
    { fa: "اِستند", pinglish: "estand", num: 5012 },
    { fa: "اِسپا", pinglish: "espa", num: 5013 },
  ],

  æ: [
    { fa: "اَبْر", pinglish: "abr", num: 1001 },
    { fa: "اَسْب", pinglish: "asb", num: 1002 },
    { fa: "اَرابه", pinglish: "arabe", num: 1003 },
    { fa: "اَنگُشْت", pinglish: "angosht", num: 1004 },
    { fa: "اَنبه", pinglish: "anbe", num: 1005 },
    { fa: "اَرز", pinglish: "arz", num: 1006 },
    { fa: "عشایر", pinglish: "ashayer", num: 1007 },
    { fa: "اَاَلماس", pinglish: "almas", num: 1008 },
    { fa: "عطّار", pinglish: "attar", num: 1009 },
    { fa: "اَکلیل", pinglish: "aklil", num: 1010 },
    { fa: "اَشک", pinglish: "ashk", num: 1011 },
    { fa: "اَهریمن", pinglish: "ahriman", num: 1012 },
    { fa: "اَپِل", pinglish: "apple", num: 1013 },
    { fa: "اَخبار", pinglish: "akhbar", num: 1014 },
  ],

  ʌ: [
    { fa: "آب", pinglish: "ab", num: 21001 },
    { fa: "آجُر", pinglish: "ajar", num: 21002 },
    { fa: "آهن", pinglish: "ahan", num: 21003 },
    { fa: "آهو", pinglish: "ahu", num: 21004 },
    { fa: "آتش", pinglish: "atash", num: 21005 },
    { fa: "آچار", pinglish: "achar", num: 21006 },
    { fa: "آکواریوم", pinglish: "akwarium", num: 21007 },
    { fa: "آمبولانس", pinglish: "ambulans", num: 21008 },
    { fa: "آینه", pinglish: "ayene", num: 21009 },
    { fa: "آفتاب", pinglish: "aftab", num: 21010 },
    { fa: "آرنج", pinglish: "arenj", num: 21011 },
    { fa: "آسیاب", pinglish: "asiab", num: 21012 },
    { fa: "آبشار", pinglish: "abshar", num: 21013 },
    { fa: "آویشن", pinglish: "avishan", num: 21014 },
    { fa: "آردّ", pinglish: "ard", num: 21015 },
  ],

  ɪ: [
    { fa: "ایلان ماسک", pinglish: "ilan mask", num: 9001 },
    { fa: "ایمیل", pinglish: "email", num: 9002 },
    { fa: "اینستاگرام", pinglish: "instagram", num: 9003 },
    { fa: "ایگِل", pinglish: "eagle", num: 9004 },
    { fa: "ایستگاه", pinglish: "istgah", num: 9005 },
    { fa: "ایزوگام", pinglish: "izogam", num: 9006 },
    { fa: "اینفلوئنسر", pinglish: "influencer", num: 9007 },
    { fa: "ایستک", pinglish: "istak", num: 9008 },
    { fa: "ایل", pinglish: "il", num: 9009 },
    { fa: "ایکس", pinglish: "x", num: 9010 },
    { fa: "ایموجی", pinglish: "emoji", num: 9011 },
    { fa: "ایوانکا", pinglish: "ivanka", num: 9012 },
    { fa: "اینتِرْویو", pinglish: "interview", num: 9013 },
  ],
};
function findWordByNumGlobal(targetNum) {
  for (const key in wordsBySound) {
    const found = wordsBySound[key].find((item) => {
      return item.num === Number(targetNum);
    });
    if (found) return { ...found };
  }
  return null;
}

const ipaJobs = {
  p: "پلیس",
  b: "بدن ساز",
  t: "تابلو فروش",
  d: "دندان‌پزشک ",
  k: "کشاورز",
  ɡ: "گارسون",
  f: "فضانورد",
  v: "وکیل",
  s: "سرباز",
  z: "زنبوردار",
  ʃ: "شکارچی",
  h: "حکم ران",
  m: "مکانیک",
  n: "نجار",
  l: "لوله‌کش",
  r: "راننده",
  j: "یراق فروش",
  tʃ: "چوپان",
  ʤ: "جواهرساز",
  ʒ: "ژیمناست",
  ʊ: "اُوستای بنا",
  e: "اٍمتحان گیر", //job,
  æ: "اّنبار دار",
  ʌ: "آشپز",
  o: "اُپراتور",
  ɪ: "ایمن ساز", // اینفلوئنسر
};
const faToIpa = {
  پ: "p", // پلیس
  ب: "b", // بدن‌ساز
  ت: "t", // تابلو‌فروش
  د: "d", // دندان‌پزشک
  ک: "k", // کشاورز
  گ: "ɡ", // گارسون
  ف: "f", // فضانورد
  و: "v", // وکیل
  س: "s", // سرباز
  ز: "z", // زنبوردار
  ش: "ʃ", // شکارچی
  ه: "h", // حکم‌ران
  م: "m", // مکانیک
  ن: "n", // نجار
  ل: "l", // لوله‌کش
  ر: "r", // راننده
  ی: "j", // یراق‌فروش (یِ آغازین = /j/)
  چ: "tʃ", // چوپان
  ج: "ʤ", // جواهرساز
  ژ: "ʒ", // ژیمناست

  // واکه‌ها (بر اساس صدای آغازین، نه شکل نوشتاری)
  او: "ʊ", // اُوستای بنا  ← صدای /u/ کوتاه
  اِ: "e", // اِمتحان‌گیر
  اَ: "æ", // اَنباردار
  آ: "ʌ", // آشپز
  اُ: "o", // اُپراتور
  ای: "ɪ", // ایمن‌ساز
};

const ipaWords = {
  bɪ: "بیل",
  be: "بنز", // نوعی خودرو
  bæ: "بستنی", // ice cream
  bʌ: "بالش",
  bo: "برس", // brush
  bʊ: "بوته",

  bl: "بلبل",
  br: "برج",

  dɪ: "دیگ",
  de: "دِرَخت", //
  dæ: "دَر",
  dʌ: "داس",
  do: "دُگمه", // button
  dʊ: "دود", // smoke
  dj: "دیجی",

  dr: "درخت",
  dv: "دوش",

  fɪ: "فیل",
  fe: "فنجان",
  fæ: "فرش",
  fʌ: "فانوس",
  fo: "فسیل",
  fʊ: "فوتبال",

  fl: "فلاکس",
  fj: "فنجان",
  fr: "فرشته", // angel

  ɡɪ: "گیلاس",
  ɡæ: "گز", // نوعی شیرینی
  ɡʌ: "گاری",
  ɡo: "گوجه",
  ɡʊ: "گوشی",
  ɡe: "گردو",

  ɡl: "گلاب",
  ɡv: "گووه", // نوعی ابزار
  ɡr: "گرداب",

  hɪ: "هیزم",
  he: "هندوانه",
  hæ: "همر", // جکش
  hʌ: "هاون",
  ho: "هوم", // خانه
  hʊ: "هلو",

  hj: "هیولا",

  jɪ: "ییلاق", // summer house
  je: "یلو", //yellow
  jæ: "یخ", /// collar
  jʌ: "یاقوت",
  jo: "ینجه", // ینجه گاو
  jʊ: "یوز پلنگ", // leopard

  ʤʌ: "جارو", // jacket
  ʤæ: "جعبه", // box
  ʤe: "جت", // jet

  kɪ: "کیف",
  ke: "کِتاب",
  kæ: "کفش", // shoe
  kʌ: "کاسه",
  ko: "کمد",
  kʊ: "کوزه",

  kl: "کلاه",
  kv: "کوه",
  kr: "کرم", // worm
  kj: "کیسه", // name

  lɪ: "لیوان",
  le: "لباس",
  læ: "لبو",
  lʌ: "لامپ",
  lo: "لنگ", // دستمال
  lʊ: "لوله",

  mɪ: "میز",
  mæ: "مکتب", //
  mʌ: "مار",
  mo: "موز",
  mʊ: "موش",
  me: "مداد",

  mj: "میخ",

  nɪ: "نیش",
  ne: "نی",
  næ: "نردبان",
  nʌ: "نان",
  no: "نوکر", // servant
  nʊ: "نور",

  pɪ: "پیتزا",
  pe: "پله",
  pæ: "پنیر",
  pʌ: "پالتو",
  po: "پل",
  pʊ: "پوتین",

  pl: "پلنگ",
  pr: "پرنده",

  rɪ: "ریگ",
  re: "رکاب", // رکاب دوچرخه
  ræ: "رنده",
  rʌ: "رادیو",
  ro: "روغن",
  rʊ: "روباه",

  sɪ: "سیلو",
  se: "سکه",
  sæ: "سطل",
  sʌ: "صابون",
  so: "سوسک",
  sʊ: "سوهان",
  sp: "سپر",

  sr: "سرداب",
  st: "ستاره",
  sk: "اسکله",
  sm: "سم",
  sn: "سنجاق",
  sl: "سلاح",
  sv: "سوپ",

  tɪ: "تیغ",
  te: "تمساح",
  tæ: "تَبر",
  tʌ: "تاج",
  to: "تنگ",
  tʊ: "توپ",

  tr: "تراکتور",
  tv: "توت",

  vɪ: "ویلا",
  ve: "ویانه",
  væ: "وزن",
  vʌ: "وان",
  vo: "وولوو", // نوعی خودرو
  vʊ: "ووروجک", //
  vj: "ویلا",

  zɪ: "زیپ",
  ze: "زندان",
  zæ: "زنبور",
  zʌ: "زنگ",
  zo: "زمرد",
  zʊ: "زودپز",

  ʃɪ: "شیر",
  ʃe: "شکارچی",
  ʃæ: "شمع",
  ʃʌ: "شال",
  ʃo: "شرت", // shorts
  ʃʊ: "شومینه",

  ʃr: "شربت",

  tʃe: "چشمه",
  tʃo: "چورتکه",
  tʃæ: "چتر",
  tʃɪ: "چیپس",
  tʃʊ: "چوب",
  tʃʌ: "چاه",
  tʃr: "چرخ",
  //

  ʒʊ: "ژوراسیک",
  ʒe: "ژل", // gel
  ʒʌ: "ژاکت", // jacket
  // ʒæ: "ژامبون", // ham
  // ʒɪ: "ژیر", // jerk

  æb: "ابر",
  æd: "ادویه",
  æm: "عمله", // worker
  æn: "انار",
  æp: "اپل", // apple
  æŋ: "انگشت",
  æʃ: "اشک",
  æɡ: "انگل", // میکرب و ....
  ær: "عرابه",
  æf: "افغانستان",
  æs: "اسب",

  ɪm: "ایمیل",
  ɪn: "اینستاگرام", //
  ɪɡ: "ایگل", // eagle عقاب
  ɪl: " ایلان ماسک",
  ɪr: "ایران", //
  ɪs: "ایس",
  ɪt: "ایتالیا",
  ɪk: "ایکیا", //
  ɪv: "ایوانکا",
  ɪʃ: "فیش", // ماهی

  ʌn: "آنجلینا جولی",
  ʌp: "آپلو", ///فضا پیما
  ʌr: "آرد",
  ʌf: "آفتاب",
  ʌʊ: "آهو",
  ʌɪ: "آیلند", // جزیره
  ʌm: "آمپول",
  ʌv: "آووکادو",
  ʌg: "ماگ",
  ʌk: "آکواریوم",
  ʌʃ: "آشپزخانه",
  ʌŋ: "آنگولا",
  ʌd: "آدم",
  ʌb: "آب",
  ʌr: "آرنج",

  op: "اپرا", ///
  ol: "الاغ",
  ov: "اورکت",
  or: "اردک", // duck

  eɪ: "عینک",
  ek: "اکسیر",
  eb: "ابلیس",
  ep: "اپیزود",
  et: "اتکت",
  ed: "اداره",
  em: "امپراتور",
  en: "انتقام",
  eɡ: "اگزوز",
  el: "الهه", // الهه
  es: "استودیو",
  ev: "اوین", // زندان اوین
  er: "ارتعاش", // vibration
  eʤ: "اجراه نشین",
  ef: "افترا", // accusation

  // er: "",
};
// const ipaMapped = {
//   //تک حرفی های که تلفظ یه کلمه ای داردن
//   ///
//   bɪ: { symbol: "بیل", meaning: "ابزاری برای کندن یا جابجایی خاک (shovel)" },
//   be: { symbol: "بِنْز", meaning: "car" },
//   bæ: { symbol: "بَسْتَنی", meaning: "ice cream" },
//   bʌ: { symbol: "بالِش", meaning: "pillow" },
//   bo: {
//     symbol: "بُرِس",
//     meaning: "برس؛ ابزاری برای تمیز کردن یا آرایش (brush)",
//   },
//   bʊ: { symbol: "بُوتِه", meaning: "plant" },
//   bl: { symbol: "بلبل", meaning: "پرندهٔ خوش‌آواز (nightingale)" },
//   br: { symbol: "برج", meaning: "ساختمان بلند (tower)" },

//   dɪ: { symbol: "دیگ", meaning: "ظرف فلزی برای پخت‌وپز (pot)" },
//   de: { symbol: "دِرَخت", meaning: "درخت (tree)" },
//   dæ: { symbol: "دَر", meaning: "در (door)" },
//   dʌ: { symbol: "داس", meaning: "وسیلهٔ کشاورزی برای درو (sickle)" },
//   do: { symbol: "دُگمه", meaning: "دکمه (button)" },
//   dʊ: { symbol: "دود", meaning: "دود (smoke)" },
//   dj: { symbol: "دیجی", meaning: "DJ" },

//   dr: { symbol: "درخت", meaning: "درخت (tree)" },
//   dv: { symbol: "دوش", meaning: "وسیلهٔ حمام (shower)" },

//   fɪ: { symbol: "فیلْ", meaning: "حیوان بزرگ (elephant)" },
//   fe: { symbol: "فِنْجان", meaning: "cup" },
//   fæ: { symbol: "فَرْش", meaning: "carpet" },
//   fʌ: { symbol: "فانوس", meaning: "lantern" },
//   fo: { symbol: "فُسیل", meaning: "fossil" },
//   fʊ: { symbol: "فوتْبال", meaning: "football" },
//   fl: { symbol: "فِلاکْس چای ", meaning: "ظرف نگهدارندهٔ نوشیدنی گرم (flask)" },
//   fj: { symbol: "فِنْجان", meaning: "cup" },
//   fr: { symbol: "فِرِشْتِه", meaning: "angel" },

//   ɡɪ: { symbol: "گیلاسْ", meaning: "میوهٔ گیلاس (cherry)" },
//   ɡæ: { symbol: "گَزْ", meaning: "nougat" },
//   ɡʌ: { symbol: "گَارِی", meaning: "وسیلهٔ حمل‌ونقل سنتی (cart)" },
//   ɡo: { symbol: "گُوجِهْ", meaning: "tomato" },
//   ɡʊ: { symbol: "گُوشِی", meaning: "phone" },
//   ɡe: { symbol: "گِرْدُو", meaning: "گردو (walnut)" },

//   ɡl: { symbol: "گُلابْ", meaning: "rosewater" },
//   ɡv: { symbol: "گُووهْ", meaning: "tool" },
//   ɡr: { symbol: "گِرْداب", meaning: "whirlpool" },

//   hɪ: { symbol: "هیزُمْ", meaning: "firewood" },
//   he: { symbol: "هِنْدِوانِه", meaning: "watermelon" },
//   hæ: { symbol: "هَمِرْ", meaning: "hammer" },
//   hʌ: { symbol: "حادِثه", meaning: "accident, incident" },
//   ho: { symbol: "حقّه", meaning: "trick" },
//   hʊ: { symbol: "هُوْلوو", meaning: "peach" },
//   hj: { symbol: "هَیولَا", meaning: "monster" },

//   jɪ: { symbol: "یِیلاقْ", meaning: "summer pasture" },
//   je: { symbol: "یِلُو", meaning: "yellow" },
//   jæ: { symbol: "یَخ", meaning: "ice" },
//   jʌ: { symbol: "یاقوت", meaning: "ruby" },
//   jo: { symbol: "یُنْجِه", meaning: "alfalfa" },
//   jʊ: { symbol: "یوزْ پَلَنْگ", meaning: "cheetah" },

//   ʤʌ: { symbol: "جارو", meaning: "broom" },
//   ʤæ: { symbol: "جَعْبِه", meaning: "box" },
//   ʤe: { symbol: "جِت", meaning: "jet" },

//   kɪ: { symbol: "کْیف", meaning: "bag" },
//   ke: { symbol: "کِتاب", meaning: "book" },
//   kæ: { symbol: "کَفْش", meaning: "shoe" },
//   kʌ: { symbol: "کاسِه", meaning: "bowl" },
//   ko: { symbol: "کُمُد", meaning: "closet" },
//   kʊ: { symbol: "کوزِه", meaning: "pitcher" },

//   kl: { symbol: "کُلاه", meaning: "hat" },
//   kv: { symbol: "کوه", meaning: "mountain" },
//   kr: { symbol: "کِرْم", meaning: "worm" },
//   kj: { symbol: "کِیسِه", meaning: "bag" },

//   lɪ: { symbol: "لْیوان", meaning: "glass" },
//   le: { symbol: "لِباس", meaning: "clothing" },
//   læ: { symbol: "لَبو", meaning: "beet" },
//   lʌ: { symbol: "لامْپ", meaning: "lamp" },
//   lo: {
//     symbol: "لُونگ",
//     meaning:
//       "دستمال قرمز رنگ بزرگ است که جذب آب خوبی دارد و برای خشک کردن استفاده می‌شود. خشک کردن بدن و لوازم",
//   },
//   lʊ: { symbol: "لولِه", meaning: "pipe" },

//   mɪ: { symbol: "میز", meaning: "desk" },
//   mæ: { symbol: "مَکْتَب", meaning: "school" },
//   mʌ: { symbol: "مار", meaning: "snake" },
//   mo: { symbol: "مُز", meaning: "banana" },
//   mʊ: { symbol: "موش", meaning: "mouse" },
//   me: { symbol: "مِداد", meaning: "pencil" },

//   mj: { symbol: "میخْ", meaning: "nail" },

//   nɪ: { symbol: "نیمکت", meaning: "bench" },
//   ne: { symbol: "نی", meaning: "reed" },
//   næ: { symbol: "نَردِبان", meaning: "ladder" },
//   nʌ: { symbol: "نان", meaning: "bread" },
//   no: { symbol: "نوکَر", meaning: "servant" },
//   nʊ: { symbol: "نور", meaning: "light" },

//   pɪ: { symbol: "پیتْزا", meaning: "pizza" },
//   pe: { symbol: "پِلِّه", meaning: "stairs" },
//   pæ: { symbol: "پَنیر", meaning: "cheese" },
//   pʌ: { symbol: "پالتو", meaning: "coat" },
//   po: { symbol: "پُل", meaning: "bridge" },
//   pʊ: { symbol: "پوتین", meaning: "boot یا همون چکمه" },

//   pl: { symbol: "پَلَنْگ", meaning: "leopard" },
//   pr: { symbol: "پَرَنْدِه", meaning: "bird" },

//   rɪ: { symbol: "ریگ", meaning: "sand" },
//   re: { symbol: "رِکاب", meaning: "pedal" },
//   ræ: { symbol: "رَنْدِه", meaning: "file" },
//   rʌ: { symbol: "رادْیُو", meaning: "radio" },
//   ro: { symbol: "رُوغَنْ", meaning: "oil" },
//   rʊ: { symbol: "روباه", meaning: "fox" },

//   sɪ: { symbol: "سْیلو", meaning: "silo" },
//   se: { symbol: "سِکِّه", meaning: "coin" },
//   sæ: { symbol: "سَطْل", meaning: "bucket" },
//   sʌ: { symbol: "صابون", meaning: "soap" },
//   so: { symbol: "سوسْک", meaning: "beetle" },
//   sʊ: { symbol: "سوهان", meaning: "file" },
//   sp: { symbol: "سِپَر", meaning: "bumper - shield" },
//   sr: { symbol: "سَرْداب", meaning: "basement" },
//   st: { symbol: "سِتارِه", meaning: "star" },
//   sk: { symbol: "اِسْکِلِه", meaning: "dock" },
//   sm: { symbol: "سَم", meaning: "poison" },
//   sn: { symbol: "سَنْجاق", meaning: "pin" },
//   sl: { symbol: "سِلاح", meaning: "weapon" },
//   sv: { symbol: "سوپ", meaning: "soup" },

//   tɪ: { symbol: "تیغ", meaning: "blade" },
//   te: { symbol: "تِمْساح", meaning: "crocodile" },
//   tæ: { symbol: "تَبَر", meaning: "axe" },
//   tʌ: { symbol: "تاج", meaning: "crown" },
//   to: { symbol: "تُنْگ", meaning: "jar" },
//   tʊ: { symbol: "توپ", meaning: "ball" },
//   tr: { symbol: "تِراکْتور", meaning: "tractor" },
//   tv: { symbol: "تووالت", meaning: "toilet" },

//   vɪ: { symbol: "ویلا", meaning: "villa خانه ییلاقی " },
//   ve: { symbol: "وِلگَرد", meaning: "traveler" },
//   væ: { symbol: "وَزْن", meaning: "weight" },
//   vʌ: { symbol: "وان", meaning: "bathtub" },
//   vo: { symbol: "وُلْوو", meaning: "car" },
//   vʊ: { symbol: "ووروجَک", meaning: "toy" },
//   vj: { symbol: "ویلا", meaning: "home" },

//   zɪ: { symbol: "زیپ", meaning: "zipper" },
//   ze: { symbol: "زِنْدان", meaning: "prison" },
//   zæ: { symbol: "زَنْبور", meaning: "bee" },
//   zʌ: { symbol: "زَنْگ", meaning: "bell" },
//   zo: { symbol: "زُمُرُد", meaning: "emerald" },
//   zʊ: { symbol: "زودپَز", meaning: "pressure cooker" },

//   ʃɪ: { symbol: "شیرْ", meaning: "lion" },
//   ʃe: { symbol: "شِکارْچی", meaning: "hunter" },
//   ʃæ: { symbol: "شَمْعْ", meaning: "candle" },
//   ʃʌ: { symbol: "شالْ", meaning: "scarf" },
//   ʃo: {
//     symbol: "شُرْتْ",
//     meaning: "shorts منظور لباس کوتاه یا شرتی که زیر شلوار میپوشند است",
//   },
//   ʃʊ: { symbol: "شومینِه", meaning: "fireplace" },
//   ʃr: { symbol: "شَرْبَتْ", meaning: "syrup" },

//   tʃe: { symbol: "چِشْمِه", meaning: "spring" },
//   tʃo: { symbol: "چُورْتْکِه", meaning: "abacus" },
//   tʃæ: { symbol: "چَتْرْ", meaning: "umbrella" },
//   tʃɪ: { symbol: "چیپْس", meaning: "chips" },
//   tʃʊ: { symbol: "چوبْ", meaning: "wood" },
//   tʃʌ: { symbol: "چاهْ", meaning: "well" },
//   tʃr: { symbol: "چَرْخْ", meaning: "wheel" },

//   ʒʊ: { symbol: "ژوراسیک", meaning: "Jurassic" },
//   ʒe: { symbol: "ژِلْ", meaning: "gel" },
//   ʒʌ: { symbol: "ژاکَتْ", meaning: "jacket" },

//   æb: { symbol: "اَبْرْ", meaning: "cloud" },
//   æd: { symbol: "اَدْویِه", meaning: "spice" },
//   æm: { symbol: "عَمَلِه", meaning: "worker" },
//   æn: { symbol: "اَنار", meaning: "pomegranate" },
//   æp: { symbol: "اَپِلْ", meaning: "apple" },
//   æŋ: { symbol: "اَنْگُشْتْ", meaning: "finger" },
//   æʃ: { symbol: "اَشْکْ", meaning: "tear" },
//   æɡ: { symbol: "اَنْگَلْ", meaning: "parasite" },
//   ær: { symbol: "عَرّابِه", meaning: "carriage" },
//   æf: { symbol: "اَفْغانِسْتان", meaning: "Afghanistan" },
//   æs: { symbol: "اَسْبْ", meaning: "horse" },
//   æk: { symbol: "عَکْس", meaning: "photo" },

//   ɪm: { symbol: "ایمِیلْ", meaning: "email" },
//   ɪn: { symbol: "اینسْتاگرامْ", meaning: "Instagram" },
//   ɪɡ: { symbol: "ایگِلْ", meaning: "eagle" },
//   ɪl: { symbol: "ایلان ماسک", meaning: "innovation" },
//   ɪr: { symbol: "ایران", meaning: "Iran" },
//   ɪs: { symbol: "ایستگاه", meaning: "station" },
//   ɪt: { symbol: "ایتالیا", meaning: "Italy" },
//   ɪk: { symbol: "ایکیِیا", meaning: "IKEA" },
//   ɪv: { symbol: "ایوانْکا", meaning: "Ivanka" },
//   ɪʃ: { symbol: "فیش", meaning: "fish" },

//   ʌn: { symbol: "آنتِن", meaning: "antenna" },
//   ʌp: { symbol: "آب پاش", meaning: "watering can" },
//   ʌr: { symbol: "آرْد", meaning: "flour" },
//   ʌf: { symbol: "آفْتاب", meaning: "sun" },
//   ʌʊ: { symbol: "آهُو", meaning: "gazelle" },
//   ʌɪ: { symbol: "آینه", meaning: "mirror" },
//   ʌm: { symbol: "آمْپول", meaning: "injection" },
//   ʌv: { symbol: "آوُوکادو", meaning: "avocado" },
//   ʌg: { symbol: "ماگ", meaning: "mug" },
//   ʌk: { symbol: "آکْوارْیوم", meaning: "aquarium" },
//   ʌʃ: { symbol: "آشپزخانه", meaning: "kitchen" },
//   ʌŋ: { symbol: "آنگولا", meaning: "Angola" },
//   ʌd: { symbol: "آدَم", meaning: "human" },
//   ʌb: { symbol: "آب", meaning: "water" },
//   ʌr: { symbol: "آرِنْجْ", meaning: "arm" },
//   ʌt: { symbol: "آتش", meaning: "fire" },

//   o: { symbole: "عُمْر", meaning: "age" },
//   op: { symbol: "اُپِرا", meaning: "opera" },
//   ol: { symbol: "اُلاغ", meaning: "donkey" },
//   ov: { symbol: "اوُرْکُتْ", meaning: "overcoat" },
//   or: { symbol: "اُرْدَک", meaning: "duck" },
//   os: { symbol: "اُستخوان", meaning: "bone" },

//   eɪ: { symbol: "عِینَکْ", meaning: "glasses" },
//   ek: { symbol: "اِکْسیرْ", meaning: "elixir" },
//   eb: { symbol: "اِبْلیسْ", meaning: "devil" },
//   ep: { symbol: "اِپیزود", meaning: "episode" },
//   et: { symbol: "اِتِکِت", meaning: "etiquette" },
//   ed: { symbol: "اِدارِه", meaning: "office" },
//   em: { symbol: "اِمْپِراتور", meaning: "emperor" },
//   en: { symbol: "اِنْتِقام", meaning: "revenge" },
//   eɡ: { symbol: "اِگْزُز", meaning: "exhaust" },
//   el: { symbol: "اِلهِه", meaning: "goddess" },
//   es: { symbol: "اِسْتودیو", meaning: "studio" },
//   ev: { symbol: "اوین", meaning: "prison" },
//   er: { symbol: "اِرْتِعاش", meaning: "vibration" },
//   eʤ: { symbol: "اِجاره‌نشین", meaning: "tenant" },
//   ef: { symbol: "اِفْتِرا", meaning: "slander" },
// };
const ipaMapped = {
  //تک حرفی های که تلفظ یه کلمه ای داردن
  ///
  bɪ: { symbol: "بیل", meaning: "ابزاری برای کندن یا جابجایی خاک (shovel)" },
  be: { symbol: "بِنْز", meaning: "car" },
  bæ: { symbol: "بَسْتَنی", meaning: "ice cream" },
  bʌ: { symbol: "بالِش", meaning: "pillow" },
  bo: {
    symbol: "بُرِس",
    meaning: "برس؛ ابزاری برای تمیز کردن یا آرایش (brush)",
  },
  bʊ: { symbol: "بوق", meaning: "horn" },
  bl: { symbol: "بلوز", meaning: "لباس بالاتنه (blouse)" },
  br: { symbol: "برج", meaning: "ساختمان بلند (tower)" },

  dɪ: { symbol: "دیگ", meaning: "ظرف فلزی برای پخت‌وپز (pot)" },
  de: { symbol: "دِرَخت", meaning: "درخت (tree)" },
  dæ: { symbol: "دَر", meaning: "در (door)" },
  dʌ: { symbol: "داس", meaning: "وسیلهٔ کشاورزی برای درو (sickle)" },
  do: { symbol: "دُگمه", meaning: "دکمه (button)" },
  dʊ: { symbol: "دود", meaning: "دود (smoke)" },
  dj: { symbol: "دیجی", meaning: "DJ" },

  dr: { symbol: "درخت", meaning: "درخت (tree)" },
  dv: { symbol: "دوش", meaning: "وسیلهٔ حمام (shower)" },

  fɪ: { symbol: "فیلْ", meaning: "حیوان بزرگ (elephant)" },
  fe: { symbol: "فِنْجان", meaning: "cup" },
  fæ: { symbol: "فَرْش", meaning: "carpet" },
  fʌ: { symbol: "فانوس", meaning: "lantern" },
  fo: { symbol: "فُسیل", meaning: "fossil" },
  fʊ: { symbol: "فوتْبال", meaning: "football" },
  fl: { symbol: "فِلاکْس چای ", meaning: "ظرف نگهدارندهٔ نوشیدنی گرم (flask)" },
  fj: { symbol: "فِنْجان", meaning: "cup" },
  fr: { symbol: "فِرِشْتِه", meaning: "angel" },

  ɡɪ: { symbol: "گیلاسْ", meaning: "میوهٔ گیلاس (cherry)" },
  ɡæ: { symbol: "گَزْ", meaning: "nougat" },
  ɡʌ: { symbol: "گَارِی", meaning: "وسیلهٔ حمل‌ونقل سنتی (cart)" },
  ɡo: { symbol: "گُوجِهْ", meaning: "tomato" },
  ɡʊ: { symbol: "گُوشِی", meaning: "phone" },
  ɡe: { symbol: "گِرْدُو", meaning: "گردو (walnut)" },

  ɡl: { symbol: "گُلابْ", meaning: "rosewater" },
  ɡv: { symbol: "گُووهْ", meaning: "tool" },
  ɡr: { symbol: "گِرْداب", meaning: "whirlpool" },

  hɪ: { symbol: "هیزُمْ", meaning: "firewood" },
  he: { symbol: "هِنْدِوانِه", meaning: "watermelon" },
  hæ: { symbol: "هَمِرْ", meaning: "hammer" },
  hʌ: { symbol: "حادِثه", meaning: "accident, incident" },
  ho: { symbol: "حقّه", meaning: "trick" },
  hʊ: { symbol: "هُوْلوو", meaning: "peach" },
  hj: { symbol: "هَیولَا", meaning: "monster" },

  jɪ: { symbol: "یِیلاقْ", meaning: "summer pasture" },
  je: { symbol: "یِلُو", meaning: "yellow" },
  jæ: { symbol: "یَخ", meaning: "ice" },
  jʌ: { symbol: "یاقوت", meaning: "ruby" },
  jo: { symbol: "یُنْجِه", meaning: "alfalfa" },
  jʊ: { symbol: "یوزْ پَلَنْگ", meaning: "cheetah" },

  ʤʌ: { symbol: "جارو", meaning: "broom" },
  ʤæ: { symbol: "جَعْبِه", meaning: "box" },
  ʤe: { symbol: "جِت", meaning: "jet" },

  kɪ: { symbol: "کْیف", meaning: "bag" },
  ke: { symbol: "کِتاب", meaning: "book" },
  kæ: { symbol: "کَفْش", meaning: "shoe" },
  kʌ: { symbol: "کاسِه", meaning: "bowl" },
  ko: { symbol: "کُمُد", meaning: "closet" },
  kʊ: { symbol: "کوزِه", meaning: "pitcher" },

  kl: { symbol: "کُلاه", meaning: "hat" },
  kv: { symbol: "کوه", meaning: "mountain" },
  kr: { symbol: "کِرْم", meaning: "worm" },
  kj: { symbol: "کِیسِه", meaning: "bag" },

  lɪ: { symbol: "لْیوان", meaning: "glass" },
  le: { symbol: "لِباس", meaning: "clothing" },
  læ: { symbol: "لَبو", meaning: "beet" },
  lʌ: { symbol: "لامْپ", meaning: "lamp" },
  lo: {
    symbol: "لُونگ",
    meaning:
      "دستمال قرمز رنگ بزرگ است که جذب آب خوبی دارد و برای خشک کردن استفاده می‌شود. خشک کردن بدن و لوازم",
  },
  lʊ: { symbol: "لولِه", meaning: "pipe" },

  mɪ: { symbol: "میز", meaning: "desk" },
  mæ: { symbol: "مَکْتَب", meaning: "school" },
  mʌ: { symbol: "مار", meaning: "snake" },
  mo: { symbol: "مُز", meaning: "banana" },
  mʊ: { symbol: "موش", meaning: "mouse" },
  me: { symbol: "مِداد", meaning: "pencil" },

  mj: { symbol: "میخْ", meaning: "nail" },

  nɪ: { symbol: "نیمکت", meaning: "bench" },
  ne: { symbol: "نی", meaning: "reed" },
  næ: { symbol: "نَردِبان", meaning: "ladder" },
  nʌ: { symbol: "نان", meaning: "bread" },
  no: { symbol: "نوکَر", meaning: "servant" },
  nʊ: { symbol: "نور", meaning: "light" },

  pɪ: { symbol: "پیتْزا", meaning: "pizza" },
  pe: { symbol: "پِلِّه", meaning: "stairs" },
  pæ: { symbol: "پَنیر", meaning: "cheese" },
  pʌ: { symbol: "پالتو", meaning: "coat" },
  po: { symbol: "پُل", meaning: "bridge" },
  pʊ: { symbol: "پوتین", meaning: "boot یا همون چکمه" },

  pl: { symbol: "پَلَنْگ", meaning: "leopard" },
  pr: { symbol: "پَرَنْدِه", meaning: "bird" },

  rɪ: { symbol: "ریگ", meaning: "sand" },
  re: { symbol: "رِکاب", meaning: "pedal" },
  ræ: { symbol: "رَنْدِه", meaning: "file" },
  rʌ: { symbol: "رادْیُو", meaning: "radio" },
  ro: { symbol: "رُوغَنْ", meaning: "oil" },
  rʊ: { symbol: "روباه", meaning: "fox" },

  sɪ: { symbol: "سْیلو", meaning: "silo" },
  se: { symbol: "سِکِّه", meaning: "coin" },
  sæ: { symbol: "سَطْل", meaning: "bucket" },
  sʌ: { symbol: "صابون", meaning: "soap" },
  so: { symbol: "سوسْک", meaning: "beetle" },
  sʊ: { symbol: "سوهان", meaning: "file" },
  sp: { symbol: "سِپَر", meaning: "bumper - shield" },
  sr: { symbol: "سَرْداب", meaning: "basement" },
  st: { symbol: "سِتارِه", meaning: "star" },
  sk: { symbol: "اِسْکِلِه", meaning: "dock" },
  sm: { symbol: "سَم", meaning: "poison" },
  sn: { symbol: "سَنْجاق", meaning: "pin" },
  sl: { symbol: "سِلاح", meaning: "weapon" },
  sv: { symbol: "سوپ", meaning: "soup" },

  tɪ: { symbol: "تیغ", meaning: "blade" },
  te: { symbol: "تِمْساح", meaning: "crocodile" },
  tæ: { symbol: "تَبَر", meaning: "axe" },
  tʌ: { symbol: "تاج", meaning: "crown" },
  to: { symbol: "تُنْگ", meaning: "jar" },
  tʊ: { symbol: "توپ", meaning: "ball" },
  tr: { symbol: "تِراکْتور", meaning: "tractor" },
  tv: { symbol: "تووالت", meaning: "toilet" },

  vɪ: { symbol: "ویلا", meaning: "villa خانه ییلاقی " },
  ve: { symbol: "وِلگَرد", meaning: "traveler" },
  væ: { symbol: "وَزْن", meaning: "weight" },
  vʌ: { symbol: "وان", meaning: "bathtub" },
  vo: { symbol: "وُلْوو", meaning: "car" },
  vʊ: { symbol: "ووروجَک", meaning: "toy" },
  vj: { symbol: "ویلا", meaning: "home" },

  zɪ: { symbol: "زیپ", meaning: "zipper" },
  ze: { symbol: "زِنْدان", meaning: "prison" },
  zæ: { symbol: "زَنْبور", meaning: "bee" },
  zʌ: { symbol: "زَنْگ", meaning: "bell" },
  zo: { symbol: "زُمُرُد", meaning: "emerald" },
  zʊ: { symbol: "زودپَز", meaning: "pressure cooker" },

  ʃɪ: { symbol: "شیرْ", meaning: "lion" },
  ʃe: { symbol: "شِکارْچی", meaning: "hunter" },
  ʃæ: { symbol: "شَمْعْ", meaning: "candle" },
  ʃʌ: { symbol: "شالْ", meaning: "scarf" },
  ʃo: {
    symbol: "شُرْتْ",
    meaning: "shorts منظور لباس کوتاه یا شرتی که زیر شلوار میپوشند است",
  },
  ʃʊ: { symbol: "شومینِه", meaning: "fireplace" },
  ʃr: { symbol: "شَرْبَتْ", meaning: "syrup" },

  tʃe: { symbol: "چِشْمِه", meaning: "spring" },
  tʃo: { symbol: "چُورْتْکِه", meaning: "abacus" },
  tʃæ: { symbol: "چَتْرْ", meaning: "umbrella" },
  tʃɪ: { symbol: "چیپْس", meaning: "chips" },
  tʃʊ: { symbol: "چوبْ", meaning: "wood" },
  tʃʌ: { symbol: "چاهْ", meaning: "well" },
  tʃr: { symbol: "چَرْخْ", meaning: "wheel" },

  ʒʊ: { symbol: "ژوراسیک", meaning: "Jurassic" },
  ʒe: { symbol: "ژِلْ", meaning: "gel" },
  ʒʌ: { symbol: "ژاکَتْ", meaning: "jacket" },

  æb: { symbol: "اَبْرْ", meaning: "cloud" },
  æd: { symbol: "اَدْویِه", meaning: "spice" },
  æm: { symbol: "عَمَلِه", meaning: "worker" },
  æn: { symbol: "اَنار", meaning: "pomegranate" },
  æp: { symbol: "اَپِلْ", meaning: "apple" },
  æŋ: { symbol: "اَنْگُشْتْ", meaning: "finger" },
  æʃ: { symbol: "اَشْکْ", meaning: "tear" },
  æɡ: { symbol: "اَنْگَلْ", meaning: "parasite" },

  ær: { symbol: "عَرّابِه", meaning: "carriage" },
  æf: { symbol: "اَفْغانِسْتان", meaning: "Afghanistan" },
  æs: { symbol: "اَسْبْ", meaning: "horse" },
  æk: { symbol: "عَکْس", meaning: "photo" },

  ɪm: { symbol: "ایمِیلْ", meaning: "email" },
  ɪn: { symbol: "اینسْتاگرامْ", meaning: "Instagram" },
  ɪɡ: { symbol: "ایگِلْ", meaning: "eagle" },
  ɪl: { symbol: "ایلان ماسک", meaning: "innovation" },
  ɪr: { symbol: "ایران", meaning: "Iran" },
  ɪs: { symbol: "ایستگاه", meaning: "station" },
  ɪt: { symbol: "ایتالیا", meaning: "Italy" },
  ɪk: { symbol: "ایکیِیا", meaning: "IKEA" },
  ɪv: { symbol: "ایوانْکا", meaning: "Ivanka" },
  ɪʃ: { symbol: "فیش", meaning: "fish" },

  ʌn: { symbol: "آنتِن", meaning: "antenna" },
  ʌp: { symbol: "آب پاش", meaning: "watering can" },
  ʌr: { symbol: "آرْد", meaning: "flour" },
  ʌf: { symbol: "آفْتاب", meaning: "sun" },
  ʌʊ: { symbol: "آهُو", meaning: "gazelle" },
  ʌɪ: { symbol: "آینه", meaning: "mirror" },
  ʌm: { symbol: "آمْپول", meaning: "injection" },
  ʌv: { symbol: "آوُوکادو", meaning: "avocado" },
  ʌg: { symbol: "ماگ", meaning: "mug" },
  ʌk: { symbol: "آکْوارْیوم", meaning: "aquarium" },
  ʌʃ: { symbol: "آشپزخانه", meaning: "kitchen" },
  ʌŋ: { symbol: "آنگولا", meaning: "Angola" },
  ʌd: { symbol: "آدَم", meaning: "human" },
  ʌb: { symbol: "آب", meaning: "water" },
  ʌr: { symbol: "آرِنْجْ", meaning: "arm" },
  ʌt: { symbol: "آتش", meaning: "fire" },

  o: { symbole: "عُمْر", meaning: "age" },
  op: { symbol: "اُپِرا", meaning: "opera" },
  ol: { symbol: "اُلاغ", meaning: "donkey" },
  ov: { symbol: "اوُرْکُتْ", meaning: "overcoat" },
  or: { symbol: "اُرْدَک", meaning: "duck" },
  os: { symbol: "اُستخوان", meaning: "bone" },

  eɪ: { symbol: "عِینَکْ", meaning: "glasses" },
  ek: { symbol: "اِکْسیرْ", meaning: "elixir" },
  eb: { symbol: "اِبْلیسْ", meaning: "devil" },
  ep: { symbol: "اِپیزود", meaning: "episode" },
  et: { symbol: "اِتِکِت", meaning: "etiquette" },
  ed: { symbol: "اِدارِه", meaning: "office" },
  em: { symbol: "اِمْپِراتور", meaning: "emperor" },
  en: { symbol: "اِنْتِقام", meaning: "revenge" },
  eɡ: { symbol: "اِگْزُز", meaning: "exhaust" },
  el: { symbol: "اِلهِه", meaning: "goddess" },
  es: { symbol: "اِسْتودیو", meaning: "studio" },
  ev: { symbol: "اوین", meaning: "prison" },
  er: { symbol: "اِرْتِعاش", meaning: "vibration" },
  eʤ: { symbol: "اِجاره‌نشین", meaning: "tenant" },
  ef: { symbol: "اِفْتِرا", meaning: "slander" },
};
function getIpaThingFirstLetter(IPA) {
  let originalIPA = IPA;
  IPA = IPA.replace(/ː/g, "");
  IPA = IPA.replace(/:/g, "");
  IPA = IPA.replace(/'/g, "");
  // console.log(`[ipa.js:56]`, IPA);
  const removePattern = /[ʔɫˈˌːˑ̩̯̥̬̃ʰʷʲ\.͡]/g;
  IPA = IPA.replace(removePattern, "");
  IPA = convertIpaFull(IPA);
  let first = IPA.charAt(0) + IPA.charAt(1);
  let words = wordsBySound[first];
  if (!words) {
    first = IPA.charAt(0);
    words = wordsBySound[first];
  }
  if (!words) {
    throw new Error(`No words found for IPA: ${originalIPA}`);
  }
  let randomeWord = words[Math.floor(Math.random() * words.length)];
  return { ipa: first, word: randomeWord };
}

function convertIpa(ipa) {
  switch (ipa) {
    case "dʒ":
      return "ʤ";
    case "ɝ":
    case "ɚ":
      return "er";
    case "e":
    case "ɛ":
    case "ɜ":
    case "ə":
    case "eə":
      return "e";
    case "ʌ":
    case "ɑ":
    case "a":
    case "ɒ":
      return "ʌ";
    case "ɪ":
    case "i":
      return "ɪ";
    case "ʊ":
    case "u":
    case "uː":
      return "ʊ";
    case "oʊ":
    case "ɔ":
    case "ʊə":
      return "o";
    case "w":
      return "v";
    case "θ":
      return "s";
    case "ð":
      return "z";
    case "g":
    case "ŋ":
      return "ɡ";
    case "ʧ":
      return "tʃ";
    case "ɹ":
    case "ɾ":
      return "r";
    case "ħ":
      return "h";
    case "ɢ":
      return "ɣ";
    default:
      return ipa;
  }
}
function convertIpaFull(ipaString) {
  if (!ipaString) return "";

  const clean = ipaString.replace(/\//g, "");
  let out = "";

  for (let i = 0; i < clean.length; ) {
    const two = clean.slice(i, i + 2);
    const one = clean[i];

    if (convertIpa(two) !== two) {
      out += convertIpa(two);
      i += 2;
    } else {
      out += convertIpa(one);
      i += 1;
    }
  }
  return out;
}
// function convertIpaFull(ipaString) {
//   if (!ipaString) return "";
//   const clean = ipaString.trim().replace(/\//g, "");
//   const parts = clean.split(/\s+/);
//   const converted = parts.map((part) => {
//     return part.replace(
//       /eə|iː|uː|oʊ|ʊə|ɛ|ə|ɝ|ɚ|ʌ|ɑ|a|ɒ|ɪ|i|ʊ|u|ɔ|ð|θ|w|ɜ|/g,
//       (match) => convertIpa(match)
//     );
//   });
//   console.log(`[ipa.js:1824]`, converted);
//   return converted.join(" ");
// }
function getImportant(mainIpa, changedIpa) {
  // ===== 1) Ranking =====
  const rank = {
    1: ["p", "t", "k", "b", "d", "g", "tʃ", "dʒ"],
    2: ["f", "v", "s", "z", "ʃ", "ʒ", "θ", "ð", "h"],
    3: ["l", "r"],
    4: ["m", "n", "ŋ", "w", "j"],
  };

  const allPhonemes = [...rank[1], ...rank[2], ...rank[3], ...rank[4]];
  const sorted = allPhonemes.sort((a, b) => b.length - a.length);

  // ===== 2) Tokenize changedIPA =====
  let tokens = [];
  let positions = []; // position tracking for stress mapping
  let str = changedIpa;
  let cursor = 0;

  while (str.length > 0) {
    let matched = false;

    for (const ph of sorted) {
      if (str.startsWith(ph)) {
        tokens.push(ph);
        positions.push(cursor);
        str = str.slice(ph.length);
        cursor += ph.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      // skip vowels or unknown chars
      str = str.slice(1);
      cursor += 1;
    }
  }

  // ===== 3) Select strongest consonant =====
  let chosen = null;
  let chosenIndex = -1;

  for (let r = 1; r <= 4; r++) {
    for (let i = 0; i < tokens.length; i++) {
      if (rank[r].includes(tokens[i])) {
        chosen = tokens[i];
        chosenIndex = positions[i]; // index in changedIPA
        break;
      }
    }
    if (chosen) break;
  }

  if (!chosen) {
    return {
      mainIPA: mainIpa,
      changedIPA: changedIpa,
      strongest_consonant: null,
      stress: null,
      reason: "No consonants found.",
    };
  }

  // ===== 4) Stress detection =====
  // primary stress symbol = ˈ
  const stressPos = mainIpa.indexOf("ˈ");

  let isStressed = false;

  if (stressPos !== -1) {
    // compare strongest consonant location in changedIPA to mainIPA
    // we assume changedIPA corresponds to mainIPA AFTER 2 letters removed
    const approximatePosInMain =
      stressPos <= chosenIndex ? chosenIndex : chosenIndex + 1;

    // check if the chosen consonant occurs after stress marker
    isStressed = stressPos < approximatePosInMain;
  }

  // ===== 5) Final Output =====
  return {
    mainIPA: mainIpa,
    changedIPA: changedIpa,
    strongest_consonant: chosen,
    stress: isStressed ? "stressed" : "unstressed",
    reason:
      `Consonants: ${tokens.join(", ")} — Selected '${chosen}'. ` +
      `Stress detection = ${
        isStressed ? "inside stressed syllable" : "not stressed"
      }.`,
  };
}

function getRandomConsonant(ipaString) {
  // console.log(`[ipa.js:668] ipaString`, ipaString);
  const rank = {
    1: ["p", "t", "k", "b", "d", "g", "ɡ", "tʃ", "dʒ"],
    2: ["f", "v", "s", "z", "ʃ", "ʒ", "θ", "ð", "h"],
    3: ["l", "r", "ɹ"],
    4: ["m", "n", "ŋ", "w", "j"],
  };

  const allPhonemes = [...rank[1], ...rank[2], ...rank[3], ...rank[4]];
  const sorted = allPhonemes.sort((a, b) => b.length - a.length);

  let tokens = [];
  let str = ipaString;

  while (str.length > 0) {
    let matched = false;

    for (const ph of sorted) {
      if (str.startsWith(ph)) {
        tokens.push(ph);
        str = str.slice(ph.length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      str = str.slice(1);
    }
  }

  let chosen = null;
  console.log(`[ipa.js:709] tokens`, ipaString, tokens);
  let max = tokens.length < 5 ? tokens.length : 5;
  if (tokens.length > 0) {
    let randomIndex = Math.floor(Math.random() * max);
    chosen = tokens[randomIndex];
    if (chosen === "t" || chosen === "d") {
      randomIndex = Math.floor(Math.random() * max);
      chosen = tokens[randomIndex];
    }
  }
  console.log(`[ipa.js:713] chosen`, chosen);
  return {
    random_consonant: convertIpa(chosen),
  };
}
function getRandomVowel(ipaString) {
  if (!ipaString) {
    return { random_vowel: null };
  }

  const vowels = [
    "eə",
    "iː",
    "uː",
    "oʊ",
    "ʊə",
    "ɛ",
    "ə",
    "ɝ",
    "ɚ",
    "ʌ",
    "ɑ",
    "a",
    "ɒ",
    "ɪ",
    "i",
    "ʊ",
    "u",
    "ɔ",
    "ɜ",
  ];

  const sortedVowels = [...vowels].sort((a, b) => b.length - a.length);

  let tokens = [];
  let str = ipaString;

  while (str.length > 0) {
    let matched = false;

    for (const v of sortedVowels) {
      if (str.startsWith(v)) {
        tokens.push(v);
        str = str.slice(v.length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      str = str.slice(1);
    }
  }

  let chosen = null;
  if (tokens.length > 0) {
    const randomIndex = Math.floor(Math.random() * tokens.length);
    chosen = tokens[randomIndex];
  }

  return {
    random_vowel: convertIpa(chosen),
  };
}
function first2IpaSet(IPA) {
  // console.log(`[ipa.js:58] your input ipa`, IPA);
  let originalIPA = IPA;
  IPA = IPA.replace(/ː/g, "");
  IPA = IPA.replace(/:/g, "");
  IPA = IPA.replace(/'/g, "");
  // console.log(`[ipa.js:56]`, IPA);
  const removePattern = /[ɾʔɫˈˌːˑ̩̯̥̬̃ʰʷʲ\.͡]/g;
  IPA = IPA.replace(removePattern, "");
  let originalIPA_replaced = IPA;

  IPA = convertIpaFull(IPA);
  // console.log(`[ipa.js:56]`, IPA);
  let first2 = "";
  let i = 0;
  if (
    IPA[0] + IPA[1] === "tʃ" ||
    IPA[0] + IPA[1] === "ʤ" ||
    IPA[0] + IPA[1] === "dʒ"
  ) {
    first2 = convertIpa(IPA[0] + IPA[1]);
    i = 2;
  } else {
    first2 = convertIpa(IPA[0]);
    i = 1;
  }
  if (IPA.length === 1) {
    first2 += "";
  } else {
    first2 += convertIpa(IPA[i]);
  }
  // console.log(`[ipa.js:70]`, first2);
  // console.log(`[ipa.js:72]`, ipaMapped[first2]);
  if (!ipaMapped[first2]) {
    throw new Error(`No mapping found for IPA combination: ${first2} `);
  }
  // console.log(`[ipa.js:819]`, first2);
  let left = originalIPA_replaced.slice(++i);
  left = convertIpaFull(left);
  // console.log(`[ipa.js:189]`, getImportant("kənˈsɪdər", "nsɪder"));
  // let strongest_consonant = getImportant(originalIPA, left).strongest_consonant;
  // console.log(`[ipa.js:73] left`, left);
  // console.log(`[ipa.js:73] originalIPA`, originalIPA, getRandomConsonant(left));
  // console.log(`[ipa.js:816] left`, left);
  let strongest = getRandomConsonant(left).random_consonant;
  if (!strongest) {
    strongest = getRandomVowel(left).random_vowel;
  }

  let actor = ipaJobs[strongest];
  // console.log(`[ipa.js:73] actor`, actor, strongest);
  if (!actor) {
    if (left.length === 0) {
      actor = "فرد بیکار";
    } else {
      throw new Error(
        `No job mapping found for strongest consonant: ${strongest} `
      );
    }
  }
  let obj = {
    actor: actor,
    keyWords: ipaMapped[first2],
  };
  console.log(`[ipa.js:76] left`, left, originalIPA, i, actor);
  return obj;
}

module.exports = {
  first2IpaSet,
  getIpaThingFirstLetter,
  findWordByNumGlobal,
  wordsBySound,
};
const ipaWords2 = {
  pɪ: {
    main: "پیتزا",
    suggestions: ["پیتا", "پیک", "پیتزا", "پیر", "پیمان"],
  },
  pe: {
    main: "پله",
    suggestions: ["پیکر", "پرده", "پسته", "پنجره", "پتو"],
  },
  pæ: {
    main: "پنیر",
    suggestions: ["پرتو", "پتو", "پنج", "پتک", "پنگوئن"],
  },
  pʌ: {
    main: "پالتو",
    suggestions: ["پاپوش", "", "پارچه", "پاکت", "پالت"],
  },
  po: {
    main: "پل",
    suggestions: ["پوتین", "پوشه", "پوس", "پودر", "پوست"],
  },
  pʊ: {
    main: "پوتین",
    suggestions: ["پول", "پوس", "پوکر", "پوشه", "پونه"],
  },
  peɪ: {
    main: "پیکان",
    suggestions: ["پیانو", "پیرایه", "پیچ", "پینه", "پیمانه"],
  },
  paɪ: {
    main: "پاییز",
    suggestions: ["پای", "پایانه", "پایگاه", "پایدار", "پایکو"],
  },
  pɔɪ: {
    main: "پویش",
    suggestions: ["پویان", "پودر", "پولاد", "پوشاک", "پونه"], ////
    // poison  سم
  },
  paʊ: {
    main: "پارو",
    suggestions: ["پالتو", "پاپوش", "پارو", "پاندا", "پارچه"],
  },

  bɪ: {
    main: "بیل",
    suggestions: ["بیشه", "بیر", "بین", "بیس", "بیرق"],
  },
  beɪ: {
    main: "بیرق", // پرچم
    suggestions: ["بیشتر", "بیده", "بیرنگ", "بیاره", "بیرون"],
  },
  be: {
    main: "بنز", // نوعی خودرو
    suggestions: ["بِنا", "بِذار", "بِشکه", "بِچرخ", "بِستر"],
  },
  bæ: {
    main: "بستنی", // ice cream
    suggestions: ["بَشقاب", "بَذر", "بَسته", "بَبر", "بَند"],
  },
  bʌ: {
    main: "بالش",
    suggestions: ["باران", "بادگیر", "باربند", "باغچه", "بانکه"],
  },
  boʊ: {
    main: "بوق",
    suggestions: ["بوسه", "بوته", "بوم", "بوستان", "بوفه"],
  },
  bʊ: {
    main: "برس", // brush
    suggestions: ["بوسه", "بوش", "بوتته", "بونکر", "برس"],
  },
  baɪ: {
    main: "بایگان",
    suggestions: ["بایر", "باینده", "بایگاه", "بایگانی", "بایر"],
    // bike دوچرخه
  },
  bɔɪ: {
    main: "بوی",
    suggestions: ["بوینده", "بویناک", "بویش", "بونه", "بوته"],
  }, //////????
  baʊ: {
    main: "بازو",
    suggestions: ["", "", "بامبو", "باکو", "باران"],
  },

  tɪ: {
    main: "تیله",
    suggestions: ["تیرک", "تیشو", "تیر", "تین", "تیغ"],
  },
  teɪ: {
    main: "تی", // برای تمیز کاری تی . به انگلیسی میشه mop
    suggestions: ["", "", "", "", ""],
  },
  te: {
    main: "تمساح",
    suggestions: ["تکواندو", "تشنه", "", "", "تِان"],
  },
  tæ: {
    main: "تَبر",
    suggestions: ["تَخت", "", "", "", "تَرازو"],
  },
  tʌ: {
    main: "تاج",
    suggestions: ["", "", "تار", "تابه", "تاس"],
  },
  toʊ: {
    main: "تنگ", // تنگ ماهی به انگلیسی میشه  Tank
    suggestions: ["توده", "توفان", "توده", "توری", "توشک"],
  },

  tʊ: {
    main: "توپ", // ball
    suggestions: ["توت", "توپ", "توره", "توشه", "تول"],
  },
  taɪ: {
    main: "تایر",
    suggestions: ["تایپ", "تایلند", "", "", ""],
  },
  tɔɪ: {
    main: "توی", // toy اسباب بازی
    suggestions: ["تویو", "تویی", "تویجه", "تویس", "تویان"],
  },
  taʊ: {
    main: "تابلو", // billboard نقاشی یا تبلغیاتی
    suggestions: ["", "", "", "", ""],
  },

  dɪ: {
    main: "دیگ",
    suggestions: ["دیگ", "دیوار", "دیس", "دیش", ""],
  },
  deɪ: {
    main: "دیلم", // type of tool اهرم برای کندن اشیاء سنگین
    suggestions: ["دیده", "دین", "دیوار", "دیباج", "دیزل"],
  },
  de: {
    main: "دِرَخت",
    suggestions: ["", "", "", "", ""],
  }, // desk  میز
  dæ: {
    main: "دَر",
    suggestions: ["دَف", "دَست", "دکه", "دَر", "دَست"],
  },
  dʌ: {
    main: "داس",
    suggestions: ["دانه", "", "", "", ""],
  },
  doʊ: {
    main: "دُگمه", // button
    suggestions: ["دُنگ", "دُشمن", "", "", ""],
    ////
  },
  dʊ: {
    main: "دود", // smoke
    suggestions: ["دوش", "دود", "دل", "", ""],
  },
  daɪ: {
    main: "دایناسور",
    suggestions: ["", "", "", "", ""],
  },
  daʊ: {
    main: "دالون", // corridor
    suggestions: ["", "", "", "", ""],
  },
  dɔɪ: {
    main: "دُلینگو", // duolingo یک برنامه یادگیری زبان
    suggestions: ["دُپینگ", "", "دویر", "دویش", "دویم"],
  },

  kɪ: {
    main: "کیف",
    suggestions: ["کینه", "کیسه", "کیت", "کیشک", "کیسه"],
  },
  keɪ: {
    main: "کیک", // cake
    suggestions: ["", "", "", "", ""],
  },
  ke: {
    main: "کِتاب",
    suggestions: ["", "", "", "", ""],
  },
  kæ: {
    main: "کفش", // shoe
    suggestions: ["کاسه", "کاغذ", "کنده", "کفگیر", "کتری"],
  },
  kʌ: {
    main: "کاسه",
    suggestions: ["", "کاپوت", "کاروان", "کاشی", "کاغذ"],
  },
  koʊ: {
    main: "کًمد",
    suggestions: ["", "", "", "", ""],
  },
  kʊ: {
    main: "کوزه",
    suggestions: ["", "کوه", "کودک", "", ""],
  },
  kaɪ: {
    main: "کایاک", // kayak نوعی قایق
    suggestions: ["", "", "", "", "کایکو"],
  },
  kaʊ: {
    main: "کاهو",
    suggestions: ["کاسه", "کاهگل", "کافه", "کاغذ", "کاروان"],
  },
  kɔɪ: {
    main: "کوی",
    suggestions: ["کویری", "کویر", "کویان", "کویش", "کویانه"],
  }, // coin سکه

  gɪ: {
    main: "گیلاس",
    suggestions: ["", "گیس", "", "گیاه", ""],
  },
  gɪ: {
    main: "گیر",
    suggestions: ["گیل", "گیس", "گیو", "گیاهک", "گینه"],
  },
  geɪ: {
    main: "گیلاس",
    suggestions: ["گیره", "گیره‌بان", "گیمن", "گیوه", "گیان"],
  },
  gæ: {
    main: "گاری",
    suggestions: ["گاو", "گاز", "گار", "گالی", "گاراژ"],
  },
  gʌ: {
    main: "گلدان",
    suggestions: ["گل", "گلاب", "گلزار", "گلشن", "گلگیر"],
  },
  goʊ: {
    main: "گوشی",
    suggestions: ["گودال", "گوجه", "گوهر", "گوشت", "گوزن"],
  },
  gʊ: {
    main: "گوجه",
    suggestions: ["گوشی", "گود", "گوزن", "گول", "گوهر"],
  },
  gaɪ: {
    main: "گایاک",
    suggestions: ["گار", "گایان", "گایکو", "گایگل", "گایل"],
  },
  gaʊ: {
    main: "گاو",
    suggestions: ["گال", "گالی", "گاز", "گاری", "گار"],
  },

  fɪ: {
    main: "فیل",
    suggestions: ["فیر", "فیله", "فین", "فیبر", "فید"],
  },
  fɪ: {
    main: "فندق",
    suggestions: ["فندک", "فیلم", "فیته", "فینک", "فیبر"],
  },
  feɪ: {
    main: "فیلتر",
    suggestions: ["فیش", "فیتک", "فین", "فیله", "فیبر"],
  },
  fe: {
    main: "فنجان",
    suggestions: ["فندق", "فیل", "فندک", "فنر", "فنس"],
  },
  fæ: {
    main: "فرش",
    suggestions: ["فنجان", "فندق", "فانوس", "فشار", "فک"],
  },
  fʌ: {
    main: "فالک",
    suggestions: ["فانوس", "فنجان", "فارغ", "فاصله", "فشنگ"],
  },
  foʊ: {
    main: "فولاد",
    suggestions: ["فوت", "فرو", "فوم", "فوش", "فود"],
  },
  fʊ: {
    main: "فولاد",
    suggestions: ["فوت", "فوم", "فوتون", "فوش", "فورک"],
  },
  faɪ: {
    main: "فایده",
    suggestions: ["فایق", "فایر", "فایل", "فایز", "فایکو"],
  },
  faʊ: {
    main: "فانوس",
    suggestions: ["فارچ", "فاخته", "فالک", "فاکس", "فاصله"],
  },
  fɔɪ: {
    main: "فوی",
    suggestions: ["فوم", "فوش", "فور", "فورک", "فود"],
  },
  vɪ: {
    main: "ویترین",
    suggestions: ["ویلا", "ویران", "ویژه", "ویروس", "ویسک"],
  },
  vɪ: {
    main: "ویزه",
    suggestions: ["ویلا", "ویر", "ویش", "ویشک", "ویگن"],
  },
  veɪ: {
    main: "ویانه",
    suggestions: ["ویار", "ویشک", "ویست", "ویگ", "ویس"],
  },
  væ: {
    main: "وزن",
    suggestions: ["وندا", "وَنک", "وَرد", "وَرز", "وَسا"],
  },
  vʌ: {
    main: "وان",
    suggestions: ["وار", "واس", "واگر", "واحد", "واش"],
  },
  voʊ: {
    main: "ووش",
    suggestions: ["ووف", "وول", "وود", "ووک", "ووم"],
  },
  vʊ: {
    main: "ووک",
    suggestions: ["ووش", "وول", "وود", "ووف", "ووم"],
  },
  vaɪ: {
    main: "وایر",
    suggestions: ["وایگان", "وایس", "وایکو", "وایل", "وایان"],
  },
  vaʊ: {
    main: "واگن",
    suggestions: ["واشر", "واس", "وار", "واحد", "واریس"],
  },

  θɪ: {
    main: "ثیب",
    suggestions: ["ثیر", "ثیق", "ثین", "ثیل", "ثیاه"],
  },
  θæ: {
    main: "ثمر",
    suggestions: ["ثنا", "ثابت", "ثلث", "ثمره", "ثقل"],
  },
  θʌ: {
    main: "ثار",
    suggestions: ["ثابت", "ثلث", "ثمر", "ثنا", "ثابت"],
  },
  θoʊ: {
    main: "ثوب",
    suggestions: ["ثوم", "ثون", "ثوق", "ثور", "ثود"],
  },
  θɜː: {
    main: "ثمره",
    suggestions: ["ثابت", "ثنا", "ثقل", "ثوب", "ثوم"],
  },

  ðɪ: {
    main: "ذیربین",
    suggestions: ["ذیل", "ذیره", "ذیق", "ذین", "ذیب"],
  },
  ðɪ: {
    main: "ذیرک",
    suggestions: ["ذیق", "ذین", "ذیب", "ذیر", "ذیت"],
  },
  ðʌ: {
    main: "ذال",
    suggestions: ["ذره", "ذکا", "ذاد", "ذخر", "ذوق"],
  },
  ðeɪ: {
    main: "ذیله",
    suggestions: ["ذین", "ذیره", "ذیق", "ذیب", "ذینت"],
  },

  sɪ: {
    main: "سیب",
    suggestions: ["سیر", "سیل", "سیم", "سینی", "سینه"],
  },
  sɪ: {
    main: "سیرک",
    suggestions: ["سیر", "سیل", "سینه", "سینهک", "سیتک"],
  },
  seɪ: {
    main: "سیاه",
    suggestions: ["سیبک", "سیلم", "سیمن", "سیما", "سیر"],
  },
  sæ: {
    main: "سطل",
    suggestions: ["سبد", "سنگ", "سقف", "سفره", "ساعت"],
  },
  sʌ: {
    main: "سطل",
    suggestions: ["سنگ", "سقف", "سوزن", "سطلک", "سفر"],
  },
  soʊ: {
    main: "سوسن",
    suggestions: ["سوز", "سوت", "سوزن", "سوسک", "سور"],
  },
  sʊ: {
    main: "سوزن",
    suggestions: ["سوسن", "سوخت", "سوپ", "سوگ", "سوهان"],
  },
  saɪ: {
    main: "سایبان",
    suggestions: ["سایه", "سایر", "سایکو", "سایس", "سایت"],
  },
  saʊ: {
    main: "ساختمان",
    suggestions: ["ساعت", "ساک", "ساق", "سالن", "ساغر"],
  },

  zɪ: {
    main: "زیور",
    suggestions: ["زیتون", "زیگ", "زیر", "زیان", "زیبا"],
  },
  zɪ: {
    main: "زیر",
    suggestions: ["زیگ", "زیرک", "زیب", "زیبک", "زیان"],
  },
  zeɪ: {
    main: "زیتون",
    suggestions: ["زیبا", "زیمن", "زین", "زیبک", "زیگل"],
  },
  zæ: {
    main: "زمین",
    suggestions: ["زانو", "زنگ", "زغال", "زرد", "زنبور"],
  },
  zʌ: {
    main: "زانو",
    suggestions: ["زاغ", "زلف", "زهر", "زنگ", "زهک"],
  },
  zoʊ: {
    main: "زودپز",
    suggestions: ["زوبین", "زود", "زور", "زوزه", "زونا"],
  },
  zʊ: {
    main: "زودپز",
    suggestions: ["زونا", "زوزه", "زور", "زود", "زولان"],
  },

  ʃɪ: {
    main: "شیر",
    suggestions: ["شیب", "شیردان", "شیشه", "شیار", "شیون"],
  },
  ʃɪ: {
    main: "شیب",
    suggestions: ["شیر", "شیشه", "شیردان", "شیرین", "شیک"],
  },
  ʃeɪ: {
    main: "شیشه",
    suggestions: ["شیر", "شید", "شیک", "شیرین", "شیرچه"],
  },
  ʃæ: {
    main: "شمع",
    suggestions: ["شانه", "شانهک", "شانه‌دار", "شال", "شتر"],
  },
  ʃʌ: {
    main: "شانه",
    suggestions: ["شانه‌دار", "شال", "شکر", "شیرینی", "شکار"],
  },
  ʃoʊ: {
    main: "شومینه",
    suggestions: ["شوم", "شور", "شونه", "شومر", "شوش"],
  },
  ʃʊ: {
    main: "شوم",
    suggestions: ["شومینه", "شوش", "شور", "شوت", "شوک"],
  },
  ʃaɪ: {
    main: "شارژر",
    suggestions: ["شانه", "شال", "شاهین", "شاکر", "شاپو"],
  },

  ʒʊ: {
    main: "ژوبین",
    suggestions: ["ژاله", "ژل", "ژاکت", "ژرف", "ژنگ"],
  },
  hɪ: {
    main: "هیتر",
    suggestions: ["هیولا", "هیاهو", "هیمنه", "هیپنوتیزم", "هیجان"],
  },
  hɪ: {
    main: "هیولا",
    suggestions: ["هیپن", "هیبت", "هیاهو", "هیمنه", "هیچ"],
  },
  heɪ: {
    main: "هیاهو",
    suggestions: ["هیبت", "هیمنه", "هیجان", "هیولا", "هیپن"],
  },
  hæ: {
    main: "هنجار",
    suggestions: ["هندوانه", "هنر", "هنگام", "هنوز", "هلال"],
  },
  hʌ: {
    main: "هلو",
    suggestions: ["هوا", "هیزم", "هیز", "هند", "هاله"],
  },
  hoʊ: {
    main: "هولو",
    suggestions: ["هوش", "هوس", "هور", "هود", "هوو"],
  },
  hʊ: {
    main: "هوش",
    suggestions: ["هولو", "هور", "هود", "هوو", "هوس"],
  },
  haɪ: {
    main: "هوا",
    suggestions: ["هویج", "هوانورد", "هوان", "هوای", "هوانه"],
  },
  haʊ: {
    main: "هاون",
    suggestions: ["هادی", "هامون", "هامان", "هاویه", "هاوک"],
  },
  hɔɪ: {
    main: "هویج",
    suggestions: ["هویدا", "هوین", "هویان", "هویک", "هویر"],
  },

  mɪ: {
    main: "میز",
    suggestions: ["میخ", "میوه", "میل", "میرزا", "میغ"],
  },
  mɪ: {
    main: "میخ",
    suggestions: ["میز", "میدان", "مینا", "میکر", "میثم"],
  },
  meɪ: {
    main: "میانه",
    suggestions: ["میخ", "میز", "میله", "میر", "میدان"],
  },
  mæ: {
    main: "مداد",
    suggestions: ["مهر", "مرغ", "منبر", "مکتب", "منزل"],
  },
  mʌ: {
    main: "مار",
    suggestions: ["مانتو", "ماهی", "ماسک", "ماشین", "مانع"],
  },
  moʊ: {
    main: "موش",
    suggestions: ["موز", "مولا", "مولد", "موج", "موکت"],
  },
  mʊ: {
    main: "موز",
    suggestions: ["موش", "مولد", "موکت", "موتور", "موج"],
  },
  maɪ: {
    main: "مایه",
    suggestions: ["مایونز", "مایع", "مایک", "مایده", "مایکل"],
  },
  maʊ: {
    main: "مانتو",
    suggestions: ["ماهی", "مار", "ماشین", "ماسه", "مانع"],
  },

  nɪ: {
    main: "نیلو",
    suggestions: ["نیلوفر", "نیزه", "نیش", "نی‌لبک", "نی"],
  },
  nɪ: {
    main: "نیش",
    suggestions: ["نیلوفر", "نیزه", "نی", "نیر", "نیما"],
  },
  neɪ: {
    main: "نقشه",
    suggestions: ["نیمکت", "نیمه", "نیترو", "نیروی", "نیکو"],
  },
  næ: {
    main: "نردبان",
    suggestions: ["نرده", "نرم", "نقاش", "نعل", "نخ"],
  },
  nʌ: {
    main: "نان",
    suggestions: ["نعل", "نرده", "نارنج", "ناودان", "نار"],
  },
  noʊ: {
    main: "نوشابه",
    suggestions: ["نور", "نوک", "نوره", "نوم", "نوپا"],
  },
  nʊ: {
    main: "نور",
    suggestions: ["نوش", "نوک", "نوحه", "نوس", "نوبه"],
  },
  naɪ: {
    main: "نایلون",
    suggestions: ["نایب", "نای", "نایت", "نایرو", "نایس"],
  },
  naʊ: {
    main: "ناخن",
    suggestions: ["ناز", "نار", "نازک", "نان", "نای"],
  },

  lɪ: {
    main: "لیوان",
    suggestions: ["لیمون", "لیمو", "لیزر", "لیسه", "لیله"],
  },
  lɪ: {
    main: "لیمو",
    suggestions: ["لیوان", "لیمون", "لیزر", "لیسه", "لیل"],
  },
  leɪ: {
    main: "لیوانه",
    suggestions: ["لیمو", "لیله", "لیزر", "لیسه", "لیوان"],
  },
  læ: {
    main: "لبو",
    suggestions: ["لباس", "لبک", "لبخند", "لبریز", "لب"],
  },
  lʌ: {
    main: "لامپ",
    suggestions: ["لباس", "لبو", "لبخند", "لبه", "لبریز"],
  },
  loʊ: {
    main: "لوبیا",
    suggestions: ["لوله", "لوتوس", "لوک", "لوستر", "لوس"],
  },
  lʊ: {
    main: "لولهنگ",
    suggestions: ["لوله", "لوبیا", "لوستر", "لوک", "لوس"],
  },
  laɪ: {
    main: "لاک",
    suggestions: ["لامپ", "لب", "لاستیک", "لاله", "لاشه"],
  },
  laʊ: {
    main: "لاستیک",
    suggestions: ["لامپ", "لبو", "لاک", "لاله", "لان"],
  },
  lɔɪ: {
    main: "لوی",
    suggestions: ["لویان", "لوین", "لوید", "لویس", "لویر"],
  },

  rɪ: {
    main: "ریشه",
    suggestions: ["ریسمان", "ریگ", "ریزو", "ریه", "ریوان"],
  },
  rɪ: {
    main: "ریش",
    suggestions: ["ریشه", "ریگ", "ریسمان", "ریوان", "ریو"],
  },
  reɪ: {
    main: "ریخته",
    suggestions: ["ریشه", "ریمان", "ریگ", "ریوان", "ریست"],
  },
  ræ: {
    main: "رنگ",
    suggestions: ["رادیو", "رنده", "رود", "رودک", "رمل"],
  },
  rʌ: {
    main: "رام",
    suggestions: ["رنده", "رنگ", "رود", "رودک", "رامش"],
  },
  roʊ: {
    main: "روباه",
    suggestions: ["روشن", "روز", "رود", "روده", "روتین"],
  },
  rʊ: {
    main: "رود",
    suggestions: ["روستا", "روز", "رودک", "روغن", "روباه"],
  },
  raɪ: {
    main: "ران",
    suggestions: ["راد", "رای", "رام", "رادیو", "رامک"],
  },
  raʊ: {
    main: "رادار",
    suggestions: ["رای", "رام", "رامک", "رانه", "راننده"],
  },
  rɔɪ: {
    main: "روی",
    suggestions: ["رویش", "رویا", "رویان", "رویگر", "روینه"],
  },

  wɪ: {
    main: "ویترین",
    suggestions: ["ویلا", "ویژه", "ویران", "ویروس", "ویست"],
  },
  wɪ: {
    main: "ویلا",
    suggestions: ["ویر", "ویژه", "ویش", "ویگ", "ویست"],
  },
  weɪ: {
    main: "ویاران",
    suggestions: ["ویستا", "ویروس", "ویشک", "ویانه", "ویژه"],
  },
  wæ: {
    main: "وان",
    suggestions: ["وار", "واس", "واشر", "واحد", "واگر"],
  },
  wʌ: {
    main: "واحد",
    suggestions: ["وان", "واریس", "وار", "واشر", "واگن"],
  },
  woʊ: {
    main: "ووش",
    suggestions: ["ووک", "وول", "وود", "ووف", "ووم"],
  },
  waɪ: {
    main: "وایر",
    suggestions: ["وایس", "وایگان", "وایل", "وایکو", "واین"],
  },
  waʊ: {
    main: "واگن",
    suggestions: ["واشر", "واحد", "واحدی", "واگر", "وار"],
  },
  wɔɪ: {
    main: "وویس",
    suggestions: ["وویان", "وویسک", "وویلا", "وویژه", "وویرد"],
  },

  jɪ: {
    main: "ییلاق",
    suggestions: ["ییلا", "ییمن", "ییرو", "ییگار", "ییوه"],
  },
  jɪ: {
    main: "ییلد",
    suggestions: ["ییلاق", "ییمن", "ییوه", "ییگار", "ییرو"],
  },
  jeɪ: {
    main: "ییلاق",
    suggestions: ["ییمن", "ییرو", "ییوه", "ییگار", "ییلا"],
  },
  jæ: {
    main: "یاد",
    suggestions: ["یار", "یاقوت", "یاقه", "یاس", "یاسر"],
  },
  jʌ: {
    main: "یاد",
    suggestions: ["یار", "یاقوت", "یاس", "یاسمن", "یاسر"],
  },
  joʊ: {
    main: "یوسف",
    suggestions: ["یونان", "یود", "یوش", "یوق", "یوه"],
  },
  jʊ: {
    main: "یوسفی",
    suggestions: ["یونان", "یوش", "یوق", "یوه", "یود"],
  },
  jaɪ: {
    main: "یاقوت",
    suggestions: ["یاد", "یار", "یاس", "یاسمن", "یاغی"],
  },
  jaʊ: {
    main: "یارا",
    suggestions: ["یاد", "یاقوت", "یاس", "یاسمن", "یاغی"],
  },
  æb: {
    main: "ابر",
    suggestions: ["ابرو", "ابزار", "ابتکار", "ابداع", "ابدی"],
  },
  æd: {
    main: "ادویه",
    suggestions: ["ادب", "ادار", "ادراک", "ادغام", "ادیر"],
  },
  æm: {
    main: "امام",
    suggestions: ["املت", "امید", "امضا", "امیر", "امکان"],
  },
  æn: {
    main: "انار",
    suggestions: ["انگور", "انسان", "انبار", "اندام", "انگشت"],
  },
  æp: {
    main: "اپل",
    suggestions: ["اپارات", "اپهام", "اپیک", "اپز", "اپیل"],
  },
  æŋ: {
    main: "انگشت",
    suggestions: ["انگور", "انگار", "انگیزه", "انگاره", "انگیس"],
  },
  æʃ: {
    main: "اشک",
    suggestions: ["اشتباه", "اشیا", "اشتباهات", "اشراف", "اشراق"],
  },
  ɪm: {
    main: "ایمان",
    suggestions: ["ایمیل", "ایمن", "ایمن‌ساز", "ایمه", "ایمون"],
  },
  ɪn: {
    main: "اینک",
    suggestions: ["اینجا", "اینکاره", "اینم", "اینگونه", "اینس"],
  },
  ɪg: {
    main: "ایگوانا",
    suggestions: ["ایگل", "ایگرت", "ایگار", "ایگر", "ایگون"],
  },
  ɪl: {
    main: "ایل",
    suggestions: ["ایلان", "ایلچی", "ایلگا", "ایلی", "ایلکا"],
  },
  ɪr: {
    main: "ایران",
    suggestions: ["ایراد", "ایرانی", "ایرانک", "ایرانشهر", "ایرون"],
  },
  ʌn: {
    main: "انبار",
    suggestions: ["انگور", "انسان", "انار", "اندر", "انکار"],
  },
  ʌp: {
    main: "اپرون",
    suggestions: ["اپل", "اپهام", "اپو", "اپوز", "اپیک"],
  },
  oʊp: {
    main: "اوپال",
    suggestions: ["اوپک", "اوپن", "اوپر", "اوپرک", "اوپرن"],
  },

  ɑr: {
    main: "آرامگاه",
    suggestions: ["آرک", "آرد", "آرام", "آرا", "آرون"],
  },
  eɪt: {
    main: "ایتالیا",
    suggestions: ["ایتک", "ایتم", "ایتی", "ایتار", "ایتا"],
  },
  jʊn: {
    main: "یونان",
    suggestions: ["یونس", "یونیت", "یونیک", "یونسکو", "یونیل"],
  },
  aʊt: {
    main: "آتش",
    suggestions: ["آبشار", "آغوش", "آدم", "آهو", "آرزو"],
  },
  aɪs: {
    main: "آیینه",
    suggestions: ["آیفون", "آیتم", "آیوب", "آیدین", "آیت"],
  },
  ɒf: {
    main: "آفتاب",
    suggestions: ["آفت", "آفر", "آفرین", "آفرود", "آفند"],
  },

  sp: {
    main: "سپر",
    suggestions: ["سپاه", "سپید", "سپاس", "سپو", "سپنج"],
  },
  st: {
    main: "ستاره",
    suggestions: ["ستون", "سنگ", "سطل", "سفره", "سقف"],
  },
  sk: {
    main: "سکه",
    suggestions: ["سکوت", "سکوی", "سکاک", "سکب", "سکند"],
  },
  sm: {
    main: "سم",
    suggestions: ["سمی", "سماور", "سمندر", "سمیع", "سمبل"],
  },
  sn: {
    main: "سنج",
    suggestions: ["سنجاق", "سنسور", "سنگ", "سنبل", "سنجد"],
  },
  sl: {
    main: "سلاح",
    suggestions: ["سلام", "سلاخ", "سلاط", "سلم", "سلان"],
  },
  pl: {
    main: "پله",
    suggestions: ["پلنگ", "پل", "پلاک", "پلوس", "پلاس"],
  },
  bl: {
    main: "بلبل",
    suggestions: ["بلند", "بلوک", "بلور", "بلوط", "بلخ"],
  },
  kl: {
    main: "کلاه",
    suggestions: ["کلید", "کلبه", "کلنگ", "کلام", "کلان"],
  },
  gl: {
    main: "گلاب",
    suggestions: ["گلوله", "گلچین", "گلزار", "گلبرگ", "گلستان"],
  },
  fl: {
    main: "فلز",
    suggestions: ["فلاکس", "فلور", "فلوت", "فلک", "فلاش"],
  },
  pr: {
    main: "پرنده",
    suggestions: ["پرتو", "پرتقال", "پرتاب", "پرش", "پرچم"],
  },
  br: {
    main: "برج",
    suggestions: ["برگ", "برق", "برف", "برادر", "برگشت"],
  },
  tr: {
    main: "تراموا",
    suggestions: ["ترازو", "تراش", "تربت", "تراکتور", "ترمز"],
  },
  dr: {
    main: "درخت",
    suggestions: ["دریا", "در", "دروازه", "درمان", "دریچه"],
  },
  kr: {
    main: "کرم",
    suggestions: ["کره", "کروک", "کریم", "کران", "کره‌زمین"],
  },
  gr: {
    main: "گربه",
    suggestions: ["گلر", "گرگ", "گرما", "گره", "گروه"],
  },
  fr: {
    main: "فرش",
    suggestions: ["فرود", "فرمان", "فرزند", "فرفره", "فروغ"],
  },
  θr: {
    main: "ثریا",
    suggestions: ["ثمر", "ثابت", "ثنا", "ثواب", "ثقل"],
  },
  ʃr: {
    main: "شربت",
    suggestions: ["شیر", "شعر", "شریک", "شروان", "شرف"],
  },
  tw: {
    main: "توت",
    suggestions: ["تور", "توده", "توشک", "توسن", "توده"],
  },
  dw: {
    main: "دود",
    suggestions: ["دوش", "دوچرخه", "دور", "دوس", "دودکش"],
  },
  kw: {
    main: "کوه",
    suggestions: ["کودک", "کوزه", "کوشک", "کول", "کوله"],
  },
  gw: {
    main: "گوجه",
    suggestions: ["گود", "گودال", "گوهر", "گول", "گوزن"],
  },
  sw: {
    main: "سوسن",
    suggestions: ["سوزن", "سوخت", "سوپ", "سوگ", "سوهان"],
  },
  fj: {
    main: "فنجان",
    suggestions: ["فشار", "فرفره", "فندق", "فانوس", "فلز"],
  },
  vj: {
    main: "ویژه",
    suggestions: ["ویلا", "ویروس", "ویران", "ویترین", "ویگ"],
  },
  mj: {
    main: "میوه",
    suggestions: ["میز", "میخ", "میدان", "مینا", "میک"],
  },
  hj: {
    main: "هیولا",
    suggestions: ["هیاهو", "هیمنه", "هیبت", "هیپن", "هیجان"],
  },
  tʃr: {
    main: "چرخ",
    suggestions: ["چراغ", "چرم", "چروک", "چرک", "چرمه"],
  },
};
// حرف هایی که در آینده شاید اضافه شودن
// spl: {
//   main: "سپلات",
//   suggestions: ["سپاه", "سپید", "سپنج", "سپاس", "سپو"],
// },
// spr: {
//   main: "اسپری",
//   suggestions: ["اسپرت", "اسپا", "اسپیر", "اسپور", "اسپیل"],
// },
// str: {
//   main: "استخر",
//   suggestions: ["استاد", "استکان", "استخرک", "استوا", "استون"],
// },
// skr: {
//   main: "اسکناس",
//   suggestions: ["اسکله", "اسکلت", "اسکور", "اسکا", "اسکرچ"],
// },
// skw: {
//   main: "اسکواش",
//   suggestions: ["اسکیت", "اسکور", "اسکل", "اسکناس", "اسکاف"],
// },
