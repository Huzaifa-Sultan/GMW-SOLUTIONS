import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutUnits } from './components/AboutUnits';
import { ServicesGrid } from './components/ServicesGrid';
import { ServicesPage } from './components/ServicesPage';
import { AboutPage } from './components/AboutPage';
import { WhyChooseUsPage } from './components/WhyChooseUsPage';
import { ContactPage } from './components/ContactPage';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import { ServiceModal } from './components/ServiceModal';
import { WhyChooseUs } from './components/WhyChooseUs';
import { ComplianceBanner } from './components/ComplianceBanner';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { CmsAdminModal } from './components/CmsAdminModal';
import { VisualEditorOverlay } from './components/VisualEditorOverlay';
import { VisualQuickEditModal } from './components/VisualQuickEditModal';
import { SeoManagerModal } from './components/SeoManagerModal';
import { AdminLoginModal } from './components/AdminLoginModal';

import { SERVICES_DATA } from './data/servicesData';
import { DEFAULT_SITE_CONFIG } from './data/siteConfigData';
import { ServiceItem, SeoSettings, SiteConfig, PageType } from './types';
import { fetchServices, fetchSeoBackend, fetchSiteConfigBackend } from './lib/cmsClient';
import { getAdminAuthState, AdminAuthState } from './lib/adminAuth';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [activeDetailService, setActiveDetailService] = useState<ServiceItem | null>(null);
  const [services, setServices] = useState<ServiceItem[]>(SERVICES_DATA);
  const [seo, setSeo] = useState<SeoSettings | null>(null);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  
  const [selectedServiceModal, setSelectedServiceModal] = useState<ServiceItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [preselectedServiceId, setPreselectedServiceId] = useState<string>('');
  const [isOpenQuizModal, setIsOpenQuizModal] = useState<boolean>(false);
  const [isCmsAdminOpen, setIsCmsAdminOpen] = useState<boolean>(false);
  const [isSeoModalOpen, setIsSeoModalOpen] = useState<boolean>(false);

  // Admin Auth State
  const [adminAuthState, setAdminAuthState] = useState<AdminAuthState>(() => getAdminAuthState());
  const [isAdminAuthModalOpen, setIsAdminAuthModalOpen] = useState<boolean>(false);

  // Visual Edit Mode State
  const [isVisualEditMode, setIsVisualEditMode] = useState<boolean>(false);
  const [visualEditTarget, setVisualEditTarget] = useState<string | null>(null);

  // Load backend CMS, SEO & SiteConfig data on mount
  useEffect(() => {
    const loadCmsData = async () => {
      const [backendSvcs, backendSeo, backendCfg] = await Promise.all([
        fetchServices(),
        fetchSeoBackend(),
        fetchSiteConfigBackend(),
      ]);
      if (backendSvcs && backendSvcs.length > 0) {
        setServices(backendSvcs);
      }
      if (backendSeo) {
        setSeo(backendSeo);
      }
      if (backendCfg) {
        setSiteConfig(backendCfg);
      }
    };
    loadCmsData();
  }, []);

  // Dynamically update head SEO metadata when SEO settings change
  useEffect(() => {
    if (!seo) return;

    // Document Title
    document.title = seo.siteTitle;

    // Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', seo.metaDescription);

    // Meta Keywords
    let metaKw = document.querySelector('meta[name="keywords"]');
    if (!metaKw) {
      metaKw = document.createElement('meta');
      metaKw.setAttribute('name', 'keywords');
      document.head.appendChild(metaKw);
    }
    metaKw.setAttribute('content', seo.keywords);

    // Canonical Link
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', seo.canonicalUrl);

    // OpenGraph Title & Image
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', seo.siteTitle);

    let ogImg = document.querySelector('meta[property="og:image"]');
    if (!ogImg) {
      ogImg = document.createElement('meta');
      ogImg.setAttribute('property', 'og:image');
      document.head.appendChild(ogImg);
    }
    ogImg.setAttribute('content', seo.ogImage);

    // Google Site Verification
    let googleVer = document.querySelector('meta[name="google-site-verification"]');
    if (!googleVer) {
      googleVer = document.createElement('meta');
      googleVer.setAttribute('name', 'google-site-verification');
      document.head.appendChild(googleVer);
    }
    googleVer.setAttribute('content', seo.googleSiteVerification);
  }, [seo]);

  // Handle page navigation
  const handleNavigatePage = (page: PageType, targetHash?: string) => {
    setActiveDetailService(null);
    setCurrentPage(page);
    if (page === 'home' && targetHash) {
      setTimeout(() => {
        const id = targetHash.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 50);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Navigate to contact page and set preselected service
  const handleOpenConsultation = (serviceId?: string) => {
    if (serviceId) {
      setPreselectedServiceId(serviceId);
    }
    setActiveDetailService(null);
    setCurrentPage('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open detail page for a specific service card
  const handleOpenServiceDetail = (srv: ServiceItem) => {
    setActiveDetailService(srv);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Select service from footer or modal
  const handleSelectServiceFromFooter = (serviceId: string) => {
    const srv = services.find((s) => s.id === serviceId);
    if (srv) {
      setActiveDetailService(srv);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F3F5] text-slate-900 font-sans selection:bg-[#1B3FA0] selection:text-white">
      {/* Sticky Header Navbar */}
      <Navbar
        currentPage={currentPage}
        onNavigatePage={handleNavigatePage}
        onSelectService={handleSelectServiceFromFooter}
        onOpenConsultation={handleOpenConsultation}
        onOpenComplianceCheck={() => setIsOpenQuizModal(true)}
        onOpenCmsAdmin={() => setIsCmsAdminOpen(true)}
        onOpenSeoManager={() => setIsSeoModalOpen(true)}
        siteConfig={siteConfig}
        isVisualEditMode={isVisualEditMode}
        onToggleVisualEditMode={() => setIsVisualEditMode(!isVisualEditMode)}
        onOpenVisualEditModal={(targetKey) => setVisualEditTarget(targetKey)}
        isAdminLoggedIn={adminAuthState.isLoggedIn}
        adminEmail={adminAuthState.currentAdminEmail}
        onOpenAdminLogin={() => setIsAdminAuthModalOpen(true)}
      />

      {/* Main Content Sections */}
      <main>
        {activeDetailService ? (
          <ServiceDetailPage
            service={activeDetailService}
            onNavigateHome={() => handleNavigatePage('home')}
            onNavigateServicesList={() => {
              setActiveDetailService(null);
              setCurrentPage('services');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBookService={(srvId) => handleOpenConsultation(srvId)}
          />
        ) : currentPage === 'services' ? (
          <ServicesPage
            customServices={services}
            onOpenServiceModal={(srv) => setSelectedServiceModal(srv)}
            onBookService={(srvId) => handleOpenConsultation(srvId)}
            onOpenServiceDetail={handleOpenServiceDetail}
            onNavigateHome={() => handleNavigatePage('home')}
          />
        ) : currentPage === 'about' ? (
          <AboutPage
            onNavigateHome={() => handleNavigatePage('home')}
            onNavigateServices={() => handleNavigatePage('services')}
            onOpenConsultation={(srvId) => handleOpenConsultation(srvId)}
            siteConfig={siteConfig}
            isVisualEditMode={isVisualEditMode}
            onOpenVisualEditModal={(targetKey) => setVisualEditTarget(targetKey)}
          />
        ) : currentPage === 'why-us' ? (
          <WhyChooseUsPage
            onNavigateHome={() => handleNavigatePage('home')}
            onNavigateServices={() => handleNavigatePage('services')}
            onOpenConsultation={() => handleOpenConsultation()}
            isOpenQuizModal={isOpenQuizModal}
            onOpenQuizModal={() => setIsOpenQuizModal(true)}
            onCloseQuizModal={() => setIsOpenQuizModal(false)}
          />
        ) : currentPage === 'contact' ? (
          <ContactPage
            preselectedServiceId={preselectedServiceId}
            onClearPreselection={() => setPreselectedServiceId('')}
            onNavigateHome={() => handleNavigatePage('home')}
          />
        ) : (
          <>
            {/* Hero Section */}
            <Hero
              onOpenConsultation={() => handleOpenConsultation()}
              siteConfig={siteConfig}
              isVisualEditMode={isVisualEditMode}
              onOpenVisualEditModal={(targetKey) => setVisualEditTarget(targetKey)}
            />

            {/* Group Overview (3 Specialized Units) */}
            <AboutUnits
              onSelectServiceGroup={(cat) => setSelectedCategory(cat)}
              siteConfig={siteConfig}
              isVisualEditMode={isVisualEditMode}
              onOpenVisualEditModal={(targetKey) => setVisualEditTarget(targetKey)}
            />

            {/* 14 Practice Lines Grid */}
            <ServicesGrid
              customServices={services}
              selectedCategory={selectedCategory}
              onCategoryChange={(cat) => setSelectedCategory(cat)}
              onOpenServiceModal={(srv) => setSelectedServiceModal(srv)}
              onBookService={(srvId) => handleOpenConsultation(srvId)}
              onOpenServiceDetail={handleOpenServiceDetail}
              onNavigateToServicesPage={() => handleNavigatePage('services')}
              siteConfig={siteConfig}
              isVisualEditMode={isVisualEditMode}
              onOpenVisualEditModal={(targetKey) => setVisualEditTarget(targetKey)}
            />

            {/* Why Choose GMW Section */}
            <WhyChooseUs />

            {/* Compliance & Penalty Avoidance Callout Banner */}
            <ComplianceBanner
              onOpenConsultation={() => handleOpenConsultation()}
              isOpenQuizModal={isOpenQuizModal}
              onOpenQuizModal={() => setIsOpenQuizModal(true)}
              onCloseQuizModal={() => setIsOpenQuizModal(false)}
            />

            {/* Contact & Consultation Section */}
            <ContactSection
              preselectedServiceId={preselectedServiceId}
              onClearPreselection={() => setPreselectedServiceId('')}
            />
          </>
        )}
      </main>

      {/* Floating Control Bar for Visual Edit Mode */}
      <VisualEditorOverlay
        isVisualEditMode={isVisualEditMode}
        onToggleVisualEditMode={() => setIsVisualEditMode(!isVisualEditMode)}
        siteConfig={siteConfig}
        onUpdateSiteConfig={(cfg) => setSiteConfig(cfg)}
        onOpenCmsAdmin={() => setIsCmsAdminOpen(true)}
        onOpenSeoManager={() => setIsSeoModalOpen(true)}
        isAdminLoggedIn={adminAuthState.isLoggedIn}
      />

      {/* Admin Security Portal & Email Access Invitation Modal */}
      <AdminLoginModal
        isOpen={isAdminAuthModalOpen}
        onClose={() => setIsAdminAuthModalOpen(false)}
        authState={adminAuthState}
        onAuthChanged={(newState) => {
          setAdminAuthState(newState);
          if (!newState.isLoggedIn) {
            setIsVisualEditMode(false);
            setIsCmsAdminOpen(false);
            setIsSeoModalOpen(false);
          }
        }}
      />

      {/* Visual Quick Edit Modal */}
      <VisualQuickEditModal
        isOpen={Boolean(visualEditTarget)}
        onClose={() => setVisualEditTarget(null)}
        targetKey={visualEditTarget || 'hero'}
        siteConfig={siteConfig}
        onSaveConfig={(updated) => setSiteConfig(updated)}
      />

      {/* Detailed Service Deliverables Modal */}
      <ServiceModal
        service={selectedServiceModal}
        onClose={() => setSelectedServiceModal(null)}
        onBookService={(srvId) => handleOpenConsultation(srvId)}
      />

      {/* Backend CMS & SEO Management Admin Modal */}
      <CmsAdminModal
        isOpen={isCmsAdminOpen}
        onClose={() => setIsCmsAdminOpen(false)}
        onServicesUpdated={(updatedServices) => setServices(updatedServices)}
        onSiteConfigUpdated={(updatedCfg) => setSiteConfig(updatedCfg)}
      />

      {/* Standalone Google SEO Optimization Hub Modal */}
      <SeoManagerModal
        isOpen={isSeoModalOpen}
        onClose={() => setIsSeoModalOpen(false)}
        seoData={seo}
        onSeoUpdated={(updatedSeo) => setSeo(updatedSeo)}
      />

      {/* Footer */}
      <Footer
        onSelectService={handleSelectServiceFromFooter}
        onOpenConsultation={() => handleOpenConsultation()}
        onNavigatePage={handleNavigatePage}
        siteConfig={siteConfig}
        isVisualEditMode={isVisualEditMode}
        onOpenVisualEditModal={(targetKey) => setVisualEditTarget(targetKey)}
      />

      {/* Floating Action Buttons */}
      <ScrollToTop />
    </div>
  );
}
