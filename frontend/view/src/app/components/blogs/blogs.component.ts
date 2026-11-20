import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe, FormsModule],
  templateUrl: './blogs.component.html',
  styleUrl: './blogs.component.css'
})
export class BlogsComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  
  blogs: any[] = [];
  filteredBlogs: any[] = [];
  featuredBlog: any = null;
  selectedCategory: string = 'all';
  searchQuery: string = '';
  loading = true;
  blogsPageData: any = {};

  private readonly fallbackBlogs = [
    {
      id: 1,
      title: { ar: 'كيف تحقق عائد 5x على إعلاناتك الممولة؟ دليل أصحاب المشاريع في مصر', en: 'How to Achieve 5x ROAS on Paid Ads: A Guide for Egyptian Businesses' },
      description: {
        ar: 'خطوات عملية لتقسيم الجمهور، اختبار الإعلانات، وقياس التحويلات على فيسبوك وتيك توك بما يناسب سوق البحيرة والدلتا.',
        en: 'Practical steps for audience segmentation, creative testing and conversion tracking on Meta and TikTok for the Egyptian market.'
      },
      category: { ar: 'الإعلانات الممولة', en: 'Paid Ads', slug: 'ads' },
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=85',
      author: { ar: 'فريق ميديا جلو للإعلانات', en: 'Media Glow Ads Team' },
      created_at: '2026-10-18',
      read_time: '6 دقائق'
    },
    {
      id: 2,
      title: { ar: 'لماذا تفشل الهويات البصرية المستنسخة؟ قواعد بناء علامة تجارية قوية', en: 'Why Generic Identities Fail: Building a Strong Brand' },
      description: {
        ar: 'كيف تصمم شعاراً وهوية تميزك عن المنافسين وتبني ثقة العملاء بدلاً من القوالب الجاهزة.',
        en: 'How a bespoke logo and visual system differentiates you from competitors and builds customer trust.'
      },
      category: { ar: 'الهوية والسوشيال ميديا', en: 'Branding & Social', slug: 'branding' },
      image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=85',
      author: { ar: 'فريق التصميم', en: 'Creative Design Team' },
      created_at: '2026-09-24',
      read_time: '8 دقائق'
    },
    {
      id: 3,
      title: { ar: 'تصوير المنتجات للمتاجر الإلكترونية: 7 أسرار لمضاعفة المبيعات', en: 'Product Photography for E-Commerce: 7 Secrets to Double Sales' },
      description: {
        ar: 'الإضاءة والخلفيات وزوايا التصوير التي تزيد ثقة المشتري ونسبة إتمام الطلب في متجرك.',
        en: 'Lighting, backdrops and angles that raise buyer trust and checkout conversion in your online store.'
      },
      category: { ar: 'المتاجر وتصوير المنتجات', en: 'E-Commerce & Photo', slug: 'ecommerce' },
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85',
      author: { ar: 'فريق التصوير', en: 'Photography Team' },
      created_at: '2026-09-02',
      read_time: '5 دقائق'
    },
    {
      id: 4,
      title: { ar: 'التسويق المحلي في البحيرة والدلتا: كيف تصل لعملائك القريبين منك؟', en: 'Local Marketing in Beheira & the Delta: Reaching Nearby Customers' },
      description: {
        ar: 'استراتيجيات الاستهداف الجغرافي وإعلانات الرسائل التي تجلب زبائن حقيقيين لمشروعك في مدينتك.',
        en: 'Geo-targeting and click-to-message ad strategies that bring real local customers to your business.'
      },
      category: { ar: 'الإعلانات الممولة', en: 'Paid Ads', slug: 'ads' },
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=85',
      author: { ar: 'فريق ميديا جلو', en: 'Media Glow Team' },
      created_at: '2026-08-15',
      read_time: '7 دقائق'
    }
  ];

  ngOnInit() {
    this.apiService.getPageContent('blogs').subscribe((res: any) => {
      if (res && res.data) {
        this.blogsPageData = res.data;
      }
    });

    this.apiService.getBlogs().subscribe({
      next: (res: any) => {
        const data = res?.data || res;
        const list = Array.isArray(data) && data.length ? data : this.fallbackBlogs;
        this.blogs = list.map((b: any, idx: number) => {
          const fallback = this.fallbackBlogs[idx % this.fallbackBlogs.length];
          return {
            ...fallback,
            ...b,
            image: b.media_path || b.image || fallback.image,
            title: b.title || fallback.title,
            description: b.description || b.desc || fallback.description,
            category: b.category || fallback.category,
            author: b.author || fallback.author,
            read_time: b.read_time || fallback.read_time
          };
        });
        this.featuredBlog = this.blogs[0];
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.blogs = [...this.fallbackBlogs];
        this.featuredBlog = this.blogs[0];
        this.applyFilter();
        this.loading = false;
      }
    });
  }

  setCategory(cat: string) {
    this.selectedCategory = cat;
    this.applyFilter();
  }

  filterBlogs() {
    this.applyFilter();
  }

  applyFilter() {
    let list = [...this.blogs];
    if (this.selectedCategory !== 'all') {
      list = list.filter(b => {
        const catSlug = b.category?.slug || '';
        const catName = this.getBlogCategory(b).toLowerCase();
        return catSlug === this.selectedCategory || catName.includes(this.selectedCategory.toLowerCase());
      });
    }
    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.trim().toLowerCase();
      list = list.filter(b => {
        const title = this.getBlogTitle(b).toLowerCase();
        const desc = this.getBlogDesc(b).toLowerCase();
        const cat = this.getBlogCategory(b).toLowerCase();
        return title.includes(q) || desc.includes(q) || cat.includes(q);
      });
    }
    this.filteredBlogs = list;
  }

  getBlogTitle(b: any): string {
    if (!b) return '';
    const lang = this.translationService.currentLang();
    if (typeof b.title === 'object' && b.title !== null) {
      return b.title[lang] || b.title[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof b.title_ar === 'string' || typeof b.title_en === 'string') {
      return (lang === 'en' ? (b.title_en || b.title_ar) : (b.title_ar || b.title_en)) || '';
    }
    return typeof b.title === 'string' ? b.title : '';
  }

  getBlogDesc(b: any): string {
    if (!b) return '';
    const lang = this.translationService.currentLang();
    const desc = b.description || b.desc;
    if (typeof desc === 'object' && desc !== null) {
      return desc[lang] || desc[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    if (typeof b.description_ar === 'string' || typeof b.description_en === 'string') {
      return (lang === 'en' ? (b.description_en || b.description_ar) : (b.description_ar || b.description_en)) || '';
    }
    return typeof desc === 'string' ? desc : '';
  }

  getBlogCategory(b: any): string {
    if (!b) return this.translationService.currentLang() === 'ar' ? 'مقال تسويقي' : 'Industry Paper';
    const lang = this.translationService.currentLang();
    if (typeof b.category === 'object' && b.category !== null) {
      return b.category[lang] || b.category[lang === 'ar' ? 'en' : 'ar'] || '';
    }
    return typeof b.category === 'string' ? b.category : (lang === 'ar' ? 'مقال تسويقي' : 'Industry Paper');
  }

  getBlogAuthor(b: any): string {
    if (!b || !b.author) return 'Media Glow Editorial';
    const lang = this.translationService.currentLang();
    if (typeof b.author === 'object') {
      return b.author[lang] || b.author.ar || b.author.en || '';
    }
    return typeof b.author === 'string' ? b.author : '';
  }

  getHeroTag(): string {
    const lang = this.translationService.currentLang();
    return this.blogsPageData?.hero?.tag?.[lang]
      || this.blogsPageData?.hero?.tag?.ar
      || this.blogsPageData?.hero?.tag?.en
      || (lang === 'ar' ? 'مقالات وأبحاث التسويق والنمو' : 'MARKETING & GROWTH INSIGHTS');
  }

  getHeroHudPill(): string {
    return this.blogsPageData?.hero?.hud_pill || 'EDITORIAL DISPATCH';
  }

  getHeroTitle(): string {
    const lang = this.translationService.currentLang();
    return this.blogsPageData?.hero?.title?.[lang]
      || this.blogsPageData?.hero?.title?.ar
      || this.blogsPageData?.hero?.title?.en
      || (lang === 'ar' ? 'استراتيجيات وأسرار التسويق الرقمي الحديث' : 'Proven Marketing Strategies & Growth Insights');
  }

  getHeroDesc(): string {
    const lang = this.translationService.currentLang();
    return this.blogsPageData?.hero?.desc?.[lang]
      || this.blogsPageData?.hero?.desc?.ar
      || this.blogsPageData?.hero?.desc?.en
      || (lang === 'ar'
         ? 'نشاركك عصارة خبراتنا في إطلاق الإعلانات الممولة عالية العائد، إدارة السوشيال ميديا، تصوير المنتجات، وأسرار مضاعفة مبيعات نشاطك التجاري.'
         : 'Actionable blueprints, paid ad case studies, and branding frameworks straight from Media Glow senior marketing strategists.');
  }
}
