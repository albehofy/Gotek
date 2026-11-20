import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TagModule, ButtonModule, CardModule],
  templateUrl: './services.component.html',
  styleUrl: './services.component.css'
})
export class ServicesComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  
  services: any[] = [];
  filteredServices: any[] = [];
  selectedFilter: string = 'all';
  searchQuery: string = '';
  servicesPageData: any = {};

  defaultServices = [
    {
      id: 1,
      slug: 'digital-marketing',
      category: 'ads',
      icon: 'fa-solid fa-bullhorn',
      badge: 'HIGH ROAS & SALES',
      title: { ar: 'التسويق الرقمي وإدارة الحملات الإعلانية الممولة', en: 'Digital Marketing & Paid Ad Campaigns' },
      desc: {
        ar: 'تخطيط وإدارة الحملات الإعلانية الممولة على فيسبوك، إنستجرام، تيك توك، سناب شات، وإعلانات جوجل باستهداف جغرافي وديموغرافي دقيق يضمن أعلى عائد على الإنفاق الإعلاني ROAS.',
        en: 'Full-funnel paid advertising across Meta, TikTok, Snapchat, and Google Ads engineered for maximum conversion and ROAS.'
      },
      deliverables: {
        ar: ['حملات إعلانية متكاملة Meta, TikTok & Google', 'ربط البيكسل وتتبع التحويلات والمبيعات', 'اختبار مستمر للإعلانات A/B Testing', 'تقارير عائد الاستثمار ROAS دورية'],
        en: ['Full-Funnel Meta, TikTok & Google Ad Campaigns', 'Pixel & Conversion API Tracking Setup', 'Continuous Creative & Audience A/B Testing', 'Transparent ROAS & Revenue Reporting']
      },
      features: {
        ar: ['إعلانات الرسائل والواتساب والمبيعات المباشرة', 'استهداف دقيق للمحافظات والمناطق والشرائح الشرائية', 'إعادة استهداف العملاء المهتمين Retargeting', 'كتابة نصوص إعلانية بيعية عالية التحويل Copywriting'],
        en: ['Direct-Response WhatsApp, Lead & Catalog Sales Ads', 'Precision Geo & Demographic Audience Targeting', 'Dynamic Multi-Stage Retargeting Funnels', 'High-Converting Direct-Response Ad Copywriting']
      }
    },
    {
      id: 2,
      slug: 'social-media',
      category: 'ads',
      icon: 'fa-solid fa-share-nodes',
      badge: 'MONTHLY MANAGEMENT',
      title: { ar: 'إدارة وتنمية صفحات السوشيال ميديا وصناعة المحتوى', en: 'Social Media Management & Content Creation' },
      desc: {
        ar: 'إدارة كاملة لحسابات شركتك أو مشروعك التجاري، تشمل إعداد خطة المحتوى الشهرية، كتابة البوستات الإعلانية، التصميم الجرافيكي، وتنشيط التفاعل والردود الاحترافية.',
        en: 'End-to-end management of your social media channels including monthly content calendars, copywriting, graphic design, and community engagement.'
      },
      deliverables: {
        ar: ['خطة محتوى شهرية متكاملة Content Calendar', 'تصاميم سوشيال ميديا حصرية ومبتكرة', 'كتابة محتوى تسويقي جذاب ومتوافق مع جمهورك', 'تقرير أداء ونمو شهري شامل'],
        en: ['Monthly Strategic Content Calendar', 'Bespoke Branded Social Media Designs', 'Engaging Arabic & English Copywriting', 'Comprehensive Monthly Growth Analytics']
      },
      features: {
        ar: ['إدارة فيسبوك، إنستجرام، تيك توك، ولينكدإن', 'تصميم القصص التفاعلية Stories والعروض الترويجية', 'جدولة النشر في أوقات الذروة لزيادة الوصول الطبيعي', 'إدارة التعليقات والرسائل والرد السريع على العملاء'],
        en: ['Full Management of Facebook, Instagram & TikTok', 'Interactive Daily Stories & Promotional Highlights', 'Peak-Hour Publishing & Organic Reach Optimization', 'Dedicated Community Moderation & Inbox Support']
      }
    },
    {
      id: 3,
      slug: 'brand-identity',
      category: 'branding',
      icon: 'fa-solid fa-palette',
      badge: 'BRAND ARCHITECTURE',
      title: { ar: 'تصميم الهوية البصرية والشعارات والعبوات', en: 'Brand Identity, Logo & Packaging Design' },
      desc: {
        ar: 'بناء علامات تجارية قوية تترك انطباعاً لا يُنسى؛ نصمم الشعارات الاحترافية، أدلة الهوية البصرية، المطبوعات الورقية، وتغليف العبوات للمنتجات والمطاعم.',
        en: 'Crafting memorable brand identities, logos, comprehensive brand guidelines, corporate stationery, and retail product packaging.'
      },
      deliverables: {
        ar: ['دليل الهوية البصرية الكامل Brand Book', 'شعار احترافي بجميع الصيغ المفتوحة Vector', 'تصميم المطبوعات الرسمية وبروفايل الشركة', 'تصميم علب وأغلفة المنتجات Packaging'],
        en: ['Comprehensive Brand Guidelines Book', 'Master Logo Suite in All Vector Formats', 'Corporate Stationery & Company Profile', 'Print-Ready Product & Restaurant Packaging']
      },
      features: {
        ar: ['دراسة السوق والمنافسين واختيار شخصية البراند', 'تحديد باليتة الألوان والخطوط الرسمية للعلامة', 'تصميم المنيوهات، الفولدرات، الكروت، واللافتات', 'نماذج عرض ثلاثية الأبعاد Mockups واقعية قبل الطباعة'],
        en: ['Market & Competitor Brand Positioning', 'Custom Color Palette & Arabic/Latin Typography', 'Menus, Brochures, Signage & Booth Graphics', 'Photorealistic 3D Packaging Mockups']
      }
    },
    {
      id: 4,
      slug: 'commercial-photography',
      category: 'production',
      icon: 'fa-solid fa-camera',
      badge: 'COMMERCIAL STUDIO',
      title: { ar: 'التصوير التجاري وتصوير المنتجات والأطعمة', en: 'Commercial, Product & Food Photography' },
      desc: {
        ar: 'جلسات تصوير فوتوغرافي وفيديو احترافية للمنتجات، الأزياء، المطاعم والكافيهات، والعيادات والمصانع بأحدث معدات الإضاءة لإبراز جودة منتجاتك وزيادة المبيعات.',
        en: 'Studio and on-location commercial photography for e-commerce products, restaurants, fashion brands, clinics, and corporate facilities.'
      },
      deliverables: {
        ar: ['ألبوم صور منتجات عالية الدقة للمتجر والسوشيال', 'صور دعائية معدلة ومصححة الألوان Retouched', 'جلسات تصوير في مقر العميل أو الاستوديو', 'لقطات فيديو قصيرة للمنتجات أثناء التصوير'],
        en: ['High-Resolution E-Commerce & Social Photo Catalog', 'Master Color-Graded & Retouched Commercial Stills', 'On-Location or Studio Lighting Setups', 'Behind-the-Scenes & Product B-Roll Clips']
      },
      features: {
        ar: ['تصوير أطباق المطاعم والكافيهات Food Styling', 'تصوير الأزياء والملابس والعطور والإكسسوارات', 'تصوير العيادات الطبية، المعارض، والمقرات الإدارية', 'معدات إضاءة استوديو متنقلة لتصوير موقعك بأعلى جودة'],
        en: ['Appetizing Culinary & Menu Food Styling', 'Fashion Lookbooks, Perfumes & Retail Products', 'Medical Clinics, Showrooms & Factory Tours', 'Mobile Studio Lighting Rig at Your Premises']
      }
    },
    {
      id: 5,
      slug: 'video-motion',
      category: 'production',
      icon: 'fa-solid fa-clapperboard',
      badge: 'VIRAL REELS & MOTION',
      title: { ar: 'إنتاج الفيديو الإعلاني والريلز والموشن جرافيك', en: 'Commercial Video, Viral Reels & Motion Graphics' },
      desc: {
        ar: 'صناعة الفيديوهات الإعلانية الخاطفة للأنظار (Reels & TikToks) وفيديوهات الموشن جرافيك التوضيحية مع كتابة السكريبت والتعليق الصوتي والمونتاج الاحترافي.',
        en: 'Producing thumb-stopping social reels, commercial promos, and 2D/3D motion graphics with scriptwriting and professional voiceover.'
      },
      deliverables: {
        ar: ['فيديوهات ريلز وتيك توك عالية التفاعل 9:16', 'فيديوهات موشن جرافيك لشرح الخدمات والتطبيقات', 'كتابة السكريبت الإعلاني والتعليق الصوتي VO', 'مونتاج احترافي ومؤثرات صوتية وبصرية جذابة'],
        en: ['High-Retention Vertical Reels & TikToks (9:16)', '2D/3D Explainer Motion Graphics Videos', 'Creative Scriptwriting & Studio Voiceover', 'Dynamic Editing, Captions & Sound Design']
      },
      features: {
        ar: ['خطافات بصرية وصوتية Hooks في أول 3 ثوانٍ', 'تصوير فيديوهات UGC وتجارب المنتجات الواقعية', 'فيديوهات تعريفية للشركات والعيادات والمصانع', 'مقاسات متعددة جاهزة للإعلانات الممولة فوراً'],
        en: ['Scroll-Stopping 3-Second Visual & Audio Hooks', 'Authentic UGC & Product Demonstration Videos', 'Corporate & Medical Documentary Promos', 'Ad-Ready Multi-Format Video Deliverables']
      }
    },
    {
      id: 6,
      slug: 'web-ecommerce',
      category: 'web',
      icon: 'fa-solid fa-laptop-code',
      badge: 'WEB & E-COMMERCE',
      title: { ar: 'تصميم وتطوير المواقع والمتاجر الإلكترونية', en: 'Website Development & E-Commerce Stores' },
      desc: {
        ar: 'بناء مواقع تعريفية للشركات ومتاجر إلكترونية سريعة وآمنة مربوطة ببوابات الدفع الإلكتروني وشركات الشحن مع تهيئة محركات البحث SEO لتصدر نتائج جوجل.',
        en: 'Developing fast, mobile-first corporate websites, high-converting landing pages, and full-featured e-commerce stores.'
      },
      deliverables: {
        ar: ['موقع أو متجر إلكتروني متجاوب مع الموبايل 100%', 'ربط بوابات الدفع (فيزا، فوري، محافظ) والشحن', 'لوحة تحكم عربية سهلة لإدارة الطلبات والمنتجات', 'تهيئة الموقع لمحركات البحث Google SEO'],
        en: ['100% Mobile-Responsive Website or Online Store', 'Payment Gateway & Shipping Carrier Integration', 'Intuitive Arabic/English Admin Dashboard', 'Technical & On-Page Google SEO Setup']
      },
      features: {
        ar: ['صفحات هبوط بيعية فائقة السرعة Landing Pages', 'حجز استضافة ودومين رسمي وإيميلات باسم شركتك', 'ربط الموقع ببيكسل فيسبوك وتيك توك وجوجل أناليتكس', 'دعم فني وتدريب كامل لفريقك على إدارة المتجر'],
        en: ['High-Converting Sales Landing Pages', 'Official Domain, SSL Security & Corporate Emails', 'Full Meta/TikTok Pixel & Google Analytics 4 Setup', 'Dedicated Technical Support & Staff Training']
      }
    }
  ];

  processSteps = [
    {
      num: '01',
      icon: 'fa-solid fa-chart-pie',
      title: { ar: 'الاستكشاف ودراسة السوق والمنافسين', en: 'Market Diagnostics & Audience Research' },
      desc: {
        ar: 'جلسات تحليل مكثفة لنشاطك التجاري، وفهم سلوك المستهلك والمنافسين في منطقتك، وتحديد القيمة البيعية الفريدة.',
        en: 'Strategic deep dives analyzing commercial goals, competitor positioning, local territory dynamics, and unique selling proposition.'
      }
    },
    {
      num: '02',
      icon: 'fa-solid fa-pen-nib',
      title: { ar: 'صناعة المحتوى الإبداعي والتصوير التجاري', en: 'Creative Strategy & Commercial Shoots' },
      desc: {
        ar: 'كتابة نصوص إعلانية محفزة، تصاميم جرافيك راقية، تصوير أطعمة ومنتجات باحترافية، وإنتاج فيديوهات ريلز وموشن.',
        en: 'High-converting copywriting, thumb-stopping graphic carousels, commercial catalog photography, and viral reels.'
      }
    },
    {
      num: '03',
      icon: 'fa-solid fa-bullhorn',
      title: { ar: 'إطلاق الحملات الممولة وإدارة السوشيال ميديا', en: 'Performance Ads & Social Growth' },
      desc: {
        ar: 'تشغيل الحملات الإعلانية على فيسبوك وتيك توك وجوجل، إدارة المنشورات والرسائل والرد السريع على العملاء باحترافية.',
        en: 'Launching conversion ad funnels across Meta, TikTok & Google, coupled with community moderation and engagement.'
      }
    },
    {
      num: '04',
      icon: 'fa-solid fa-chart-line',
      title: { ar: 'التحليل وتحسين العائد ومضاعفة المبيعات (Scale)', en: 'ROAS Optimization & Budget Scaling' },
      desc: {
        ar: 'تقارير أداء دورية شفافة، وتركيز الميزانية الإعلانية على الحملات والمنتجات الأكثر ربحية لمضاعفة الإيرادات.',
        en: 'Transparent ROI analytics, continuous conversion rate optimization, and aggressive budget scaling on winning funnels.'
      }
    }
  ];

  ngOnInit() {
    this.apiService.getServices().subscribe({
      next: (res: any) => {
        const data = res?.data || res;
        if (Array.isArray(data) && data.length) {
          this.services = data.map((s: any, i: number) => {
            const fallback = this.defaultServices[i % this.defaultServices.length];
            return {
              ...fallback,
              ...s,
              title: s.title || fallback.title,
              desc: s.desc || s.description || fallback.desc,
              features: s.features || fallback.features,
              deliverables: s.deliverables || fallback.deliverables,
              badge: s.badge || fallback.badge
            };
          });
        } else {
          this.services = [...this.defaultServices];
        }
        this.applyFilter();
      },
      error: () => {
        this.services = [...this.defaultServices];
        this.applyFilter();
      }
    });

    this.apiService.getPageContent('services').subscribe((res: any) => {
      if (res && res.data) {
        this.servicesPageData = res.data;
      }
    });
  }

  setFilter(filter: string) {
    this.selectedFilter = filter;
    this.applyFilter();
  }

  applyFilter() {
    let list = [...this.services];
    if (this.selectedFilter !== 'all') {
      list = list.filter(s => s.category === this.selectedFilter);
    }
    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.trim().toLowerCase();
      list = list.filter(s => {
        const titleAr = (s.title?.ar || s.title_ar || '').toLowerCase();
        const titleEn = (s.title?.en || s.title_en || '').toLowerCase();
        const descAr = (s.desc?.ar || s.desc_ar || '').toLowerCase();
        const descEn = (s.desc?.en || s.desc_en || '').toLowerCase();
        return titleAr.includes(q) || titleEn.includes(q) || descAr.includes(q) || descEn.includes(q);
      });
    }
    this.filteredServices = list;
  }

  getServiceTitle(s: any): string {
    if (!s) return '';
    const lang = this.translationService.currentLang();
    const title = s.title;
    if (typeof title === 'object' && title !== null) {
      return title[lang] || title[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof s.title_ar === 'string' || typeof s.title_en === 'string') {
      return (lang === 'en' ? (s.title_en || s.title_ar) : (s.title_ar || s.title_en)) || '';
    }
    return typeof title === 'string' ? title : '';
  }

  getServiceDesc(s: any): string {
    if (!s) return '';
    const lang = this.translationService.currentLang();
    const descObj = s.desc || s.description;
    if (typeof descObj === 'object' && descObj !== null) {
      return descObj[lang] || descObj[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof s.desc_ar === 'string' || typeof s.desc_en === 'string') {
      return (lang === 'en' ? (s.desc_en || s.desc_ar) : (s.desc_ar || s.desc_en)) || '';
    }
    return typeof descObj === 'string' ? descObj : '';
  }

  getServiceDeliverables(s: any): string[] {
    if (!s || !s.deliverables) return [];
    const lang = this.translationService.currentLang();
    const raw = s.deliverables;
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      return raw[lang] || raw[lang === 'ar' ? 'en' : 'ar'] || [];
    }
    if (Array.isArray(raw)) {
      return raw.map((d: any) => typeof d === 'object' ? (d[lang] || d.ar || d.en) : d);
    }
    return [];
  }

  getServiceFeatures(s: any): string[] {
    if (!s || !s.features) return [];
    const lang = this.translationService.currentLang();
    let raw = s.features;
    if (typeof raw === 'string') {
      try { raw = JSON.parse(raw); } catch { return raw.split(',').map((x: string) => x.trim()).filter(Boolean); }
    }
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      raw = raw[lang] || raw[lang === 'ar' ? 'en' : 'ar'] || [];
    }
    if (Array.isArray(raw)) {
      return raw.map((item: any) => {
        if (!item) return '';
        if (typeof item === 'object') return item[lang] || item.ar || item.en || '';
        return String(item);
      }).filter((f: string) => f && f.trim().length > 0);
    }
    return [];
  }

  getProcessTitle(p: any): string {
    const lang = this.translationService.currentLang();
    return p.title[lang] || p.title.ar;
  }

  getProcessDesc(p: any): string {
    const lang = this.translationService.currentLang();
    return p.desc[lang] || p.desc.ar;
  }

  getWhatsAppUrl(serviceTitle?: string): string {
    const content = this.translationService.siteContent();
    const phone = (content?.branding?.whatsapp || content?.contact?.whatsapp || '201022679250').replace(/[^0-9]/g, '');
    const title = serviceTitle || (this.translationService.currentLang() === 'ar' ? 'الخدمات العامة' : 'General Inquiry');
    const text = this.translationService.currentLang() === 'ar'
      ? `مرحباً وكالة ميديا جلو، أود الاستفسار عن خدمة: "${title}"`
      : `Hello Media Glow team, I would like to schedule a consultation for service: "${title}"`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  getHeroTag(): string {
    const lang = this.translationService.currentLang();
    return this.servicesPageData?.hero?.eyebrow?.[lang]
      || this.servicesPageData?.hero?.eyebrow?.ar
      || this.servicesPageData?.hero?.tag?.[lang]
      || this.servicesPageData?.hero?.tag?.ar
      || (lang === 'ar' ? 'خدمات التسويق والدعاية والإعلان' : 'MARKETING & ADVERTISING SERVICES');
  }

  getHeroHudPill(): string {
    return this.servicesPageData?.hero?.hud_pill || 'META • GOOGLE • TIKTOK';
  }

  getServicesMetrics(): { num: string; label: string }[] {
    const lang = this.translationService.currentLang();
    const m = this.servicesPageData?.metrics;
    if (Array.isArray(m) && m.length) {
      return m.map((x: any) => ({ num: x.num || '', label: x.label?.[lang] || x.label?.ar || '' }));
    }
    return [
      { num: '4.8x', label: lang === 'ar' ? 'متوسط عائد الإعلانات الممولة ROAS' : 'Average Paid Ad ROAS' },
      { num: '200+', label: lang === 'ar' ? 'علامة تجارية وشريك نجاح' : 'Partner Brands Scaled' },
      { num: '15M+', label: lang === 'ar' ? 'وصول إعلاني للجمهور المستهدف' : 'Targeted Audience Reach' },
      { num: '99.4%', label: lang === 'ar' ? 'نسبة رضا واعتماد العملاء' : 'Client Satisfaction Rate' }
    ];
  }

  getMethodologyHeader(): { eyebrow: string; title: string; sub: string } {
    const lang = this.translationService.currentLang();
    const m = this.servicesPageData?.methodology || {};
    return {
      eyebrow: m.eyebrow?.[lang] || m.eyebrow?.ar || (lang === 'ar' ? 'منهجية التسويق ونمو المبيعات' : 'MARKETING & GROWTH WORKFLOW'),
      title: m.title?.[lang] || m.title?.ar || (lang === 'ar' ? 'مسار واضح من دراسة السوق حتى مضاعفة الأرباح' : 'From Market Research to Scaled Revenue'),
      sub: m.sub?.[lang] || m.sub?.ar || (lang === 'ar' ? 'منهجية عمل شفافة تعتمد على البيانات وتضمن لك نتائج قابلة للقياس والتسليم في المواعيد المحددة.' : 'A transparent, data-driven pipeline that delivers measurable results on schedule.')
    };
  }

  getHeroTitle(): string {
    const lang = this.translationService.currentLang();
    return this.servicesPageData?.hero?.title?.[lang]
      || this.servicesPageData?.hero?.title?.ar
      || this.servicesPageData?.hero?.title?.en
      || (lang === 'ar' ? 'حلول تسويقية متكاملة تضاعف مبيعاتك' : 'Full-Funnel Marketing Solutions That Scale Revenue');
  }

  getHeroDesc(): string {
    const lang = this.translationService.currentLang();
    return this.servicesPageData?.hero?.desc?.[lang]
      || this.servicesPageData?.hero?.desc?.ar
      || this.servicesPageData?.hero?.desc?.en
      || (lang === 'ar'
         ? 'نقدّم من إيتاي البارود حلولاً متكاملة تجمع بين الإعلانات الممولة وإدارة السوشيال ميديا والهوية البصرية والتصوير وتطوير المتاجر الإلكترونية.'
         : 'End-to-end paid ads, social media, branding, photography and e-commerce solutions from Itay El Barud, Egypt.');
  }

  getServiceSlug(s: any, i: number): string {
    if (s && s.id) return s.id.toString();
    if (s && s.slug) return s.slug;
    return (i + 1).toString();
  }

  getServiceIcon(icon: string, index: number): string {
    if (!icon) {
      const fallbacks = ['fa-solid fa-bullhorn','fa-solid fa-share-nodes','fa-solid fa-palette','fa-solid fa-camera','fa-solid fa-clapperboard','fa-solid fa-laptop-code'];
      return fallbacks[index % fallbacks.length];
    }
    return icon.startsWith('fa-') ? icon : ('fa-solid ' + icon);
  }

  isImageUrl(val: string): boolean {
    if (!val) return false;
    return val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/') || val.startsWith('data:') || /\.(png|jpg|jpeg|svg|webp|gif)$/i.test(val);
  }
}
