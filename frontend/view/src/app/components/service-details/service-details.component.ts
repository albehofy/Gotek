import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { ApiService } from '../../services/api.service';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-service-details',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe],
  templateUrl: './service-details.component.html',
  styleUrl: './service-details.component.css'
})
export class ServiceDetailsComponent implements OnInit {
  apiService = inject(ApiService);
  translationService = inject(TranslationService);
  route = inject(ActivatedRoute);

  slug = '';
  service: any = null;
  loading = true;

  defaultServicesCatalog: Record<string, any> = {
    'digital-marketing': {
      icon: 'fa-solid fa-chart-line',
      tag: { ar: 'تسويق رقمي وحملات نمو', en: 'Performance Marketing' },
      title: { ar: 'التسويق الرقمي وإدارة الحملات الإعلانية', en: 'Digital Marketing & Paid Campaigns' },
      lead: { ar: 'استراتيجيات إعلانية مبنية على البيانات لتحقيق أعلى عائد على الإنفاق الإعلاني.', en: 'Data-driven ad strategies engineered for maximum return on ad spend.' },
      deliverables: { ar: ['إدارة حملات Meta و Google و TikTok','ربط البيكسل وتتبع المبيعات','اختبار الإعلانات A/B','تقارير ROAS دورية'], en: ['Meta, Google & TikTok campaigns','Pixel & sales tracking','A/B creative testing','Periodic ROAS reports'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    'social-media': {
      icon: 'fa-solid fa-share-nodes',
      tag: { ar: 'إدارة السوشيال ميديا', en: 'Social Media Management' },
      title: { ar: 'إدارة وتنمية صفحات السوشيال ميديا', en: 'Social Media Management & Growth' },
      lead: { ar: 'إدارة كاملة لحساباتك: خطة محتوى وتصميم وكتابة وردود احترافية.', en: 'Full channel management: content plan, design, copywriting and community support.' },
      deliverables: { ar: ['خطة محتوى شهرية','تصاميم حصرية','كتابة إعلانية','تقرير نمو شهري'], en: ['Monthly content calendar','Bespoke designs','Copywriting','Monthly growth report'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    'brand-identity': {
      icon: 'fa-solid fa-palette',
      tag: { ar: 'هوية بصرية وتصميم', en: 'Brand Identity & Design' },
      title: { ar: 'تصميم الهوية البصرية والشعارات', en: 'Brand Identity & Logo Design' },
      lead: { ar: 'هويات بصرية قوية تميزك عن المنافسين وتبني ثقة عملائك.', en: 'Strong visual identities that set you apart and build customer trust.' },
      deliverables: { ar: ['شعار احترافي بصيغ Vector','دليل الهوية Brand Book','المطبوعات والقرطاسية','تصميم العبوات'], en: ['Professional vector logo','Brand guideline book','Stationery & print','Packaging design'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    'commercial-photography': {
      icon: 'fa-solid fa-camera',
      tag: { ar: 'التصوير التجاري', en: 'Commercial Photography' },
      title: { ar: 'تصوير المنتجات والأطعمة والأزياء', en: 'Product, Food & Fashion Photography' },
      lead: { ar: 'جلسات تصوير احترافية في الاستوديو أو في موقعك تبرز جودة منتجاتك.', en: 'Professional studio or on-location shoots that showcase your product quality.' },
      deliverables: { ar: ['صور منتجات عالية الدقة','تعديل وتصحيح ألوان','تصوير في موقعك','لقطات فيديو قصيرة'], en: ['High-res product photos','Retouching & color grading','On-location shooting','Short product clips'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    'video-motion': {
      icon: 'fa-solid fa-clapperboard',
      tag: { ar: 'فيديو وموشن جرافيك', en: 'Video & Motion Graphics' },
      title: { ar: 'إنتاج الريلز والفيديو الإعلاني والموشن جرافيك', en: 'Reels, Promo Video & Motion Graphics' },
      lead: { ar: 'فيديوهات قصيرة جاذبة وموشن جرافيك توضيحي مع سكريبت وتعليق صوتي.', en: 'Scroll-stopping short videos and explainer motion graphics with script and voiceover.' },
      deliverables: { ar: ['ريلز وتيك توك 9:16','موشن جرافيك','سكريبت وتعليق صوتي','مونتاج احترافي'], en: ['Reels & TikToks 9:16','Motion graphics','Script & voiceover','Pro editing'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    'web-ecommerce': {
      icon: 'fa-solid fa-laptop-code',
      tag: { ar: 'مواقع ومتاجر إلكترونية', en: 'Web & E-Commerce' },
      title: { ar: 'تصميم المواقع والمتاجر الإلكترونية', en: 'Website & E-Commerce Development' },
      lead: { ar: 'مواقع ومتاجر سريعة ومتجاوبة مربوطة بالدفع والشحن وجاهزة لمحركات البحث.', en: 'Fast responsive websites and stores with payment, shipping and SEO built in.' },
      deliverables: { ar: ['موقع متجاوب 100%','بوابات دفع وشحن','لوحة تحكم سهلة','تهيئة SEO'], en: ['100% responsive site','Payment & shipping','Easy dashboard','SEO setup'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    '1': {
      icon: 'fa-solid fa-chart-line',
      tag: { ar: 'تسويق رقمي وحملات نمو', en: 'Performance Marketing' },
      title: { ar: 'التسويق الرقمي وإدارة الحملات الإعلانية', en: 'Digital Marketing & Paid Campaigns' },
      lead: { ar: 'استراتيجيات إعلانية مبنية على البيانات لتحقيق أعلى عائد على الإنفاق الإعلاني.', en: 'Data-driven ad strategies engineered for maximum return on ad spend.' },
      deliverables: { ar: ['إدارة حملات Meta و Google و TikTok','ربط البيكسل وتتبع المبيعات','اختبار الإعلانات A/B','تقارير ROAS دورية'], en: ['Meta, Google & TikTok campaigns','Pixel & sales tracking','A/B creative testing','Periodic ROAS reports'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    '2': {
      icon: 'fa-solid fa-share-nodes',
      tag: { ar: 'إدارة السوشيال ميديا', en: 'Social Media Management' },
      title: { ar: 'إدارة وتنمية صفحات السوشيال ميديا', en: 'Social Media Management & Growth' },
      lead: { ar: 'إدارة كاملة لحساباتك: خطة محتوى وتصميم وكتابة وردود احترافية.', en: 'Full channel management: content plan, design, copywriting and community support.' },
      deliverables: { ar: ['خطة محتوى شهرية','تصاميم حصرية','كتابة إعلانية','تقرير نمو شهري'], en: ['Monthly content calendar','Bespoke designs','Copywriting','Monthly growth report'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    '3': {
      icon: 'fa-solid fa-palette',
      tag: { ar: 'هوية بصرية وتصميم', en: 'Brand Identity & Design' },
      title: { ar: 'تصميم الهوية البصرية والشعارات', en: 'Brand Identity & Logo Design' },
      lead: { ar: 'هويات بصرية قوية تميزك عن المنافسين وتبني ثقة عملائك.', en: 'Strong visual identities that set you apart and build customer trust.' },
      deliverables: { ar: ['شعار احترافي بصيغ Vector','دليل الهوية Brand Book','المطبوعات والقرطاسية','تصميم العبوات'], en: ['Professional vector logo','Brand guideline book','Stationery & print','Packaging design'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    '4': {
      icon: 'fa-solid fa-camera',
      tag: { ar: 'التصوير التجاري', en: 'Commercial Photography' },
      title: { ar: 'تصوير المنتجات والأطعمة والأزياء', en: 'Product, Food & Fashion Photography' },
      lead: { ar: 'جلسات تصوير احترافية في الاستوديو أو في موقعك تبرز جودة منتجاتك.', en: 'Professional studio or on-location shoots that showcase your product quality.' },
      deliverables: { ar: ['صور منتجات عالية الدقة','تعديل وتصحيح ألوان','تصوير في موقعك','لقطات فيديو قصيرة'], en: ['High-res product photos','Retouching & color grading','On-location shooting','Short product clips'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    '5': {
      icon: 'fa-solid fa-clapperboard',
      tag: { ar: 'فيديو وموشن جرافيك', en: 'Video & Motion Graphics' },
      title: { ar: 'إنتاج الريلز والفيديو الإعلاني والموشن جرافيك', en: 'Reels, Promo Video & Motion Graphics' },
      lead: { ar: 'فيديوهات قصيرة جاذبة وموشن جرافيك توضيحي مع سكريبت وتعليق صوتي.', en: 'Scroll-stopping short videos and explainer motion graphics with script and voiceover.' },
      deliverables: { ar: ['ريلز وتيك توك 9:16','موشن جرافيك','سكريبت وتعليق صوتي','مونتاج احترافي'], en: ['Reels & TikToks 9:16','Motion graphics','Script & voiceover','Pro editing'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    '6': {
      icon: 'fa-solid fa-laptop-code',
      tag: { ar: 'مواقع ومتاجر إلكترونية', en: 'Web & E-Commerce' },
      title: { ar: 'تصميم المواقع والمتاجر الإلكترونية', en: 'Website & E-Commerce Development' },
      lead: { ar: 'مواقع ومتاجر سريعة ومتجاوبة مربوطة بالدفع والشحن وجاهزة لمحركات البحث.', en: 'Fast responsive websites and stores with payment, shipping and SEO built in.' },
      deliverables: { ar: ['موقع متجاوب 100%','بوابات دفع وشحن','لوحة تحكم سهلة','تهيئة SEO'], en: ['100% responsive site','Payment & shipping','Easy dashboard','SEO setup'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    },
    'film-production': {
      icon: 'fa-solid fa-chart-line',
      tag: { ar: 'تسويق رقمي وحملات نمو', en: 'Performance Marketing' },
      title: { ar: 'التسويق الرقمي وإدارة الحملات الإعلانية', en: 'Digital Marketing & Paid Campaigns' },
      lead: { ar: 'استراتيجيات إعلانية مبنية على البيانات لتحقيق أعلى عائد على الإنفاق الإعلاني.', en: 'Data-driven ad strategies engineered for maximum return on ad spend.' },
      deliverables: { ar: ['إدارة حملات Meta و Google و TikTok','ربط البيكسل وتتبع المبيعات','اختبار الإعلانات A/B','تقارير ROAS دورية'], en: ['Meta, Google & TikTok campaigns','Pixel & sales tracking','A/B creative testing','Periodic ROAS reports'] },
      stats: [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    }
  };

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.slug = params.get('slug') || '1';
      this.loadServiceData();
    });
  }

  loadServiceData() {
    this.loading = true;
    
    // 1. Try fetching directly by id or slug from API
    this.apiService.getService(this.slug).subscribe({
      next: (res: any) => {
        const item = res?.data ? res.data : res;
        if (item && (item.title || item.title_ar || item.title_en)) {
          this.mapService(item);
          this.loading = false;
        } else {
          this.findInAllServices();
        }
      },
      error: () => this.findInAllServices()
    });
  }

  private findInAllServices() {
    this.apiService.getServices().subscribe({
      next: (res: any) => {
        const arr = Array.isArray(res) ? res : res?.data || [];
        const match = arr.find((s: any) => 
          s.slug === this.slug || 
          s.id?.toString() === this.slug ||
          (s.title_en && s.title_en.toLowerCase().includes(this.slug.toLowerCase()))
        );

        if (match) {
          this.mapService(match);
        } else if (arr.length > 0) {
          // If not found by slug, take first service from API
          this.mapService(arr[0]);
        } else if (this.defaultServicesCatalog[this.slug]) {
          this.service = this.defaultServicesCatalog[this.slug];
        } else {
          this.service = this.defaultServicesCatalog['1'];
        }
        this.loading = false;
      },
      error: () => {
        this.service = this.defaultServicesCatalog[this.slug] || this.defaultServicesCatalog['1'];
        this.loading = false;
      }
    });
  }

  private mapService(raw: any) {
    const titleAr = raw.title_ar || (typeof raw.title === 'object' ? raw.title?.ar : raw.title);
    const titleEn = raw.title_en || (typeof raw.title === 'object' ? raw.title?.en : raw.title);
    const descAr = raw.description_ar || (typeof raw.description === 'object' ? raw.description?.ar : raw.description);
    const descEn = raw.description_en || (typeof raw.description === 'object' ? raw.description?.en : raw.description);
    const subAr = raw.subtitle_ar || (typeof raw.category === 'object' ? raw.category?.ar : raw.category) || 'خدمة تسويقية متكاملة';
    const subEn = raw.subtitle_en || (typeof raw.category === 'object' ? raw.category?.en : raw.category) || 'Full-Service Marketing Solution';

    // Parse features / deliverables
    let delivAr: string[] = [];
    let delivEn: string[] = [];
    if (Array.isArray(raw.features)) {
      raw.features.forEach((f: any) => {
        if (typeof f === 'object' && f !== null) {
          if (f.ar) delivAr.push(f.ar);
          if (f.en) delivEn.push(f.en);
        } else if (typeof f === 'string') {
          delivAr.push(f);
          delivEn.push(f);
        }
      });
    }

    if (delivAr.length === 0) {
      delivAr = ['خطة عمل مخصصة لنشاطك', 'فريق متخصص من الخبراء', 'تنفيذ عالي الجودة', 'تقارير نتائج شفافة'];
      delivEn = ['Custom plan for your business', 'Dedicated expert team', 'High-quality execution', 'Transparent results reports'];
    }

    this.service = {
      icon: raw.iconClass || raw.icon || 'fa-solid fa-bullhorn',
      tag: { ar: subAr, en: subEn },
      title: { ar: titleAr, en: titleEn },
      lead: { ar: descAr, en: descEn },
      deliverables: { ar: delivAr, en: delivEn },
      stats: Array.isArray(raw.stats) && raw.stats.length ? raw.stats : [
        { label: { ar: 'عميل نجاح', en: 'Active Clients' }, value: '200+' },
        { label: { ar: 'متوسط العائد ROAS', en: 'Avg ROAS' }, value: '4.8x' },
        { label: { ar: 'رضا العملاء', en: 'Satisfaction' }, value: '99%' }
      ],
      process: [
        { title: { ar: 'الاستكشاف ودراسة السوق', en: 'Discovery & Research' }, desc: { ar: 'تحليل نشاطك ومنافسيك وجمهورك المستهدف وتحديد الأهداف.', en: 'Analyzing your business, competitors and target audience.' } },
        { title: { ar: 'التخطيط والإبداع', en: 'Strategy & Creative' }, desc: { ar: 'بناء الخطة والمحتوى والتصاميم والإعلانات.', en: 'Building the plan, content, designs and ads.' } },
        { title: { ar: 'التنفيذ والإطلاق', en: 'Launch & Execution' }, desc: { ar: 'إطلاق الحملات ومتابعتها يومياً.', en: 'Launching and monitoring campaigns daily.' } },
        { title: { ar: 'التحليل والتوسع', en: 'Optimize & Scale' }, desc: { ar: 'تقارير شفافة ومضاعفة الميزانية على الأفضل أداءً.', en: 'Transparent reports and scaling what works.' } }
      ]
    };
  }

  getText(obj: any): string {
    if (!obj) return '';
    const lang = this.translationService.currentLang();
    if (typeof obj === 'object') {
      return obj[lang] || obj.ar || obj.en || '';
    }
    return obj;
  }

  getDeliverables(): string[] {
    if (!this.service || !this.service.deliverables) return [];
    const lang = this.translationService.currentLang();
    const otherLang = lang === 'ar' ? 'en' : 'ar';
    let list: any[] = [];
    if (Array.isArray(this.service.deliverables)) {
      list = this.service.deliverables;
    } else if (typeof this.service.deliverables === 'object') {
      list = this.service.deliverables[lang] || this.service.deliverables[otherLang] || [];
    }
    if (!Array.isArray(list)) return [];
    return list.map((item: any) => {
      if (typeof item === 'object' && item !== null) {
        return item[lang] || item[otherLang] || item.ar || item.en || item.name || '';
      }
      return String(item || '');
    }).filter((item: string) => item && item.trim().length > 0);
  }

  getStats(): any[] {
    if (!this.service || !this.service.stats) return [];
    return this.service.stats;
  }

  getWhatsAppServiceUrl(): string {
    const title = this.getText(this.service?.title);
    const isAr = this.translationService.currentLang() === 'ar';
    const text = isAr 
      ? `مرحباً وكالة ميديا جلو، أود الاستفسار عن خدمة: "${title}"`
      : `Hello Media Glow, I would like to inquire about: "${title}"`;
    return `https://wa.me/201022679250?text=${encodeURIComponent(text)}`;
  }
}
