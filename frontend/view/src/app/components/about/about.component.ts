import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css'
})
export class AboutComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  aboutContent: any = null;

  timeline: any[] = [
    {
      year: '2021',
      title: { ar: 'الانطلاق في إيتاي البارود', en: 'Foundation in Itay El Barud' },
      desc: {
        ar: 'تأسيس وكالة ميديا جلو في إيتاي البارود بمحافظة البحيرة لخدمة الأنشطة التجارية والمطاعم والمصانع المحلية.',
        en: 'Media Glow Agency was established in Itay El Barud, El Beheira, empowering regional retail, healthcare, and enterprise commerce.'
      }
    },
    {
      year: '2023',
      title: { ar: 'التوسع الإقليمي وإدارة الحملات', en: 'Regional Expansion & Paid Media' },
      desc: {
        ar: 'توسيع التغطية إلى الإسكندرية والقاهرة وطنطا وإدارة ميزانيات إعلانية بملايين الجنيهات مع مضاعفة مبيعات الشركاء.',
        en: 'Expanded across Alexandria, Cairo, and Tanta, managing seven-figure ad budgets delivering exceptional ROAS.'
      }
    },
    {
      year: '2025',
      title: { ar: 'استوديو تصوير المنتجات والمتاجر', en: 'Commercial Photography & E-Commerce' },
      desc: {
        ar: 'إطلاق استوديو تصوير الأطعمة والمنتجات، وتطوير المتاجر الإلكترونية السريعة، وخدمة عملاء السعودية والإمارات.',
        en: 'Launched dedicated commercial photo studio, turnkey e-commerce store unit, and regional client partnerships in KSA & UAE.'
      }
    },
    {
      year: '2026',
      title: { ar: 'الريادة والحلول التسويقية الشاملة', en: 'Marketing Agency Leadership' },
      desc: {
        ar: 'ترسيخ ميديا جلو كأقوى وكالة تسويق رقمي ودعاية في البحيرة والدلتا وشريك النجاح لأكثر من 200 علامة تجارية.',
        en: 'Solidified as the benchmark digital marketing & advertising agency in Egypt and the Nile Delta with 200+ partner brands.'
      }
    }
  ];

  getTimelineTitle(t: any): string {
    if (!t) return '';
    const lang = this.translationService.currentLang();
    if (t.title && typeof t.title === 'object') {
      return t.title[lang] || t.title[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (t.title_ar || t.title_en) {
      return (lang === 'en' ? (t.title_en || t.title_ar) : (t.title_ar || t.title_en)) || '';
    }
    return typeof t.title === 'string' ? t.title : '';
  }

  getTimelineDesc(t: any): string {
    if (!t) return '';
    const lang = this.translationService.currentLang();
    const d = t.description || t.desc;
    if (d && typeof d === 'object') {
      return d[lang] || d[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (t.description_ar || t.description_en) {
      return (lang === 'en' ? (t.description_en || t.description_ar) : (t.description_ar || t.description_en)) || '';
    }
    return typeof d === 'string' ? d : '';
  }

  ngOnInit() {
    this.apiService.getAbout().subscribe((res: any) => {
      if (res?.data) {
        this.aboutContent = res.data.content || res.data;
        if (res.data.timeline && res.data.timeline.length) {
          this.timeline = res.data.timeline;
        }
      }
    });
  }

  getAboutData(): any {
    return this.translationService.siteContent()?.about || this.aboutContent || {};
  }

  getHeroHudPill(): string {
    return this.getAboutData()?.hero?.hud_pill || 'ITAY EL BARUD • BEHEIRA • EGYPT';
  }

  getAboutMetrics(): { num: string; label: string }[] {
    const lang = this.translationService.currentLang();
    const m = this.getAboutData()?.metrics;
    if (Array.isArray(m) && m.length) {
      return m.map((x: any) => ({
        num: x.num || '',
        label: x.label?.[lang] || x.label?.ar || ''
      }));
    }
    return [
      { num: '8+', label: lang === 'ar' ? 'سنوات من الخبرة في السوق المصري' : 'Years of Excellence' },
      { num: '200+', label: lang === 'ar' ? 'حملة تسويقية ناجحة' : 'Winning Campaigns' },
      { num: '15+', label: lang === 'ar' ? 'جوائز وتكريمات إقليمية' : 'Industry Accolades' },
      { num: '100%', label: lang === 'ar' ? 'متوسط عائد الإعلانات ROAS' : 'Average Ad ROAS' }
    ];
  }

  getManifesto(): any {
    const lang = this.translationService.currentLang();
    const man = this.getAboutData()?.manifesto || {};
    const defaultChips = [
      { icon: 'fa-solid fa-bullhorn', label: lang === 'ar' ? 'إعلانات ممولة عالية العائد (ROAS)' : 'High-ROAS Paid Ads' },
      { icon: 'fa-solid fa-share-nodes', label: lang === 'ar' ? 'إدارة ونمو السوشيال ميديا' : 'Social Media Growth' },
      { icon: 'fa-solid fa-cart-shopping', label: lang === 'ar' ? 'متاجر وتصوير منتجات احترافي' : 'E-Commerce & Product Shoots' }
    ];
    return {
      image: man.image || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85',
      hud_label: man.hud_label || 'MEDIA GLOW AGENCY • ITAY EL BARUD HQ',
      eyebrow: man.eyebrow?.[lang] || man.eyebrow?.ar || (lang === 'ar' ? 'منهجية ورؤية الوكالة' : 'THE AGENCY ETHOS'),
      title: man.title?.[lang] || man.title?.ar || (lang === 'ar'
        ? 'التسويق الرقمي ليس مجرد بوستات وإعلانات عابرة، بل هو منظومة نمو تضاعف المبيعات وتبني علامات تجارية رائدة'
        : 'Digital Marketing is Not Just Ephemeral Posts; It is a Complete Growth Engine for Revenue and Authority'),
      desc: man.desc?.[lang] || man.desc?.ar || (lang === 'ar'
        ? 'تأسست وكالة ميديا جلو في قلب مدينة إيتاي البارود بمحافظة البحيرة لتكون الشريك الاستراتيجي لرواد الأعمال وأصحاب المشروعات الطموحة في الدلتا وجميع محافظات مصر والخليج العربي. نحن لا نقدم خدمات روتينية، بل نصمم استراتيجيات تسويق موجهة نحو النتائج المادية، تجمع بين التحليل الدقيق لسلوك المستهلك، الإعلانات الممولة عالية العائد، والتصاميم الراقية.'
        : 'Media Glow was founded in Itay El Barud, El Beheira Governorate, Egypt, to be the benchmark strategic marketing partner for visionary enterprises across the Nile Delta, Egypt, and the Gulf.'),
      chips: Array.isArray(man.chips) && man.chips.length
        ? man.chips.map((c: any) => ({ icon: c.icon || 'fa-solid fa-check', label: c.label?.[lang] || c.label?.ar || '' }))
        : defaultChips
    };
  }

  getPrinciplesHeader(): any {
    const lang = this.translationService.currentLang();
    const h = this.getAboutData()?.principles_header || {};
    return {
      eyebrow: h.eyebrow?.[lang] || h.eyebrow?.ar || (lang === 'ar' ? 'مبادئنا الراسخة' : 'OUR CORE PILLARS'),
      title: h.title?.[lang] || h.title?.ar || (lang === 'ar' ? 'مبادئ ثابتة تحكم كل حملة ننفذها' : 'Principles That Govern Every Campaign'),
      sub: h.sub?.[lang] || h.sub?.ar || (lang === 'ar' ? 'التزام لا يقبل المساومة بالتميز الفني، الشفافية التامة، وتحقيق أعلى عائد ملموس لشركائنا.' : 'An uncompromising commitment to artistic mastery, total transparency, and measurable enterprise ROI.')
    };
  }

  getTimelineHeader(): any {
    const lang = this.translationService.currentLang();
    const h = this.getAboutData()?.timeline_header || {};
    return {
      eyebrow: h.eyebrow?.[lang] || h.eyebrow?.ar || (lang === 'ar' ? 'محطات الرحلة' : 'OUR MILESTONES'),
      title: h.title?.[lang] || h.title?.ar || (lang === 'ar' ? 'رحلة نمو وتوسع استراتيجي مستمر' : 'A Continuous Trajectory of Strategic Expansion')
    };
  }

  getTeamHeader(): any {
    const lang = this.translationService.currentLang();
    const h = this.getAboutData()?.team_header || {};
    return {
      eyebrow: h.eyebrow?.[lang] || h.eyebrow?.ar || (lang === 'ar' ? 'القيادة الإبداعية' : 'EXECUTIVE LEADERSHIP'),
      title: h.title?.[lang] || h.title?.ar || (lang === 'ar' ? 'فريق خبراء التسويق والإبداع' : 'Visionary Directors & Strategists Behind The Studio'),
      sub: h.sub?.[lang] || h.sub?.ar || (lang === 'ar' ? 'نخبة من استراتيجيي التسويق والمصممين والمصورين ومديري الإعلانات الملتزمين بصناعة الفارق التاريخي لعلامتك.' : 'World-class directors, cinematographers, and growth partners dedicated to scaling your brand authority.')
    };
  }

  getHeroEyebrow(): string {
    const d = this.getAboutData();
    const lang = this.translationService.currentLang();
    return d?.hero?.eyebrow?.[lang] || d?.hero?.eyebrow?.ar || d?.hero?.eyebrow?.en || this.translationService.translate('nav.about');
  }

  getHeroTitle1(): string {
    const d = this.getAboutData();
    const lang = this.translationService.currentLang();
    return d?.hero?.title1?.[lang] || d?.hero?.title1?.ar || d?.hero?.title1?.en || (lang === 'ar' ? 'نبني علامات تجارية' : 'We Build Brands');
  }

  getHeroTitle2(): string {
    const d = this.getAboutData();
    const lang = this.translationService.currentLang();
    return d?.hero?.title2?.[lang] || d?.hero?.title2?.ar || d?.hero?.title2?.en || (lang === 'ar' ? 'تترك أثراً حقيقياً' : 'That Make An Impact');
  }

  getHeroSub(): string {
    const d = this.getAboutData();
    const lang = this.translationService.currentLang();
    return d?.hero?.sub?.[lang] || d?.hero?.sub?.ar || d?.hero?.sub?.en || (lang === 'ar'
       ? 'وكالة تسويق رقمي ودعاية وإعلان متكاملة في إيتاي البارود بمحافظة البحيرة، نجمع بين الفكر الاستراتيجي، الهوية البصرية الجذابة، وإدارة الحملات الممولة عالية العائد لنمو نشاطك التجاري.'
       : 'Media Glow is a premier full-service marketing & advertising agency headquartered in Itay El Barud, Beheira, Egypt.');
  }

  getPrinciples(): any[] {
    const d = this.getAboutData();
    if (d?.principles && Array.isArray(d.principles) && d.principles.length > 0) {
      return d.principles;
    }
    return [
      { num: '01', title: { ar: 'الوضوح التام', en: 'Total Clarity' }, desc: { ar: 'لا تعقيد ولا مصطلحات مبهمة — بنشاركك كل خطوة وخطة عمل بوضوح وشفافية.', en: 'No jargon or guesswork — we share every milestone.' } },
      { num: '02', title: { ar: 'التركيز على العائد', en: 'ROI Driven' }, desc: { ar: 'هدفنا مش مجرد أرقام وإعجابات، هدفنا زيادة مبيعاتك ونمو علامتك في السوق.', en: 'Our goal is tangible customer growth and bottom-line revenue.' } },
      { num: '03', title: { ar: 'حرفية التفاصيل', en: 'Craft in Detail' }, desc: { ar: 'من الخطوط والألوان حتى سرعة تحميل الكود، كل تفصيلة معمولة بعناية.', en: 'From typography and palette to speed and architecture.' } }
    ];
  }

  getPrincipleTitle(p: any): string {
    const lang = this.translationService.currentLang();
    if (p.title && typeof p.title === 'object') {
      return p.title[lang] || p.title.ar || p.title.en || '';
    }
    return p.title || '';
  }

  getPrincipleDesc(p: any): string {
    const lang = this.translationService.currentLang();
    if (p.desc && typeof p.desc === 'object') {
      return p.desc[lang] || p.desc.ar || p.desc.en || '';
    }
    return p.desc || '';
  }

  getPrincipleIcon(p: any, index: number): string {
    if (p?.icon) return p.icon;
    const icons = [
      'fa-solid fa-eye',
      'fa-solid fa-gem',
      'fa-solid fa-wand-magic-sparkles',
      'fa-solid fa-rocket'
    ];
    return icons[index % icons.length];
  }

  getTimelineIcon(t: any, index: number): string {
    if (t?.icon) return t.icon;
    const icons = [
      'fa-solid fa-rocket',
      'fa-solid fa-laptop-code',
      'fa-solid fa-earth-americas',
      'fa-solid fa-crown'
    ];
    return icons[index % icons.length];
  }

  // --- Team Leadership Section ---
  getTeamMembers(): any[] {
    const fromSite = this.translationService.siteContent()?.team?.items;
    if (Array.isArray(fromSite) && fromSite.length > 0) {
      return fromSite;
    }
    return [
      {
        name_ar: 'م. أحمد الشريف',
        name_en: 'Ahmed El-Sherif',
        role_ar: 'المدير الإبداعي ومؤسس الوكالة',
        role_en: 'Creative Director & Founder',
        spec_ar: 'استراتيجيات العلامات التجارية وإدارة الحملات',
        spec_en: 'Brand Strategy & Campaign Architecture',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
      },
      {
        name_ar: 'د. ليلى فهمي',
        name_en: 'Dr. Layla Fahmy',
        role_ar: 'رئيسة استراتيجيات النمو والتسويق الرقمي',
        role_en: 'Head of Growth & Performance Marketing',
        spec_ar: 'تحليل البيانات وإعلانات Meta & Google',
        spec_en: 'Data Analytics & Paid Acquisition',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
      },
      {
        name_ar: 'كريم ممدوح',
        name_en: 'Karim Mamdouh',
        role_ar: 'مدير تصوير المنتجات والإنتاج المرئي',
        role_en: 'Head of Commercial Photography & Video',
        spec_ar: 'تصوير الأطعمة، المنتجات، وفيديوهات الريلز',
        spec_en: 'Commercial Food, Product & Reels Production',
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80'
      }
    ];
  }

  getTeamMemberName(m: any): string {
    if (!m) return '';
    const lang = this.translationService.currentLang();
    if (m.name && typeof m.name === 'object') {
      return m.name[lang] || m.name.ar || m.name.en || '';
    }
    if (lang === 'en') {
      return m.name_en || m.name_ar || m.name || '';
    }
    return m.name_ar || m.name_en || m.name || '';
  }

  getTeamMemberRole(m: any): string {
    if (!m) return '';
    const lang = this.translationService.currentLang();
    if (m.role && typeof m.role === 'object') {
      return m.role[lang] || m.role.ar || m.role.en || '';
    }
    if (lang === 'en') {
      return m.role_en || m.role_ar || m.role || '';
    }
    return m.role_ar || m.role_en || m.role || '';
  }
}
