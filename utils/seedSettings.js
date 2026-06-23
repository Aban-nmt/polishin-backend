require('dotenv').config();
const mongoose = require('mongoose');
const Settings = require('../models/Settings');

const defaultSettings = [
  // ── SEO ──
  { key: 'seo_site_title',       value: 'PoliShin | پولیش حرفه‌ای برای کافه شما', group: 'seo', label: 'عنوان سایت' },
  { key: 'seo_site_description', value: 'دستگاه حرفه‌ای پولیش لیوان و ظروف شیشه‌ای برای کافه‌ها و رستوران‌ها. براق، بهداشتی، سریع.', group: 'seo', label: 'توضیحات متا' },
  { key: 'seo_keywords',         value: 'پولیش لیوان,دستگاه پولیش کافه,براق کردن لیوان,تجهیزات کافه,PoliShin', group: 'seo', label: 'کلمات کلیدی' },
  { key: 'seo_og_title',         value: 'PoliShin | پولیش حرفه‌ای برای کافه شما', group: 'seo', label: 'عنوان Open Graph' },
  { key: 'seo_og_description',   value: 'دستگاه پولیش لیوان و ظروف شیشه‌ای با تکنولوژی گرما و چرخش هوشمند', group: 'seo', label: 'توضیحات Open Graph' },
  { key: 'seo_og_image',         value: '', group: 'seo', label: 'تصویر Open Graph' },

  // ── HERO ──
  { key: 'hero_badge',       value: 'تکنولوژی جدید پولیش ظروف', group: 'hero', label: 'متن بج هیرو' },
  { key: 'hero_title_1',     value: 'کافه شما لایق', group: 'hero', label: 'خط اول عنوان' },
  { key: 'hero_title_2',     value: 'براق‌ترین لیوان‌هاست', group: 'hero', label: 'خط دوم عنوان (طلایی)' },
  { key: 'hero_description', value: 'PoliShin با ترکیب گرما و چرخش هوشمند، لیوان‌ها و ظروف شیشه‌ای شما را در کمترین زمان، بهداشتی و کاملاً براق می‌کند.', group: 'hero', label: 'توضیحات هیرو' },
  { key: 'hero_image',       value: '', group: 'media', label: 'تصویر هیرو' },

  // ── STATS ──
  { key: 'stat_1_number', value: '۵ میله', group: 'stats', label: 'آمار ۱ — عدد' },
  { key: 'stat_1_label',  value: 'پولیش همزمان', group: 'stats', label: 'آمار ۱ — توضیح' },
  { key: 'stat_2_number', value: '۳۶۰°', group: 'stats', label: 'آمار ۲ — عدد' },
  { key: 'stat_2_label',  value: 'چرخش کامل', group: 'stats', label: 'آمار ۲ — توضیح' },
  { key: 'stat_3_number', value: '۱۰۰٪', group: 'stats', label: 'آمار ۳ — عدد' },
  { key: 'stat_3_label',  value: 'بهداشتی', group: 'stats', label: 'آمار ۳ — توضیح' },
  { key: 'stat_4_number', value: '۳۰٪', group: 'stats', label: 'آمار ۴ — عدد' },
  { key: 'stat_4_label',  value: 'ارزان‌تر از رقبا', group: 'stats', label: 'آمار ۴ — توضیح' },

  // ── PRODUCT ──
  { key: 'product_image_main',  value: '', group: 'media', label: 'تصویر اصلی محصول' },
  { key: 'product_image_side',  value: '', group: 'media', label: 'تصویر جانبی محصول' },
  { key: 'product_image_top',   value: '', group: 'media', label: 'تصویر بالای محصول' },
  { key: 'product_image_poles', value: '', group: 'media', label: 'تصویر میله‌ها' },

  // ── SPECS ──
  { key: 'spec_poles',      value: '۵ میله', group: 'specs', label: 'تعداد میله‌ها' },
  { key: 'spec_center',     value: 'نگهدارنده لیوان', group: 'specs', label: 'میله مرکزی' },
  { key: 'spec_layout',     value: 'X (ایکس) — ۴ میله', group: 'specs', label: 'چیدمان میله‌ها' },
  { key: 'spec_thread',     value: 'نخ مخصوص پولیش', group: 'specs', label: 'جنس نخ پولیش' },
  { key: 'spec_heating',    value: 'المنت داخلی', group: 'specs', label: 'سیستم گرمایش' },
  { key: 'spec_display',    value: 'LCD — نمایش دما', group: 'specs', label: 'نمایشگر' },
  { key: 'spec_ui',         value: 'لمسی — بدون دکمه فیزیکی', group: 'specs', label: 'رابط کاربری' },
  { key: 'spec_usage',      value: 'کافه، رستوران، هتل', group: 'specs', label: 'کاربرد' },
  { key: 'spec_vessels',    value: 'لیوان، ماگ، استکان، گیلاس', group: 'specs', label: 'ظروف مناسب' },

  // ── ABOUT ──
  { key: 'about_title',    value: 'ما چه کسانی هستیم؟', group: 'about', label: 'عنوان درباره ما' },
  { key: 'about_p1',       value: 'PoliShin از یک ایده ساده متولد شد: چرا باید پولیش لیوان در کافه‌ها هنوز به روش دستی و غیربهداشتی انجام شود؟', group: 'about', label: 'پاراگراف اول' },
  { key: 'about_p2',       value: 'ما یک تیم متخصص در تجهیزات کافه هستیم که سال‌هاست در صنعت F&B ایران فعالیت می‌کنیم. مشاهده مشکلات کافه‌داران ما را به ساخت این دستگاه ترغیب کرد.', group: 'about', label: 'پاراگراف دوم' },
  { key: 'about_p3',       value: 'هدف ما ساده است: ارائه محصولی با کیفیت بالا، قیمت مناسب، و خدمات پس از فروش قابل اعتماد به کافه‌داران سراسر ایران.', group: 'about', label: 'پاراگراف سوم' },
  { key: 'about_image',    value: '', group: 'media', label: 'تصویر درباره ما' },

  // ── CONTACT ──
  { key: 'contact_phone',   value: '', group: 'contact', label: 'شماره تلفن' },
  { key: 'contact_email',   value: 'info@polishin.ir', group: 'contact', label: 'ایمیل' },
  { key: 'contact_address', value: 'تهران، ایران', group: 'contact', label: 'آدرس' },
  { key: 'contact_hours',   value: 'شنبه تا چهارشنبه — ۹ تا ۱۸', group: 'contact', label: 'ساعات کاری' },
  { key: 'contact_instagram', value: '', group: 'contact', label: 'اینستاگرام' },
  { key: 'contact_telegram',  value: '', group: 'contact', label: 'تلگرام' },
  { key: 'contact_whatsapp',  value: '', group: 'contact', label: 'واتساپ' },
];

const seedSettings = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected...');

    let added = 0, skipped = 0;
    for (const s of defaultSettings) {
      const exists = await Settings.findOne({ key: s.key });
      if (!exists) {
        await Settings.create(s);
        added++;
      } else skipped++;
    }

    console.log(`✅ Settings seeded: ${added} added, ${skipped} already existed`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seedSettings();
