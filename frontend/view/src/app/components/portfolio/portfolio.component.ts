import { Component, OnInit, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TranslatePipe],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  
  projects: any[] = [];
  filteredProjects: any[] = [];
  categories: any[] = [];
  selectedCategory: any = 'all';
  searchQuery: string = '';
  viewMode: 'grid' | 'showcase' = 'grid';
  sortBy: 'featured' | 'newest' | 'client' = 'featured';
  
  // Spotlight Flagship Project
  spotlightProject: any = null;
  
  // Quick Preview Lightbox Modal
  previewProject: any = null;
  
  loading = true;
  portfolioPageData: any = {};

  // Master production fallbacks (Marketing Agency & Performance Grade)
  private readonly fallbackProjects: any[] = [
    {
      id: 1,
      title: { ar: 'حملة إطلاق وتوسيع مبيعات — سلسلة مطاعم قِرمز', en: 'Grand Launch & Foot-Traffic Campaign — Qirmiz Restaurants' },
      description: {
        ar: 'خطة تسويق رقمي متكاملة تضمنت جلسات تصوير احترافي للأطباق، إدارة صفحات السوشيال ميديا، وإطلاق حملات إعلانات ممولة جغرافية دقيقة زادت المبيعات والإقبال بنسبة 340%.',
        en: 'Full-funnel digital campaign including professional culinary food styling and photography, viral social reels, and geo-targeted conversion ads generating 340% sales growth.'
      },
      client: 'سلسلة مطاعم وكافيهات قِرمز — البحيرة والإسكندرية',
      timeline: '3 أشهر (3 Months)',
      category: { id: 2, name_ar: 'إدارة وتنمية صفحات السوشيال ميديا', name_en: 'Social Media Management & Growth', slug: 'social-media-management' },
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85',
      main_image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85',
      color: '#2dd4bf',
      emoji: '',
      tags: ['إدارة سوشيال ميديا', 'تصوير أطعمة ومطاعم', 'إعلانات ممولة جغرافية', 'زيادة المبيعات'],
      award: '+340% Sales & Footfall Surge',
      results: 'تحقيق أكثر من 2.4 مليون مشاهدة محلية وزيادة الإيرادات بنسبة 340% وتحقيق امتلاء كامل للصالات في أول أسبوعين.',
      deliverables: ['جلسات تصوير فوتوغرافي وفيديو لجميع أطباق المنيو', 'إنتاج 24 فيديو ريلز وتيك توك شهرياً مع تعليق صوتي محترف', 'إدارة ميزانية إعلانية ممولة تجاوزت 150 ألف جنيه بأعلى عائد استثماري'],
      testimonial: {
        name: 'أ. حسام البنا',
        role: 'المدير التنفيذي — مطاعم قِرمز',
        text: 'فريق ميديا جلو نقل مطاعمنا لمستوى تاني تماماً. تصوير الأكل كان يفتح النفس والإعلانات ملأت الصالات والديليفري من أول يوم.'
      }
    },
    {
      id: 2,
      title: { ar: 'حملة توليد حجوزات طبية مستهدفة — مجمع عيادات النور التخصصية', en: 'Medical Patient Acquisition & Lead Generation — Al Noor Clinics' },
      description: {
        ar: 'استراتيجية تسويق طبي دقيقة تستهدف المرضى في محافظة البحيرة والدلتا لحجز المواعيد في أقسام الأسنان والجلدية والعيون مع ربط نظام الرد الفوري على واتساب.',
        en: 'Precision healthcare lead generation funnel for multi-specialty medical clinics, capturing verified patient appointments through Meta & Google Search ads.'
      },
      client: 'مجمع عيادات النور التخصصي — دمنهور وإيتاي البارود',
      timeline: 'مستمر (Ongoing)',
      category: { id: 1, name_ar: 'الإعلانات الممولة والتسويق الرقمي', name_en: 'Paid Ads & Performance Marketing', slug: 'paid-ads-marketing' },
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=85',
      main_image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=85',
      color: '#0ea5e9',
      emoji: '',
      tags: ['تسويق طبي', 'إعلانات جوجل وسيرش', 'توليد ليدز وحجوزات', 'إعلانات واتساب'],
      award: '1,850+ Monthly Patient Bookings',
      results: 'خفض تكلفة الحجز بنسبة 52% وتحقيق أكثر من 1,850 حجز مؤكد شهرياً في مختلف الأقسام.',
      deliverables: ['إعلانات Google Search للكلمات المفتاحية الطبية', 'حملات Meta Lead Ads مخصصة للأسنان والتجميل', 'ربط وتدريب موظفي الاستقبال على نظام CRM وتأكيد المواعيد'],
      testimonial: {
        name: 'د. محمود الفقي',
        role: 'المشرف العام — عيادات النور',
        text: 'إتقان استثنائي في التسويق الطبي. نظام الإعلانات وحجوزات الواتساب جعل العيادات تعمل بطاقتها القصوى.'
      }
    },
    {
      id: 3,
      title: { ar: 'بناء متجر إلكتروني وحملات مبيعات — كازا للأثاث والديكور المنزلي', en: 'E-Commerce Store & Sales Funnel — Casa Furniture & Decor' },
      description: {
        ar: 'تصميم وتطوير متجر إلكتروني سريع مع تصوير احترافي لكتالوج الأثاث، وإطلاق حملات تسويقية حققت مبيعات تجاوزت 1.8 مليون جنيه في أول 90 يوماً.',
        en: 'Engineered a high-speed e-commerce platform integrated with local payment & shipping, paired with catalog photography and targeted conversion ads.'
      },
      client: 'شركة كازا للأثاث الراقي — مصر',
      timeline: '6 أسابيع (6 Weeks)',
      category: { id: 6, name_ar: 'تصميم وتطوير المتاجر والمواقع الإلكترونية', name_en: 'Websites & E-Commerce Stores', slug: 'websites-ecommerce' },
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
      main_image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
      color: '#f59e0b',
      emoji: '',
      tags: ['متاجر إلكترونية', 'تصوير أثاث وديكور', 'حملات تحويل مبيعات', 'ربط دفع وشحن'],
      award: '1.8M EGP In 90 Days',
      results: 'تحقيق 1.8 مليون جنيه مبيعات عبر المتجر في أول ربع سنوي مع فتح أسواق جديدة في القاهرة والإسكندرية وطنطا.',
      deliverables: ['متجر إلكتروني متكامل مبني بنظام سريع وتصميم عصري', 'جلسات تصوير لـ 60 موديل وغرفة أثاث داخل الاستوديو والمعرض', 'حملات إعلانات Meta و Google Shopping بحساب عائد الإعلانات ROAS'],
      testimonial: {
        name: 'م. علاء الشرقاوي',
        role: 'مؤسس براند كازا للأثاث',
        text: 'ميديا جلو نقلوا نشاطنا من مجرد معرض محلي إلى براند يبيع أونلاين في كل محافظات مصر بكل سهولة وسرعة.'
      }
    },
    {
      id: 4,
      title: { ar: 'إعادة بناء الهوية المؤسسية الكاملة — شركة الدلتا للتوريدات الصناعية والتجارة', en: 'Corporate Rebranding & Profile — Delta Industrial Supplies' },
      description: {
        ar: 'تصميم هوية بصرية كاملة وشعار أيقوني جديد يعكس ثقل الشركة في السوق، مع تصميم البروفايل التعريفي الرسمي والموقع الإلكتروني والمطبوعات الفاخرة.',
        en: 'Full corporate rebranding including logo design, formal company profile, corporate website, and executive stationery for an industrial leader.'
      },
      client: 'شركة الدلتا للتوريدات الصناعية — مصر',
      timeline: '4 أسابيع (4 Weeks)',
      category: { id: 3, name_ar: 'الهوية البصرية والعلامات التجارية', name_en: 'Branding & Visual Identity', slug: 'branding-identity' },
      image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=85',
      main_image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=85',
      color: '#10b981',
      emoji: '',
      tags: ['تصميم شعار وهوية', 'بروفايل شركات رسمي', 'مطبوعات فاخرة', 'موقع تعريفي'],
      award: 'Rebranding for Industrial Procurement',
      results: 'فوز الشركة بثلاث مناقصات وتوريدات كبرى بعد تقديم الملف التعريفي والهوية المجددة.',
      deliverables: ['تصميم الشعار والعلامة التجارية ودليل الهوية البصرية كاملاً', 'بروفايل تعريفي شامل للشركة عالي الجودة للطباعة والعرض الرقمي', 'أوراق ومطبوعات رسمية، أختام، كروت شخصية وزي موحد'],
      testimonial: {
        name: 'الحاج سعيد عبد العليم',
        role: 'رئيس مجلس الإدارة — شركة الدلتا',
        text: 'الهوية والبروفايل أحدثوا فارقاً هائلاً في نظرة الهيئات والمصانع إلينا. احترافية عالية وذوق رفيع نفتخر به.'
      }
    },
    {
      id: 5,
      title: { ar: 'تصوير كتالوج وحملة إطلاق موسم الشتاء — رويال فاشون للملابس والأزياء', en: 'Winter Collection Commercial Photography & Launch — Royal Fashion' },
      description: {
        ar: 'جلسات تصوير موديلز داخل الاستوديو وخارجه لـ 45 قطعة ملابس شتوية، وإنتاج ريلز تريندي حقق انتشاراً واسعاً على انستجرام وتيك توك.',
        en: 'Full studio & on-location fashion editorial photoshoot for winter apparel line, coupled with viral reels campaign boosting seasonal pre-orders.'
      },
      client: 'براند رويال فاشون — طنطا ودمنهور والقاهرة',
      timeline: 'أسبوعان (2 Weeks)',
      category: { id: 4, name_ar: 'تصوير المنتجات والأطعمة والأزياء', name_en: 'Commercial & Product Photography', slug: 'commercial-photography' },
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
      main_image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
      color: '#ec4899',
      emoji: '',
      tags: ['تصوير أزياء وموديلز', 'جلسات تصوير استوديو', 'ريلز انستجرام', 'مبيعات الكولكشن'],
      award: '3,200 Garments Sold in 12 Days',
      results: 'نفاد الدفعة الأولى من الكولكشن (أكثر من 3,200 قطعة) خلال أول 12 يوماً من إطلاق الحملة.',
      deliverables: ['أكثر من 250 صورة فوتوغرافية معالجة بأعلى دقة للكتالوج والموقع', '18 فيديو ريلز وتيك توك موسيقي لعرض تفاصيل القطع واللبس', 'إعلانات ممولة على انستجرام وفيسبوك وتيك توك'],
      testimonial: {
        name: 'أ. نيرة الشريف',
        role: 'المدير الإبداعي — رويال فاشون',
        text: 'الصور والفيديوهات أظهرت خامة وتفاصيل الملابس بشكل خيالي. التفاعل على البوستات والريلز كان أضعاف أي موسم سابق.'
      }
    },
    {
      id: 6,
      title: { ar: 'فيديو موشن جرافيك ترويجي وحملة تثبيت تطبيق — تطبيق وصّلها للخدمات اللوجستية', en: 'Animated Explainer & App Install Campaign — Wasalha Logistics App' },
      description: {
        ar: 'كتابة سيناريو إبداعي وإنتاج فيديو موشن جرافيك 2D لشرح آلية عمل تطبيق التوصيل، مع حملات إعلانية قادت إلى 50,000+ تحميل في محافظات الدلتا.',
        en: 'Scriptwriting, 2D kinetic animation, voiceover, and performance ad funnels delivering 50,000+ app installs across Delta region.'
      },
      client: 'شركة وصّلها لتقنية المعلومات — مصر',
      timeline: '3 أسابيع (3 Weeks)',
      category: { id: 5, name_ar: 'إنتاج الفيديو الإعلاني والموشن جرافيك', name_en: 'Commercial Videos & Motion Graphics', slug: 'commercial-video-motion' },
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=85',
      main_image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=85',
      color: '#8b5cf6',
      emoji: '',
      tags: ['موشن جرافيك 2D', 'إعلانات تثبيت تطبيقات', 'تعليق صوتي فويس أوفر', 'تسويق رقمي'],
      award: '50k+ App Installs Under 2.5 EGP',
      results: 'تجاوز 50,000 عملية تثبيت للتطبيق، وتخفيض تكلفة التحميل إلى أقل من 2.5 جنيه للمستخدم النشط.',
      deliverables: ['فيديو موشن جرافيك 60 ثانية متكامل (رسم، تحريك، مؤثرات)', 'نسخ مختصرة 15 ثانية و 30 ثانية للإعلانات', 'تسجيل فويس أوفر احترافي بأصوات إذاعية معتمدة']
    }
  ];

  ngOnInit() {
    this.apiService.getPageContent('portfolio').subscribe((res: any) => {
      if (res && res.data) {
        this.portfolioPageData = res.data;
      }
    });

    this.apiService.getProjects().subscribe({
      next: (res) => {
        const rawData = res?.data || res;
        const validData = Array.isArray(rawData) && rawData.length ? rawData : this.fallbackProjects;
        
        // Merge fallback richness if backend has minimal records
        this.projects = validData.map((item: any, idx: number) => {
          const matchFallback = this.fallbackProjects.find(f => f.id === item.id) || this.fallbackProjects[idx % this.fallbackProjects.length];
          return {
            ...matchFallback,
            ...item,
            image: item.image || item.main_image || matchFallback.image,
            main_image: item.main_image || item.image || matchFallback.main_image,
            client: item.client || matchFallback.client,
            timeline: item.timeline || matchFallback.timeline,
            tags: (item.tags && item.tags.length) ? item.tags : matchFallback.tags,
            award: item.award || matchFallback.award,
            category: item.category || matchFallback.category,
            deliverables: (item.deliverables && item.deliverables.length) ? item.deliverables : matchFallback.deliverables,
            results: item.results || matchFallback.results,
            testimonial: item.testimonial || matchFallback.testimonial
          };
        });

        this.spotlightProject = this.projects[0] || this.fallbackProjects[0];
        this.buildCategories();
        this.applyFilterAndSort();
        this.loading = false;
      },
      error: () => {
        this.projects = [...this.fallbackProjects];
        this.spotlightProject = this.projects[0];
        this.buildCategories();
        this.applyFilterAndSort();
        this.loading = false;
      }
    });
  }

  private buildCategories() {
    const catsMap = new Map<any, any>();
    this.projects.forEach(p => {
      if (p.category && (p.category.id || p.category.name || p.category.name_ar)) {
        const key = p.category.id || p.category.name || p.category.name_ar;
        catsMap.set(key, p.category);
      }
    });
    this.categories = Array.from(catsMap.values());
  }

  filterCategory(catId: any) {
    this.selectedCategory = catId;
    this.applyFilterAndSort();
  }

  onSearchChange() {
    this.applyFilterAndSort();
  }

  setSortBy(sort: 'featured' | 'newest' | 'client') {
    this.sortBy = sort;
    this.applyFilterAndSort();
  }

  setViewMode(mode: 'grid' | 'showcase') {
    this.viewMode = mode;
  }

  applyFilterAndSort() {
    let list = [...this.projects];

    // Category filter
    if (this.selectedCategory !== 'all') {
      list = list.filter(p => 
        p.category_id === this.selectedCategory || 
        p.category?.id === this.selectedCategory || 
        p.category?.slug === this.selectedCategory || 
        p.category?.name === this.selectedCategory ||
        p.category?.name_ar === this.selectedCategory ||
        p.category?.name_en === this.selectedCategory
      );
    }

    // Search query filter
    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.trim().toLowerCase();
      list = list.filter(p => {
        const titleAr = (p.title?.ar || p.title_ar || '').toLowerCase();
        const titleEn = (p.title?.en || p.title_en || (typeof p.title === 'string' ? p.title : '')).toLowerCase();
        const client = (p.client || '').toLowerCase();
        const catName = this.getCategoryName(p.category).toLowerCase();
        const desc = (this.getProjectDesc(p) || '').toLowerCase();
        return titleAr.includes(q) || titleEn.includes(q) || client.includes(q) || catName.includes(q) || desc.includes(q);
      });
    }

    // Sorting
    if (this.sortBy === 'newest') {
      list.sort((a, b) => (b.id || 0) - (a.id || 0));
    } else if (this.sortBy === 'client') {
      list.sort((a, b) => (a.client || '').localeCompare(b.client || ''));
    }

    this.filteredProjects = list;
  }

  getCategoryCount(catId: any): number {
    if (catId === 'all') return this.projects.length;
    return this.projects.filter(p => 
      p.category_id === catId || 
      p.category?.id === catId || 
      p.category?.slug === catId || 
      p.category?.name === catId ||
      p.category?.name_ar === catId ||
      p.category?.name_en === catId
    ).length;
  }

  openQuickPreview(p: any, event?: Event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.previewProject = p;
    document.body.style.overflow = 'hidden';
  }

  closeQuickPreview() {
    this.previewProject = null;
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.previewProject) {
      this.closeQuickPreview();
    }
  }

  getProjectTitle(p: any): string {
    if (!p) return '';
    const lang = this.translationService.currentLang();
    if (typeof p.title === 'object' && p.title !== null) {
      return p.title[lang] || p.title[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof p.title_ar === 'string' || typeof p.title_en === 'string') {
      return (lang === 'en' ? (p.title_en || p.title_ar) : (p.title_ar || p.title_en)) || '';
    }
    return typeof p.title === 'string' ? p.title : '';
  }

  getProjectDesc(p: any): string {
    if (!p) return '';
    const lang = this.translationService.currentLang();
    const desc = p.description || p.desc;
    if (typeof desc === 'object' && desc !== null) {
      return desc[lang] || desc[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof p.description_ar === 'string' || typeof p.description_en === 'string') {
      return (lang === 'en' ? (p.description_en || p.description_ar) : (p.description_ar || p.description_en)) || '';
    }
    return typeof desc === 'string' ? desc : '';
  }

  getCategoryName(cat: any): string {
    if (!cat) return '';
    const lang = this.translationService.currentLang();
    if (typeof cat === 'string') return cat;
    if (typeof cat.name === 'object' && cat.name !== null) {
      return cat.name[lang] || cat.name[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (lang === 'en') {
      return cat.name_en || cat.name || cat.name_ar || '';
    }
    return cat.name_ar || cat.name || cat.name_en || '';
  }

  getProjectClient(p: any): string {
    return p?.client || (this.translationService.currentLang() === 'ar' ? 'علامة تجارية رائدة' : 'Enterprise Partner');
  }

  getProjectTimeline(p: any): string {
    return p?.timeline || (this.translationService.currentLang() === 'ar' ? '4 أسابيع' : '4 Weeks');
  }

  getProjectTags(p: any): string[] {
    if (!p) return [];
    if (Array.isArray(p.tags)) {
      return p.tags.slice(0, 4);
    }
    return ['Cinema 8K', 'Master Sound', 'VFX Color'];
  }

  getProjectAward(p: any): string {
    return p?.award || (this.translationService.currentLang() === 'ar' ? 'إنتاج معتمد دولياً' : 'Certified International Spec');
  }

  getProjectDeliverables(p: any): string[] {
    if (!p || !p.deliverables) return [];
    if (Array.isArray(p.deliverables)) {
      return p.deliverables.map((d: any) => {
        if (typeof d === 'string') return d;
        if (typeof d === 'object') {
          const lang = this.translationService.currentLang();
          return d[lang] || d.ar || d.en || '';
        }
        return '';
      }).filter((s: string) => !!s);
    }
    return [];
  }

  getWhatsAppProjectUrl(p: any): string {
    const content = this.translationService.siteContent();
    const phone = (content?.branding?.whatsapp || content?.contact?.whatsapp || '201022679250').replace(/[^0-9]/g, '');
    const title = this.getProjectTitle(p);
    const text = this.translationService.currentLang() === 'ar'
      ? `مرحباً فريق ميديا جلو، أود الاستفسار ومناقشة خطة تسويقية لمشروعي مماثلة لـ: "${title}"`
      : `Hello Media Glow team, I would like to inquire about scaling a marketing campaign similar to: "${title}"`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  getHeroTag(): string {
    const lang = this.translationService.currentLang();
    return this.portfolioPageData?.hero?.eyebrow?.[lang]
      || this.portfolioPageData?.hero?.eyebrow?.ar
      || this.portfolioPageData?.hero?.tag?.[lang]
      || this.portfolioPageData?.hero?.tag?.ar
      || (lang === 'ar' ? 'سجل الإنجازات وقصص النجاح' : 'PROVEN CASE STUDIES & RESULTS');
  }

  getHeroHudPill(): string {
    return this.portfolioPageData?.hero?.hud_pill || 'GROWTH & PERFORMANCE';
  }

  getPortfolioMetrics(): { num: string; label: string }[] {
    const lang = this.translationService.currentLang();
    const m = this.portfolioPageData?.metrics;
    if (Array.isArray(m) && m.length) {
      return m.map((x: any) => ({ num: x.num || '', label: x.label?.[lang] || x.label?.ar || '' }));
    }
    return [
      { num: '450+', label: lang === 'ar' ? 'حملات تسويقية ناجحة' : 'Successful Campaigns' },
      { num: '4.8x', label: lang === 'ar' ? 'متوسط عائد الإعلانات (ROAS)' : 'Average Ad ROAS' },
      { num: '99.4%', label: lang === 'ar' ? 'نسبة اعتماد ورضا الشركاء' : 'Client Satisfaction' },
      { num: '15+', label: lang === 'ar' ? 'جوائز وإشادات إقليمية' : 'Awards & Recognitions' }
    ];
  }

  getHeroTitle(): string {
    const lang = this.translationService.currentLang();
    return this.portfolioPageData?.hero?.title?.[lang]
      || this.portfolioPageData?.hero?.title?.ar
      || this.portfolioPageData?.hero?.title?.en
      || (lang === 'ar' ? 'أعمال تسويقية حقيقية حققت أرقاماً استثنائية لشركائنا' : 'Real-World Campaigns Delivering Monumental Growth');
  }

  getHeroDesc(): string {
    const lang = this.translationService.currentLang();
    return this.portfolioPageData?.hero?.desc?.[lang]
      || this.portfolioPageData?.hero?.desc?.ar
      || this.portfolioPageData?.hero?.desc?.en
      || (lang === 'ar' 
         ? 'استعرض نماذج من حملاتنا الإعلانية، وتصاميم الهويات البصرية، والمتاجر الإلكترونية، وجلسات تصوير المنتجات التي قادت عملاءنا في مصر والخليج للريادة ومضاعفة المبيعات.'
         : 'Explore selected performance ad campaigns, brand architectures, e-commerce deployments, and commercial photography driving real business milestones.');
  }
}
