# 📤 راهنمای کامل انتشار منشور در GitHub — Deploy Guide

این سند گام‌به‌گام توضیح می‌دهد چگونه محتویات این مخزن را در GitHub منتشر کنید،
PWA را روی GitHub Pages بالا ببرید و نصب‌کننده‌های اندروید/ویندوز/مک/لینوکس را با یک اجرای دستی بسازید.

---

## ۰) پیش‌نیازها

| نیاز | توضیح |
|:---|:---|
| حساب GitHub | مثلاً `SeyedZellollahi` |
| فایل `Manshoor-repo.zip` | محتویات کامل مخزن (۴۳ فایل) |
| برای روش CLI | نصب بودن `git` (ویندوز: [git-scm.com](https://git-scm.com) — مک/لینوکس: پیش‌فرض) |

> ⚠️ نکته کلیدی: پوشه `.github/` یک پوشه **hidden** است. اگر فقط فایل‌های عادی را کپی کنید، دو workflow (Pages و Release) منتقل نمی‌شوند. روش‌های زیر این را پوشش می‌دهند.

---

## ۱) روش وب‌سایت — بدون نصب هیچ چیز (ساده‌ترین)

1. **Extract کنید** ابتدا zip را در یک پوشه روی سیستم خود باز کنید (نباید zip را مستقیم آپلود کنید).
   - ویندوز: راست‌کلیک → Extract All
   - مک/لینوکس: دوبار کلیک یا `unzip Manshoor-repo.zip -d Manshoor`
2. در GitHub لاگین کنید و **New repository** بزنید:
   - نام: `Manshoor` (یا هر نامی؛ فقط آدرس Pages متفاوت می‌شود)
   - **Public** (برای Pages و Actions رایگان لازم است)
   - ⚠️ هیچ گزینه‌ای از «Initialize this repository» را انتخاب نکنید (نه README، نه .gitignore، نه license — همه را داریم)
   - **Create repository**
3. در صفحه مخزن خالی، روی لینک **«uploading an existing file»** (یا دکمه **Add file → Upload files**) کلیک کنید.
4. از پوشه extract‌شده، **همه فایل‌ها و پوشه‌ها را درگ کنید** (شامل پوشه `.github` — در ویندوز/مک برای دیدن پوشه hidden باید نمایش hidden files را فعال کنید؛ در لینوکس `Ctrl+H`).
   - GitHub آپلودر وب پوشه‌ها را هم با ساختار منتقل می‌کند؛ مطمئن شوید در لیست آپلود، مسیر `.github/workflows/pages.yml` و `.github/workflows/release.yml` دیده می‌شود.
5. در پایین صفحه، پیام commit بنویسید (مثلاً `feat: Manshoor v0.9.1 — single-file analyzer, PWA & installer factory`) و **Commit changes** بزنید.
   - محدودیت: هر فایل تا ۲۵ مگابایت و کل push تا ۱۰۰ فایل — مخزن ما ۳۶ فایل است و مشکلی ندارد.

## ۲) روش git CLI — دقیق و تکرارپذیر (پیشنهادی)

```bash
# ۱) extract (پوشه‌بندی حفظ می‌شود)
unzip Manshoor-repo.zip -d Manshoor && cd Manshoor

# ۲) اتصال به مخزن جدید (نام کاربری و نام مخزن را جایگزین کنید)
git init -b main
git remote add origin https://github.com/SeyedZellollahi/Manshoor.git

# ۳) هم‌راستایی با حالت remote (اگر remote خالی است این مرحله بی‌اثر است)
git fetch origin && git reset --soft origin/main 2>/dev/null || true

# ۴) افزودن، کامیت و ارسال
git add -A                 # پوشه .github را هم می‌گیرد
git status                 # چک نهایی: باید ۳۶ فایل دیده شود
git commit -m "feat: Manshoor v0.9.1 — single-file analyzer, PWA & installer factory"
git push -u origin main
```

- ویندوز: همین دستورها را در **Git Bash** بزنید.
- اولین push از مرورگر نام‌کاربری/توکن می‌خواهد؛ توکن را از **GitHub → Settings → Developer settings → Personal access tokens** بگیرید (دسترسی `repo`).

**بررسی پس از push:** صفحه مخزن باید `README.md` رندرشده با بنر متحرک نشان دهد و فایل `.github/workflows/release.yml` در تب **Actions** دیده شود.

## ۳) فعال‌سازی GitHub Pages (خانه PWA)

1. در مخزن: **Settings → Pages**
2. در بخش **Build and deployment → Source** گزینه **GitHub Actions** را انتخاب کنید.
3. تمام است — workflow `pages.yml` که همراه مخزن است، با هر push به `main` خودکار اجرا می‌شود و نشانی زیر را منتشر می‌کند:
   `https://<username>.github.io/<repo>/`
4. پس از سبز شدن اجرا (تب Actions → 🌐 Deploy PWA to GitHub Pages)، همان نشانی را باز کنید:
   - برنامه بالا می‌آید، Service Worker ثبت می‌شود و دکمه **Install App** در هدر ظاهر می‌شود.
   - این نشانی همان URL ای است که APK اندروید هم در اجرا load می‌کند (workflow خودش از نام مخزن می‌سازدش).

## ۴) ساخت نصب‌کننده‌ها و Release

1. تب **Actions** → سمت چپ **«🚀 Build installers & release»** را انتخاب کنید.
2. دکمه **Run workflow** → در فیلد `version` نسخه را وارد کنید (مثلاً `v0.9.1` — با `v`) → **Run workflow**.
3. چهار job موازی می‌سازند (اندروید/ویندوز/مک/لینوکس؛ حدود ۸–۱۵ دقیقه) و job پایانی **Release** را با:
   - همه فایل‌های نصبی در **Assets**
   - جدول دکمه‌های دانلود هر سیستم‌عامل در **توضیحات**
   منتشر می‌کند: تب **Releases** مخزن.
4. اگر گزینه `draft` را تیک بزنید، Release به‌صورت پیش‌نویس ساخته می‌شود تا خودتان پیش از انتشار بازبینی کنید.

## ۵) چک‌لیست نهایی پس از انتشار

- [ ] README با بنر متحرک و بج‌ها رندر شده است
- [ ] تب Actions: اجرای سبز 🌐 Deploy PWA و دو workflow در فهرست
- [ ] Settings → Pages → Source = GitHub Actions و نشانی سایت سبز است
- [ ] باز کردن سایت: برنامه بالا می‌آید، دکمه Install App هست (Chrome دسکتاپ/اندروید)
- [ ] نصب روی iOS: دکمه → پنجره راهنمای ۳مرحله‌ای → آیکون روی Home Screen
- [ ] اجرای دستی Build installers → Release با Assets کامل ساخته شد
- [ ] آیکون لانچر/دسکتاپ درست و بدون بریدگی است (نسخه maskable)

## ۶) عیب‌یابی‌های رایج

| علامت | علت و راه‌حل |
|:---|:---|
| workflowها در تب Actions نیستند | پوشه `.github` منتقل نشده — با روش CLI یا درگِ کامل پوشه hidden دوباره آپلود کنید |
| Pages 404 می‌دهد | Settings → Pages → Source باید `GitHub Actions` باشد؛ یک بار `pages.yml` را دستی اجرا کنید (Actions → صفحه workflow → Run) |
| دکمه Install App دیده نمی‌شود | Pages هنوز سبز نشده یا در `file://` باز کرده‌اید؛ نصب فقط از https معتبر یا localhost فعال می‌شود |
| job اندروید خطای SDK داد | یک بار دیگر Run کنید (دانلود گریدل گاهی timeout می‌شود)؛ خطاها ذره‌ای تکرارپذیر نیستند |
| DMG مک «unsigned» هشدار داد | طبیعی است: راست‌کلیک → Open، یا `xattr -cr Manshoor.app` |

---

آخرین به‌روزرسانی: نسخه 0.9.1 — جزئیات ساخت محلی در [BUILD.md](BUILD.md) و قواعد مشارکت در [../CONTRIBUTING.md](../CONTRIBUTING.md).
