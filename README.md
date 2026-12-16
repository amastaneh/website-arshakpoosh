<div align="center">

# ArshakPoosh (ارشک‌پوش)

**Mobile-First RTL Next.js Storefront Catalog for Men's Cotton Loungewear & Plus Sizes (XL–5XL)**

[![Next.js](https://img.shields.io/badge/Next.js-App%20Router-10253A?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-Mobile--First-C89B3C?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Deployment](https://img.shields.io/badge/Deploy-Vercel-10253A?style=flat-square&logo=vercel)](https://vercel.com/)
[![Storefront](https://img.shields.io/badge/Basalam-arshakpoosh-C89B3C?style=flat-square)](https://basalam.com/arshakpoosh)

</div>

---

## Overview

**ArshakPoosh** (`ARSHAK POOSH` / `arshakpoosh`) is a fast, mobile-first, Right-to-Left (RTL) e-commerce catalog built with **Next.js (App Router)** and **Tailwind CSS**, designed for deployment on **Vercel** via GitHub. Inspired by the historical roots of **Arshak (Arsaces)** in **Quchan (Asak)** and crafted around cotton, needle, and thread motifs, the platform presents men's breathable cotton loungewear with a strong focus on plus sizes (**XL, XXL, XXXL, XXXXL, and 5XL**).

Instead of an online checkout or payment gateway, the storefront operates as an **assisted-order display catalog** where customers browse sizes, inspect fabric texture and sizing tables, and place orders directly via **phone call (`tel:+989052420022`)** or **pre-filled SMS (`sms:+989052420022`)** containing the selected product name, color/variant, and size.

## Brand Identity & Design System

- **Brand Name (FA / EN / Handle):** `ارشک‌پوش` / `ARSHAK POOSH` / `arshakpoosh`
- **Color Palette:**
  - Deep Navy: `#10253A`
  - Warm Gold: `#C89B3C`
  - Warm Cream Background: `#FAF9F6`
  - Soft Sand Accent: `#EBD9B4`
- **Typography:**
  - Bold Display / Headings: **Lalezar**
  - Body, Descriptions & Persian Numerals: **Vazirmatn**
- **Mobile-First UX:** Thumb-friendly tap targets, sticky bottom action/navigation bars tailored for smaller mobile screens, swipeable square (`1:1`) galleries, and an uncrowded single-handed browsing flow.

## Application Routes & Architecture

- `/` — **Home:** Brand hero banner, quick category pills (`بیژامه نخی`, `شلوارک`, `زیرپوش`, `شلوار راحتی`), ready-to-order featured items, and direct order/Basalam entry points.
- `/products` — **Product Catalog:** Category and size (`XL`–`5XL`) filtering across 10 initial catalog entries (2 ready plaid cotton pajama colorways with original-resolution image galleries and default stock of `100`, plus 8 upcoming items rendered with branded "In Photo Shoot / Coming Soon" placeholder cards).
- `/products/[slug]` — **Product Detail:** Swipeable `1:1` gallery (poster + flat-lay, fabric/label macro, lifestyle, and on-model shots), price in Tomans, fabric/stitching details, size selector, Persian size chart, stock status, and sticky **Call to Order** & **SMS Order** actions.
- `/size-guide` — **Size Guide:** Persian waist and length table pending confirmed measurements for plus sizes (`XL` through `5XL`).
- `/about` — **About Brand:** Story of ArshakPoosh, Parthian heritage tied to Quchan, and cotton comfort standards.
- `/contact` — **Contact & Ordering:** Direct phone (`09052420022`), SMS ordering guide, and link to the Basalam storefront (`https://basalam.com/arshakpoosh`).
- `/admin` — **Admin Panel (Demo / JSON Export):** Password-gated mobile-friendly interface backed by a local `products.json` dataset (architected for future migration to **Neon** Postgres and cloud image uploads). Includes add/edit/delete controls, price unit dropdown (**هزار تومان** / **میلیون تومان**), placeholder upload UI, and one-click **Download Updated `products.json`** so updates can be handed to the support/deployment team.

## UI & Visual Previews

| Home Screen | Product Detail & Order Bar |
| :---: | :---: |
| ![Home UI](public/images/ui/home-mobile.jpeg) | ![Product Detail UI](public/images/ui/product-detail-mobile.jpeg) |

| Catalog & Coming-Soon Cards | Admin Panel & JSON Export |
| :---: | :---: |
| ![Catalog UI](public/images/ui/catalog-mobile.jpeg) | ![Admin Panel UI](public/images/ui/admin-mobile.jpeg) |

## Repository & Deployment Workflow

1. Push the Next.js App Router codebase to `https://github.com/amastaneh/website-arshakpoosh`.
2. Import the repository into **Vercel** and deploy with zero extra configuration (configure environment variables such as the `/admin` passcode in Vercel Project Settings rather than hardcoding secrets).
3. Manage catalog drafts in `/admin`, click **Download Updated JSON**, and commit/deliver the updated `products.json` file until connected to **Neon**.

---

<div dir="rtl" align="right">

## معرفی پروژه و معماری فنی (نسخه فارسی)

**ارشک‌پوش** (`ARSHAK POOSH` / `arshakpoosh`) یک وب‌سایت کاتالوگ فروشگاهی مدرن، سریع، کاملاً راست‌به‌چین (**RTL**) و **موبایل‌فرست (Mobile-First)** است که با **Next.js (App Router)** و **Tailwind CSS** توسعه داده می‌شود و برای استقرار روی **Vercel** از طریق **GitHub** آماده شده است. هویت بصری این فروشگاه با الهام از ریشه تاریخی **ارشک اشکانی در قوچان** و نماد **گل پنبه، سوزن و نخ** شکل گرفته و هدف اصلی آن عرضه پوشاک راحتی نخی مردانه با تمرکز ویژه بر سایزهای بزرگ (**XL، XXL، XXXL، XXXXL و 5XL**) است.

### ویژگی‌ها و منطق فروشگاهی
- **کاتالوگ نمایشی بدون درگاه پرداخت:** به جای سبد خرید و پرداخت آنلاین، هر محصول دارای دکمه‌های دسترس‌پذیر در پایین صفحه برای **«تماس برای سفارش» (`tel:+989052420022`)** و **«ارسال پیامک سفارش» (`sms:+989052420022`)** است که متن پیامک را به‌صورت خودکار با نام محصول، رنگ/طرح و سایز انتخاب‌شده آماده می‌کند.
- **طراحی کاملاً موبایل‌محور:** بهینه‌سازی ویژه برای نمایشگرهای کوچک موبایل، دکمه‌های لمسی درشت، دسترسی راحت با یک دست، تایپوگرافی خوانا با فونت **لاله‌زار (`Lalezar`)** برای تیترهای شاخص و **وزیرمتن (`Vazirmatn`)** برای متون و اعداد، در بستر رنگ‌های **سرمه‌ای تیره (`#10253A`)**، **طلایی گرم (`#C89B3C`)**، **کرم روشن (`#FAF9F6`)** و **شنی ملایم (`#EBD9B4`)**.
- **ساختار داده‌ای مرحله اول (`products.json`):** شامل **۱۰ محصول اولیه** در دسته‌بندی‌های **بیژامه نخی، شلوارک، زیرپوش و شلوار راحتی**؛ **۲ محصول اول** (دو رنگ بیژامه چهارخانه) دارای گالری تصاویر اصلی مربعی (`1:1`) و موجودی پیش‌فرض **۱۰۰ عدد** هستند و **۸ محصول دیگر** با تصویر پیش‌فرض هماهنگ با برند و برچسب «در حال عکسبرداری» نمایش داده می‌شوند.

### صفحات سایت
1. **صفحه اصلی (`/`):** معرفی برند، دسته‌بندی‌های سریع، محصولات آماده سفارش و مسیر تماس یا ورود به غرفه باسلام (`https://basalam.com/arshakpoosh`).
2. **صفحه محصولات (`/products`):** فیلتر سریع بر اساس دسته‌بندی و سایز (`XL` تا `5XL`).
3. **صفحه جزئیات محصول (`/products/[slug]`):** گالری مربعی با قابلیت سوایپ، قیمت به تومان، توضیحات جنس و دوخت، انتخابگر سایز، جدول راهنمای سایز فارسی، وضعیت موجودی و نوار ثابت تماس/پیامک.
4. **راهنمای سایزبندی (`/size-guide`):** جدول اندازه‌ها و راهنمای انتخاب سایزهای بزرگ به زبان ساده.
5. **درباره ما (`/about`):** روایت اصالت برند ارشک‌پوش، پیوند با قوچان و کیفیت بافت نخی.
6. **تماس با ما (`/contact`):** شماره تماس مستقیم `09052420022`، راهنمای سفارش تلفنی/پیامکی و لینک باسلام.
7. **پنل مدیریت (`/admin`):** پنل ساده و موبایل‌پسند با ورود رمز عبور (در فاز اول مبتنی بر `products.json` و آماده مهاجرت به دیتابیس **Neon** و آپلود ابری در فازهای بعدی) همراه با **منوی کشویی واحد قیمت («هزار تومان» / «میلیون تومان»)** و دکمه **«دانلود فایل JSON به‌روزشده»** جهت تحویل به تیم پشتیبانی برای آپلود.

### پیش‌نمایش رابط کاربری موبایل

<p align="center">
  <img src="public/images/ui/home-mobile.jpeg" width="46%" alt="نمای صفحه اصلی موبایل ارشک‌پوش" />
  <img src="public/images/ui/product-detail-mobile.jpeg" width="46%" alt="نمای صفحه محصول موبایل ارشک‌پوش" />
</p>
<p align="center">
  <img src="public/images/ui/catalog-mobile.jpeg" width="46%" alt="نمای کاتالوگ محصولات موبایل ارشک‌پوش" />
  <img src="public/images/ui/admin-mobile.jpeg" width="46%" alt="نمای پنل ادمین موبایل ارشک‌پوش" />
</p>

</div>


## Implementation status

The Next.js application is now implemented. See [IMPLEMENTATION.md](IMPLEMENTATION.md) for local setup, Vercel environment variables, JSON export workflow, and initial product-data and image limitations. The UI previews above are the supplied design references, not screenshots of the implemented site.

### Implemented storefront screenshots

| Home | Product detail | Admin |
|---|---|---|
| ![Home](docs/previews/home.jpg) | ![Detail](docs/previews/detail.jpg) | ![Admin](docs/previews/admin.jpg) |

![Desktop storefront](docs/previews/desktop.jpg)

### Original product imagery

The original 2048 × 2048 WebP assets are in [navy](public/images/navy), [brown](public/images/brown), and [brand](public/images/brand). Product pages offer a link to the unaltered full-resolution file.
