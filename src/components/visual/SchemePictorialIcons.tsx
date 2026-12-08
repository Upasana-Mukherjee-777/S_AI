import {
  Award,
  BadgeIndianRupee,
  Building2,
  CreditCard,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartPulse,
  Home,
  IdCard,
  Image as ImageIcon,
  Landmark,
  MapPin,
  ScrollText,
  Sprout,
  Stethoscope,
  Users,
  Utensils,
  Zap,
  Accessibility,
  Briefcase,
  type LucideIcon,
} from "lucide-react";

export interface DocumentPictogram {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  colorClass: string;
}

const DOC_RULES: Array<{
  id: string;
  patterns: string[];
  label: string;
  hint: string;
  icon: LucideIcon;
  colorClass: string;
}> = [
  {
    id: "aadhaar",
    patterns: ["aadhaar", "aadhar", "uidai"],
    label: "Aadhaar Card",
    hint: "Identity proof",
    icon: IdCard,
    colorClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "bank",
    patterns: ["bank", "passbook", "ifsc", "account"],
    label: "Bank Passbook",
    hint: "For direct money",
    icon: Landmark,
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    id: "photo",
    patterns: ["photo", "photograph", "passport"],
    label: "Passport Photo",
    hint: "2 recent photos",
    icon: ImageIcon,
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    id: "income",
    patterns: ["income", "bpl", "poverty", "salary"],
    label: "Income / BPL Cert",
    hint: "Family income proof",
    icon: BadgeIndianRupee,
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    id: "residence",
    patterns: ["residence", "domicile", "nativity", "address", "voter"],
    label: "Address / Domicile",
    hint: "State residence proof",
    icon: MapPin,
    colorClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    id: "caste",
    patterns: ["caste", "sc", "st", "obc", "category", "minority"],
    label: "Category Certificate",
    hint: "SC / ST / OBC proof",
    icon: ScrollText,
    colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "land",
    patterns: ["land", "khasra", "khatauni", "7/12", "patta", "farmer", "cultivable"],
    label: "Land Papers",
    hint: "Farm ownership record",
    icon: Sprout,
    colorClass: "bg-lime-50 text-lime-800 border-lime-200",
  },
  {
    id: "education",
    patterns: ["marksheet", "school", "college", "bonafide", "admission", "educational", "degree"],
    label: "School / College ID",
    hint: "Marksheet or admission",
    icon: GraduationCap,
    colorClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    id: "ration",
    patterns: ["ration", "family card"],
    label: "Ration Card",
    hint: "Family household card",
    icon: Utensils,
    colorClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  {
    id: "age",
    patterns: ["age", "birth", "dob"],
    label: "Age / Birth Proof",
    hint: "Birth cert or ID",
    icon: FileCheck2,
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    id: "medical",
    patterns: ["disability", "medical", "doctor", "udid", "mcp", "pregnancy"],
    label: "Medical / UDID Cert",
    hint: "Hospital / Doctor note",
    icon: Stethoscope,
    colorClass: "bg-red-50 text-red-700 border-red-200",
  },
];

export function parseDocumentsToPictograms(documentsText: string | null | undefined): DocumentPictogram[] {
  const lower = (documentsText || "").toLowerCase();
  const matched: DocumentPictogram[] = [];

  for (const rule of DOC_RULES) {
    if (rule.patterns.some((p) => lower.includes(p))) {
      matched.push({
        id: rule.id,
        label: rule.label,
        hint: rule.hint,
        icon: rule.icon,
        colorClass: rule.colorClass,
      });
    }
  }

  if (matched.length === 0) {
    return [
      {
        id: "id-proof",
        label: "ID Proof",
        hint: "Aadhaar / Voter ID",
        icon: CreditCard,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200",
      },
      {
        id: "bank",
        label: "Bank Passbook",
        hint: "Account details",
        icon: Landmark,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      },
      {
        id: "form",
        label: "Application Form",
        hint: "Check official portal",
        icon: FileText,
        colorClass: "bg-slate-50 text-slate-700 border-slate-200",
      },
    ];
  }

  return matched.slice(0, 6);
}

export function extractBenefitAmounts(benefitsText: string | null | undefined): string[] {
  if (!benefitsText) return [];
  const matches = benefitsText.match(/(?:₹|Rs\.?|INR)\s*[\d,]+(?:\s*(?:per\s+\w+|\/-|lakh|crore|thousand))?/gi);
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => m.trim()))).slice(0, 3);
}

export function getCategoryIcon(categoryOrTags: string): LucideIcon {
  const text = categoryOrTags.toLowerCase();
  if (/farm|agri|kisan|crop|dairy|fish/.test(text)) return Sprout;
  if (/edu|scholar|student|school|college|skill|train/.test(text)) return GraduationCap;
  if (/health|medic|hospital|insur|ayushman/.test(text)) return HeartPulse;
  if (/hous|home|awas|shelter/.test(text)) return Home;
  if (/woman|women|girl|child|mother|matru|mahila/.test(text)) return Users;
  if (/pension|senior|elder|vridha|social/.test(text)) return Award;
  if (/disab|divyang|handicap/.test(text)) return Accessibility;
  if (/loan|business|msme|mudra|startup|vendor/.test(text)) return Briefcase;
  if (/food|ration|nutri|poshan/.test(text)) return Utensils;
  if (/water|solar|electric|sanit|jal/.test(text)) return Zap;
  return Building2;
}
