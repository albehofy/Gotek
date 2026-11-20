import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TranslatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);

  projects: any[] = [];
  testimonials: any[] = [];
  faqs: any[] = [];
  services: any[] = [];
  homePageData: any = null;
  activeTestimonialIndex = 0;
  isShowreelOpen = false;
  activeFaqIndex: number | null = 0;

  defaultFaqs = [
    {
      num: '01',
      tag: { ar: 'مقر الوكالة والتغطية', en: 'HEADQUARTERS & REACH' },
      icon: 'fa-solid fa-location-dot',
      q: { ar: 'أين يقع مقر وكالة ميديا جلو؟ وهل تخدمون عملاء خارج إيتاي البارود؟', en: 'Where is Media Glow Agency located? Do you serve clients outside Itay El Barud?' },
      a: {
        ar: 'يقع مقرنا الرئيسي في مدينة إيتاي البارود بمحافظة البحيرة (شارع الجمهورية). ونحن فخورون بخدمة عملائنا في كافة مراكز ومحافظات مصر (البحيرة، الإسكندرية، طنطا، القاهرة، الجيزة والدلتا) بالإضافة لعملائنا في السعودية والإمارات.',
        en: 'Our headquarters are located in Itay El Barud, El Beheira Governorate, Egypt. We proudly partner with and scale businesses across all Egyptian governorates as well as regional clients in KSA and UAE.'
      }
    },
    {
      num: '02',
      tag: { ar: 'الإعلانات الممولة', en: 'PAID ADS & ROAS' },
      icon: 'fa-solid fa-bullhorn',
      q: { ar: 'كيف تضمنون نتائج الحملات الإعلانية الممولة؟', en: 'How do you guarantee results for paid ad campaigns?' },
      a: {
        ar: 'نعتمد على منهجية علمية تبدأ بدراسة دقيقة لجمهورك ومنافسيك، ثم اختبار عدة زوايا إعلانية (A/B Testing) ونقوم يومياً بمراقبة وتعديل الحملات لتحقيق أقل تكلفة للعميل وأعلى عائد على الإنفاق الإعلاني ROAS.',
        en: 'We employ scientific data-driven methodology: audience research, rigorous creative A/B testing, and continuous budget reallocation to maximize conversion rate and net profit.'
      }
    },
    {
      num: '03',
      tag: { ar: 'السوشيال ميديا', en: 'SOCIAL MEDIA' },
      icon: 'fa-solid fa-share-nodes',
      q: { ar: 'ماذا تشمل باقات إدارة السوشيال ميديا الشهرية؟', en: 'What is included in your monthly social media management packages?' },
      a: {
        ar: 'تشمل باقاتنا إعداد خطة محتوى شهرية متكاملة، كتابة المحتوى التسويقي الجذاب، تصميم بوستات حصرية، تصوير ومونتاج فيديوهات ريلز، ونشر الستوريز مع خيارات إدارة الرسائل والرد السريع وتقديم تقرير أداء شهري.',
        en: 'Packages include monthly content calendars, copywriting, bespoke graphic designs, reels video production, story publishing, moderation options, and monthly analytics.'
      }
    },
    {
      num: '04',
      tag: { ar: 'تصوير المنتجات', en: 'PRODUCT SHOOTS' },
      icon: 'fa-solid fa-camera',
      q: { ar: 'هل تقدمون خدمات تصوير المنتجات في موقع العميل أو مقر مشروعه؟', en: 'Do you provide on-location commercial photography at the client venue?' },
      a: {
        ar: 'نعم بالتأكيد! يتنقل فريق التصوير الاحترافي التابع للوكالة بمعدات الإضاءة والكاميرات إلى مقر نشاطك (المطعم، العيادة، المعرض، أو المصنع) أو يمكنك إرسال المنتجات لمقرنا في إيتاي البارود لتصويرها.',
        en: 'Yes! Our photography team travels with professional lighting equipment directly to your restaurant, clinic, or showroom, or you can send products to our studio in Itay El Barud.'
      }
    },
    {
      num: '05',
      tag: { ar: 'المتاجر والمواقع', en: 'E-COMMERCE & WEB' },
      icon: 'fa-solid fa-laptop-code',
      q: { ar: 'كم يستغرق بناء وتصميم متجر إلكتروني أو موقع للشركة؟', en: 'How long does it take to develop an e-commerce store or website?' },
      a: {
        ar: 'تستغرق المتاجر الإلكترونية السريعة ومواقع الشركات في المتوسط من أسبوع إلى 3 أسابيع، شاملة إدخال المنتجات أو الخدمات، وربط بوابات الدفع الإلكتروني (فيزا، فوري) وشركات الشحن، وتدريب فريقكم.',
        en: 'Typically between 7 to 21 business days, including catalog data entry, payment gateway integration, shipping logistics connection, and client team dashboard training.'
      }
    }
  ];

  ngOnInit() {
    this.loadApiData();
    this.loadPageContent();
  }

  loadApiData() {
    this.apiService.getProjects({ limit: 6 }).subscribe((res: any) => {
      const data = res?.data ?? res ?? [];
      const fallbackList = [
        {
          id: 1,
          title: { ar: 'حملة إطلاق وتوسيع مبيعات — سلسلة مطاعم قِرمز', en: 'Grand Launch & Foot-Traffic Campaign — Qirmiz Restaurants' },
          category: { name_ar: 'إدارة السوشيال ميديا والإعلانات', name_en: 'Social Media & Paid Ads' },
          description: { ar: 'خطة تسويق رقمي متكاملة تضمنت جلسات تصوير احترافي للأطباق، إدارة صفحات السوشيال ميديا، وإطلاق حملات إعلانات ممولة جغرافية دقيقة زادت المبيعات بنسبة 340%.', en: 'Full-funnel digital campaign including culinary photography, viral social reels, and geo-targeted conversion ads generating 340% sales growth.' },
          client: 'سلسلة مطاعم قِرمز — البحيرة والإسكندرية',
          timeline: '3 أشهر',
          award: '+340% زيادة المبيعات',
          image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85'
        },
        {
          id: 2,
          title: { ar: 'منظومة التسويق الطبي وحجوزات العيادات — مجمع عيادات النور', en: 'Patient Acquisition & Medical Branding — Al-Noor Clinics' },
          category: { name_ar: 'التسويق الطبي والإعلانات الممولة', name_en: 'Medical Marketing & Ads' },
          description: { ar: 'بناء الهوية البصرية الكاملة للمجمع الطبي مع إدارة الصفحات الطبية وإنتاج فيديوهات توعوية للأطباء وحملات إعلانية ضاعفت الحجوزات الشهرية 4 مرات.', en: 'Complete medical brand identity, educational doctor reels, and high-converting patient booking campaigns across Beheira.' },
          client: 'مجمع عيادات النور — إيتاي البارود ودمنهور',
          timeline: '6 أشهر',
          award: '+1,850 حجز/شهر',
          image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=85'
        },
        {
          id: 3,
          title: { ar: 'إطلاق المتجر الإلكتروني وحملات المبيعات — كازا للأثاث والديكور', en: 'E-Commerce Store & ROAS Scaling — Casa Furniture & Decor' },
          category: { name_ar: 'المتاجر الإلكترونية ومبيعات الكتالوج', name_en: 'E-Commerce & Catalog Ads' },
          description: { ar: 'تصميم وتطوير متجر إلكتروني متكامل مع جلسات تصوير احترافية للمفروشات وغرف النوم وإطلاق حملات تحويل حققت مبيعات تجاوزت 1.8 مليون جنيه.', en: 'Turnkey e-commerce platform, showroom photography, and catalog sales campaigns achieving 6.2x ROAS nationwide.' },
          client: 'مؤسسة كازا للأثاث والديكور',
          timeline: '4 أشهر',
          award: '6.2x عائد ROAS',
          image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85'
        }
      ];
      const list = Array.isArray(data) && data.length ? data : fallbackList;
      // Ensure no project uses the square logo placeholder as a wide cover
      this.projects = list.slice(0, 6).map((p: any, idx: number) => {
        const img = p.image || p.main_image || '';
        const safeImg = (!img || img.includes('media-glow-card'))
          ? fallbackList[idx % fallbackList.length].image
          : img;
        return { ...p, image: safeImg, main_image: safeImg };
      });
    });

    this.apiService.getTestimonials(6).subscribe((res: any) => {
      const data = res?.data ?? res ?? [];
      this.testimonials = Array.isArray(data) && data.length ? data : [
        {
          client_name: { ar: 'أ. حسام البنا', en: 'Hossam El-Banna' },
          job_title: { ar: 'المدير التنفيذي — سلسلة مطاعم قِرمز', en: 'CEO — Qirmiz Restaurants' },
          feedback: {
            ar: 'فريق ميديا جلو في إيتاي البارود نقل شغلنا لمستوى تاني خالص. تصوير الأطباق وإعلانات السوشيال ميديا ضاعفت مبيعاتنا 3 مرات من أول شهر.',
            en: 'Media Glow in Itay El Barud took our business to a whole new level. Their food photography and paid social campaigns tripled our sales in the very first month.'
          }
        },
        {
          client_name: { ar: 'د. طارق الشهاوي', en: 'Dr. Tarek El-Shahawy' },
          job_title: { ar: 'مدير مجمع عيادات النور التخصصي', en: 'Director — Al-Noor Specialized Clinics' },
          feedback: {
            ar: 'احترافية عالية جداً في التسويق الطبي، التزام بالمواعيد وفهم عميق لطبيعة الجمهور في البحيرة والدلتا، والحجوزات الشهرية زادت بشكل غير مسبوق.',
            en: 'Exceptional professionalism in medical marketing, deep understanding of the Beheira and Delta audience, and unprecedented growth in monthly patient bookings.'
          }
        },
        {
          client_name: { ar: 'م. محمود الجندي', en: 'Eng. Mahmoud El-Gendy' },
          job_title: { ar: 'رئيس مجلس إدارة مؤسسة كازا للأثاث', en: 'Chairman — Casa Furniture' },
          feedback: {
            ar: 'صمموا لنا متجر إلكتروني ممتاز وصوروا المعرض بأعلى جودة، وحملات الإعلانات الممولة حققت مبيعات تخطت كل توقعاتنا في وقت قياسي.',
            en: 'They built a fast e-commerce store, photographed our showroom with studio precision, and scaled our ROAS beyond expectations.'
          }
        }
      ];
    });

    this.apiService.getFaqs().subscribe((res: any) => {
      const data = res?.data ?? res ?? [];
      this.faqs = Array.isArray(data) && data.length ? data : [];
    });
  }

  loadPageContent() {
    this.apiService.getPageContent('home').subscribe({
      next: (res: any) => {
        if (res && res.data && Object.keys(res.data).length > 0) {
          this.homePageData = res.data;
        }
      },
      error: () => {}
    });
  }

  getAwardBadge(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.award_badge?.[lang]
      || this.homePageData?.hero?.award_badge?.ar
      || this.homePageData?.hero?.award_badge?.en
      || (lang === 'ar' ? 'وكالة التسويق الرقمي والدعاية الرائدة — إيتاي البارود · البحيرة' : 'PREMIER MARKETING & PERFORMANCE AGENCY — ITAY EL BARUD · BEHEIRA · EGYPT');
  }

  getHeroLine1(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.title1?.[lang]
      || this.homePageData?.hero?.title1?.ar
      || this.homePageData?.hero?.title1?.en
      || (lang === 'ar' ? 'نصنع لعلامتك التجارية حضوراً' : 'We Engineer Brand Distinction');
  }

  getHeroLine2(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.title2?.[lang]
      || this.homePageData?.hero?.title2?.ar
      || this.homePageData?.hero?.title2?.en
      || (lang === 'ar' ? 'يُضاعف مبيعاتك وأرباحك الفعلية' : '& Maximize Commercial Revenue');
  }

  getHeroSub(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.subtitle?.[lang]
      || this.homePageData?.hero?.subtitle?.ar
      || this.homePageData?.hero?.subtitle?.en
      || (lang === 'ar'
        ? 'وكالة تسويق رقمي ودعاية وإعلان متكاملة في إيتاي البارود بمحافظة البحيرة. نقود الحملات الإعلانية الممولة، إدارة السوشيال ميديا، تصميم الهويات البصرية، تصوير المنتجات، وتطوير المتاجر الإلكترونية.'
        : 'Full-service digital marketing and advertising agency in Itay El Barud, Beheira, Egypt. We engineer high-ROAS ad campaigns, social media growth, brand identity, and e-commerce stores.');
  }

  getHeroBtn1(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.btn1?.[lang]
      || this.homePageData?.hero?.btn1?.ar
      || this.homePageData?.hero?.btn1?.en
      || this.translationService.translate('hero.btn1');
  }

  getHeroReelBtn(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.reel_btn?.[lang]
      || this.homePageData?.hero?.reel_btn?.ar
      || this.homePageData?.hero?.reel_btn?.en
      || this.translationService.translate('hero.reelBtn');
  }

  getShowreelPoster(): string {
    return this.homePageData?.hero?.showreel_poster || '/assets/hero-visual-premium.png';
  }

  getShowreelUrl(): string {
    return this.homePageData?.hero?.showreel_url || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
  }

  getHeroImage(): string {
    return this.homePageData?.hero?.hero_image || '/assets/hero-visual-premium.png';
  }

  getReelSpecPill(): string {
    return this.homePageData?.hero?.reel_spec_pill || '+340% ROI';
  }

  getHudAgencyPill(): string {
    return this.homePageData?.hero?.hud_agency_pill || 'MEDIA GLOW AGENCY • ITAY EL BARUD HQ';
  }

  getHudVerifiedPill(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.hero?.hud_verified_pill?.[lang]
      || this.homePageData?.hero?.hud_verified_pill?.ar
      || (lang === 'ar' ? 'نتائج أعمال موثقة' : 'VERIFIED RESULTS');
  }

  getKpiTop(): { label: string; value: string; pill: string } {
    const lang = this.translationService.currentLang();
    const kpi = this.homePageData?.hero?.kpi_top;
    return {
      label: kpi?.label?.[lang] || kpi?.label?.ar || (lang === 'ar' ? 'متوسط العائد على الإعلانات' : 'Average Ad Spend Return'),
      value: kpi?.value || '4.8x — 6.2x',
      pill: kpi?.pill || 'ROAS ▲'
    };
  }

  getKpiBottom(): { label: string; value: string } {
    const lang = this.translationService.currentLang();
    const kpi = this.homePageData?.hero?.kpi_bottom;
    return {
      label: kpi?.label?.[lang] || kpi?.label?.ar || (lang === 'ar' ? 'استهداف دقيق وتحويل فوري' : 'Precision Funnel Conversion'),
      value: kpi?.value?.[lang] || kpi?.value?.ar || (lang === 'ar' ? 'البحيرة • الدلتا • مصر والخليج' : 'Egypt & MENA Coverage')
    };
  }

  getHudStats(): { num: string; label: string }[] {
    const lang = this.translationService.currentLang();
    const stats = this.homePageData?.hero?.hud_stats;
    if (Array.isArray(stats) && stats.length) {
      return stats.map((s: any) => ({
        num: s.num || '',
        label: s.label?.[lang] || s.label?.ar || ''
      }));
    }
    return [
      { num: '+340%', label: lang === 'ar' ? 'نمو المبيعات' : 'Sales Growth' },
      { num: '450+', label: lang === 'ar' ? 'حملة إعلانية رابحة' : 'Winning Campaigns' },
      { num: '200+', label: lang === 'ar' ? 'شريك نجاح' : 'Active Clients' }
    ];
  }

  getHeroPlatforms(): { icon: string; label: string }[] {
    const platforms = this.homePageData?.hero?.platforms;
    if (Array.isArray(platforms) && platforms.length) {
      return platforms;
    }
    return [
      { icon: 'fa-brands fa-meta', label: 'Meta Ads Partner' },
      { icon: 'fa-brands fa-google', label: 'Google Ads' },
      { icon: 'fa-brands fa-tiktok', label: 'TikTok Business' },
      { icon: 'fa-solid fa-store', label: 'E-Commerce & Web' }
    ];
  }

  openShowreel() {
    this.isShowreelOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeShowreel() {
    this.isShowreelOpen = false;
    document.body.style.overflow = '';
  }

  toggleFaq(index: number) {
    this.activeFaqIndex = this.activeFaqIndex === index ? null : index;
  }

  getFaqQuestion(faq: any): string {
    if (!faq) return '';
    const lang = this.translationService.currentLang();
    if (faq.q && typeof faq.q === 'object') return faq.q[lang] || faq.q['ar'] || '';
    if (lang === 'en') return faq.question_en || faq.question_ar || faq.question || '';
    return faq.question_ar || faq.question_en || faq.question || '';
  }

  getFaqAnswer(faq: any): string {
    if (!faq) return '';
    const lang = this.translationService.currentLang();
    if (faq.a && typeof faq.a === 'object') return faq.a[lang] || faq.a['ar'] || '';
    if (lang === 'en') return faq.answer_en || faq.answer_ar || faq.answer || '';
    return faq.answer_ar || faq.answer_en || faq.answer || '';
  }

  getFaqTag(faq: any, index: number): string {
    if (!faq) return '';
    const lang = this.translationService.currentLang();
    if (faq.tag && typeof faq.tag === 'object') return faq.tag[lang] || faq.tag['ar'] || '';
    const fallbackTags = [
      lang === 'ar' ? 'مقر الوكالة والتغطية' : 'HEADQUARTERS & REACH',
      lang === 'ar' ? 'الإعلانات الممولة' : 'PAID ADS & ROAS',
      lang === 'ar' ? 'السوشيال ميديا' : 'SOCIAL MEDIA',
      lang === 'ar' ? 'تصوير المنتجات' : 'PRODUCT SHOOTS',
      lang === 'ar' ? 'المتاجر والمواقع' : 'E-COMMERCE & WEB'
    ];
    return fallbackTags[index % fallbackTags.length];
  }

  getFaqNumber(faq: any, index: number): string {
    if (faq && faq.num) return faq.num;
    return `0${index + 1}`;
  }

  getFaqIcon(faq: any, index: number): string {
    if (faq && faq.icon) return faq.icon;
    const icons = ['fa-solid fa-location-dot', 'fa-solid fa-bullhorn', 'fa-solid fa-share-nodes', 'fa-solid fa-camera', 'fa-solid fa-laptop-code'];
    return icons[index % icons.length];
  }

  getWhatsAppUrl(): string {
    const phone = this.translationService.siteContent()?.branding?.whatsapp 
      || this.translationService.siteContent()?.contact?.whatsapp 
      || this.translationService.siteContent()?.footer?.phone 
      || '201022679250';
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const msg = this.translationService.currentLang() === 'ar' 
      ? encodeURIComponent('مرحباً وكالة ميديا جلو، أود الاستفسار عن باقات التسويق الرقمي وإدارة الحملات الإعلانية') 
      : encodeURIComponent('Hello Media Glow Agency, I would like to inquire about digital marketing packages and ad campaigns');
    return `https://wa.me/${cleanPhone}?text=${msg}`;
  }

  getPartnersCaption(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.partners?.caption?.[lang]
      || this.homePageData?.partners?.caption?.ar
      || this.homePageData?.partners?.title?.[lang]
      || this.homePageData?.partners?.title?.ar
      || (lang === 'ar' ? 'شركاء النجاح والعلامات التجارية التي ضاعفنا مبيعاتها في البحيرة ومصر' : 'Trusted by High-Growth Brands & Businesses Across Egypt');
  }

  getPartnersBadge(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.partners?.badge?.[lang]
      || this.homePageData?.partners?.badge?.ar
      || (lang === 'ar' ? 'شركاء النجاح في البحيرة ومصر' : 'VERIFIED SUCCESS PARTNERS');
  }

  getPartnersList(): any[] {
    const lang = this.translationService.currentLang();
    const brands = this.homePageData?.partners?.brands;
    if (Array.isArray(brands) && brands.length) {
      return brands.map((b: any) => ({
        name: lang === 'en' ? (b.name_en || b.name || '') : (b.name || b.name_en || ''),
        icon: b.icon || 'fa-solid fa-award',
        badge: b.badge || '',
        badgeEn: b.badgeEn || b.badge || '',
        logo: b.logo || ''
      }));
    }
    return [
      { name: lang === 'ar' ? 'سلسلة مطاعم قِرمز' : 'QIRMIZ RESTAURANTS', icon: 'fa-solid fa-utensils', badge: '+340% مبيعات', badgeEn: '+340% Sales' },
      { name: lang === 'ar' ? 'مجمع عيادات النور' : 'AL-NOOR CLINICS', icon: 'fa-solid fa-stethoscope', badge: '+1,850 حجز/شهر', badgeEn: '1,850+ Bookings' },
      { name: lang === 'ar' ? 'كازا للأثاث والديكور' : 'CASA FURNITURE', icon: 'fa-solid fa-couch', badge: '6.2x عائد ROAS', badgeEn: '6.2x ROAS' },
      { name: lang === 'ar' ? 'الدلتا للصناعات الغذائية' : 'DELTA FOOD IND.', icon: 'fa-solid fa-wheat-awn', badge: '+400 نقطة بيع', badgeEn: '400+ Retail POS' },
      { name: lang === 'ar' ? 'رويال فاشون للأزياء' : 'ROYAL FASHION', icon: 'fa-solid fa-shirt', badge: '+3,200 طلب أونلاين', badgeEn: '3,200+ Orders' },
      { name: lang === 'ar' ? 'تطبيق وصّلها للشحن' : 'WASSALHA LOGISTICS', icon: 'fa-solid fa-truck-fast', badge: '+50K مستخدم', badgeEn: '50K+ Active Users' }
    ];
  }

  getStatNum(index: number, fallback: string): string {
    return this.homePageData?.stats?.[`stat${index}_num`] || fallback;
  }

  getStatLabel(index: number, defaultKey: string): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.stats?.[`stat${index}_label`]?.[lang]
      || this.homePageData?.stats?.[`stat${index}_label`]?.ar
      || this.homePageData?.stats?.[`stat${index}_label`]?.en
      || this.translationService.translate(defaultKey);
  }

  // Bento Services Section
  getBentoEyebrow(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.services_bento?.eyebrow?.[lang]
      || this.homePageData?.services_bento?.eyebrow?.ar
      || this.homePageData?.services_bento?.eyebrow?.en
      || this.translationService.translate('services.eyebrow');
  }

  getBentoTitle(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.services_bento?.title?.[lang]
      || this.homePageData?.services_bento?.title?.ar
      || this.homePageData?.services_bento?.title?.en
      || this.translationService.translate('services.title');
  }

  getBentoSub(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.services_bento?.sub?.[lang]
      || this.homePageData?.services_bento?.sub?.ar
      || this.homePageData?.services_bento?.sub?.en
      || this.translationService.translate('services.sub');
  }

  getBentoPillarTitle(pillarNum: number, defaultKey: string): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.services_bento?.[`s${pillarNum}_title`]?.[lang]
      || this.homePageData?.services_bento?.[`s${pillarNum}_title`]?.ar
      || this.homePageData?.services_bento?.[`s${pillarNum}_title`]?.en
      || this.translationService.translate(defaultKey);
  }

  getBentoPillarDesc(pillarNum: number, defaultKey: string): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.services_bento?.[`s${pillarNum}_desc`]?.[lang]
      || this.homePageData?.services_bento?.[`s${pillarNum}_desc`]?.ar
      || this.homePageData?.services_bento?.[`s${pillarNum}_desc`]?.en
      || this.translationService.translate(defaultKey);
  }

  getBentoPillars(): any[] {
    const lang = this.translationService.currentLang();
    const custom = this.homePageData?.services_bento?.pillars;
    const defaults = [
      {
        badge: lang === 'ar' ? 'الإعلانات الممولة ومضاعفة المبيعات' : 'PERFORMANCE & PAID ADS',
        icon: 'fa-solid fa-bullhorn',
        title: this.getBentoPillarTitle(1, 'services.s1.t'),
        desc: this.getBentoPillarDesc(1, 'services.s1.d'),
        tags: ['Meta & Instagram Ads', 'TikTok & Snapchat Ads', 'Google Search & Shopping', 'ROAS Optimization'],
        btn_text: lang === 'ar' ? 'استكشف خطط الإعلانات الممولة' : 'Explore Ad Strategies',
        url: '/services/digital-marketing'
      },
      {
        badge: lang === 'ar' ? 'إدارة السوشيال ميديا' : 'SOCIAL MEDIA GROWTH',
        icon: 'fa-solid fa-share-nodes',
        title: this.getBentoPillarTitle(2, 'services.s2.t'),
        desc: this.getBentoPillarDesc(2, 'services.s2.d'),
        tags: [],
        btn_text: lang === 'ar' ? 'باقات إدارة الصفحات' : 'Social Media Plans',
        url: '/services/social-media'
      },
      {
        badge: lang === 'ar' ? 'الهوية البصرية والتغليف' : 'BRAND IDENTITY & DESIGN',
        icon: 'fa-solid fa-palette',
        title: this.getBentoPillarTitle(3, 'services.s3.t'),
        desc: this.getBentoPillarDesc(3, 'services.s3.d'),
        tags: [],
        btn_text: lang === 'ar' ? 'استعراض أعمال الهوية' : 'Explore Branding',
        url: '/services/brand-identity'
      },
      {
        badge: lang === 'ar' ? 'تصوير المنتجات وتطوير المتاجر' : 'PHOTO & E-COMMERCE',
        icon: 'fa-solid fa-camera',
        title: this.getBentoPillarTitle(4, 'services.s4.t'),
        desc: this.getBentoPillarDesc(4, 'services.s4.d'),
        tags: ['Commercial Product Shoots', 'Restaurant & Menu Styling', 'Fast E-Commerce Stores', 'Payment & Shipping Integration'],
        btn_text: lang === 'ar' ? 'احجز جلسة تصوير أو متجر إلكتروني' : 'Book Shoot or Store',
        url: '/services/web-ecommerce'
      }
    ];
    if (Array.isArray(custom) && custom.length) {
      return custom.map((p: any, i: number) => {
        const d = defaults[i] || defaults[0];
        const tags = p.tags_str
          ? p.tags_str.split(',').map((t: string) => t.trim()).filter(Boolean)
          : (Array.isArray(p.tags) ? p.tags : d.tags);
        return {
          badge: p.badge?.[lang] || p.badge?.ar || d.badge,
          icon: p.icon || d.icon,
          title: p.title?.[lang] || p.title?.ar || d.title,
          desc: p.desc?.[lang] || p.desc?.ar || d.desc,
          tags,
          btn_text: p.btn_text?.[lang] || p.btn_text?.ar || d.btn_text,
          url: p.url || d.url
        };
      });
    }
    return defaults;
  }

  // Workflow Methodology Section
  getWorkflowEyebrow(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.workflow?.eyebrow?.[lang]
      || this.homePageData?.workflow?.eyebrow?.ar
      || this.homePageData?.workflow?.eyebrow?.en
      || this.translationService.translate('process.eyebrow');
  }

  getWorkflowTitle(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.workflow?.title?.[lang]
      || this.homePageData?.workflow?.title?.ar
      || this.homePageData?.workflow?.title?.en
      || this.translationService.translate('process.title');
  }

  getWorkflowSteps(): { code: string; icon: string; title: string; desc: string }[] {
    const lang = this.translationService.currentLang();
    const custom = this.homePageData?.workflow?.steps;
    const defaultIcons = [
      'fa-solid fa-magnifying-glass-chart',
      'fa-solid fa-pen-ruler',
      'fa-solid fa-bullhorn',
      'fa-solid fa-chart-line'
    ];
    if (Array.isArray(custom) && custom.length) {
      return custom.map((st: any, i: number) => ({
        code: `0${i + 1}`,
        icon: st.icon || defaultIcons[i % defaultIcons.length],
        title: st.title?.[lang] || st.title?.ar || this.getWorkflowStepTitle(i + 1, `process.s${i + 1}.t`),
        desc: st.desc?.[lang] || st.desc?.ar || this.getWorkflowStepDesc(i + 1, `process.s${i + 1}.d`)
      }));
    }
    return [1, 2, 3, 4].map((num, i) => ({
      code: `0${num}`,
      icon: defaultIcons[i],
      title: this.getWorkflowStepTitle(num, `process.s${num}.t`),
      desc: this.getWorkflowStepDesc(num, `process.s${num}.d`)
    }));
  }

  getFaqSidebar(): any {
    const lang = this.translationService.currentLang();
    const f = this.homePageData?.faq_sidebar || {};
    return {
      eyebrow: f.eyebrow?.[lang] || f.eyebrow?.ar || (lang === 'ar' ? 'الأسئلة الشائعة واستشارات النمو' : 'FAQ & GROWTH INTELLIGENCE'),
      title: f.title?.[lang] || f.title?.ar || (lang === 'ar' ? 'كل ما تحتاج معرفته عن خدمات التسويق معنا' : 'Everything You Need To Know Before Scaling'),
      sub: f.sub?.[lang] || f.sub?.ar || (lang === 'ar'
        ? 'جمعنا لك هنا أهم التفاصيل المتعلقة بخطط الإعلانات الممولة، إدارة السوشيال ميديا، تصوير المنتجات، وتكاليف ونماذج التعاقد المباشر مع ميديا جلو.'
        : 'Clear, transparent answers on paid ad funnels, social media management, turnaround timelines, and growth deliverables.'),
      help_badge: f.help_badge?.[lang] || f.help_badge?.ar || (lang === 'ar' ? 'مستشار التسويق متاح الآن' : 'MARKETING STRATEGIST ONLINE'),
      help_title: f.help_title?.[lang] || f.help_title?.ar || (lang === 'ar' ? 'لديك أهداف نمو خاصة بمشروعك؟' : 'Have a custom growth brief?'),
      help_desc: f.help_desc?.[lang] || f.help_desc?.ar || (lang === 'ar' ? 'تحدث مع فريق خبراء التسويق مباشرة للحصول على دراسة مبدئية وخطة إعلانية مقترحة فوراً.' : 'Connect directly with our senior strategists for immediate scope analysis and preliminary growth plan.'),
      help_btn: f.help_btn?.[lang] || f.help_btn?.ar || (lang === 'ar' ? 'محادثة فورية عبر واتساب' : 'Chat via WhatsApp Now')
    };
  }

  getWorkflowStepTitle(stepNum: number, defaultKey: string): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.workflow?.[`s${stepNum}_title`]?.[lang]
      || this.homePageData?.workflow?.[`s${stepNum}_title`]?.ar
      || this.homePageData?.workflow?.[`s${stepNum}_title`]?.en
      || this.translationService.translate(defaultKey);
  }

  getWorkflowStepDesc(stepNum: number, defaultKey: string): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.workflow?.[`s${stepNum}_desc`]?.[lang]
      || this.homePageData?.workflow?.[`s${stepNum}_desc`]?.ar
      || this.homePageData?.workflow?.[`s${stepNum}_desc`]?.en
      || this.translationService.translate(defaultKey);
  }

  // Testimonials
  selectTestimonial(index: number) {
    this.activeTestimonialIndex = index;
  }

  getActiveTestimonial(): any {
    if (this.testimonials.length > 0) {
      return this.testimonials[this.activeTestimonialIndex % this.testimonials.length];
    }
    return null;
  }

  getTestimonialFeedback(t: any): string {
    if (!t) return this.translationService.translate('testi.t1');
    const lang = this.translationService.currentLang();
    if (t.feedback && typeof t.feedback === 'object') return t.feedback[lang] || t.feedback['ar'] || '';
    if (lang === 'en') return t.feedback_en || t.feedback_ar || t.feedback || '';
    return t.feedback_ar || t.feedback_en || t.feedback || '';
  }

  getTestimonialName(t: any): string {
    if (!t) return this.translationService.translate('testi.n1');
    const lang = this.translationService.currentLang();
    if (t.client_name && typeof t.client_name === 'object') return t.client_name[lang] || t.client_name['ar'] || '';
    if (lang === 'en') return t.client_name_en || t.client_name_ar || t.client_name || '';
    return t.client_name_ar || t.client_name_en || t.client_name || '';
  }

  getTestimonialRole(t: any): string {
    if (!t) return this.translationService.translate('testi.r1');
    const lang = this.translationService.currentLang();
    if (t.job_title && typeof t.job_title === 'object') return t.job_title[lang] || t.job_title['ar'] || '';
    if (lang === 'en') return t.job_title_en || t.job_title_ar || t.job_title || '';
    return t.job_title_ar || t.job_title_en || t.job_title || '';
  }

  getTestimonialInitials(t: any): string {
    const name = this.getTestimonialName(t);
    if (!name) return 'MG';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }

  getProjectTitle(p: any): string {
    if (!p) return '';
    const lang = this.translationService.currentLang();
    if (p.title && typeof p.title === 'object') {
      return p.title[lang] || p.title[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (lang === 'en') {
      return p.title_en || p.title_ar || (typeof p.title === 'string' ? p.title : '') || '';
    }
    return p.title_ar || p.title_en || (typeof p.title === 'string' ? p.title : '') || '';
  }

  getProjectDesc(p: any): string {
    if (!p) return '';
    const lang = this.translationService.currentLang();
    const desc = p.description || p.desc;
    if (desc && typeof desc === 'object') {
      return desc[lang] || desc[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (lang === 'en') {
      return p.description_en || p.description_ar || (typeof desc === 'string' ? desc : '') || '';
    }
    return p.description_ar || p.description_en || (typeof desc === 'string' ? desc : '') || '';
  }

  getCategoryName(p: any): string {
    if (!p) return '';
    const lang = this.translationService.currentLang();
    const cat = p.category;
    if (!cat) return lang === 'ar' ? 'حملة تسويقية متكاملة' : 'Integrated Campaign';
    if (typeof cat === 'string') return cat;
    if (cat.name && typeof cat.name === 'object') {
      return cat.name[lang] || cat.name[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (lang === 'en') {
      return cat.name_en || cat.name || cat.name_ar || 'Digital Marketing';
    }
    return cat.name_ar || cat.name || cat.name_en || 'التسويق الرقمي';
  }

  getProjectClient(p: any): string {
    return p?.client || (this.translationService.currentLang() === 'ar' ? 'شريك نجاح ميديا جلو' : 'Media Glow Partner');
  }

  getProjectAward(p: any): string {
    if (p?.award) return p.award;
    return this.translationService.currentLang() === 'ar' ? 'نتائج موثقة' : 'Verified ROI';
  }

  getProjectTimeline(p: any): string {
    return p?.timeline || (this.translationService.currentLang() === 'ar' ? '4 أسابيع' : '4 Weeks');
  }

  // Finale CTA
  getCtaEyebrow(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.cta?.eyebrow?.[lang]
      || this.homePageData?.cta?.eyebrow?.ar
      || this.homePageData?.cta?.eyebrow?.en
      || (lang === 'ar' ? 'هل أنت مستعد لمضاعفة مبيعاتك؟' : 'Ready to Scale Your Revenue?');
  }

  getCtaTitle(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.cta?.title?.[lang]
      || this.homePageData?.cta?.title?.ar
      || this.homePageData?.cta?.title?.en
      || (lang === 'ar' ? 'دعنا نبني لعلامتك التجارية خطة تسويق تحقق أرباحاً حقيقية' : 'Let’s Engineer Your Next High-ROAS Marketing Campaign');
  }

  getCtaSub(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.cta?.sub?.[lang]
      || this.homePageData?.cta?.sub?.ar
      || this.homePageData?.cta?.sub?.en
      || (lang === 'ar'
        ? 'تواصل مباشرة مع فريق وكالة ميديا جلو في إيتاي البارود لمناقشة أهداف نشاطك التجاري والحصول على خطة تسويقية وعرض سعر مفصل.'
        : 'Connect directly with our marketing strategists in Itay El Barud, Beheira to plan your upcoming campaign and growth roadmap.');
  }

  getCtaBtn(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.cta?.btn?.[lang]
      || this.homePageData?.cta?.btn?.ar
      || this.homePageData?.cta?.btn?.en
      || (lang === 'ar' ? 'احجز استشارتك التسويقية المجانية' : 'Book Your Free Strategy Session');
  }

  getCtaBtn2(): string {
    const lang = this.translationService.currentLang();
    return this.homePageData?.cta?.btn2?.[lang]
      || this.homePageData?.cta?.btn2?.ar
      || this.homePageData?.cta?.btn2?.en
      || (lang === 'ar' ? 'تصفح الأعمال السابقة' : 'Browse Works');
  }
}
