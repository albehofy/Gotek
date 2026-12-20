import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.css'
})
export class ProjectDetailsComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  route = inject(ActivatedRoute);

  project: any = null;
  activeImage: string = '';
  loading = true;
  allProjects: any[] = [];
  nextProject: any = null;

  fallbackProject = {
    id: 1,
    title: {
      ar: 'حملة إطلاق وتوسيع مبيعات — سلسلة مطاعم قِرمز',
      en: 'Grand Launch & Foot-Traffic Campaign — Qirmiz Restaurants'
    },
    description: {
      ar: 'خطة تسويق رقمي متكاملة تضمنت جلسات تصوير احترافي للأطباق، إدارة صفحات السوشيال ميديا، وإطلاق حملات إعلانات ممولة جغرافية دقيقة زادت المبيعات والإقبال بنسبة 340%.',
      en: 'Full-funnel digital campaign including professional culinary food styling and photography, viral social reels, and geo-targeted conversion ads generating 340% sales growth.'
    },
    main_image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85',
    category: {
      name: { ar: 'إدارة وتنمية صفحات السوشيال ميديا', en: 'Social Media Management & Growth' }
    },
    client: 'سلسلة مطاعم وكافيهات قِرمز — البحيرة والإسكندرية',
    timeline: '3 أشهر (3 Months)',
    tags: ['إدارة سوشيال ميديا', 'تصوير أطعمة ومطاعم', 'إعلانات ممولة جغرافية', 'زيادة المبيعات'],
    challenge: {
      ar: 'افتتاح فروع جديدة في ظل منافسة شرسة واحتياج لجذب آلاف الزبائن في النطاق الجغرافي المستهدف.',
      en: 'Opening new regional dining branches in a dense competitive landscape requiring high local footfall from day one.'
    },
    solution: {
      ar: 'صناعة محتوى فيديو سريع وجذاب (ريلز وتيك توك) يركز على جودة الأطباق وعروض الافتتاح مع إعلانات رسائل تفاعلية وتحديد دقيق للمنطقة المحيطة.',
      en: 'Produced high-tempo viral reels and behind-the-scenes chef cuts combined with laser-focused radius ad targeting and interactive Messenger promotions.'
    },
    results: {
      ar: 'تحقيق أكثر من 2.4 مليون مشاهدة محلية وزيادة الإيرادات بنسبة 340% وتحقيق امتلاء كامل للصالات في أول أسبوعين.',
      en: 'Generated 2.4M local organic & paid video impressions and drove sustained full-capacity table turnover within two weeks.'
    },
    deliverables: [
      { ar: 'جلسات تصوير فوتوغرافي وفيديو لجميع أطباق المنيو', en: 'Culinary Photo & Video Menu Shoot' },
      { ar: 'إنتاج 24 فيديو ريلز وتيك توك شهرياً مع تعليق صوتي محترف', en: '24 Monthly Viral Reels & TikToks' },
      { ar: 'إدارة ميزانية إعلانية ممولة تجاوزت 150 ألف جنيه بأعلى عائد ROAS', en: 'High-ROAS Radius Paid Ads Funnel' }
    ],
    testimonial: {
      name: 'أ. حسام البنا',
      role: 'المدير التنفيذي — مطاعم قِرمز',
      text: 'فريق ميديا جلو نقل مطاعمنا لمستوى تاني تماماً. تصوير الأكل كان يفتح النفس والإعلانات ملأت الصالات والديليفري من أول يوم.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    }
  };

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      this.loadProject(id);
    });

    // Load full list for next project lookup
    this.apiService.getProjects().subscribe((res: any) => {
      this.allProjects = Array.isArray(res) ? res : res?.data || [];
      this.resolveNextProject();
    });
  }

  loadProject(id: string | null) {
    this.loading = true;
    if (id) {
      this.apiService.getProject(id).subscribe({
        next: (res: any) => {
          const item = res?.data ? res.data : res;
          if (item && item.id) {
            this.setProjectData(item);
          } else {
            this.loadFallbackFromList(id);
          }
        },
        error: () => this.loadFallbackFromList(id)
      });
    } else {
      this.loadFallbackFromList(null);
    }
  }

  private loadFallbackFromList(requestedId: string | null) {
    if (this.allProjects.length > 0) {
      const match = requestedId ? this.allProjects.find((p: any) => p.id?.toString() === requestedId) : null;
      this.setProjectData(match || this.allProjects[0]);
    } else {
      this.apiService.getProjects().subscribe({
        next: (res: any) => {
          const arr = Array.isArray(res) ? res : res?.data || [];
          this.allProjects = arr;
          if (arr.length > 0) {
            const match = requestedId ? arr.find((p: any) => p.id?.toString() === requestedId) : null;
            this.setProjectData(match || arr[0]);
          } else {
            this.setProjectData(this.fallbackProject);
          }
          this.resolveNextProject();
        },
        error: () => {
          this.setProjectData(this.fallbackProject);
        }
      });
    }
  }

  private setProjectData(item: any) {
    this.project = item;
    this.activeImage = item?.image || item?.main_image || item?.main_image_url || '';
    if (!this.activeImage && item?.gallery?.length) {
      this.activeImage = item.gallery[0];
    }
    this.loading = false;
    this.resolveNextProject();
  }

  private resolveNextProject() {
    if (!this.project || !this.allProjects.length) return;
    const currentIndex = this.allProjects.findIndex((p: any) => p.id === this.project.id);
    if (currentIndex >= 0 && currentIndex < this.allProjects.length - 1) {
      this.nextProject = this.allProjects[currentIndex + 1];
    } else if (this.allProjects.length > 1) {
      this.nextProject = this.allProjects[0];
    }
  }

  setActiveImage(img: string) {
    this.activeImage = img;
  }

  getProjectTitle(): string {
    if (!this.project) return '';
    const lang = this.translationService.currentLang();
    const t = this.project.title;
    if (typeof t === 'object' && t !== null) {
      return t[lang] || t[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof this.project.title_ar === 'string' || typeof this.project.title_en === 'string') {
      return (lang === 'en' ? (this.project.title_en || this.project.title_ar) : (this.project.title_ar || this.project.title_en)) || '';
    }
    return typeof t === 'string' ? t : (lang === 'ar' ? 'مشروع ميديا جلو التسويقي' : 'Media Glow Marketing Project');
  }

  getProjectDesc(): string {
    if (!this.project) return '';
    const lang = this.translationService.currentLang();
    const d = this.project.description || this.project.desc;
    if (typeof d === 'object' && d !== null) {
      return d[lang] || d[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof this.project.description_ar === 'string' || typeof this.project.description_en === 'string') {
      return (lang === 'en' ? (this.project.description_en || this.project.description_ar) : (this.project.description_ar || this.project.description_en)) || '';
    }
    return typeof d === 'string' ? d : '';
  }

  getCategoryName(): string {
    if (!this.project || !this.project.category) return this.translationService.currentLang() === 'ar' ? 'تسويق رقمي' : 'Digital Marketing';
    const cat = this.project.category;
    const lang = this.translationService.currentLang();
    if (typeof cat === 'string') return cat;
    if (typeof cat.name === 'object' && cat.name !== null) {
      return cat.name[lang] || cat.name[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (lang === 'en') {
      return cat.name_en || cat.name || cat.name_ar || 'Digital Marketing';
    }
    return cat.name_ar || cat.name || cat.name_en || 'تسويق رقمي';
  }

  getClient(): string {
    return this.project?.client || (this.translationService.currentLang() === 'ar' ? 'شريك ميديا جلو' : 'Media Glow Client');
  }

  getTimeline(): string {
    return this.project?.timeline || (this.translationService.currentLang() === 'ar' ? '4 أسابيع' : '4 Weeks');
  }

  getIndustryScope(): string {
    return this.getCategoryName();
  }

  getFormat(): string {
    return '8K RAW • 2.39:1 SCOPE';
  }

  getChallenge(): string {
    if (!this.project || !this.project.challenge) return '';
    const lang = this.translationService.currentLang();
    const c = this.project.challenge;
    if (typeof c === 'object' && c !== null) {
      return c[lang] || c[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof this.project.challenge_ar === 'string' || typeof this.project.challenge_en === 'string') {
      return (lang === 'en' ? (this.project.challenge_en || this.project.challenge_ar) : (this.project.challenge_ar || this.project.challenge_en)) || '';
    }
    return typeof c === 'string' ? c : '';
  }

  getSolution(): string {
    if (!this.project || !this.project.solution) return '';
    const lang = this.translationService.currentLang();
    const s = this.project.solution;
    if (typeof s === 'object' && s !== null) {
      return s[lang] || s[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof this.project.solution_ar === 'string' || typeof this.project.solution_en === 'string') {
      return (lang === 'en' ? (this.project.solution_en || this.project.solution_ar) : (this.project.solution_ar || this.project.solution_en)) || '';
    }
    return typeof s === 'string' ? s : '';
  }

  getResults(): string {
    if (!this.project || !this.project.results) return '';
    const lang = this.translationService.currentLang();
    const r = this.project.results;
    if (typeof r === 'object' && r !== null) {
      return r[lang] || r[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof this.project.results_ar === 'string' || typeof this.project.results_en === 'string') {
      return (lang === 'en' ? (this.project.results_en || this.project.results_ar) : (this.project.results_ar || this.project.results_en)) || '';
    }
    return typeof r === 'string' ? r : '';
  }

  getTags(): string[] {
    if (!this.project || !this.project.tags) return [];
    if (Array.isArray(this.project.tags)) return this.project.tags;
    if (typeof this.project.tags === 'string') {
      try {
        const parsed = JSON.parse(this.project.tags);
        return Array.isArray(parsed) ? parsed : [this.project.tags];
      } catch {
        return this.project.tags.split(',').map((t: string) => t.trim());
      }
    }
    return [];
  }

  getDeliverables(): string[] {
    if (!this.project || !this.project.deliverables) return [];
    const lang = this.translationService.currentLang();
    const d = this.project.deliverables;
    if (Array.isArray(d)) {
      const otherLang = lang === 'ar' ? 'en' : 'ar';
      return d.map((item: any) => {
        if (typeof item === 'object' && item !== null) {
          return item[lang] || item[otherLang] || item.ar || item.en || item.name || item.title || '';
        }
        return item;
      }).filter((item: any) => item && String(item).trim().length > 0);
    }
    return [];
  }

  getTestimonial(): any {
    if (!this.project || !this.project.testimonial) return null;
    const t = this.project.testimonial;
    if (typeof t === 'object' && (t.text || t.testimonial_text)) {
      return {
        text: t.text || t.testimonial_text,
        name: t.name || t.testimonial_name,
        role: t.role || t.testimonial_role,
        avatar: t.avatar || t.testimonial_avatar
      };
    }
    if (this.project.testimonial_text) {
      return {
        text: this.project.testimonial_text,
        name: this.project.testimonial_name,
        role: this.project.testimonial_role,
        avatar: this.project.testimonial_avatar
      };
    }
    return null;
  }

  getWhatsAppProjectUrl(): string {
    const title = this.getProjectTitle();
    const isAr = this.translationService.currentLang() === 'ar';
    const text = isAr 
      ? `مرحباً ميديا جلو، أود الاستفسار وحجز إنتاج مشروع مماثل لمشروع: "${title}"`
      : `Hello Media Glow, I would like to inquire about producing a cinema project similar to: "${title}"`;
    const rawPhone = this.translationService.siteContent()?.contact?.whatsapp || '201022679250';
    const cleanPhone = String(rawPhone).replace(/[^0-9]/g, '') || '201022679250';
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  }
}
