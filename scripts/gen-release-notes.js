#!/usr/bin/env node
/* ============================================================================
 *  MANSHOOR — release notes generator
 *  Usage: node gen-release-notes.js <tag> <owner/repo> <assetsDir> <outFile>
 *
 *  Builds a polished GitHub Release body from the REAL artifacts found in
 *  <assetsDir>: hero banner, per-OS badge buttons, an assets table with
 *  human sizes, the matching section of CHANGELOG.md, and PWA install hints.
 * ========================================================================== */
"use strict";

const fs = require("fs");
const path = require("path");

/* ---------------------------------------------------------------- helpers */
function humanSize(bytes) {
  if (!isFinite(bytes) || bytes < 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0, v = bytes;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function changelogSection(changelogPath, version) {
  try {
    const text = fs.readFileSync(changelogPath, "utf8");
    const re = new RegExp(`^## \\[${version.replace(/^v/, "")}\\][^\\n]*$`, "m");
    const start = text.search(re);
    if (start < 0) return "";
    const next = text.slice(start + 1).search(/^## \[/m);
    const section = next < 0 ? text.slice(start) : text.slice(start, start + 1 + next);
    return section.trimEnd();
  } catch (_) { return ""; }
}

/* ------------------------------------------------- platform descriptor map */
const PLATFORMS = [
  {
    id: "android", name: "Android", emoji: "🤖",
    test: (f) => /\.apk$/i.test(f),
    badge: (label) => `Android-${label}-3DDC84`,
    logo: "android", note: "APK — Trusted Web Activity (روی Android 8+)",
    noteEn: "APK — Trusted Web Activity (Android 8+)",
  },
  {
    id: "windows", name: "Windows", emoji: "🪟",
    test: (f) => /setup.*\.exe$|\.exe$/i.test(f) && !/portable/i.test(f),
    badge: (label) => `Windows-${label}-0078D6`,
    logo: "windows", note: "نصب‌کننده NSIS (x64 + x86)",
    noteEn: "NSIS installer (x64 + x86)",
  },
  {
    id: "windows-portable", name: "Windows Portable", emoji: "🪟",
    test: (f) => /portable/i.test(f),
    badge: () => `Windows-Portable-5CA5E9`,
    logo: "windows", note: "بدون نصب، تک‌فایل قابل حمل",
    noteEn: "No install, portable single file",
  },
  {
    id: "macos", name: "macOS", emoji: "🍎",
    test: (f) => /\.dmg$/i.test(f),
    badge: () => `macOS-DMG-111111`,
    logo: "apple", note: "Apple Silicon (arm64) + Intel (x64) — unsigned",
    noteEn: "Apple Silicon (arm64) + Intel (x64) — unsigned",
  },
  {
    id: "macos-zip", name: "macOS ZIP", emoji: "🍎",
    test: (f) => /\.zip$/i.test(f),
    badge: () => `macOS-ZIP-333333`,
    logo: "apple", note: "بسته ZIP برای نمایش در Gatekeeper",
    noteEn: "ZIP bundle for Gatekeeper-friendly download",
  },
  {
    id: "linux", name: "Linux", emoji: "🐧",
    test: (f) => /AppImage$/i.test(f),
    badge: () => `Linux-AppImage-F5A623`,
    logo: "linux", note: "AppImage — اجرا با chmod +x",
    noteEn: "AppImage — run after chmod +x",
  },
  {
    id: "linux-deb", name: "Debian / Ubuntu", emoji: "🐧",
    test: (f) => /\.deb$/i.test(f),
    badge: () => `Linux-DEB-DD4814`,
    logo: "linux", note: "sudo dpkg -i یا نصب از Software Center",
    noteEn: "sudo dpkg -i or install via Software Center",
  },
  {
    id: "linux-rpm", name: "Fedora / RHEL", emoji: "🐧",
    test: (f) => /\.rpm$/i.test(f),
    badge: () => `Linux-RPM-294172`,
    logo: "linux", note: "sudo rpm -i یا dnf install",
    noteEn: "sudo rpm -i or dnf install",
  },
];

function badge(os, label, url) {
  const plat = PLATFORMS.find((p) => p.id === os)
    || { name: "Asset", badge: () => `Download-${label}-6E8AB1`, logo: "package" };
  const text = plat.badge(label);
  return `[![${plat.name} ${label}](https://img.shields.io/badge/${text}?style=for-the-badge&logo=${plat.logo}&logoColor=white)](${url})`;
}

/* ------------------------------------------------------------------- main */
function main() {
  const [tag, repo, assetsDir, outFile] = process.argv.slice(2);
  if (!tag || !repo || !assetsDir || !outFile) {
    console.error("usage: gen-release-notes.js <tag> <owner/repo> <assetsDir> <outFile>");
    process.exit(2);
  }
  const version = tag.replace(/^v/, "");
  const ASSET_RE = /\.(apk|exe|dmg|zip|AppImage|deb|rpm|aab)$/i;
  const files = fs.readdirSync(assetsDir)
    .filter((name) => ASSET_RE.test(name))
    .map((name) => ({ name, size: fs.statSync(path.join(assetsDir, name)).size }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const dl = (name) => `https://github.com/${repo}/releases/download/${tag}/${encodeURIComponent(name)}`;

  /* group files per platform */
  const rows = [];
  for (const f of files) {
    const plat = PLATFORMS.find((p) => p.test(f.name));
    rows.push({
      file: f.name,
      size: humanSize(f.size),
      plat: plat || { id: "misc", name: "Other", emoji: "📦", logo: "package", badge: () => "Download-File-6E8AB1", note: "", noteEn: "" },
      url: dl(f.name),
    });
  }

  /* primary badge buttons — one per platform family */
  const primary = [];
  for (const plat of PLATFORMS) {
    const row = rows.find((r) => r.plat.id === plat.id);
    if (row) {
      const label = plat.id.startsWith("windows") ? "Download" : plat.id === "android" ? "APK" : "Download";
      primary.push(badge(plat.id, label, row.url));
    }
  }

  const cl = changelogSection(path.join(__dirname, "..", "CHANGELOG.md"), version);
  const banner = `https://raw.githubusercontent.com/${repo}/${tag}/assets/banner.svg`;
  const repoUrl = `https://github.com/${repo}`;

  const md = [];
  md.push(`<div align="center">`);
  md.push("");
  md.push(`![منشور — Manshoor](${banner})`);
  md.push("");
  md.push(`# منشور **v${version}**`);
  md.push("**کیت تحلیل کانفیگ و عبور از فیلترینگ — PWA · Android · Windows · macOS · Linux**");
  md.push("*Config Analysis & Censorship-Circumvention Toolkit — offline-first, telemetry-free*");
  md.push("");
  md.push(primary.join("&nbsp;&nbsp;&nbsp;"));
  md.push("");
  md.push(`[![PWA](https://img.shields.io/badge/٪20همچنین-٪20PWA٪20نصب٪20وب-6EA8FF?style=for-the-badge&logo=googlechrome&logoColor=white)](${repoUrl}#نصب-برنامه-pwa)`);
  md.push("");
  md.push(`\`gh release download ${tag}\` · یا با curl: \`curl -LO ${rows.length ? rows[0].url : ""}\``);
  md.push("");
  md.push(`</div>`);
  md.push("");

  /* ---------------- assets table ---------------- */
  md.push(`## 📥 فهرست دانلود — Downloads`);
  md.push("");
  md.push(`| سیستم‌عامل / OS | فایل — File | حجم — Size | روش نصب — Install | دانلود — Download |`);
  md.push(`|:---:|:---|:---:|:---|:---:|`);
  for (const r of rows) {
    md.push(`| ${r.plat.emoji} **${r.plat.name}** | \`${r.file}\` | \`${r.size}\` | ${r.plat.noteEn} | ${badge(r.plat.id, "Get", r.url)} |`);
  }
  md.push("");
  md.push(`> 💾 **SHA-256** برای هر فایل در پنل Assets پایین همین صفحه (automatically generated) و یا با \`sha256sum\` بررسی کنید.`);
  md.push("");

  /* ---------------- quick install guides ---------------- */
  md.push(`## 🚀 شروع سریع — Quick Install`);
  md.push("");
  md.push(`| پلتفرم | مسیر پیشنهادی — Recommended path |`);
  md.push(`|:---:|:---|`);
  md.push(`| 🌐 **همه (PWA)** | ${repoUrl} را در Chrome/Edge باز کنید → دکمه **Install App** در هدر → نصب در یک کلیک |`);
  md.push(`| 🍎 **iOS / iPadOS** | Safari → Share ⎋ → **Add to Home Screen** → Add (راهنمای داخل برنامه با دکمه Install App) |`);
  md.push(`| 🤖 **Android** | فایل APK را نصب کنید **یا** در Chrome دکمه Install App را بزنید |`);
  md.push(`| 🪟 **Windows** | \`Manshoor-${version}-setup.exe\` → Next تا انتها (یا Portable بدون نصب) |`);
  md.push(`| 🐧 **Linux** | AppImage: \`chmod +x Manshoor-*.AppImage && ./Manshoor-*.AppImage\` — یا deb/rpm |`);
  md.push(`| 🍎 **macOS** | DMG → Applications → اولین اجرا: راست‌کلیک → Open (یا \`xattr -cr\`) |`);
  md.push("");

  /* ---------------- changelog ---------------- */
  if (cl) {
    md.push(`## 📋 تغییرات این نسخه — What's new`);
    md.push("");
    md.push(cl.replace(/^## /, "### "));
    md.push("");
  }

  /* ---------------- footer ---------------- */
  md.push("---");
  md.push(`<div align="center">`);
  md.push("");
  md.push(`**منشور** آزاد است با [MIT](https://github.com/${repo}/blob/main/LICENSE) — ساخته‌شده با ♥ توسط [**SeyedZellollahi**](https://github.com/SeyedZellollahi)`);
  md.push("");
  md.push(`[⭐ Repository](${repoUrl}) · [📖 README](https://github.com/${repo}#readme) · [🔒 Security](https://github.com/${repo}/security/policy)`);
  md.push("");
  md.push(`</div>`);
  md.push("");

  fs.writeFileSync(outFile, md.join("\n"), "utf8");
  console.log(`notes written: ${outFile} (${md.join("\n").length} chars, ${rows.length} assets)`);
}

main();
