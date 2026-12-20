import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  fb = inject(FormBuilder);
  route = inject(ActivatedRoute);

  contactForm!: FormGroup;
  submitting = false;
  formSubmitted = false;
  submitError = false;

  services = [
    { key: 'ads', ar: 'إعلانات ممولة وتسويق رقمي (Meta, Google, TikTok Ads)', en: 'Paid Ads & Performance Marketing' },
    { key: 'social', ar: 'إدارة وتنمية صفحات السوشيال ميديا (Social Media Management)', en: 'Full-Service Social Media Management' },
    { key: 'branding', ar: 'تصميم هوية بصرية وشعار تجاري (Brand Identity & Guidelines)', en: 'Brand Architecture & Visual Identity' },
    { key: 'photography', ar: 'تصوير منتجات وأطعمة وأزياء (Commercial Product Shoots)', en: 'Commercial Product & Food Photography' },
    { key: 'video_motion', ar: 'إنتاج فيديو إعلاني وموشن جرافيك (Reels & Motion Graphics)', en: 'Commercial Reels & Motion Graphics' },
    { key: 'web_ecommerce', ar: 'تصميم وتطوير متجر أو موقع إلكتروني (E-Commerce & Websites)', en: 'Websites & E-Commerce Development' },
    { key: 'consulting', ar: 'استشارة تسويقية شاملة لنمو المشروع', en: 'Comprehensive Growth Consultation' }
  ];

  ngOnInit() {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      company: [''],
      service: ['', Validators.required],
      details: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitError = false;
    this.apiService.submitContact(this.contactForm.value).subscribe({
      next: (res: any) => {
        this.submitting = false;
        if (res && res.success === false) {
          this.submitError = true;
        } else {
          this.formSubmitted = true;
        }
      },
      error: () => {
        this.submitting = false;
        this.submitError = true;
      }
    });
  }

  getContactData(): any {
    return this.translationService.siteContent()?.contact || {};
  }

  getHeroEyebrow(): string {
    const d = this.getContactData();
    const lang = this.translationService.currentLang();
    return d?.hero?.eyebrow?.[lang] || d?.hero?.eyebrow?.ar || d?.hero?.eyebrow?.en || this.translationService.translate('nav.contact');
  }

  getHeroHudPill(): string {
    return this.getContactData()?.hero?.hud_pill || 'DIRECT AGENCY HOTLINE';
  }

  getGuarantees(): { icon: string; text: string }[] {
    const lang = this.translationService.currentLang();
    const g = this.getContactData()?.guarantees;
    if (Array.isArray(g) && g.length) {
      return g.map((x: any) => ({ icon: x.icon || 'fa-solid fa-check', text: x.text?.[lang] || x.text?.ar || '' }));
    }
    return [
      { icon: 'fa-solid fa-clock-rotate-left', text: lang === 'ar' ? 'رد رسمي وسريع خلال أقل من 12 ساعة' : 'Sub-12h Response SLA' },
      { icon: 'fa-solid fa-shield-halved', text: lang === 'ar' ? 'سرية تامة لحساباتك وبياناتك NDA' : '100% Strict NDA Protection' },
      { icon: 'fa-solid fa-handshake', text: lang === 'ar' ? 'خطة عمل وتقدير ميزانية تسويقية مجاناً' : 'Complimentary Growth Analysis' }
    ];
  }

  getWhatsAppCard(): { badge: string; title: string; desc: string; btn: string } {
    const lang = this.translationService.currentLang();
    const c = this.getContactData()?.whatsapp_card || {};
    return {
      badge: c.badge?.[lang] || c.badge?.ar || (lang === 'ar' ? 'قناة الواتساب الفورية المباشرة' : 'EXECUTIVE VIP HOTLINE'),
      title: c.title?.[lang] || c.title?.ar || (lang === 'ar' ? 'تفضّل المحادثة السريعة مع مستشار التسويق؟' : 'Prefer Direct Strategist Communication?'),
      desc: c.desc?.[lang] || c.desc?.ar || (lang === 'ar' ? 'فريق التسويق والإدارة التنفيذية متاح للإجابة على استفساراتك وتقديم تقديرات الميزانية والجدول الزمني فوراً.' : 'Our senior strategists are on standby to assess your marketing brief, packages, and feasibility.'),
      btn: c.btn?.[lang] || c.btn?.ar || (lang === 'ar' ? 'بدء محادثة واتساب الآن' : 'Connect via WhatsApp')
    };
  }

  getHeroTitle(): string {
    const d = this.getContactData();
    const lang = this.translationService.currentLang();
    return d?.hero?.title?.[lang] || d?.hero?.title?.ar || d?.hero?.title?.en || this.translationService.translate('cta.title');
  }

  getHeroDesc(): string {
    const d = this.getContactData();
    const lang = this.translationService.currentLang();
    return d?.hero?.desc?.[lang] || d?.hero?.desc?.ar || d?.hero?.desc?.en || this.translationService.translate('cta.sub');
  }

  getEmail(): string {
    return this.getContactData()?.email || 'info@mediaglowagency.com';
  }

  getPhone(): string {
    return this.getContactData()?.phone || '+20 10 2345 6789';
  }

  getLocation(): string {
    const d = this.getContactData();
    const lang = this.translationService.currentLang();
    return d?.location?.[lang] || d?.location?.ar || d?.location?.en || this.translationService.translate('foot.l7');
  }

  getWorkingHours(): string {
    const d = this.getContactData();
    const lang = this.translationService.currentLang();
    return d?.hours?.[lang] || d?.hours?.ar || d?.hours?.en || (lang === 'ar' ? 'الأحد – الخميس: 9:00 ص – 6:00 م' : 'Sunday – Thursday: 9:00 AM – 6:00 PM');
  }

  getWhatsAppUrl(): string {
    const phone = this.getContactData()?.whatsapp || this.getPhone() || '201000000000';
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const msg = this.translationService.currentLang() === 'ar' 
      ? encodeURIComponent('مرحباً ميديا جلو، أود بدء استشارة فورية لمشروعي') 
      : encodeURIComponent('Hello Media Glow, I would like to start a consultation for my project');
    return `https://wa.me/${cleanPhone}?text=${msg}`;
  }
}
