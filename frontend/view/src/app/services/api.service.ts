import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, map } from 'rxjs';
import { TranslationService } from './translation.service';

const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE_URL = isLocal ? 'http://localhost:8000/api' : 'https://api.mediaglowegypt.com/api';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private translationService = inject(TranslationService);

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Accept': 'application/json',
      'Accept-Language': this.translationService.currentLang(),
      'X-Localization': this.translationService.currentLang(),
      'lang': this.translationService.currentLang()
    });
    
    const token = localStorage.getItem('mediaglow_client_token') || localStorage.getItem('mediaglow_token') || sessionStorage.getItem('mediaglow_token');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(`${operation} failed: ${error.message}`);
      // Let the app keep running by returning an empty/fallback result.
      return of(result as T);
    };
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/login`, { email, password }, { headers: this.getHeaders() });
  }

  getProjects(params: any = {}): Observable<any> {
    const fallbackProjects = [
      {
        id: 1,
        title: { ar: 'حملة إطلاق وتوسيع مبيعات — سلسلة مطاعم قِرمز', en: 'Grand Launch & Foot-Traffic Campaign — Qirmiz Restaurants' },
        description: { ar: 'خطة تسويق رقمي متكاملة تضمنت جلسات تصوير احترافي للأطباق، إدارة صفحات السوشيال ميديا، وإطلاق حملات إعلانات ممولة جغرافية دقيقة زادت المبيعات والإقبال بنسبة 340%.', en: 'Full-funnel digital campaign including professional culinary photography, viral social reels, and geo-targeted conversion ads generating 340% sales growth.' },
        client: 'سلسلة مطاعم وكافيهات قِرمز — البحيرة والإسكندرية',
        timeline: '3 أشهر (3 Months)',
        category: { id: 2, name: 'إدارة وتنمية صفحات السوشيال ميديا', name_ar: 'إدارة وتنمية صفحات السوشيال ميديا', name_en: 'Social Media Management & Growth' },
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85',
        main_image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=85',
        color: '#2dd4bf',
        emoji: '',
        tags: ['إدارة سوشيال ميديا', 'تصوير مطاعم', 'إعلانات ممولة', 'زيادة المبيعات'],
        award: '+340% زيادة في المبيعات الشهرية',
        results: 'تحقيق أكثر من 2.4 مليون مشاهدة محلية وزيادة الإيرادات بنسبة 340% وتحقيق امتلاء كامل للصالات في أول أسبوعين.',
        deliverables: ['جلسات تصوير فوتوغرافي وفيديو لجميع أطباق المنيو', 'إنتاج 24 فيديو ريلز وتيك توك شهرياً مع تعليق صوتي محترف', 'إدارة حملات إعلانية ممولة بأعلى عائد ROAS']
      },
      {
        id: 2,
        title: { ar: 'منظومة التسويق الطبي وحجوزات العيادات — مجمع عيادات النور التخصصي', en: 'Patient Acquisition & Medical Branding — Al-Noor Specialized Clinics' },
        description: { ar: 'بناء الهوية البصرية الكاملة للمجمع الطبي مع إدارة الصفحات الطبية وإنتاج فيديوهات توعوية للأطباء وحملات إعلانية ضاعفت الحجوزات الشهرية 4 مرات.', en: 'Complete medical brand identity, educational doctor reels, and high-converting patient booking campaigns across Beheira.' },
        client: 'مجمع عيادات النور التخصصي — إيتاي البارود ودمنهور',
        timeline: '6 أشهر (6 Months)',
        category: { id: 1, name: 'التسويق الرقمي وإدارة الإعلانات الممولة', name_ar: 'التسويق الرقمي وإدارة الإعلانات الممولة', name_en: 'Digital Marketing & Paid Ads' },
        image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=85',
        main_image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=85',
        color: '#10b981',
        emoji: '',
        tags: ['تسويق طبي', 'إعلانات ممولة', 'فيديوهات ريلز', 'هوية بصرية'],
        award: '+1,850 حجز كشف شهرياً',
        results: 'انخفاض تكلفة الحجز الإعلاني بنسبة 62% والوصول إلى أكثر من 1,850 حجز فعلي شهرياً عبر الواتساب والرسائل.',
        deliverables: ['تصميم الهوية البصرية الكاملة والمطبوعات واللافتات للعيادات', 'تصوير ومونتاج 30 فيديو طبي توعوي مع نخبة الأطباء', 'إدارة حملات فيسبوك وإنستجرام الممولة لاستقبال الحجوزات']
      },
      {
        id: 3,
        title: { ar: 'إطلاق المتجر الإلكتروني وحملات المبيعات — مؤسسة كازا للأثاث والديكور', en: 'E-Commerce Store & ROAS Scaling — Casa Furniture & Decor' },
        description: { ar: 'تصميم وتطوير متجر إلكتروني متكامل مع جلسات تصوير احترافية للمفروشات وغرف النوم وإطلاق حملات تحويل حققت مبيعات تجاوزت 1.8 مليون جنيه.', en: 'Turnkey e-commerce platform, showroom photography, and catalog sales campaigns achieving 6.2x ROAS nationwide.' },
        client: 'مؤسسة كازا للأثاث والديكور — مصر',
        timeline: '4 أشهر (4 Months)',
        category: { id: 6, name: 'تصميم المواقع والمتاجر الإلكترونية', name_ar: 'تصميم المواقع والمتاجر الإلكترونية', name_en: 'Web Design & E-Commerce Stores' },
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
        main_image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85',
        color: '#fbbf24',
        emoji: '',
        tags: ['متجر إلكتروني', 'إعلانات كتالوج', 'تصوير منتجات', 'مبيعات أونلاين'],
        award: '6.2x عائد الإنفاق الإعلاني ROAS',
        results: 'تحقيق مبيعات مباشرة عبر المتجر والرسائل بقيمة 1.8 مليون جنيه خلال أول ربع سنة وبعائد إعلاني 6.2x.',
        deliverables: ['بناء متجر إلكتروني سريع مربوط ببوابات الدفع وشركات الشحن', 'تصوير 120 منتجاً وموديل داخل المعرض بجودة استوديو فائقة', 'إدارة حملات Meta Advantage+ Shopping و Google Shopping']
      },
      {
        id: 4,
        title: { ar: 'تصميم الهوية البصرية والعبوات — شركة الدلتا للصناعات الغذائية', en: 'Brand Identity & Packaging System — Delta Food Industries' },
        description: { ar: 'إعادة بناء العلامة التجارية وتصميم الشعار والعبوات (Packaging) لأكثر من 25 منتجاً غذائياً، مما ساهم في دخول العلامة لكبرى سلاسل السوبر ماركت والتصدير.', en: 'Comprehensive brand identity overhaul and retail packaging system for 25+ SKU food products across Egypt and Gulf export markets.' },
        client: 'شركة الدلتا للصناعات الغذائية — البحيرة وطنطا',
        timeline: '5 أسابيع (5 Weeks)',
        category: { id: 3, name: 'تصميم الهوية البصرية والشعارات', name_ar: 'تصميم الهوية البصرية والشعارات', name_en: 'Brand Identity & Creative Design' },
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85',
        main_image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85',
        color: '#f43f5e',
        emoji: '',
        tags: ['هوية بصرية', 'تصميم عبوات Packaging', 'شعارات الشركات', 'تصميم تجاري'],
        award: 'أفضل تصميم هوية وتغليف تجاري',
        results: 'اعتماد الهوية الجديدة في أكثر من 400 نقطة بيع وزيادة طلبات التوزيع بنسبة 180% في الدلتا والقاهرة.',
        deliverables: ['تصميم الشعار الجديد ودليل الهوية البصرية الكامل Brand Book', 'تصميم العبوات والأغلفة لـ 25 منتجاً غذائياً جاهزة للطباعة', 'تصميم كتالوج المبيعات وبروفايل الشركة الرسمي باللغتين']
      },
      {
        id: 5,
        title: { ar: 'جلسة تصوير المنتجات وإعلانات الموضة — براند رويال فاشون للأزياء', en: 'Seasonal Lookbook & Performance Ads — Royal Fashion Brand' },
        description: { ar: 'تنظيم جلسة تصوير أزياء احترافية (Lookbook & Reels) للموسم الشتوي والصيفي مع إدارة حملات تيك توك وإنستجرام التي حققت نفاد الكمية بالكامل.', en: 'Studio & lifestyle fashion photography combined with viral TikTok & Instagram Reels campaigns driving a complete seasonal sell-out.' },
        client: 'رويال فاشون للأزياء والملابس — الإسكندرية والبحيرة',
        timeline: '3 أسابيع (3 Weeks)',
        category: { id: 4, name: 'التصوير التجاري وتصوير المنتجات', name_ar: 'التصوير التجاري وتصوير المنتجات', name_en: 'Commercial & Product Photography' },
        image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85',
        main_image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85',
        color: '#a855f7',
        emoji: '',
        tags: ['تصوير أزياء ومنتجات', 'إعلانات تيك توك', 'إنستجرام ريلز', 'تسويق ملابس'],
        award: 'نفاد الكوليكشن بالكامل خلال 14 يوماً',
        results: 'أكثر من 3,200 طلب شراء أونلاين ونفاد الكوليكشن بالكامل خلال أسبوعين فقط من انطلاق الحملة.',
        deliverables: ['تصوير 80 قطعة أزياء صور وفيديو ريلز احترافي', 'تصميم ستوري وبوستات انستجرام وتيك توك يومية', 'حملات إعلانية لتحويل الزوار إلى طلبات شراء مباشرة']
      },
      {
        id: 6,
        title: { ar: 'حملة موشن جرافيك وإطلاق تطبيق "وصّلها" لخدمات التوصيل والشحن', en: 'Motion Graphics & App Launch Campaign — Wassalha Delivery App' },
        description: { ar: 'إنتاج سلسلة فيديوهات موشن جرافيك ترويجية وتعريفية مع إدارة حملات تحميل التطبيق (App Install Ads) في محافظات الدلتا ومصر.', en: '2D/3D explainer motion graphics and multi-platform App Install ad campaigns acquiring 50,000+ active users across the Nile Delta.' },
        client: 'شركة وصّلها للخدمات اللوجستية والتوصيل',
        timeline: '4 أسابيع (4 Weeks)',
        category: { id: 5, name: 'إنتاج الفيديو الإعلاني والريلز والموشن جرافيك', name_ar: 'إنتاج الفيديو الإعلاني والريلز والموشن جرافيك', name_en: 'Commercial Video, Reels & Motion Graphics' },
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85',
        main_image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85',
        color: '#06b6d4',
        emoji: '',
        tags: ['موشن جرافيك', 'إعلانات تطبيقات', 'تعليق صوتي', 'تسويق إلكتروني'],
        award: '+50,000 تحميل نشط للتطبيق',
        results: 'تخطي حاجز 50 ألف مستخدم مسجل في التطبيق خلال الشهر الأول بأقل تكلفة استحواذ على العميل CPI.',
        deliverables: ['فيديو موشن جرافيك رئيسي 60 ثانية بتعليق صوتي احترافي', '12 فيديو قصير للريلز والقصص الترويجية', 'إدارة حملات Google App Campaigns و TikTok Ads']
      }
    ];
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      httpParams = httpParams.set(key, params[key]);
    });
    httpParams = httpParams.set('lang', this.translationService.currentLang());
    httpParams = httpParams.set('locale', this.translationService.currentLang());

    return this.http.get(`${API_BASE_URL}/projects`, {
      headers: this.getHeaders(),
      params: httpParams
    }).pipe(
      map((res: any) => {
        const arr = Array.isArray(res) ? res : res?.data || [];
        return arr.length ? arr : fallbackProjects;
      }),
      catchError(this.handleError('getProjects', fallbackProjects))
    );
  }

  getProject(id: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/projects/${id}`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getProject', null)));
  }

  getTestimonials(limit: number = 6): Observable<any> {
    const fallbackTestimonials = [
      { id: 1, client_name: 'أ. حسام البنا', job_title: 'المدير التنفيذي — سلسلة مطاعم قِرمز', feedback: 'فريق ميديا جلو في إيتاي البارود نقل شغلنا لمستوى تاني خالص. تصوير الأطباق وإعلانات السوشيال ميديا ضاعفت مبيعاتنا 3 مرات من أول شهر.', avatar_color: 'rgba(20, 184, 166, 0.2)' },
      { id: 2, client_name: 'د. طارق الشهاوي', job_title: 'مدير مجمع عيادات النور التخصصي', feedback: 'احترافية عالية جداً في التسويق الطبي، التزام بالمواعيد وفهم عميق لطبيعة الجمهور في البحيرة والدلتا، والحجوزات الشهرية زادت بشكل غير مسبوق.', avatar_color: 'rgba(16, 185, 129, 0.2)' },
      { id: 3, client_name: 'م. محمود الجندي', job_title: 'رئيس مجلس إدارة مؤسسة كازا للأثاث', feedback: 'صمموا لنا متجر إلكتروني ممتاز وصوروا المعرض بأعلى جودة، وحملات الإعلانات الممولة حققت مبيعات تخطت كل توقعاتنا في وقت قياسي.', avatar_color: 'rgba(251, 191, 36, 0.2)' },
      { id: 4, client_name: 'أ. سارة عبد الرحمن', job_title: 'مؤسسة براند رويال فاشون للأزياء', feedback: 'أفضل شركة تسويق ودعاية تعاملت معها، اهتمام بأدق التفاصيل في التصوير والتصميم، وإدارة رائعة لصفحات الانستجرام والتيك توك.', avatar_color: 'rgba(244, 63, 94, 0.2)' }
    ];
    let params = new HttpParams().set('limit', limit.toString());
    params = params.set('lang', this.translationService.currentLang());
    params = params.set('locale', this.translationService.currentLang());

    return this.http.get(`${API_BASE_URL}/testimonials`, {
      headers: this.getHeaders(),
      params
    }).pipe(
      map((res: any) => {
        const arr = Array.isArray(res) ? res : res?.data || [];
        return arr.length ? arr : fallbackTestimonials;
      }),
      catchError(this.handleError('getTestimonials', fallbackTestimonials))
    );
  }

  // About Page methods
  getAbout(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/about`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getAbout', {})));
  }

  updateAbout(data: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/about`, data, {
      headers: this.getHeaders()
    });
  }

  // Page Content methods
  getSiteContent(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/site-content`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getSiteContent', {})));
  }

  getPageContent(page: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/page-content/${page}`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getPageContent', {})));
  }

  updatePageContent(page: string, data: any): Observable<any> {
    return this.http.post(`${API_BASE_URL}/page-content/${page}`, { content: data }, {
      headers: this.getHeaders()
    });
  }

  getHomeData(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/stats`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getStats', {})));
  }

  getStats(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/stats`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getStats', {})));
  }

  getServices(): Observable<any> {
    const fallbackServices = [
      { id: 1, title: 'التسويق الرقمي وإدارة الحملات', description: 'استراتيجيات تسويقية متكاملة لزيادة المبيعات وتحقيق أعلى عائد على الاستثمار في كبرى المنصات.', iconClass: 'fa-solid fa-bullhorn' },
      { id: 2, title: 'تطوير المواقع والأنظمة CRM', description: 'بناء وتصميم وتطوير البرمجيات والمتاجر الإلكترونية ولوحات التحكم فائقة السرعة والأمان.', iconClass: 'fa-solid fa-code' },
      { id: 3, title: 'صناعة المحتوى وتطوير الهوية', description: 'ابتكار الهويات البصرية والشعارات الفريدة وإدارة منصات التواصل الاجتماعي بكل احترافية.', iconClass: 'fa-solid fa-palette' }
    ];
    return this.http.get(`${API_BASE_URL}/services`, {
      headers: this.getHeaders()
    }).pipe(
      map((res: any) => {
        const arr = Array.isArray(res) ? res : res?.data || [];
        return arr.length ? arr : fallbackServices;
      }),
      catchError(this.handleError('getServices', fallbackServices))
    );
  }

  getService(id: string | number): Observable<any> {
    return this.http.get(`${API_BASE_URL}/services/${id}`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getService', null)));
  }

  getTeam(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/team`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getTeam', [])));
  }

  submitContact(formData: any): Observable<any> {
    const payload = {
      full_name: formData.name || formData.full_name,
      phone: formData.phone,
      email: formData.email,
      company_name: formData.company || formData.company_name || "",
      service_needed: formData.service || formData.service_needed || "استشارة عامة",
      budget_range: formData.budget || formData.budget_range || "",
      project_details: formData.details || formData.message || formData.project_details || "طلب استشارة عامة",
    };
    return this.http.post(`${API_BASE_URL}/contact`, payload, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('submitContact', { success: false, message: 'Failed to submit' })));
  }

  getBlogs(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/blogs`, {
      headers: this.getHeaders()
    }).pipe(
      map((res: any) => {
        if (Array.isArray(res)) return res;
        return res?.data || [];
      }),
      catchError(this.handleError('getBlogs', []))
    );
  }

  getBlog(id: string): Observable<any> {
    return this.http.get(`${API_BASE_URL}/blogs/${id}`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getBlog', null)));
  }

  getContactInfo(): Observable<any> {
    return this.http.get(`${API_BASE_URL}/contact-info`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError('getContactInfo', null)));
  }

  // --- Admin Dashboard Additions ---
  getInquiries(): Observable<any> {
    return this.http.get<any>(`${API_BASE_URL}/contact`, { headers: this.getHeaders() }).pipe(
      map(res => {
        if (Array.isArray(res)) return res;
        return res?.data || [];
      }),
      catchError(() => of([]))
    );
  }

  deleteInquiry(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/contact/${id}`, { headers: this.getHeaders() });
  }

  addProject(formData: FormData): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/projects`, formData, { headers: this.getHeaders() });
  }

  updateProject(id: string, formData: FormData): Observable<any> {
    const headers = this.getHeaders().append('X-HTTP-Method-Override', 'PUT');
    return this.http.post<any>(`${API_BASE_URL}/projects/${id}`, formData, { headers });
  }

  deleteProject(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/projects/${id}`, { headers: this.getHeaders() });
  }

  addService(formData: FormData): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/services`, formData, { headers: this.getHeaders() });
  }

  updateService(id: string, formData: FormData): Observable<any> {
    const headers = this.getHeaders().append('X-HTTP-Method-Override', 'PUT');
    return this.http.post<any>(`${API_BASE_URL}/services/${id}`, formData, { headers });
  }

  deleteService(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/services/${id}`, { headers: this.getHeaders() });
  }

  getCategories(): Observable<any> {
    return this.http.get<any>(`${API_BASE_URL}/categories`, { headers: this.getHeaders() }).pipe(
      map(res => {
        if (Array.isArray(res)) return res;
        return res?.data || [];
      }),
      catchError(() => of([]))
    );
  }

  addCategory(formData: FormData): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/categories`, formData, { headers: this.getHeaders() });
  }

  updateCategory(id: string, formData: FormData): Observable<any> {
    const headers = this.getHeaders().append('X-HTTP-Method-Override', 'PUT');
    return this.http.post<any>(`${API_BASE_URL}/categories/${id}`, formData, { headers });
  }

  deleteCategory(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/categories/${id}`, { headers: this.getHeaders() });
  }

  getFaqs(): Observable<any> {
    return this.http.get<any>(`${API_BASE_URL}/faqs`, { headers: this.getHeaders() }).pipe(
      map(res => {
        if (Array.isArray(res)) return res;
        if (res?.data && Array.isArray(res.data)) return res.data;
        return [];
      }),
      catchError(() => of([]))
    );
  }

  addFaq(data: any): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/faqs`, data, { headers: this.getHeaders() });
  }

  updateFaq(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${API_BASE_URL}/faqs/${id}`, data, { headers: this.getHeaders() });
  }

  deleteFaq(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/faqs/${id}`, { headers: this.getHeaders() });
  }

  addTestimonial(data: any): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/testimonials`, data, { headers: this.getHeaders() });
  }

  updateTestimonial(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${API_BASE_URL}/testimonials/${id}`, data, { headers: this.getHeaders() });
  }

  deleteTestimonial(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/testimonials/${id}`, { headers: this.getHeaders() });
  }

  addBlog(formData: FormData): Observable<any> {
    return this.http.post<any>(`${API_BASE_URL}/blogs`, formData, { headers: this.getHeaders() });
  }

  updateBlog(id: string, formData: FormData): Observable<any> {
    const headers = this.getHeaders().append('X-HTTP-Method-Override', 'PUT');
    return this.http.post<any>(`${API_BASE_URL}/blogs/${id}`, formData, { headers });
  }

  deleteBlog(id: string): Observable<any> {
    return this.http.delete<any>(`${API_BASE_URL}/blogs/${id}`, { headers: this.getHeaders() });
  }

  updateContactInfo(payload: any): Observable<any> {
    const method = payload.id ? 'PUT' : 'POST';
    return this.http.request<any>(method, `${API_BASE_URL}/contact-info`, {
      body: payload,
      headers: this.getHeaders()
    });
  }
}
