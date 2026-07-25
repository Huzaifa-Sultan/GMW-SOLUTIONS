import express from "express";
import path from "path";
import fs from "fs";
import nodemailer from "nodemailer";
import { createServer as createViteServer } from "vite";
import { SERVICES_DATA } from "./src/data/servicesData.js";
import { DEFAULT_SITE_CONFIG } from "./src/data/siteConfigData.js";
import { ServiceItem, SeoSettings, ComplianceAnnouncement, LeadRecord, CmsStore, SiteConfig } from "./src/types.js";

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), "cms-data.json");

app.use(express.json());

// Initial default SEO settings
const DEFAULT_SEO: SeoSettings = {
  siteTitle: "GMW Group of Companies | Tax, SECP, Customs & Financial Consultants Pakistan",
  metaDescription: "Pakistan's leading tax, corporate advisory, and legal consultants. Expert FBR Tax Year 2026 filings, SECP company registration, WeBOC customs clearance, and business audit services in Lahore, Karachi & Islamabad.",
  keywords: "FBR Income Tax 2026, SECP Company Registration Pakistan, WeBOC Customs Clearance, Sales Tax Return, Corporate Audit Services Lahore, GMW Group, Tax Lawyers Pakistan",
  canonicalUrl: "https://gmwgroup.pk",
  ogImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop",
  robotsIndexing: "index, follow",
  googleSiteVerification: "gmw-google-site-verification-code-2026",
  organizationName: "GMW Group of Companies",
  organizationPhone: "+92 300 1234567",
  organizationEmail: "info@gmwgroup.pk",
  organizationAddress: "GMW Tower, Gulberg III, Lahore, Pakistan",
};

// Initial default announcements
const DEFAULT_ANNOUNCEMENTS: ComplianceAnnouncement[] = [
  {
    id: "ann-1",
    title: "Tax Year 2026 FBR Income Tax Return Filing Window is Open",
    badgeText: "FBR URGENT",
    badgeType: "urgent",
    date: "2026-07-20",
    linkText: "Check Deadline",
    linkUrl: "#income-tax-2026",
    active: true,
  },
  {
    id: "ann-2",
    title: "SECP Compliance: Annual Corporate Returns & Ultimate Beneficial Owner (UBO) Disclosures Due",
    badgeText: "SECP NOTICE",
    badgeType: "warning",
    date: "2026-07-18",
    linkText: "Read Guidelines",
    linkUrl: "#secp-incorporation",
    active: true,
  },
];

// Helper to read state
function loadCmsStore(): CmsStore {
  const defaultGoogleDocsConfig = {
    connectedEmail: "iqrantntaxation@gmail.com",
    autoSyncEnabled: true,
    totalSyncedLeads: 0,
  };

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return {
        services: parsed.services || SERVICES_DATA,
        seo: { ...DEFAULT_SEO, ...(parsed.seo || {}) },
        announcements: parsed.announcements || DEFAULT_ANNOUNCEMENTS,
        leads: parsed.leads || [],
        googleDocsConfig: { ...defaultGoogleDocsConfig, ...(parsed.googleDocsConfig || {}) },
        siteConfig: { ...DEFAULT_SITE_CONFIG, ...(parsed.siteConfig || {}) },
      };
    }
  } catch (err) {
    console.error("Error reading CMS data file, serving defaults:", err);
  }
  return {
    services: SERVICES_DATA,
    seo: DEFAULT_SEO,
    announcements: DEFAULT_ANNOUNCEMENTS,
    leads: [],
    googleDocsConfig: defaultGoogleDocsConfig,
    siteConfig: DEFAULT_SITE_CONFIG,
  };
}

// Helper to save state
function saveCmsStore(store: CmsStore): void {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save CMS store to disk:", err);
  }
}

// In-memory initialized store
let cmsStore = loadCmsStore();

// ==========================================
// 1. CMS API ENDPOINTS
// ==========================================

// Get entire CMS Store
app.get("/api/cms/store", (req, res) => {
  res.json({ success: true, data: cmsStore });
});

// Get Services
app.get("/api/cms/services", (req, res) => {
  res.json({ success: true, count: cmsStore.services.length, data: cmsStore.services });
});

// Create New Service
app.post("/api/cms/services", (req, res) => {
  const {
    number,
    title,
    category,
    shortSummary,
    detailedDescription,
    targetAudience,
    deliverables,
    requiredDocuments,
    estimatedTimeline,
    keyComplianceDeadlines,
    pricingModel,
  } = req.body;

  if (!title || !category || !shortSummary) {
    return res.status(400).json({ success: false, error: "Title, category, and short summary are required" });
  }

  const newService: ServiceItem = {
    id: `svc-${Date.now()}`,
    number: number || `${cmsStore.services.length + 1}`.padStart(2, '0'),
    title,
    category: category || "tax",
    categoryLabel: category === "tax" ? "Taxation & Compliance" : category === "secp" ? "Corporate & SECP" : "Professional Advisory",
    colorAccent: "#1B3FA0",
    iconName: "ShieldCheck",
    shortSummary,
    detailedDescription: detailedDescription || shortSummary,
    targetAudience: targetAudience || "Businesses & Individuals in Pakistan",
    deliverables: Array.isArray(deliverables) ? deliverables : deliverables ? deliverables.split("\n").filter(Boolean) : ["Consultation", "Filing"],
    requiredDocuments: Array.isArray(requiredDocuments) ? requiredDocuments : requiredDocuments ? requiredDocuments.split("\n").filter(Boolean) : [],
    estimatedTimeline: estimatedTimeline || "3 - 5 Working Days",
    keyComplianceDeadlines: keyComplianceDeadlines || "Annual / Monthly",
    pricingModel: pricingModel || "Fixed Fee / Retainer",
  };

  cmsStore.services.push(newService);
  saveCmsStore(cmsStore);

  return res.status(201).json({
    success: true,
    message: "Service created successfully",
    data: newService,
  });
});

// Update Service
app.put("/api/cms/services/:id", (req, res) => {
  const { id } = req.params;
  const updatedData = req.body as Partial<ServiceItem>;

  const index = cmsStore.services.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Service not found" });
  }

  cmsStore.services[index] = {
    ...cmsStore.services[index],
    ...updatedData,
  };
  saveCmsStore(cmsStore);

  return res.json({
    success: true,
    message: "Service updated successfully",
    data: cmsStore.services[index],
  });
});

// Delete Service
app.delete("/api/cms/services/:id", (req, res) => {
  const { id } = req.params;
  const index = cmsStore.services.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Service not found" });
  }

  const deleted = cmsStore.services.splice(index, 1)[0];
  saveCmsStore(cmsStore);

  return res.json({
    success: true,
    message: "Service deleted successfully",
    data: deleted,
  });
});

// Get SEO Settings
app.get("/api/cms/seo", (req, res) => {
  res.json({ success: true, data: cmsStore.seo });
});

// Get Site Config
app.get("/api/cms/site-config", (req, res) => {
  res.json({ success: true, data: cmsStore.siteConfig || DEFAULT_SITE_CONFIG });
});

// Update Site Config
app.put("/api/cms/site-config", (req, res) => {
  const newConfig = req.body as Partial<SiteConfig>;
  cmsStore.siteConfig = {
    ...DEFAULT_SITE_CONFIG,
    ...cmsStore.siteConfig,
    ...newConfig,
  };
  saveCmsStore(cmsStore);
  return res.json({ success: true, message: "Website visual layout & content updated!", data: cmsStore.siteConfig });
});

// Update SEO Settings
app.put("/api/cms/seo", (req, res) => {
  const newSeo = req.body as Partial<SeoSettings>;
  cmsStore.seo = {
    ...cmsStore.seo,
    ...newSeo,
  };
  saveCmsStore(cmsStore);
  return res.json({ success: true, message: "SEO settings updated successfully", data: cmsStore.seo });
});

// Get Announcements
app.get("/api/cms/announcements", (req, res) => {
  res.json({ success: true, data: cmsStore.announcements });
});

// Create Announcement
app.post("/api/cms/announcements", (req, res) => {
  const { title, badgeText, badgeType, linkText, linkUrl } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, error: "Title is required" });
  }

  const newAnn: ComplianceAnnouncement = {
    id: `ann-${Date.now()}`,
    title,
    badgeText: badgeText || "NOTICE",
    badgeType: badgeType || "info",
    date: new Date().toISOString().split("T")[0],
    linkText,
    linkUrl,
    active: true,
  };

  cmsStore.announcements.unshift(newAnn);
  saveCmsStore(cmsStore);

  return res.status(201).json({ success: true, message: "Announcement created", data: newAnn });
});

// Delete Announcement
app.delete("/api/cms/announcements/:id", (req, res) => {
  const { id } = req.params;
  cmsStore.announcements = cmsStore.announcements.filter((a) => a.id !== id);
  saveCmsStore(cmsStore);
  return res.json({ success: true, message: "Announcement deleted" });
});

// ==========================================
// GOOGLE DOCS SYNC HELPERS (Target: iqrantntaxation@gmail.com)
// ==========================================

async function ensureGoogleDocExists(accessToken: string, email: string = "iqrantntaxation@gmail.com", customDocId?: string): Promise<{ documentId: string; documentUrl: string }> {
  if (customDocId) {
    const cleanDocId = customDocId.replace(/https:\/\/docs\.google\.com\/document\/d\//, "").split("/")[0].trim();
    return {
      documentId: cleanDocId,
      documentUrl: `https://docs.google.com/document/d/${cleanDocId}/edit`,
    };
  }

  if (cmsStore.googleDocsConfig?.documentId) {
    return {
      documentId: cmsStore.googleDocsConfig.documentId,
      documentUrl: cmsStore.googleDocsConfig.documentUrl || `https://docs.google.com/document/d/${cmsStore.googleDocsConfig.documentId}/edit`,
    };
  }

  const docTitle = `GMW Group - Client Inquiries Log (${email})`;
  const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title: docTitle }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Failed to create Google Doc: ${errText}`);
  }

  const docData = await createRes.json();
  const documentId = docData.documentId;
  const documentUrl = `https://docs.google.com/document/d/${documentId}/edit`;

  const headerText =
    `================================================================================\n` +
    `GMW GROUP OF COMPANIES — CLIENT INQUIRIES & ADVISORY LOG\n` +
    `Target Account Email: ${email}\n` +
    `Document Created: ${new Date().toLocaleString()}\n` +
    `================================================================================\n` +
    `This Google Document automatically records all client consultation requests and\n` +
    `website inquiries submitted through the official GMW Group portal.\n` +
    `================================================================================\n\n`;

  await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            endOfSegmentLocation: { segmentId: "" },
            text: headerText,
          },
        },
      ],
    }),
  });

  return { documentId, documentUrl };
}

async function appendLeadToGoogleDoc(lead: LeadRecord, accessToken: string, documentId: string, email: string = "iqrantntaxation@gmail.com"): Promise<boolean> {
  try {
    const formattedDate = new Date(lead.createdAt || Date.now()).toLocaleString();
    const formattedLeadText =
      `--------------------------------------------------------------------------------\n` +
      `📌 NEW CLIENT INQUIRY LOGGED: ${formattedDate}\n` +
      `--------------------------------------------------------------------------------\n` +
      `• Client Name: ${lead.fullName}\n` +
      `• Email Address: ${lead.email || "N/A"} (Targeted for ${email})\n` +
      `• Phone / WhatsApp: ${lead.phone}\n` +
      `• City / Location: ${lead.city}\n` +
      `• Practice Line / Service ID: ${lead.serviceId}\n` +
      `• Preferred Contact Method: ${(lead.preferredContactMethod || "whatsapp").toUpperCase()}\n` +
      `• Inquiry Details & Message:\n` +
      `  ${(lead.message || "Direct consultation request").replace(/\n/g, "\n  ")}\n` +
      `--------------------------------------------------------------------------------\n\n`;

    const res = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              endOfSegmentLocation: { segmentId: "" },
              text: formattedLeadText,
            },
          },
        ],
      }),
    });

    if (!res.ok) {
      console.error("Google Docs batchUpdate error:", await res.text());
      return false;
    }
    lead.syncedToGoogleDocs = true;
    return true;
  } catch (err) {
    console.error("Failed to append lead to Google Doc:", err);
    return false;
  }
}

// Public Lead submission endpoint (Contact Form)
app.post("/api/cms/leads", (req, res) => {
  const { fullName, email, phone, city, serviceId, message, preferredContactMethod } = req.body;

  if (!fullName || !phone) {
    return res.status(400).json({ success: false, error: "Full Name and Phone Number are required" });
  }

  const newLead: LeadRecord = {
    id: `lead-${Date.now()}`,
    fullName,
    email: email || "",
    phone,
    city: city || "Not specified",
    serviceId: serviceId || "general",
    message: message || "Direct consultation request",
    preferredContactMethod: preferredContactMethod || "whatsapp",
    createdAt: new Date().toISOString(),
    status: "new",
    syncedToGoogleDocs: false,
  };

  cmsStore.leads.unshift(newLead);

  // Background Google Doc Append if connected
  if (cmsStore.googleDocsConfig?.accessToken && cmsStore.googleDocsConfig?.documentId) {
    appendLeadToGoogleDoc(
      newLead,
      cmsStore.googleDocsConfig.accessToken,
      cmsStore.googleDocsConfig.documentId,
      cmsStore.googleDocsConfig.connectedEmail || "iqrantntaxation@gmail.com"
    )
      .then((success) => {
        if (success) {
          newLead.syncedToGoogleDocs = true;
          if (cmsStore.googleDocsConfig) {
            cmsStore.googleDocsConfig.lastSyncedAt = new Date().toISOString();
            cmsStore.googleDocsConfig.totalSyncedLeads = (cmsStore.googleDocsConfig.totalSyncedLeads || 0) + 1;
          }
          saveCmsStore(cmsStore);
        }
      })
      .catch((err) => console.error("Background Google Doc append failed:", err));
  }

  saveCmsStore(cmsStore);

  return res.status(201).json({
    success: true,
    message: "Thank you! Your inquiry has been submitted and recorded for iqrantntaxation@gmail.com.",
    data: newLead,
  });
});

// Get Leads (Admin)
app.get("/api/cms/leads", (req, res) => {
  res.json({ success: true, count: cmsStore.leads.length, data: cmsStore.leads });
});

// Update Lead Status (Admin)
app.patch("/api/cms/leads/:id", (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const lead = cmsStore.leads.find((l) => l.id === id);
  if (!lead) {
    return res.status(404).json({ success: false, error: "Lead not found" });
  }

  if (status) lead.status = status;
  if (notes !== undefined) lead.notes = notes;

  saveCmsStore(cmsStore);
  return res.json({ success: true, message: "Lead status updated", data: lead });
});

// Delete Lead (Admin)
app.delete("/api/cms/leads/:id", (req, res) => {
  const { id } = req.params;
  const index = cmsStore.leads.findIndex((l) => l.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: "Lead not found" });
  }

  const deleted = cmsStore.leads.splice(index, 1)[0];
  saveCmsStore(cmsStore);
  return res.json({ success: true, message: "Lead removed from CRM", data: deleted });
});

// Send Real Admin Invitation Email
app.post("/api/admin/send-invite-email", async (req, res) => {
  const { targetEmail, senderEmail, inviteLink, subject, body } = req.body;

  if (!targetEmail || !targetEmail.includes("@")) {
    return res.status(400).json({ success: false, error: "Valid target email is required." });
  }

  const cleanTarget = targetEmail.trim().toLowerCase();
  const cleanSender = (senderEmail || "siddhuzaifa43@gmail.com").trim().toLowerCase();

  const emailSubject = subject || `[GMW Group] Admin Controls Invitation for ${cleanTarget}`;
  const emailBodyText = body || `You have been granted Admin Access to GMW Group by ${cleanSender}.\nLink: ${inviteLink}`;

  try {
    let transporter;
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      transporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }

    const mailOptions = {
      from: process.env.SMTP_FROM || `GMW Group Admin Portal <${cleanSender}>`,
      to: cleanTarget,
      subject: emailSubject,
      text: emailBodyText,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 24px; background-color: #0f172a; color: #f8fafc; border-radius: 12px; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #f59e0b; margin-top: 0;">GMW Group of Companies — Admin Invitation</h2>
          <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
            Hello,
          </p>
          <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
            You have been granted <strong>Administrator Access & Controls</strong> for the GMW Group Corporate Advisory Website by <strong>${cleanSender}</strong>.
          </p>
          <div style="background-color: #1e293b; padding: 16px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
            <p style="margin: 0; font-size: 13px; color: #cbd5e1;">
              <strong>Unlocked Admin Privileges:</strong><br>
              • Live Visual Text & Layout Editing ("Visual Edit Mode")<br>
              • Search Engine Optimization Hub (SEO Meta & Schema)<br>
              • Comprehensive CMS Portal (14 Practice Lines, Announcements, Client Leads)
            </p>
          </div>
          <p style="text-align: center; margin: 28px 0;">
            <a href="${inviteLink}" style="background-color: #1b3fa0; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
              Access Admin Portal
            </a>
          </p>
          <hr style="border: 0; border-top: 1px solid #334155; margin: 24px 0;" />
          <p style="font-size: 11px; color: #64748b; text-align: center;">
            GMW Group of Companies — PECHS Block 6, Shahrah-e-Faisal, Karachi
          </p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Admin Invite Email Sent] Target: ${cleanTarget}, Message ID: ${info.messageId || 'json-dispatched'}`);

    return res.json({
      success: true,
      message: `Invitation email successfully dispatched to ${cleanTarget}!`,
      info,
    });
  } catch (err: any) {
    console.error("Failed to send admin invite email:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Email server failed to send message.",
    });
  }
});

// ==========================================
// GOOGLE DOCS API ROUTES
// ==========================================

// Get Google Docs Sync Status
app.get("/api/cms/google-docs/status", (req, res) => {
  const config = cmsStore.googleDocsConfig || {
    connectedEmail: "iqrantntaxation@gmail.com",
    autoSyncEnabled: true,
    totalSyncedLeads: 0,
  };
  res.json({
    success: true,
    data: {
      isConnected: Boolean(config.accessToken && config.documentId),
      connectedEmail: config.connectedEmail || "iqrantntaxation@gmail.com",
      documentId: config.documentId || null,
      documentUrl: config.documentUrl || null,
      lastSyncedAt: config.lastSyncedAt || null,
      totalSyncedLeads: config.totalSyncedLeads || 0,
      autoSyncEnabled: config.autoSyncEnabled !== false,
    },
  });
});

// Connect / Authenticate Google Docs for Admin (iqrantntaxation@gmail.com)
app.post("/api/cms/google-docs/auth", async (req, res) => {
  const { accessToken, email, customDocId } = req.body;
  if (!accessToken) {
    return res.status(400).json({ success: false, error: "Access Token is required" });
  }

  const targetEmail = email || "iqrantntaxation@gmail.com";

  try {
    const { documentId, documentUrl } = await ensureGoogleDocExists(accessToken, targetEmail, customDocId);

    cmsStore.googleDocsConfig = {
      accessToken,
      documentId,
      documentUrl,
      connectedEmail: targetEmail,
      autoSyncEnabled: true,
      lastSyncedAt: new Date().toISOString(),
      totalSyncedLeads: cmsStore.googleDocsConfig?.totalSyncedLeads || 0,
    };

    // Auto-sync all existing leads into the Google Doc immediately
    let syncedCount = 0;
    for (const lead of cmsStore.leads) {
      const ok = await appendLeadToGoogleDoc(lead, accessToken, documentId, targetEmail);
      if (ok) syncedCount++;
    }

    cmsStore.googleDocsConfig.totalSyncedLeads = syncedCount;
    cmsStore.googleDocsConfig.lastSyncedAt = new Date().toISOString();

    saveCmsStore(cmsStore);

    return res.json({
      success: true,
      message: `Successfully connected Google Docs log for ${targetEmail}! Auto-synced ${syncedCount} client inquiries to Google Doc.`,
      data: cmsStore.googleDocsConfig,
    });
  } catch (err: any) {
    console.error("Google Docs auth error:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to setup Google Doc" });
  }
});

// Sync All Existing Leads to Google Doc
app.post("/api/cms/google-docs/sync-all", async (req, res) => {
  const config = cmsStore.googleDocsConfig;
  if (!config || !config.accessToken || !config.documentId) {
    return res.status(400).json({
      success: false,
      error: "Google Docs is not connected yet. Please sign in with Google to connect iqrantntaxation@gmail.com.",
    });
  }

  let successCount = 0;
  for (const lead of cmsStore.leads) {
    const ok = await appendLeadToGoogleDoc(lead, config.accessToken, config.documentId, config.connectedEmail || "iqrantntaxation@gmail.com");
    if (ok) successCount++;
  }

  config.lastSyncedAt = new Date().toISOString();
  config.totalSyncedLeads = (config.totalSyncedLeads || 0) + successCount;
  saveCmsStore(cmsStore);

  return res.json({
    success: true,
    message: `Synced ${successCount} inquiries to Google Doc for ${config.connectedEmail || "iqrantntaxation@gmail.com"}`,
    data: config,
  });
});

// Disconnect Google Docs
app.delete("/api/cms/google-docs/disconnect", (req, res) => {
  cmsStore.googleDocsConfig = {
    connectedEmail: "iqrantntaxation@gmail.com",
    autoSyncEnabled: true,
    totalSyncedLeads: 0,
  };
  saveCmsStore(cmsStore);
  return res.json({ success: true, message: "Disconnected Google Docs integration." });
});

// ==========================================
// 2. SEO ENDPOINTS (Sitemap, Robots, JSON-LD)
// ==========================================

// Dynamic XML Sitemap Generator
app.get("/sitemap.xml", (req, res) => {
  const baseUrl = cmsStore.seo.canonicalUrl || "https://gmwgroup.pk";
  const currentDate = new Date().toISOString().split("T")[0];

  const staticPages = [
    { url: "/", priority: "1.0", changefreq: "daily" },
    { url: "/#services", priority: "0.9", changefreq: "weekly" },
    { url: "/#units", priority: "0.8", changefreq: "monthly" },
    { url: "/#compliance-check", priority: "0.8", changefreq: "weekly" },
    { url: "/#calculator", priority: "0.8", changefreq: "weekly" },
    { url: "/#contact", priority: "0.9", changefreq: "monthly" },
  ];

  const servicePages = cmsStore.services.map((svc) => ({
    url: `/#service-${svc.id}`,
    priority: "0.85",
    changefreq: "weekly",
  }));

  const allUrls = [...staticPages, ...servicePages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (item) => `  <url>
    <loc>${baseUrl}${item.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.header("Content-Type", "application/xml");
  res.send(xml);
});

// Dynamic Robots.txt Generator
app.get("/robots.txt", (req, res) => {
  const baseUrl = cmsStore.seo.canonicalUrl || "https://gmwgroup.pk";
  const robotsTxt = `User-agent: *
${cmsStore.seo.robotsIndexing === "noindex, nofollow" ? "Disallow: /" : "Allow: /"}
Disallow: /api/cms/leads
Disallow: /admin

Sitemap: ${baseUrl}/sitemap.xml`;

  res.header("Content-Type", "text/plain");
  res.send(robotsTxt);
});

// Google Structured Data (JSON-LD)
app.get("/api/seo/jsonld", (req, res) => {
  const { seo, services } = cmsStore;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "name": seo.organizationName,
    "description": seo.metaDescription,
    "url": seo.canonicalUrl,
    "telephone": seo.organizationPhone,
    "email": seo.organizationEmail,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": seo.organizationAddress,
      "addressLocality": "Lahore",
      "addressRegion": "Punjab",
      "postalCode": "54000",
      "addressCountry": "PK",
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "31.5204",
      "longitude": "74.3587",
    },
    "areaServed": ["Lahore", "Karachi", "Islamabad", "Faisalabad", "Rawalpindi", "Pakistan"],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Taxation, SECP, Customs & Financial Consultancy Services",
      "itemListElement": services.map((svc, idx) => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": svc.title,
          "description": svc.shortSummary,
          "category": svc.categoryLabel,
        },
        "position": idx + 1,
      })),
    },
  };

  res.json({ success: true, data: jsonLd });
});

// ==========================================
// 3. VITE INTEGRATION / SERVER STARTUP
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GMW Group CMS & SEO Backend Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
