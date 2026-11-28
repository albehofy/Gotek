import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { ToastService } from '../../../services/toast.service';
import { PageSkeletonComponent } from '../../shared/page-skeleton/page-skeleton.component';

const PRESET_ICONS = [
  'fa-solid fa-bullhorn',
  'fa-solid fa-share-nodes',
  'fa-solid fa-palette',
  'fa-solid fa-camera',
  'fa-solid fa-clapperboard',
  'fa-solid fa-laptop-code',
  'fa-solid fa-chart-line',
  'fa-solid fa-film',
  'fa-solid fa-video',
  'fa-solid fa-wand-magic-sparkles',
  'fa-solid fa-crown',
  'fa-solid fa-rocket',
  'fa-solid fa-magnifying-glass-chart',
  'fa-solid fa-pen-ruler'
];

@Component({
  selector: 'app-portfolio-pages',
  standalone: true,
  imports: [CommonModule, FormsModule, PageSkeletonComponent],
  templateUrl: './portfolio-pages.component.html',
  styleUrls: ['./portfolio-pages.component.css']
})
export class PortfolioPagesComponent implements OnInit {
  private apiService = inject(ApiService);
  private toastService = inject(ToastService);

  activeSection = 'home';
  loading = false;
  saving = false;
  presetIcons = PRESET_ICONS;

  pagesData: { [key: string]: any } = {
    branding: {
      logo_url: 'assets/media-glow-logo.png',
      whatsapp: '201022679250',
      phone: '+201022679250',
      whatsapp_prefill: {
        ar: 'مرحباً وكالة ميديا جلو، أود الاستفسار عن باقات التسويق الرقمي وإدارة الحملات الإعلانية',
        en: 'Hello Media Glow Agency, I would like to inquire about digital marketing packages and ad campaigns'
      },
      fab_label: {
        ar: 'تحدث معنا',
        en: 'WhatsApp Us'
      },
      call_label: {
        ar: 'اتصل بنا',
        en: 'Call Us'
      }
    },
    home: {
      hero: {
        award_badge: {
          ar: 'وكالة التسويق الرقمي والدعاية الرائدة — إيتاي البارود · البحيرة',
          en: 'PREMIER MARKETING & PERFORMANCE AGENCY — ITAY EL BARUD · BEHEIRA · EGYPT'
        },
        title1: { ar: 'نصنع لعلامتك التجارية حضوراً', en: 'We Engineer Brand Distinction' },
        title2: { ar: 'يُضاعف مبيعاتك وأرباحك الفعلية', en: '& Maximize Commercial Revenue' },
        subtitle: {
          ar: 'وكالة تسويق رقمي ودعاية وإعلان متكاملة في إيتاي البارود بمحافظة البحيرة. نقود الحملات الإعلانية الممولة، إدارة السوشيال ميديا، تصميم الهويات البصرية، تصوير المنتجات، وتطوير المتاجر الإلكترونية.',
          en: 'Full-service digital marketing and advertising agency in Itay El Barud, Beheira, Egypt. We engineer high-ROAS ad campaigns, social media growth, brand identity, and e-commerce stores.'
        },
        btn1: { ar: 'ابدأ مشروعك الآن', en: 'Start Your Project Now' },
        reel_btn: { ar: 'تصفح نتائج أعمالنا', en: 'Explore Case Studies' },
        reel_spec_pill: '+340% ROI',
        showreel_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        showreel_poster: '/assets/hero-visual-premium.png',
        hero_image: '/assets/hero-visual-premium.png',
        hud_agency_pill: 'MEDIA GLOW AGENCY • ITAY EL BARUD HQ',
        hud_verified_pill: { ar: 'نتائج أعمال موثقة', en: 'VERIFIED RESULTS' },
        kpi_top: {
          label: { ar: 'متوسط العائد على الإعلانات', en: 'Average Ad Spend Return' },
          value: '4.8x — 6.2x',
          pill: 'ROAS ▲'
        },
        kpi_bottom: {
          label: { ar: 'استهداف دقيق وتحويل فوري', en: 'Precision Funnel Conversion' },
          value: { ar: 'البحيرة • الدلتا • مصر والخليج', en: 'Egypt & MENA Coverage' }
        },
        hud_stats: [
          { num: '+340%', label: { ar: 'نمو المبيعات', en: 'Sales Growth' } },
          { num: '450+', label: { ar: 'حملة إعلانية رابحة', en: 'Winning Campaigns' } },
          { num: '200+', label: { ar: 'شريك نجاح', en: 'Active Clients' } }
        ],
        platforms: [
          { icon: 'fa-brands fa-meta', label: 'Meta Ads Partner' },
          { icon: 'fa-brands fa-google', label: 'Google Ads' },
          { icon: 'fa-brands fa-tiktok', label: 'TikTok Business' },
          { icon: 'fa-solid fa-store', label: 'E-Commerce & Web' }
        ]
      },
      stats: {
        stat1_num: '350+',
        stat1_label: { ar: 'مشروع تم إنجازه', en: 'Completed Projects' },
        stat2_num: '450+',
        stat2_label: { ar: 'حملة إعلانية رابحة', en: 'Winning Campaigns' },
        stat3_num: '15+',
        stat3_label: { ar: 'جائزة وتكريم إبداعي', en: 'Industry Awards' },
        stat4_num: '99%',
        stat4_label: { ar: 'نسبة رضا وثقة العملاء', en: 'Client Satisfaction' }
      },
      partners: {
        caption: {
          ar: 'شركاء النجاح والعلامات التجارية التي ضاعفنا مبيعاتها في البحيرة ومصر',
          en: 'Trusted by High-Growth Brands & Businesses Across Egypt'
        },
        badge: {
          ar: 'شركاء النجاح في البحيرة ومصر',
          en: 'VERIFIED SUCCESS PARTNERS'
        },
        brands: [
          { name: 'سلسلة مطاعم قِرمز', name_en: 'QIRMIZ RESTAURANTS', icon: 'fa-solid fa-utensils', badge: '+340% مبيعات', badgeEn: '+340% Sales', logo: '' },
          { name: 'مجمع عيادات النور', name_en: 'AL-NOOR CLINICS', icon: 'fa-solid fa-stethoscope', badge: '+1,850 حجز/شهر', badgeEn: '1,850+ Bookings', logo: '' },
          { name: 'كازا للأثاث والديكور', name_en: 'CASA FURNITURE', icon: 'fa-solid fa-couch', badge: '6.2x عائد ROAS', badgeEn: '6.2x ROAS', logo: '' },
          { name: 'الدلتا للصناعات الغذائية', name_en: 'DELTA FOOD IND.', icon: 'fa-solid fa-wheat-awn', badge: '+400 نقطة بيع', badgeEn: '400+ Retail POS', logo: '' },
          { name: 'رويال فاشون للأزياء', name_en: 'ROYAL FASHION', icon: 'fa-solid fa-shirt', badge: '+3,200 طلب أونلاين', badgeEn: '3,200+ Orders', logo: '' },
          { name: 'تطبيق وصّلها للشحن', name_en: 'WASSALHA LOGISTICS', icon: 'fa-solid fa-truck-fast', badge: '+50K مستخدم', badgeEn: '50K+ Active Users', logo: '' }
        ]
      },
      services_bento: {
        eyebrow: { ar: 'حلولنا التسويقية المتكاملة', en: 'CORE AGENCY CAPABILITIES' },
        title: { ar: 'أربع ركائز متكاملة لمضاعفة مبيعاتك', en: 'Four Pillars Engineered for Growth' },
        sub: {
          ar: 'من التخطيط الاستراتيجي وإدارة الإعلانات الممولة حتى التصوير وبناء المتاجر الإلكترونية.',
          en: 'From performance ad funnels and social media growth to commercial photography and e-commerce.'
        },
        pillars: [
          {
            badge: { ar: 'الإعلانات الممولة ومضاعفة المبيعات', en: 'PERFORMANCE & PAID ADS' },
            icon: 'fa-solid fa-bullhorn',
            title: { ar: 'إدارة الحملات الإعلانية الممولة', en: 'Paid Ads & Performance Scaling' },
            desc: {
              ar: 'استراتيجيات إعلانية دقيقة على Meta وTikTok وGoogle تضمن أقل تكلفة للعميل وأعلى عائد استثماري ROAS.',
              en: 'Precision ad funnels across Meta, TikTok & Google engineered for lowest CPA and highest ROAS.'
            },
            tags_str: 'Meta & Instagram Ads, TikTok & Snapchat Ads, Google Search & Shopping, ROAS Optimization',
            btn_text: { ar: 'استكشف خطط الإعلانات الممولة', en: 'Explore Ad Strategies' },
            url: '/services/digital-marketing'
          },
          {
            badge: { ar: 'إدارة السوشيال ميديا', en: 'SOCIAL MEDIA GROWTH' },
            icon: 'fa-solid fa-share-nodes',
            title: { ar: 'إدارة وتنمية صفحات السوشيال ميديا', en: 'Social Media Management' },
            desc: {
              ar: 'خطة محتوى شهرية متكاملة، كتابة نصوص بيعية، تصميم بوستات حصرية، وإنتاج فيديوهات ريلز احترافية.',
              en: 'Monthly content calendars, high-converting copy, bespoke designs, and viral reels production.'
            },
            tags_str: '',
            btn_text: { ar: 'باقات إدارة الصفحات', en: 'Social Media Plans' },
            url: '/services/social-media'
          },
          {
            badge: { ar: 'الهوية البصرية والتغليف', en: 'BRAND IDENTITY & DESIGN' },
            icon: 'fa-solid fa-palette',
            title: { ar: 'تصميم الهوية البصرية والشعارات', en: 'Brand Identity & Packaging' },
            desc: {
              ar: 'ابتكار شعارات وهويات بصرية متكاملة، تغليف منتجات، ومنيوهات ومطبوعات تمنح مشروعك حضوراً فريداً.',
              en: 'Iconic logos, full brand books, retail packaging, and corporate print systems.'
            },
            tags_str: '',
            btn_text: { ar: 'استعراض أعمال الهوية', en: 'Explore Branding' },
            url: '/services/brand-identity'
          },
          {
            badge: { ar: 'تصوير المنتجات وتطوير المتاجر', en: 'PHOTO & E-COMMERCE' },
            icon: 'fa-solid fa-camera',
            title: { ar: 'تصوير المنتجات وبناء المتاجر الإلكترونية', en: 'Product Photography & E-Commerce' },
            desc: {
              ar: 'جلسات تصوير احترافية للمنتجات والأطعمة مع تطوير متاجر إلكترونية سريعة مربوطة ببوابات الدفع والشحن.',
              en: 'Studio & on-location commercial photography paired with high-converting e-commerce stores.'
            },
            tags_str: 'Commercial Product Shoots, Restaurant & Menu Styling, Fast E-Commerce Stores, Payment & Shipping Integration',
            btn_text: { ar: 'احجز جلسة تصوير أو متجر إلكتروني', en: 'Book Shoot or Store' },
            url: '/services/web-ecommerce'
          }
        ]
      },
      work_header: {
        eyebrow: { ar: 'أعمال مختارة', en: 'SELECTED WORKS' },
        title: { ar: 'قصص نجاح وأعمال تتحدث بالأرقام', en: 'Case Studies Backed by Real Numbers' },
        viewall: { ar: 'استعراض كل الأعمال', en: 'View All Works' }
      },
      workflow: {
        eyebrow: { ar: 'منهجية العمل', en: 'OUR METHODOLOGY' },
        title: { ar: 'أربع خطوات واضحة نحو مضاعفة المبيعات', en: 'Four Proven Steps to Scale Revenue' },
        steps: [
          {
            icon: 'fa-solid fa-magnifying-glass-chart',
            title: { ar: 'تحليل السوق والمنافسين', en: 'Market & Competitor Audit' },
            desc: { ar: 'دراسة شاملة لنشاطك، جمهورك المستهدف، ونقاط القوة لدى منافسيك لبناء خطة دقيقة.', en: 'Deep research into your niche, target buyers, and competitors to craft a winning strategy.' }
          },
          {
            icon: 'fa-solid fa-pen-ruler',
            title: { ar: 'صناعة المحتوى والهوية', en: 'Creative & Content Production' },
            desc: { ar: 'جلسات تصوير احترافية، تصميمات إعلانية جذابة، وكتابة محتوى تسويقي مقنع.', en: 'Commercial shoots, scroll-stopping ad creatives, and persuasive Arabic & English copy.' }
          },
          {
            icon: 'fa-solid fa-bullhorn',
            title: { ar: 'إطلاق الحملات الممولة', en: 'Precision Campaign Launch' },
            desc: { ar: 'تشغيل الإعلانات باستهداف جغرافي وشرائي دقيق مع اختبار A/B المستمر لأفضل أداء.', en: 'Geo-targeted and audience-segmented ad launches with continuous creative A/B testing.' }
          },
          {
            icon: 'fa-solid fa-chart-line',
            title: { ar: 'التحسين ومضاعفة العائد', en: 'Optimization & Scaling' },
            desc: { ar: 'متابعة يومية وتقارير أسبوعية شفافة لخفض تكلفة العميل ومضاعفة المبيعات.', en: 'Daily tracking and transparent reporting to cut acquisition costs and scale profits.' }
          }
        ]
      },
      testimonials_header: {
        eyebrow: { ar: 'شهادات شركاء النجاح', en: 'CLIENT ENDORSEMENTS' },
        title: { ar: 'ماذا يقول عملاؤنا عن النتائج؟', en: 'What Our Partners Say' }
      },
      faq_sidebar: {
        eyebrow: { ar: 'الأسئلة الشائعة واستشارات النمو', en: 'FAQ & GROWTH INTELLIGENCE' },
        title: { ar: 'كل ما تحتاج معرفته عن خدمات التسويق معنا', en: 'Everything You Need To Know Before Scaling' },
        sub: {
          ar: 'جمعنا لك هنا أهم التفاصيل المتعلقة بخطط الإعلانات الممولة، إدارة السوشيال ميديا، تصوير المنتجات، وتكاليف ونماذج التعاقد المباشر مع ميديا جلو.',
          en: 'Clear, transparent answers on paid ad funnels, social media management, turnaround timelines, and growth deliverables.'
        },
        help_badge: { ar: 'مستشار التسويق متاح الآن', en: 'MARKETING STRATEGIST ONLINE' },
        help_title: { ar: 'لديك أهداف نمو خاصة بمشروعك؟', en: 'Have a custom growth brief?' },
        help_desc: {
          ar: 'تحدث مع فريق خبراء التسويق مباشرة للحصول على دراسة مبدئية وخطة إعلانية مقترحة فوراً.',
          en: 'Connect directly with our senior strategists for immediate scope analysis and preliminary growth plan.'
        },
        help_btn: { ar: 'محادثة فورية عبر واتساب', en: 'Chat via WhatsApp Now' }
      },
      cta: {
        eyebrow: { ar: 'هل أنت مستعد لمضاعفة مبيعاتك؟', en: 'Ready to Scale Your Revenue?' },
        title: { ar: 'دعنا نبني لعلامتك التجارية خطة تسويق تحقق أرباحاً حقيقية', en: 'Let’s Engineer Your Next High-ROAS Marketing Campaign' },
        sub: {
          ar: 'تواصل مباشرة مع فريق وكالة ميديا جلو في إيتاي البارود لمناقشة أهداف نشاطك التجاري والحصول على خطة تسويقية وعرض سعر مفصل.',
          en: 'Connect directly with our marketing strategists in Itay El Barud, Beheira to plan your upcoming campaign and growth roadmap.'
        },
        btn: { ar: 'احجز استشارتك التسويقية المجانية', en: 'Book Your Free Strategy Session' },
        btn2: { ar: 'تصفح الأعمال السابقة', en: 'Browse Works' }
      }
    },
    navigation: {
      brand_name: { ar: 'ميديا جلو', en: 'Media Glow' },
      studio_badge: 'AGENCY',
      links: {
        home: { ar: 'الرئيسية', en: 'Home' },
        services: { ar: 'الخدمات', en: 'Services' },
        work: { ar: 'الأعمال', en: 'Work' },
        about: { ar: 'عن الوكالة', en: 'About' },
        blogs: { ar: 'المدونة', en: 'Insights' },
        contact: { ar: 'تواصل معنا', en: 'Contact' }
      },
      cta_btn: { ar: 'ابدأ مشروعك', en: 'Start Project' }
    },
    about: {
      hero: {
        eyebrow: { ar: 'عن الوكالة', en: 'About Agency' },
        hud_pill: 'ITAY EL BARUD • BEHEIRA • EGYPT',
        title1: { ar: 'نبني علامات تجارية', en: 'We Build Brands' },
        title2: { ar: 'تترك أثراً حقيقياً', en: 'That Make An Impact' },
        sub: {
          ar: 'وكالة تسويق رقمي ودعاية وإعلان متكاملة في إيتاي البارود بمحافظة البحيرة، نجمع بين الفكر الاستراتيجي، الهوية البصرية الجذابة، وإدارة الحملات الممولة عالية العائد لنمو نشاطك التجاري.',
          en: 'Media Glow is a premier full-service marketing & advertising agency headquartered in Itay El Barud, Beheira, Egypt.'
        }
      },
      metrics: [
        { num: '8+', label: { ar: 'سنوات من الخبرة في السوق المصري', en: 'Years of Excellence' } },
        { num: '200+', label: { ar: 'حملة تسويقية ناجحة', en: 'Winning Campaigns' } },
        { num: '15+', label: { ar: 'جوائز وتكريمات إقليمية', en: 'Industry Accolades' } },
        { num: '100%', label: { ar: 'التزام بتحقيق أعلى عائد ROAS', en: 'Commitment to ROI' } }
      ],
      manifesto: {
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85',
        hud_label: 'MEDIA GLOW AGENCY • ITAY EL BARUD HQ',
        eyebrow: { ar: 'منهجية ورؤية الوكالة', en: 'THE AGENCY ETHOS' },
        title: {
          ar: 'التسويق الرقمي ليس مجرد بوستات وإعلانات عابرة، بل هو منظومة نمو تضاعف المبيعات وتبني علامات تجارية رائدة',
          en: 'Digital Marketing is Not Just Ephemeral Posts; It is a Complete Growth Engine for Revenue and Authority'
        },
        desc: {
          ar: 'تأسست وكالة ميديا جلو في قلب مدينة إيتاي البارود بمحافظة البحيرة لتكون الشريك الاستراتيجي لرواد الأعمال وأصحاب المشروعات الطموحة في الدلتا وجميع محافظات مصر والخليج العربي. نحن لا نقدم خدمات روتينية، بل نصمم استراتيجيات تسويق موجهة نحو النتائج المادية، تجمع بين التحليل الدقيق لسلوك المستهلك، الإعلانات الممولة عالية العائد، والتصاميم الراقية.',
          en: 'Media Glow was founded in Itay El Barud, El Beheira Governorate, Egypt, to be the benchmark strategic marketing partner for visionary enterprises across the Nile Delta, Egypt, and the Gulf.'
        },
        chips: [
          { icon: 'fa-solid fa-bullhorn', label: { ar: 'إعلانات ممولة عالية العائد (ROAS)', en: 'High-ROAS Paid Ads' } },
          { icon: 'fa-solid fa-share-nodes', label: { ar: 'إدارة ونمو السوشيال ميديا', en: 'Social Media Growth' } },
          { icon: 'fa-solid fa-cart-shopping', label: { ar: 'متاجر وتصوير منتجات احترافي', en: 'E-Commerce & Product Shoots' } }
        ]
      },
      principles_header: {
        eyebrow: { ar: 'مبادئنا الراسخة', en: 'OUR CORE PILLARS' },
        title: { ar: 'مبادئ ثابتة تحكم كل حملة ننفذها', en: 'Principles That Govern Every Campaign' },
        sub: {
          ar: 'التزام لا يقبل المساومة بالتميز الفني، الشفافية التامة، وتحقيق أعلى عائد ملموس لشركائنا.',
          en: 'An uncompromising commitment to artistic mastery, total transparency, and measurable enterprise ROI.'
        }
      },
      principles: [
        {
          num: '01',
          icon: 'fa-solid fa-eye',
          title: { ar: 'الوضوح التام', en: 'Total Clarity' },
          desc: { ar: 'لا تعقيد ولا مصطلحات مبهمة — بنشاركك كل خطوة وخطة عمل بوضوح وشفافية.', en: 'No jargon or guesswork — we share every step, milestone, and metric with complete transparency.' }
        },
        {
          num: '02',
          icon: 'fa-solid fa-chart-line',
          title: { ar: 'التركيز على العائد', en: 'ROI Driven' },
          desc: { ar: 'هدفنا مش مجرد أرقام وإعجابات، هدفنا زيادة مبيعاتك ونمو علامتك في السوق.', en: 'Our goal is not vanity likes, but tangible customer growth and bottom-line revenue.' }
        },
        {
          num: '03',
          icon: 'fa-solid fa-gem',
          title: { ar: 'حرفية التفاصيل', en: 'Craft in Detail' },
          desc: { ar: 'من الخطوط والألوان حتى سرعة تحميل الكود، كل تفصيلة معمولة بعناية.', en: 'From typography and palette to page speed and code architecture, everything is polished.' }
        }
      ],
      timeline_header: {
        eyebrow: { ar: 'محطات الرحلة', en: 'OUR MILESTONES' },
        title: { ar: 'رحلة نمو وتوسع استراتيجي مستمر', en: 'A Continuous Trajectory of Strategic Expansion' }
      },
      team_header: {
        eyebrow: { ar: 'القيادة الإبداعية', en: 'EXECUTIVE LEADERSHIP' },
        title: { ar: 'فريق خبراء التسويق والإبداع', en: 'Visionary Directors & Strategists Behind The Studio' },
        sub: {
          ar: 'نخبة من استراتيجيي التسويق والمصممين والمصورين ومديري الإعلانات الملتزمين بصناعة الفارق التاريخي لعلامتك.',
          en: 'World-class directors, cinematographers, and growth partners dedicated to scaling your brand authority.'
        }
      }
    },
    services: {
      hero: {
        eyebrow: { ar: 'ماذا نقدّم', en: 'What We Deliver' },
        hud_pill: 'META • GOOGLE • TIKTOK',
        title: { ar: 'خدمات التسويق الرقمي والإنتاج الإبداعي', en: 'Digital Marketing & Creative Production' },
        desc: {
          ar: 'من الحملات الإعلانية الممولة وإدارة السوشيال ميديا حتى تصوير المنتجات وتطوير المتاجر الإلكترونية.',
          en: 'From high-ROAS paid ad campaigns and social media management to commercial photography and e-commerce stores.'
        }
      },
      metrics: [
        { num: '4.8x', label: { ar: 'متوسط عائد الإعلانات الممولة ROAS', en: 'Average Paid Ad ROAS' } },
        { num: '200+', label: { ar: 'علامة تجارية وشريك نجاح', en: 'Partner Brands Scaled' } },
        { num: '15M+', label: { ar: 'وصول إعلاني للجمهور المستهدف', en: 'Targeted Audience Reach' } },
        { num: '99.4%', label: { ar: 'نسبة رضا واعتماد العملاء', en: 'Client Satisfaction Rate' } }
      ],
      methodology: {
        eyebrow: { ar: 'منهجية التسويق ونمو المبيعات', en: 'MARKETING & GROWTH WORKFLOW' },
        title: { ar: 'مسار واضح من دراسة السوق حتى مضاعفة الأرباح', en: 'From Market Research to Scaled Revenue' },
        sub: {
          ar: 'منهجية عمل شفافة تعتمد على البيانات وتضمن لك نتائج قابلة للقياس والتسليم في المواعيد المحددة.',
          en: 'A transparent, data-driven pipeline that delivers measurable results on schedule.'
        }
      }
    },
    portfolio: {
      hero: {
        eyebrow: { ar: 'أعمالنا المختارة', en: 'Selected Works' },
        hud_pill: 'GROWTH & PERFORMANCE',
        title: { ar: 'حملات ونتائج تتحدث عن نفسها', en: 'Campaigns & Results That Speak For Themselves' },
        desc: {
          ar: 'نستعرض جانباً من أحدث الحملات الإعلانية، الهويات البصرية، والمتاجر الإلكترونية التي حققت نمواً قياسياً لشركائنا.',
          en: 'A curated showcase of recent ad campaigns, brand identities, and e-commerce platforms delivering measurable growth.'
        }
      },
      metrics: [
        { num: '450+', label: { ar: 'حملات تسويقية ناجحة', en: 'Successful Campaigns' } },
        { num: '4.8x', label: { ar: 'متوسط عائد الإعلانات (ROAS)', en: 'Average Ad ROAS' } },
        { num: '99.4%', label: { ar: 'نسبة اعتماد ورضا الشركاء', en: 'Client Satisfaction' } },
        { num: '15+', label: { ar: 'جوائز وإشادات إقليمية', en: 'Awards & Recognitions' } }
      ]
    },
    blogs: {
      hero: {
        tag: { ar: 'الرؤى والمدونة', en: 'Insights & Knowledge' },
        hud_pill: 'EDITORIAL DISPATCH',
        title: { ar: 'مقالات وأسرار التسويق الرقمي ونمو المبيعات', en: 'Digital Marketing & Growth Insights' },
        desc: {
          ar: 'أحدث التحليلات والدروس المستفادة في الإعلانات الممولة، بناء العلامات التجارية، وتصوير المنتجات.',
          en: 'The latest strategies and lessons in performance marketing, brand building, and commercial production.'
        }
      }
    },
    contact: {
      hero: {
        eyebrow: { ar: 'تواصل مع الوكالة', en: 'Contact Our Agency' },
        hud_pill: 'DIRECT AGENCY HOTLINE',
        title: { ar: 'دعنا نصنع لعلامتك نمواً لا يُنسى', en: 'Let Us Engineer Unforgettable Growth' },
        desc: {
          ar: 'تحدث مباشرة مع فريق التسويق والإخراج لمناقشة أهداف مشروعك وتقدير الميزانية وجدول التنفيذ.',
          en: 'Speak directly with our marketing strategists and producers to bring your project to life.'
        }
      },
      guarantees: [
        { icon: 'fa-solid fa-clock-rotate-left', text: { ar: 'رد رسمي وسريع خلال أقل من 12 ساعة', en: 'Sub-12h Response SLA' } },
        { icon: 'fa-solid fa-shield-halved', text: { ar: 'سرية تامة لحساباتك وبياناتك NDA', en: '100% Strict NDA Protection' } },
        { icon: 'fa-solid fa-handshake', text: { ar: 'خطة عمل وتقدير ميزانية تسويقية مجاناً', en: 'Complimentary Growth Analysis' } }
      ],
      whatsapp_card: {
        badge: { ar: 'قناة الواتساب الفورية المباشرة', en: 'EXECUTIVE VIP HOTLINE' },
        title: { ar: 'تفضّل المحادثة السريعة مع مستشار التسويق؟', en: 'Prefer Direct Strategist Communication?' },
        desc: {
          ar: 'فريق التسويق والإدارة التنفيذية متاح للإجابة على استفساراتك وتقديم تقديرات الميزانية والجدول الزمني فوراً.',
          en: 'Our senior strategists are on standby to assess your marketing brief, packages, and feasibility.'
        },
        btn: { ar: 'بدء محادثة واتساب الآن', en: 'Connect via WhatsApp' }
      },
      email: 'hello@mediaglowegypt.com',
      phone: '+20 102 267 9250',
      whatsapp: '201022679250',
      location: { ar: 'إيتاي البارود، البحيرة • القاهرة • الإسكندرية', en: 'Itay El Barud, Beheira • Cairo • Alexandria' },
      hours: { ar: 'السبت – الخميس: 10:00 ص – 7:00 م', en: 'Sat – Thu: 10:00 AM – 7:00 PM' }
    },
    footer: {
      desc: {
        ar: 'وكالة متكاملة للتسويق الرقمي، الإعلانات الممولة، الهويات البصرية، وتصوير المنتجات للشركات الطموحة.',
        en: 'Full-service agency for digital marketing, paid ads, brand identity, and commercial production.'
      },
      email: 'hello@mediaglowegypt.com',
      phone: '+20 102 267 9250',
      address: { ar: 'إيتاي البارود، البحيرة • القاهرة • الإسكندرية', en: 'Itay El Barud, Beheira • Cairo • Alexandria' },
      socials: {
        facebook: 'https://facebook.com/mediaglowagency',
        instagram: 'https://instagram.com/mediaglowagency',
        tiktok: 'https://tiktok.com/@mediaglowagency',
        whatsapp: 'https://wa.me/201022679250',
        linkedin: '',
        twitter: ''
      },
      newsletter: {
        badge: { ar: 'النشرة البريدية الإبداعية', en: 'VIP CREATIVE NEWSLETTER' },
        title: { ar: 'كن أول من يطّلع على أحدث إنتاجاتنا واستراتيجيات النمو', en: 'Stay Ahead with Exclusive Production Insights & Industry Trends' }
      },
      copy: { ar: '© 2026 ميديا جلو للتسويق والإنتاج الإعلامي. جميع الحقوق محفوظة.', en: '© 2026 Media Glow Marketing & Production. All rights reserved.' },
      made: { ar: 'تسويق وإنتاج بمعايير عالمية', en: 'Global-Standard Marketing & Production' }
    }
  };

  sections = [
    { id: 'home', icon: 'fa-solid fa-house', labelAr: 'الصفحة الرئيسية والشوريل والركائز', labelEn: 'Home, Hero & Sections' },
    { id: 'branding', icon: 'fa-solid fa-palette', labelAr: 'الشعار والواتساب العائم (Branding)', labelEn: 'Logo & Floating WhatsApp' },
    { id: 'navigation', icon: 'fa-solid fa-compass', labelAr: 'شريط التنقل والترويسة (Header)', labelEn: 'Header & Navigation' },
    { id: 'about', icon: 'fa-solid fa-building-user', labelAr: 'صفحة عن الوكالة (About Page)', labelEn: 'About Page' },
    { id: 'services', icon: 'fa-solid fa-toolbox', labelAr: 'صفحة دليل الخدمات (Services)', labelEn: 'Services Page' },
    { id: 'portfolio', icon: 'fa-solid fa-diagram-project', labelAr: 'صفحة معرض الأعمال (Portfolio)', labelEn: 'Portfolio Page' },
    { id: 'blogs', icon: 'fa-solid fa-newspaper', labelAr: 'صفحة المقالات (Blogs Page)', labelEn: 'Blogs Page' },
    { id: 'contact', icon: 'fa-solid fa-headset', labelAr: 'صفحة التواصل والبيانات (Contact)', labelEn: 'Contact Page' },
    { id: 'footer', icon: 'fa-solid fa-sliders', labelAr: 'تذييل الموقع والسوشيال (Footer)', labelEn: 'Footer & Socials' }
  ];

  ngOnInit() {
    this.loadCurrentPageData(this.activeSection);
  }

  setSection(sectionId: string) {
    this.activeSection = sectionId;
    this.loadCurrentPageData(sectionId);
  }

  loadCurrentPageData(page: string) {
    this.loading = true;
    this.apiService.getPageContent(page).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res && res.data && typeof res.data === 'object' && Object.keys(res.data).length > 0) {
          this.mergeData(page, res.data);
        }
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private mergeData(page: string, incoming: any) {
    if (!incoming || typeof incoming !== 'object') return;
    const current = this.pagesData[page] || {};
    this.deepMerge(current, incoming);
    this.pagesData[page] = current;
  }

  private deepMerge(target: any, source: any) {
    for (const key of Object.keys(source)) {
      if (source[key] instanceof Object && !Array.isArray(source[key])) {
        if (!target[key]) Object.assign(target, { [key]: {} });
        this.deepMerge(target[key], source[key]);
      } else {
        Object.assign(target, { [key]: source[key] });
      }
    }
  }

  savePageData(page: string) {
    this.saving = true;
    this.apiService.updatePageContent(page, this.pagesData[page]).subscribe({
      next: () => {
        this.saving = false;
        this.toastService.success(`تم حفظ بيانات قسم (${this.getSectionLabel(page)}) بنجاح!`);
      },
      error: () => {
        this.saving = false;
        this.toastService.error(`حدث خطأ أثناء حفظ بيانات قسم ${page}`);
      }
    });
  }

  getSectionLabel(id: string): string {
    const s = this.sections.find(x => x.id === id);
    return s ? s.labelAr : id;
  }

  setPillarIconType(pillar: any, type: 'icon' | 'image') {
    pillar.icon_type = type;
    if (type === 'icon' && (!pillar.icon || pillar.icon.startsWith('http') || pillar.icon.includes('/'))) {
      pillar.icon = 'fa-solid fa-bullhorn';
    } else if (type === 'image' && (!pillar.icon || !pillar.icon.includes('/'))) {
      pillar.icon = '/assets/media-glow-icon.png';
    }
  }

  addBrandPartner() {
    if (!this.pagesData['home'].partners) {
      this.pagesData['home'].partners = { caption: { ar: '', en: '' }, badge: { ar: '', en: '' }, brands: [] };
    }
    this.pagesData['home'].partners.brands.push({
      name: 'علامة جديدة',
      name_en: 'NEW BRAND',
      icon: 'fa-solid fa-award',
      badge: '+200% نمو',
      badgeEn: '+200% Growth',
      logo: ''
    });
  }

  removeBrandPartner(index: number) {
    this.pagesData['home'].partners.brands.splice(index, 1);
  }

  addHeroPlatform() {
    if (!this.pagesData['home'].hero.platforms) {
      this.pagesData['home'].hero.platforms = [];
    }
    this.pagesData['home'].hero.platforms.push({ icon: 'fa-solid fa-bolt', label: 'New Platform' });
  }

  removeHeroPlatform(index: number) {
    this.pagesData['home'].hero.platforms.splice(index, 1);
  }

  isImageUrl(val: string): boolean {
    if (!val) return false;
    return val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/') || val.startsWith('data:') || /\.(png|jpg|jpeg|svg|webp|gif)$/i.test(val);
  }
}
