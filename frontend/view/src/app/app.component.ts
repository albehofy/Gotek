import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { HeaderComponent } from './components/layout/header/header.component';
import { FooterComponent } from './components/layout/footer/footer.component';
import { ApiService } from './services/api.service';
import { TranslationService } from './services/translation.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'view';
  router = inject(Router);
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  showHeaderFooter = true;

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects;
      this.showHeaderFooter = !(url.includes('/login') || url.includes('/controller-dashboard'));
    });
  }

  ngOnInit() {
    this.translationService.setLanguage(this.translationService.currentLang());
    this.loadGlobalSiteContent();
  }

  loadGlobalSiteContent() {
    this.apiService.getSiteContent().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.translationService.setSiteContent(res.data);
        }
      },
      error: () => {}
    });
  }

  getWhatsAppUrl(): string {
    const content = this.translationService.siteContent();
    const phone = content?.branding?.whatsapp
      || content?.contact?.whatsapp
      || content?.footer?.phone
      || '201022679250';
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const lang = this.translationService.currentLang();
    const prefill = content?.branding?.whatsapp_prefill?.[lang]
      || content?.branding?.whatsapp_prefill?.ar
      || (lang === 'ar'
        ? 'مرحباً ميديا جلو، أود الاستفسار عن باقات التسويق الرقمي وإدارة الحملات'
        : 'Hello Media Glow, I would like to inquire about your digital marketing & production services');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(prefill)}`;
  }

  getWhatsAppFabLabel(): string {
    const content = this.translationService.siteContent();
    const lang = this.translationService.currentLang();
    return content?.branding?.fab_label?.[lang]
      || content?.branding?.fab_label?.ar
      || (lang === 'ar' ? 'تحدث معنا' : 'WhatsApp Us');
  }

  getCallUrl(): string {
    const content = this.translationService.siteContent();
    const phone = content?.branding?.phone
      || content?.contact?.phone
      || content?.footer?.phone
      || '+201022679250';
    return `tel:${phone.replace(/\s+/g, '')}`;
  }

  getCallFabLabel(): string {
    const content = this.translationService.siteContent();
    const lang = this.translationService.currentLang();
    return content?.branding?.call_label?.[lang]
      || content?.branding?.call_label?.ar
      || (lang === 'ar' ? 'اتصل بنا' : 'Call Us');
  }
}
