export type PageType = 'home' | 'about' | 'services' | 'why-us' | 'contact';

export type ServiceCategory = 
  | 'all'
  | 'tax'
  | 'secp'
  | 'accounts'
  | 'customs'
  | 'tech'
  | 'litigation'
  | 'compliance';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortSummary: string;
  category: ServiceCategory;
  categoryLabel?: string;
  colorAccent?: string; // hex code from brand colors
  iconName?: string;
  deliverables: string[];
  keyComplianceDeadlines?: string;
  targetAudience: string;
  requiredDocuments?: string[];
  detailedDescription?: string;
  estimatedTimeline?: string;
  pricingModel?: string;
}

export interface GroupUnit {
  id: string;
  name: string;
  tagline: string;
  description: string;
  servicesOffered: string[];
  iconName: string;
  accentColor: string;
  badge: string;
}

export interface TrustMetric {
  value: string;
  label: string;
  subtext: string;
  iconName: string;
}

export interface WhyChooseFeature {
  id: string;
  title: string;
  description: string;
  iconName: string;
  accentColor: string;
}

export interface ConsultationFormData {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  serviceId: string;
  message: string;
  preferredContactMethod: 'whatsapp' | 'phone' | 'email';
}

export interface LeadRecord extends ConsultationFormData {
  id: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'converted' | 'archived';
  notes?: string;
  syncedToGoogleDocs?: boolean;
}

export interface SeoSettings {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  ogImage: string;
  robotsIndexing: 'index, follow' | 'noindex, nofollow';
  googleSiteVerification: string;
  organizationName: string;
  organizationPhone: string;
  organizationEmail: string;
  organizationAddress: string;
}

export interface ComplianceAnnouncement {
  id: string;
  title: string;
  badgeText: string;
  badgeType: 'urgent' | 'warning' | 'info';
  date: string;
  linkText?: string;
  linkUrl?: string;
  active: boolean;
}

export interface SiteConfigUnit extends GroupUnit {
  visible?: boolean;
}

export interface SiteConfigFeature extends WhyChooseFeature {
  visible?: boolean;
}

export interface SiteConfig {
  boxRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
  boxPadding: 'compact' | 'normal' | 'spacious' | 'extra-spacious';
  primaryThemeGradient: string;

  sections: {
    hero: boolean;
    aboutUnits: boolean;
    services: boolean;
    whyChooseUs: boolean;
    complianceBanner: boolean;
    contactSection: boolean;
    footer: boolean;
  };

  navbar: {
    topBannerText: string;
    whatsappNumber1: string;
    whatsappNumber2: string;
    ctaButtonText: string;
    quizButtonText: string;
  };

  hero: {
    badgeText: string;
    headingLine1: string;
    headingLine2: string;
    headingHighlight?: string;
    subheading: string;
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText: string;
    whatsappCtaText: string;
    boxWidth: 'normal' | 'wide' | 'full';
    boxPadding: 'normal' | 'spacious' | 'extra-spacious';
    metrics: TrustMetric[];
  };

  aboutUnits: {
    title: string;
    subtitle: string;
    units: SiteConfigUnit[];
  };

  whyChooseUs: {
    title: string;
    subtitle: string;
    features: SiteConfigFeature[];
  };

  complianceBanner: {
    badgeText: string;
    heading: string;
    description: string;
    buttonText: string;
    backgroundColor: string;
  };

  contact: {
    title: string;
    subtitle: string;
    addressLine: string;
    emailLine: string;
    phoneLine1: string;
    phoneLine2: string;
    workingHours: string;
  };

  footer: {
    brandDescription: string;
    badgeText?: string;
    quickLinksTitle?: string;
    practiceLinesTitle?: string;
    karachiHqTitle?: string;
    addressLine?: string;
    whatsapp1?: string;
    whatsapp2?: string;
    ctaButtonText?: string;
    copyrightText: string;
    disclaimerText: string;
  };
}

export interface GoogleDocsConfig {
  accessToken?: string;
  documentId?: string;
  documentUrl?: string;
  connectedEmail?: string;
  autoSyncEnabled: boolean;
  lastSyncedAt?: string;
  totalSyncedLeads?: number;
}

export interface CmsStore {
  services: ServiceItem[];
  seo: SeoSettings;
  announcements: ComplianceAnnouncement[];
  leads: LeadRecord[];
  googleDocsConfig?: GoogleDocsConfig;
  siteConfig?: SiteConfig;
}
