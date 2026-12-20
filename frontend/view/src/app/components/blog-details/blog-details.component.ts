import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { combineLatest } from 'rxjs';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-blog-details',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './blog-details.component.html',
  styleUrl: './blog-details.component.css'
})
export class BlogDetailsComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  blog: any = null;
  loading = true;
  isLoved = false;

  fallbackBlog = {
    id: 1,
    title: {
      ar: 'كيف تحقق عائد 5x على إعلاناتك الممولة؟ دليل أصحاب المشاريع في مصر',
      en: 'How to Achieve 5x ROAS on Paid Ads: A Guide for Egyptian Businesses'
    },
    description: {
      ar: 'في هذا المقال يشرح فريق ميديا جلو من إيتاي البارود خطوات عملية لتقسيم الجمهور واختبار الإعلانات وقياس التحويلات على فيسبوك وتيك توك بما يناسب السوق المصري.',
      en: 'Media Glow team in Itay El Barud explains practical steps for audience segmentation, creative testing and conversion tracking on Meta and TikTok for the Egyptian market.'
    },
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    category: { name: { ar: 'الإعلانات الممولة', en: 'Paid Ads' } },
    created_at: new Date().toISOString()
  };

  ngOnInit() {
    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, queryParams]) => {
        const id = params.get('id') || queryParams.get('id');
        if (id) {
          this.loadBlog(id);
        } else {
          this.loadFallback();
        }
      });
  }

  loadBlog(id: string) {
    this.loading = true;
    this.apiService.getBlog(id).subscribe({
      next: (res: any) => {
        const item = res?.data ? res.data : res;
        if (item && item.id) {
          this.blog = item;
          this.loading = false;
        } else {
          this.loadFallback();
        }
      },
      error: () => this.loadFallback()
    });
  }

  private loadFallback() {
    this.apiService.getBlogs().subscribe({
      next: (res: any) => {
        const arr = Array.isArray(res) ? res : res?.data || [];
        if (arr.length > 0) {
          this.blog = arr[0];
        } else {
          this.blog = this.fallbackBlog;
        }
        this.loading = false;
      },
      error: () => {
        this.blog = this.fallbackBlog;
        this.loading = false;
      }
    });
  }

  toggleLove() {
    this.isLoved = !this.isLoved;
  }
}
