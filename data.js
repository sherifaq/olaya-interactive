/* ============================================================================
   عماريات العليا — ملف البيانات المستقل (الملف الوحيد الذي تحتاج تعديله)
   ============================================================================
   ملاحظات مهمة قبل النشر:
   1) بيانات المشروع والوحدات (الأرقام، المساحات، الأسعار، الحالات، الصور، رقم
      الواتساب) مأخوذة من رابط المشروع الرسمي aqarona.sa/project-details.html?id=1
      بتاريخ 2026-12-26، والاسم here مُعدّل إلى «عماريات العليا» كما طُلب.
      يُرجى مراجعة الأسعار وحالة كل وحدة مع فريق المبيعات قبل النشر النهائي.
   2) إحداثيات المشروع مأخوذة من رابط الموقع الرسمي على Google Maps المرتبط
      بالمشروع (عقارنا ريزيدنس 1، عنيزة - حي العليا).
   3) المعالم المحيطة أسماؤها وإحداثياتها حقيقية من OpenStreetMap (ODbL).
      المسافة تُحسب تلقائياً في التطبيق من الإحداثيات الحقيقية (Haversine)
      وهي مسافة خطية مباشرة وليست مسافة الطريق.
   4) أوقات الوصول بالسيارة (drivingMinutes) تُترك فارغة عمداً لأننا لا نملك
      بيانات توجيه موثوقة؛ أضف رقماً دقيقاً لكل معلم عند توفره وسيظهر تلقائياً.
   5) الجولات الافتراضية 360° روابط Momento360 حقيقية من صفحة الجولة الرسمية
      https://aqarona.sa/3d-tour.html وهي «جولة نموذجية لمساحات المشروع» وليست
      تصويراً مستقلاً لكل رقم وحدة. لأي وحدة تملك رابط جولة خاصاً بها، ضع الرابط
      في الحقل virtualTourUrl لتلك الوحدة وسيعرض بدلاً من الجولة النموذجية.
   6) لا توجد أي بيانات تجريبية مُختلقة في هذا الملف. أي تحديث يكفي أن يتم هنا.
   ============================================================================ */

// ---------- المعلومات الأساسية للمشروع ----------
const projectName = "عماريات العليا";

const projectSettings = {
    referenceName: "AQARONA RESIDENCE 1",     // الاسم في موقع عقارنا الرسمي
    tagline: "اكتشف منزلك القادم",
    locationLabel: "عنيزة · حي العليا",
    projectType: "سكني ذكي",
    whatsappDisplay: "+966 92 003 2728",
    email: "info@aqarona.sa",
    brochureLink: "https://uploads.aqarona.sa/olaya-residence-brochure.pdf",
    googleMapsProjectLink: "https://maps.app.goo.gl/Qc3DjsoiBDVWaHgZ9",
    dataNotice: "الأسعار وحالات الوحدات من بيانات موقع المشروع، وقد تتغير؛ يُرجى التأكيد مع فريق المبيعات.",
    mapNotice: "أسماء المعالم وإحداثياتها من OpenStreetMap، والمسافات محسوبة بشكل خطي من إحداثيات المشروع.",
    features: ["دخول ذكي", "موقف خاص", "زجاج مزدوج", "نوافذ واسعة"],
    currency: "ر.س",
    // حالة الوحدة: المفتاح المستخدم في بيانات الوحدات أدناه
    statuses: {
        available: { label: "متاحة", key: "available" },
        reserved:  { label: "محجوزة", key: "reserved" },
        sold:      { label: "مباعة", key: "sold" }
    },
    // تصنيفات المعالم (7 تصنيفات)
    placeCategories: [
        { id: "shopping",   label: "المراكز التجارية والأسواق", short: "تسوّق",   color: "#B8843B" },
        { id: "education",  label: "المدارس والجامعات",        short: "تعليم",    color: "#3E6B8C" },
        { id: "medical",    label: "المستشفيات والمراكز الطبية", short: "صحة",   color: "#B4554D" },
        { id: "dining",     label: "المطاعم والكافيهات",       short: "مطاعم",    color: "#8A6A9B" },
        { id: "parks",      label: "الحدائق والترفيه",         short: "حدائق",    color: "#4B8561" },
        { id: "mosques",    label: "المساجد",                  short: "مساجد",    color: "#2F7A6F" },
        { id: "roads",      label: "الطرق الرئيسية",           short: "طرق",      color: "#6E7480" }
    ]
};

const projectDescription = "مساحات سكنية صُمّمت لتمنحك تجربة حياة مختلفة في قلب حي العليا بعنيزة. يجمع المشروع بين جودة التصميم وخصوصية السكن وقيمة الموقع، مع وحدات ذكية ومواقف خاصة وتفاصيل معمارية راقية.";

// ---------- الجولات الافتراضية 360° (روابط Momento360 الرسمية) ----------
// تُعرض كجولة نموذجية لكل وحدة ما لم يُحدَّد رابط خاص في virtualTourUrl للوحدة.
const virtualTourSettings = {
    sourceUrl: "https://aqarona.sa/3d-tour.html",
    provider: "Momento360",
    notice: "جولة افتراضية 360° لنموذج وحدات المشروع؛ قد تختلف التفاصيل والتشطيبات من وحدة لأخرى.",
    rooms: [
        {
            id: "living",
            name: "غرفة المعيشة والطعام",
            subtitle: "مساحات تمنح كل لحظة معنى جديداً للراحة والذوق",
            url: "https://momento360.com/e/u/00bf274324184c70a7c68a2ffad29dcf"
        },
        {
            id: "mainroom",
            name: "غرفة النوم الرئيسية",
            subtitle: "استيقظ كل يوم على إحساس بالفخامة والسكينة",
            url: "https://momento360.com/e/u/f24ed9bca67d46f0a869abfe58ae62f7"
        },
        {
            id: "room1",
            name: "غرفة نوم 1",
            subtitle: "مساحة مريحة وهادئة لأفراد الأسرة",
            url: "https://momento360.com/e/u/7d35be9a4d204640aea74bcb4c844619"
        },
        {
            id: "room2",
            name: "غرفة نوم 2",
            subtitle: "مساحة مليئة بالفرح والأمان",
            url: "https://momento360.com/e/u/cbc20fe977aa4d639c85eea615a3002b"
        }
    ]
};

// إحداثيات المشروع (قابلة للتعديل) — من رابط الموقع الرسمي على Google Maps
const projectCoordinates = {
    lat: 26.116464,
    lng: 43.9590022
};

// أرقام التواصل (قابلة للتعديل)
const contactPhone = "+966920032728";
const whatsappNumber = "966920032728"; // صيغة wa.me بدون + أو مسافات

// ---------- صور المشروع والوحدات ----------
// تُحمّل الصور من موقع المشروع الرسمي؛ استبدل الروابط بصور محلية عند توفرها.
const projectImages = {
    hero: "https://aqarona.sa/assets/images/development/aqaronaresidence1/residence-01.jpg",
    gallery: [
        "https://aqarona.sa/assets/images/development/aqaronaresidence1/residence-01.jpg"
    ]
};

const apartmentImages = {
    ground: {
        1: "https://aqarona.sa/assets/images/development/aqaronaresidence1/01.jpg",
        2: "https://aqarona.sa/assets/images/development/aqaronaresidence1/02.jpg",
        3: "https://aqarona.sa/assets/images/development/aqaronaresidence1/03.jpg",
        4: "https://aqarona.sa/assets/images/development/aqaronaresidence1/04.jpg"
    },
    typical: {
        1: "https://aqarona.sa/assets/images/development/aqaronaresidence1/05-9-13-17.jpg",
        2: "https://aqarona.sa/assets/images/development/aqaronaresidence1/06-10-14-18.jpg",
        3: "https://aqarona.sa/assets/images/development/aqaronaresidence1/07-11-15-19.jpg",
        4: "https://aqarona.sa/assets/images/development/aqaronaresidence1/08-12-16-20.jpg"
    },
    penthouse: {
        1: "https://aqarona.sa/assets/images/development/aqaronaresidence1/A.jpg",
        2: "https://aqarona.sa/assets/images/development/aqaronaresidence1/B.jpg"
    }
};

// ---------- أدوار المبنى (عدد الأدوار وبياناتها قابلة للتعديل) ----------
const buildingFloors = [
    { id: "ground",    number: 0, label: "الدور الأرضي", shortLabel: "الأرضي", bays: 4 },
    { id: "first",     number: 1, label: "الدور الأول",  shortLabel: "الأول",  bays: 4 },
    { id: "second",    number: 2, label: "الدور الثاني", shortLabel: "الثاني", bays: 4 },
    { id: "third",     number: 3, label: "الدور الثالث", shortLabel: "الثالث", bays: 4 },
    { id: "fourth",    number: 4, label: "الدور الرابع", shortLabel: "الرابع", bays: 4 },
    { id: "penthouse", number: 5, label: "البنتهاوس",    shortLabel: "بنتهاوس", bays: 4 }
];

// ---------- الوحدات السكنية (22 وحدة من بيانات المشروع الرسمية) ----------
// status: "available" | "reserved" | "sold"
// unitPosition: موضع الوحدة في مخطط الدور (1..4)، ويمكن أن يكون مصفوفة للوحدات المزدوجة
// virtualTourUrl: رابط جولة 360° خاصة بهذه الوحدة (Momento360 / Matterport / رابط تضمين)،
//                 واتركه null لعرض الجولة النموذجية من virtualTourSettings.
const apartments = [
    // الدور الأرضي
    { id: "U01", floorId: "ground",    unitNumber: "01", type: "شقة سكنية", area: 149, bedrooms: 3, bathrooms: 3, price: 390000, status: "reserved",  unitPosition: 1, planImage: apartmentImages.ground[1], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U02", floorId: "ground",    unitNumber: "02", type: "شقة سكنية", area: 144, bedrooms: 3, bathrooms: 3, price: 380000, status: "reserved",  unitPosition: 2, planImage: apartmentImages.ground[2], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U03", floorId: "ground",    unitNumber: "03", type: "شقة سكنية", area: 156, bedrooms: 3, bathrooms: 3, price: 395000, status: "reserved",  unitPosition: 3, planImage: apartmentImages.ground[3], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U04", floorId: "ground",    unitNumber: "04", type: "شقة سكنية", area: 140, bedrooms: 3, bathrooms: 3, price: 375000, status: "reserved",  unitPosition: 4, planImage: apartmentImages.ground[4], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    // الدور الأول
    { id: "U05", floorId: "first",     unitNumber: "05", type: "شقة سكنية", area: 149, bedrooms: 3, bathrooms: 3, price: 390000, status: "sold",      unitPosition: 1, planImage: apartmentImages.typical[1], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U06", floorId: "first",     unitNumber: "06", type: "شقة سكنية", area: 155, bedrooms: 3, bathrooms: 3, price: 395000, status: "available", unitPosition: 2, planImage: apartmentImages.typical[2], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U07", floorId: "first",     unitNumber: "07", type: "شقة سكنية", area: 156, bedrooms: 3, bathrooms: 3, price: 395000, status: "sold",      unitPosition: 3, planImage: apartmentImages.typical[3], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U08", floorId: "first",     unitNumber: "08", type: "شقة سكنية", area: 151, bedrooms: 3, bathrooms: 3, price: 390000, status: "available", unitPosition: 4, planImage: apartmentImages.typical[4], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    // الدور الثاني
    { id: "U09", floorId: "second",    unitNumber: "09", type: "شقة سكنية", area: 149, bedrooms: 3, bathrooms: 3, price: 390000, status: "sold",      unitPosition: 1, planImage: apartmentImages.typical[1], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U10", floorId: "second",    unitNumber: "10", type: "شقة سكنية", area: 155, bedrooms: 3, bathrooms: 3, price: 395000, status: "available", unitPosition: 2, planImage: apartmentImages.typical[2], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U11", floorId: "second",    unitNumber: "11", type: "شقة سكنية", area: 156, bedrooms: 3, bathrooms: 3, price: 395000, status: "sold",      unitPosition: 3, planImage: apartmentImages.typical[3], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U12", floorId: "second",    unitNumber: "12", type: "شقة سكنية", area: 151, bedrooms: 3, bathrooms: 3, price: 390000, status: "available", unitPosition: 4, planImage: apartmentImages.typical[4], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    // الدور الثالث
    { id: "U13", floorId: "third",     unitNumber: "13", type: "شقة سكنية", area: 149, bedrooms: 3, bathrooms: 3, price: 390000, status: "available", unitPosition: 1, planImage: apartmentImages.typical[1], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U14", floorId: "third",     unitNumber: "14", type: "شقة سكنية", area: 155, bedrooms: 3, bathrooms: 3, price: 395000, status: "available", unitPosition: 2, planImage: apartmentImages.typical[2], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U15", floorId: "third",     unitNumber: "15", type: "شقة سكنية", area: 156, bedrooms: 3, bathrooms: 3, price: 395000, status: "sold",      unitPosition: 3, planImage: apartmentImages.typical[3], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U16", floorId: "third",     unitNumber: "16", type: "شقة سكنية", area: 151, bedrooms: 3, bathrooms: 3, price: 390000, status: "available", unitPosition: 4, planImage: apartmentImages.typical[4], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    // الدور الرابع
    { id: "U17", floorId: "fourth",    unitNumber: "17", type: "شقة سكنية", area: 149, bedrooms: 3, bathrooms: 3, price: 390000, status: "available", unitPosition: 1, planImage: apartmentImages.typical[1], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U18", floorId: "fourth",    unitNumber: "18", type: "شقة سكنية", area: 155, bedrooms: 3, bathrooms: 3, price: 395000, status: "available", unitPosition: 2, planImage: apartmentImages.typical[2], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U19", floorId: "fourth",    unitNumber: "19", type: "شقة سكنية", area: 156, bedrooms: 3, bathrooms: 3, price: 395000, status: "sold",      unitPosition: 3, planImage: apartmentImages.typical[3], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U20", floorId: "fourth",    unitNumber: "20", type: "شقة سكنية", area: 151, bedrooms: 3, bathrooms: 3, price: 390000, status: "sold",      unitPosition: 4, planImage: apartmentImages.typical[4], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    // البنتهاوس
    { id: "U21", floorId: "penthouse", unitNumber: "A",  type: "بنتهاوس",   area: 178, bedrooms: 3, bathrooms: 3, price: 470000, status: "sold",      unitPosition: [1, 2], planImage: apartmentImages.penthouse[1], features: "دخول ذكي | موقف خاص", virtualTourUrl: null },
    { id: "U22", floorId: "penthouse", unitNumber: "B",  type: "بنتهاوس",   area: 189, bedrooms: 3, bathrooms: 3, price: 480000, status: "sold",      unitPosition: [3, 4], planImage: apartmentImages.penthouse[2], features: "دخول ذكي | موقف خاص", virtualTourUrl: null }
];

// ---------- المعالم المحيطة (أسماء وإحداثيات حقيقية من OpenStreetMap) ----------
// drivingMinutes:null تعني «لا توجد بيانات موثوقة» ولا يُعرض وقت وصول مُخترع.
// أضف قيمة بالدقائق عند توفر بيانات التوجيه لتظهر في بطاقة المعلم.
const nearbyPlaces = [
    // المراكز التجارية والأسواق
    { id: "p01", name: "ساكو",                       category: "shopping",  type: "متجر",         lat: 26.111716, lng: 43.982976, drivingMinutes: null },
    { id: "p02", name: "Grand Hyper",                category: "shopping",  type: "هايبر ماركت",  lat: 26.092930, lng: 43.973431, drivingMinutes: null },
    { id: "p03", name: "عنيزة مول",                  category: "shopping",  type: "مركز تجاري",   lat: 26.092658, lng: 43.974045, drivingMinutes: null },
    { id: "p04", name: "أسواق عبد الله العثيم",      category: "shopping",  type: "سوبر ماركت",   lat: 26.087784, lng: 43.959880, drivingMinutes: null },
    { id: "p05", name: "إكسترا عنيزة",               category: "shopping",  type: "متجر إلكترونيات", lat: 26.099857, lng: 43.984760, drivingMinutes: null },
    { id: "p06", name: "فرصة عنيزة التجارية",        category: "shopping",  type: "متجر",         lat: 26.096685, lng: 43.985614, drivingMinutes: null },

    // المدارس والجامعات
    { id: "p07", name: "المدرسة الابتدائية الثالثة للبنات بالعليا", category: "education", type: "مدرسة", lat: 26.109105, lng: 43.960318, drivingMinutes: null },
    { id: "p08", name: "مدرسة علي بن ابي طالب الابتدائية للبنين",  category: "education", type: "مدرسة", lat: 26.108390, lng: 43.963019, drivingMinutes: null },
    { id: "p09", name: "مدرسة إبن تيمية المتوسطة",   category: "education", type: "مدرسة",         lat: 26.099689, lng: 43.970899, drivingMinutes: null },
    { id: "p10", name: "مدرسة عبدالرحمن الغافقي الابتدائية", category: "education", type: "مدرسة", lat: 26.099901, lng: 43.971276, drivingMinutes: null },
    { id: "p11", name: "مدرسة خالد بن الوليد وبرنامج الأمل", category: "education", type: "مدرسة", lat: 26.104986, lng: 43.977438, drivingMinutes: null },
    { id: "p12", name: "مدرسة زيد بن ثابت الإبتدائية لتحفيظ القرآن بعنيزة", category: "education", type: "مدرسة", lat: 26.098249, lng: 43.974476, drivingMinutes: null },
    { id: "p13", name: "كلية العلوم والآداب للبنات", category: "education", type: "كلية",         lat: 26.101437, lng: 43.994148, drivingMinutes: null },
    { id: "p14", name: "المعهد العلمي",              category: "education", type: "معهد",          lat: 26.085449, lng: 43.989948, drivingMinutes: null },

    // المستشفيات والمراكز الطبية
    { id: "p15", name: "مستشفى الملك سعود",         category: "medical",   type: "مستشفى",        lat: 26.104094, lng: 43.990551, drivingMinutes: null },
    { id: "p16", name: "مستشفى الحياة الوطني",      category: "medical",   type: "مستشفى",        lat: 26.089399, lng: 43.939457, drivingMinutes: null },
    { id: "p17", name: "صيدلية النهدي",             category: "medical",   type: "صيدلية",        lat: 26.080392, lng: 43.979952, drivingMinutes: null },
    { id: "p18", name: "مركز السعدي للطفولة والتدخل المبكر", category: "medical", type: "مركز طبي", lat: 26.090232, lng: 43.917107, drivingMinutes: null },
    { id: "p19", name: "مستوصف المعالي الطبي",      category: "medical",   type: "مستوصف",        lat: 26.072898, lng: 43.981127, drivingMinutes: null },

    // المطاعم والكافيهات
    { id: "p20", name: "بريزاولا",                  category: "dining",    type: "مطعم",          lat: 26.101976, lng: 43.983083, drivingMinutes: null },
    { id: "p21", name: "محار",                      category: "dining",    type: "مطعم",          lat: 26.101788, lng: 43.983118, drivingMinutes: null },
    { id: "p22", name: "كودو",                      category: "dining",    type: "مطعم سريع",     lat: 26.092218, lng: 43.973982, drivingMinutes: null },
    { id: "p23", name: "برجر افينيو",               category: "dining",    type: "مطعم",          lat: 26.099050, lng: 43.984205, drivingMinutes: null },
    { id: "p24", name: "البيك",                     category: "dining",    type: "مطعم سريع",     lat: 26.087786, lng: 43.959581, drivingMinutes: null },
    { id: "p25", name: "حلويات سعد الدين",          category: "dining",    type: "حلويات",        lat: 26.098025, lng: 43.984625, drivingMinutes: null },
    { id: "p26", name: "هرفي",                      category: "dining",    type: "مطعم سريع",     lat: 26.087144, lng: 43.960221, drivingMinutes: null },
    { id: "p27", name: "فن جن كفيه",                category: "dining",    type: "كافيه",         lat: 26.097564, lng: 43.984756, drivingMinutes: null },
    { id: "p28", name: "دانكن دونتس",               category: "dining",    type: "كافيه",         lat: 26.086505, lng: 43.966748, drivingMinutes: null },

    // الحدائق والترفيه
    { id: "p29", name: "حايط حركان",                category: "parks",     type: "حديقة",         lat: 26.090562, lng: 43.971985, drivingMinutes: null },
    { id: "p30", name: "حايط القاعية",              category: "parks",     type: "حديقة",         lat: 26.089070, lng: 43.971363, drivingMinutes: null },
    { id: "p31", name: "حديقة الأشرفية",            category: "parks",     type: "حديقة",         lat: 26.097785, lng: 44.004680, drivingMinutes: null },

    // المساجد
    { id: "p32", name: "جامع علي بن أبي طالب",      category: "mosques",   type: "جامع",          lat: 26.097810, lng: 43.975503, drivingMinutes: null },
    { id: "p33", name: "مسجد الجوز",                category: "mosques",   type: "مسجد",          lat: 26.093186, lng: 43.970731, drivingMinutes: null },
    { id: "p34", name: "مسجد الخريزة",              category: "mosques",   type: "مسجد",          lat: 26.092464, lng: 43.971030, drivingMinutes: null },
    { id: "p35", name: "جامع ابن عثيمين",           category: "mosques",   type: "جامع",          lat: 26.092541, lng: 43.972198, drivingMinutes: null },
    { id: "p36", name: "جامع عمر بن الخطاب",        category: "mosques",   type: "جامع",          lat: 26.091788, lng: 43.981208, drivingMinutes: null },
    { id: "p37", name: "مصلى العيد الغربي",         category: "mosques",   type: "مصلى",          lat: 26.085707, lng: 43.973427, drivingMinutes: null },
    { id: "p38", name: "جامع القاضي",               category: "mosques",   type: "جامع",          lat: 26.086145, lng: 43.988476, drivingMinutes: null },

    // الطرق الرئيسية
    { id: "p39", name: "طريق أبي بكر الصديق",       category: "roads",     type: "طريق سريع",     lat: 26.118826, lng: 43.958456, drivingMinutes: null },
    { id: "p40", name: "طريق الملك سعود",           category: "roads",     type: "طريق رئيسي",    lat: 26.112058, lng: 43.958637, drivingMinutes: null },
    { id: "p41", name: "طريق الملك سلمان",          category: "roads",     type: "طريق رئيسي",    lat: 26.123621, lng: 43.967974, drivingMinutes: null },
    { id: "p42", name: "طريق عثمان بن عفان",        category: "roads",     type: "طريق رئيسي",    lat: 26.126544, lng: 43.964972, drivingMinutes: null },
    { id: "p43", name: "الدائري الغربي",            category: "roads",     type: "طريق دائري",    lat: 26.130897, lng: 43.957868, drivingMinutes: null },
    { id: "p44", name: "طريق عمر بن الخطاب",        category: "roads",     type: "طريق رئيسي",    lat: 26.105884, lng: 43.943439, drivingMinutes: null },
    { id: "p45", name: "طريق الملك عبد العزيز",     category: "roads",     type: "طريق رئيسي",    lat: 26.109401, lng: 43.987804, drivingMinutes: null },
    { id: "p46", name: "طريق المدينة المنورة",      category: "roads",     type: "طريق رئيسي",    lat: 26.088625, lng: 43.950131, drivingMinutes: null }
];
