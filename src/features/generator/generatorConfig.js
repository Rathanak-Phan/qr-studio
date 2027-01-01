import {
  Link,
  Type,
  Wifi,
  Contact,
  UserRound,
  Calendar,
  Mail,
  Phone,
  MessageSquare,
  MessageCircle,
  MapPin,
  KeyRound,
  Coins,
  Landmark,
  Package,
  Image as ImageIcon,
} from "lucide-vue-next";

export const TEMPLATES = [
  { id: "url", label: "URL", icon: Link },
  { id: "text", label: "Text", icon: Type },
  { id: "wifi", label: "Wi-Fi", icon: Wifi },
  { id: "vcard", label: "vCard", icon: Contact },
  { id: "mecard", label: "MECARD", icon: UserRound },
  { id: "event", label: "Event", icon: Calendar },
  { id: "email", label: "Email", icon: Mail },
  { id: "phone", label: "Phone", icon: Phone },
  { id: "sms", label: "SMS", icon: MessageSquare },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "geo", label: "Geo", icon: MapPin },
  { id: "otp", label: "2FA", icon: KeyRound },
  { id: "crypto", label: "Crypto", icon: Coins },
  { id: "sepa", label: "SEPA", icon: Landmark },
  { id: "gs1", label: "GS1 Link", icon: Package },
  { id: "image", label: "Image", icon: ImageIcon },
];

export const STYLE_TABS = [
  { id: "shapes", label: "Shapes" },
  { id: "colors", label: "Colors" },
  { id: "logo", label: "Logo" },
  { id: "frame", label: "Frame & Print" },
];

export const DOT_OPTIONS = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "dots", label: "Dots" },
  { id: "classy", label: "Classy" },
  { id: "diamond", label: "Diamond" },
];

export const EYE_OUTER_OPTIONS = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "circle", label: "Circle" },
];

export const EYE_INNER_OPTIONS = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "dot", label: "Dot" },
];

export const STYLE_PRESETS = [
  {
    name: "Classic",
    dotStyle: "square",
    eyeOuterStyle: "square",
    eyeInnerStyle: "square",
    fgColor: "#09090b",
    fgColor2: "#2563eb",
    useGradient: false,
    customEyeColor: false,
    bgColor: "#ffffff",
  },
  {
    name: "Ocean",
    dotStyle: "rounded",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "dot",
    fgColor: "#1e3a8a",
    fgColor2: "#0284c7",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#1d4ed8",
    bgColor: "#ffffff",
  },
  {
    name: "Modern Dots",
    dotStyle: "dots",
    eyeOuterStyle: "circle",
    eyeInnerStyle: "dot",
    fgColor: "#0f172a",
    fgColor2: "#059669",
    useGradient: false,
    customEyeColor: true,
    eyeColor: "#059669",
    bgColor: "#ffffff",
  },
  {
    name: "Editorial",
    dotStyle: "classy",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "rounded",
    fgColor: "#4c1d95",
    fgColor2: "#be123c",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: false,
    bgColor: "#ffffff",
  },
  {
    name: "Khmer Gold",
    dotStyle: "classy",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "rounded",
    fgColor: "#7c2d12",
    fgColor2: "#b45309",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#9a6b12",
    bgColor: "#fffdf7",
    frameStyle: "khmer-gold",
    frameColor: "#9a6b12",
  },
  {
    name: "Khmer Angkor",
    dotStyle: "classy",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "dot",
    fgColor: "#064e3b",
    fgColor2: "#047857",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#b45309",
    bgColor: "#fdfcf8",
    frameStyle: "khmer-temple",
    frameColor: "#9a6b12",
  },
  {
    name: "Khmer Palace",
    dotStyle: "classy",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "rounded",
    fgColor: "#78350f",
    fgColor2: "#b45309",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#92400e",
    bgColor: "#fffdf5",
    frameStyle: "khmer-palace",
    frameColor: "#b45309",
  },
  {
    name: "Khmer Ribbon",
    dotStyle: "rounded",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "dot",
    fgColor: "#1e3a8a",
    fgColor2: "#1d4ed8",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#b45309",
    bgColor: "#ffffff",
    frameStyle: "khmer-ribbon",
    frameColor: "#1e3a8a",
  },
  {
    name: "Khmer Lotus",
    dotStyle: "dots",
    eyeOuterStyle: "circle",
    eyeInnerStyle: "dot",
    fgColor: "#451a03",
    fgColor2: "#9a3412",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#b45309",
    bgColor: "#fffdf7",
    frameStyle: "khmer-lotus",
    frameColor: "#b45309",
  },
  {
    name: "Header Card",
    dotStyle: "square",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "rounded",
    fgColor: "#09090b",
    fgColor2: "#09090b",
    useGradient: false,
    customEyeColor: false,
    bgColor: "#ffffff",
    frameStyle: "khqr-card",
    frameColor: "#dc2626",
  },
  {
    name: "Neon Cyber",
    dotStyle: "dots",
    eyeOuterStyle: "circle",
    eyeInnerStyle: "dot",
    fgColor: "#4338ca",
    fgColor2: "#0891b2",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#2563eb",
    bgColor: "#ffffff",
    frameStyle: "cyber-corners",
    frameColor: "#2563eb",
  },
  {
    name: "Rose Luxury",
    dotStyle: "diamond",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "rounded",
    fgColor: "#881337",
    fgColor2: "#6b21a8",
    useGradient: true,
    gradientDir: "diagonal",
    customEyeColor: true,
    eyeColor: "#9f1239",
    bgColor: "#fffafb",
    frameStyle: "khmer",
    frameColor: "#9f1239",
  },
  {
    name: "Polaroid",
    dotStyle: "rounded",
    eyeOuterStyle: "rounded",
    eyeInnerStyle: "rounded",
    fgColor: "#0f172a",
    fgColor2: "#334155",
    useGradient: false,
    customEyeColor: false,
    bgColor: "#ffffff",
    frameStyle: "polaroid",
    frameColor: "#0f172a",
  },
];

export function createDefaultFields() {
  return {
    url: "",
    text: "",
    ssid: "",
    password: "",
    encryption: "WPA",
    hidden: false,
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    org: "",
    website: "",
    meName: "",
    mePhone: "",
    meEmail: "",
    meUrl: "",
    eventTitle: "",
    eventStart: "",
    eventEnd: "",
    eventLocation: "",
    emailTo: "",
    emailSubject: "",
    emailBody: "",
    phoneNum: "",
    smsNum: "",
    smsBody: "",
    waNum: "",
    waMsg: "",
    geoLat: "",
    geoLng: "",
    otpIssuer: "",
    otpAccount: "",
    otpSecret: "",
    cryptoCoin: "bitcoin",
    cryptoAddress: "",
    cryptoAmount: "",
    cryptoLabel: "",
    sepaName: "",
    sepaIban: "",
    sepaBic: "",
    sepaAmount: "",
    sepaRef: "",
    gs1Domain: "https://id.gs1.org",
    gs1Gtin: "",
    gs1Lot: "",
    gs1Serial: "",
    gs1Expiry: "",
    imageDataUrl: "",
    imageBaseUrl: typeof window !== "undefined" ? window.location.origin : "",
  };
}

export function createDefaultStyle() {
  return {
    dotStyle: "square",
    eyeOuterStyle: "square",
    eyeInnerStyle: "square",
    fgColor: "#09090b",
    fgColor2: "#2563eb",
    useGradient: false,
    gradientDir: "diagonal",
    customEyeColor: false,
    eyeColor: "#1d4ed8",
    bgColor: "#ffffff",
    transparentBg: false,
    errorCorrection: "M",
    quietZone: 4,
    size: 384,
    logoDataUrl: null,
    logoScale: 0.21,
    logoShape: "circle",
    frameStyle: "label",
    topText: "",
    caption: "",
    frameColor: "#09090b",
  };
}

export function populateSampleFields(type, fields) {
  if (type === "url") fields.url = "https://rathanak-phan.vercel.app";
  else if (type === "text") fields.text = "Hello from QR Studio (ISO/IEC 18004:2024)!";
  else if (type === "wifi") {
    fields.ssid = "Studio_Guest_5G";
    fields.password = "welcome2027";
    fields.encryption = "WPA";
  } else if (type === "vcard") {
    fields.firstName = "Jane";
    fields.lastName = "Doe";
    fields.phone = "+855 12 345 678";
    fields.email = "jane@example.com";
    fields.org = "QR Studio";
  } else if (type === "mecard") {
    fields.meName = "Doe,Jane";
    fields.mePhone = "+85512345678";
    fields.meEmail = "jane@example.com";
  } else if (type === "event") {
    fields.eventTitle = "QR Studio Demo";
    fields.eventStart = "2027-01-15T10:00";
    fields.eventEnd = "2027-01-15T11:30";
    fields.eventLocation = "Phnom Penh";
  } else if (type === "email") {
    fields.emailTo = "hello@example.com";
    fields.emailSubject = "Hello!";
  } else if (type === "phone") fields.phoneNum = "+855 12 345 678";
  else if (type === "sms") {
    fields.smsNum = "+1 555 234 5678";
    fields.smsBody = "JOIN";
  } else if (type === "whatsapp") {
    fields.waNum = "85512345678";
    fields.waMsg = "Hi! I scanned your QR code.";
  } else if (type === "geo") {
    fields.geoLat = "11.5564";
    fields.geoLng = "104.9282";
  } else if (type === "otp") {
    fields.otpIssuer = "QRStudio";
    fields.otpAccount = "demo@example.com";
    fields.otpSecret = "JBSWY3DPEHPK3PXP";
  } else if (type === "crypto") {
    fields.cryptoCoin = "bitcoin";
    fields.cryptoAddress = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";
    fields.cryptoAmount = "0.005";
  } else if (type === "sepa") {
    fields.sepaName = "Acme GmbH";
    fields.sepaIban = "DE89370400440532013000";
    fields.sepaAmount = "25.00";
    fields.sepaRef = "INV-2027";
  } else if (type === "gs1") {
    fields.gs1Domain = "https://id.yourbrand.com";
    fields.gs1Gtin = "09520123456788";
    fields.gs1Lot = "ABC123";
    fields.gs1Serial = "12345";
    fields.gs1Expiry = "2027-12-31";
  }
}
