# بازی‌های قابل اجرا داخل AIGAMERIA — گزارش اجرای داخلی

قاعدهٔ جدید: یک بازی فقط وقتی **Playable in AIGAMERIA** است که واقعاً داخل
قاب Console TV اجرا شود (رندر شود، صفحهٔ خطا نباشد و ورودی واقعی یا حرکت خود
بازی تصویر را تغییر دهد). لینک خارجی به‌تنهایی وضعیت Playable نیست.

شواهد: پروب `console-inner-runtime`، job **156211674285** (Chromium، هر بازی
یک بار به‌صورت مستقیم و یک بار داخل iframe یک صفحه، دقیقاً همان‌طور که Console
TV اجرا می‌کند) — artifact: `console-inner-runtime`، نتایج در
`tests/inner-runtime/report/inner-runtime.json`.

## بازی‌های تأییدشده داخل AIGAMERIA (۳ بازی)

| بازی | آدرس | شاهد واقعی |
|---|---|---|
| Chrome Dino | https://chromedino.com/ | قاب رندر شد (۱۳۶ KB تصویر، canvas، ۴ کنترل)، ورودی واقعی تصویر را تغییر داد |
| Battle City | https://battle-city.berrry.app/ | قاب رندر شد (canvas، ۱۲ کنترل)، بازی داخل قاب در حال حرکت بود |
| River Raid | https://plicerin.github.io/riverraid-rom-port/ | قاب رندر شد (۳۰۲ KB تصویر، canvas)، ورودی واقعی تصویر را تغییر داد |

## بازی‌هایی که دیگر Playable نمایش داده نمی‌شوند (و علت)

| بازی | نتیجهٔ پروب | علت |
|---|---|---|
| A Dark Room | داخل قاب رندر شد (متن بازی «A Dark Room / light fire»)، ولی ورودی پروب تصویر را تغییر نداد | تعامل تأیید نشد؛ تا اثبات بعدی Not Playable |
| Astray | داخل قاب رندر شد (۵۹۱ KB، canvas، «Level 1»)، ولی ورودی پروب تغییر نداد | تعامل تأیید نشد؛ تا اثبات بعدی Not Playable |
| Hextris | **قاب خطا داد** (frame error page) و بارگذاری مستقیم هم در پروب ناموفق بود | سایت framing را رد می‌کند؛ داخل AIGAMERIA اجرا نمی‌شود |
| Tomb Raider (OpenLara) | داخل قاب رندر/حرکت داشت و ورودی تغییر داد، ولی آرشیو خودش آن را `BROKEN` ثبت کرده (سطح خالی در پروب ۲۰۲۶-۱۲-۱۷) و مجوز موتور BSD-2 مالکیت دمو/دیتای تجاری را روشن نمی‌کند | طبق دستور فقط دموی مجاز ملاک است و اثبات کافی ندارد → Not Playable |

## بقیهٔ بازی‌ها (۴۱ بازی)

در آرشیو هیچ نسخهٔ مرورگری تأییدشده ندارند (`EXTERNAL_ONLY`، `NEEDS_ASSETS`،
`BROKEN`، `UNAVAILABLE`، `UNVERIFIED`) — همه **Not Playable in AIGAMERIA**
هستند؛ لینک سایت خودشان فقط به‌عنوان «روی سایت خودش اجرا می‌شود» در کارت
وضعیت نشان داده می‌شود، نه دکمهٔ Play. جدول کامل هر ۴۸ بازی در
`docs/console-tv/ARCHIVE-AUDIT.md`.

## تغییرات کد

- `apps/web/game-library/inner-verified.js` (جدید): فهرست تأییدشده‌ها + علت
  Not Playable بودن بقیه، با ارجاع به job پروب.
- `apps/web/game-player/runtime.js`: `gameRuntime` فقط برای سه بازی تأییدشده
  Play می‌دهد (iframe داخل تلویزیون)؛ بقیه کارت «Not Playable in AIGAMERIA»
  با علت و لینک سایت خودشان (بدون شمردن به‌عنوان Playable).
- `apps/web/console-tv.html`: برچسب دکمهٔ جزئیات: «Play» فقط برای تأییدشده‌ها،
  «Not playable in AIGAMERIA» (غیرفعال) برای بقیه.
- `tests/local/console-runtime.local.spec.js`: انتظار می‌رود فقط
  battle-city / chrome-dino / river-raid قابل اجرا باشند.
- `tests/inner-runtime/*` + `.github/workflows/console-inner-runtime.yml`
  (روی شاخهٔ `feat/console-tv-inner-verified`): پروب واقعی Playwright.
