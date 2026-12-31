// Builds /services/development/ (apps, websites, support) in every language.
//   node tools/gen-services-development.mjs
// Texts: i18n/services-development/<lang>.mjs. The hidden /ru|uk/services/app-development/ is a different page.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { slogan } from './brand.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const BASE = 'https://mordansoft.com';
const SLUG = 'services/development';
const LANGS = [
  ['en', '', 'en_US', 'English', '🇬🇧'], ['uk', 'uk', 'uk_UA', 'Українська', '🇺🇦'], ['ru', 'ru', 'ru_RU', 'Русский', '🇷🇺'],
  ['de', 'de', 'de_DE', 'Deutsch', '🇩🇪'], ['es', 'es', 'es_ES', 'Español', '🇪🇸'], ['fr', 'fr', 'fr_FR', 'Français', '🇫🇷'],
  ['it', 'it', 'it_IT', 'Italiano', '🇮🇹'], ['pt-BR', 'pt-br', 'pt_BR', 'Português (Brasil)', '🇧🇷'], ['pl', 'pl', 'pl_PL', 'Polski', '🇵🇱'],
  ['tr', 'tr', 'tr_TR', 'Türkçe', '🇹🇷'], ['ja', 'ja', 'ja_JP', '日本語', '🇯🇵'], ['ko', 'ko', 'ko_KR', '한국어', '🇰🇷'],
].map(([code, dir, og, name, flag]) => ({ code, dir, og, name, flag }));

// Only apps already released in at least one store. Add Rowandbox here once it is out.
const APPS = [
  ['aok', 'Angle of Knife', 'img/aok/icon.png'], ['saltcure', 'SaltCure', 'saltcure/icon.png'], ['sloviko', 'Sloviko', 'sloviko-icon.png'],
  ['rowline', 'Rowline', 'img/rowline/icon.png'], ['bodyladder', 'Bodyladder', 'img/bodyladder/icon.png'], ['beanjar', 'Beanjar', 'beanjar/icon.svg'],
  ['toneladder', 'Toneladder', 'img/toneladder/icon.png'], ['pencilcast', 'Pencilcast', 'img/pencilcast/icon.png'], ['foxandace', 'Foxandace', 'img/foxandace/icon.png'],
];

const pathOf = (L) => `/${L.dir ? L.dir + '/' : ''}${SLUG}/`;
const urlOf = (L) => BASE + pathOf(L);
const has = (p) => existsSync(`${ROOT}${p}`);
// The page in the visitor's language, or the English one if it is not translated.
const local = (L, p) => (L.dir && has(`${L.dir}/${p}index.html`) ? `/${L.dir}/${p}` : `/${p}`);
const tpl = readFileSync(`${ROOT}tools/services-development.template.html`, 'utf8');
const EN = (await import('../i18n/services-development/en.mjs')).default;

const alternates = [...LANGS.map((L) => `  <link rel="alternate" hreflang="${L.code}" href="${urlOf(L)}">`),
  `  <link rel="alternate" hreflang="x-default" href="${urlOf(LANGS[0])}">`].join('\n');
const menu = (cur) => `<details class="lang-switch"><summary aria-label="Language"><span class="lang-switch__flag" aria-hidden="true">${cur.flag}</span><span>${cur.name}</span></summary><ul class="lang-switch__menu">${LANGS.map((L) =>
  `<li><a href="${pathOf(L)}" lang="${L.code}"${L === cur ? ' aria-current="page"' : ''}><span class="lang-switch__flag" aria-hidden="true">${L.flag}</span><span>${L.name}</span></a></li>`).join('')}</ul></details>`;

for (const L of LANGS) {
  const T = (await import(`../i18n/services-development/${L.code}.mjs`)).default;
  if (Object.keys(T).join() !== Object.keys(EN).join()) throw new Error(`services-development/${L.code}: keys differ from en`);
  const services = (await import(`../i18n/main/${L.code}.mjs`)).default[104];
  const short = L.code.slice(0, 2);
  const pick = (want, fallback) => '/' + (has(want) ? want : fallback);
  const a = (slug, name) => `<a href="${local(L, slug + '/')}">${name}</a>`;
  const vars = {
    ...T, services,
    lang: L.code, og: L.og, url: urlOf(L), alternates, menu: menu(L), slogan: slogan(L.code),
    mail: `mailto:mordansoft@gmail.com?subject=${encodeURIComponent(T.subj)}`,
    capApps: T.capApps.replace('{aok}', a('aok', 'Angle of Knife')).replace('{tone}', a('toneladder', 'Toneladder')),
    works: APPS.map(([s, n, i]) => `<li><a class="work" href="${local(L, s + '/')}"><img src="/assets/${i}" alt="" width="56" height="56"><span><b>${n}</b><span>${T[s]}</span></span></a></li>`).join(''),
    adr: local(L, 'services/app-data-review/'),
    imgAok: pick(`assets/img/aok/s4_guide_${short}.png`, 'assets/img/aok/s4_guide.png'),
    imgTone: pick(`assets/img/toneladder/read_${short}.jpg`, 'assets/img/toneladder/read_en.jpg'),
    imgMeat: pick(`assets/img/services/meat_${short}.jpg`, 'assets/img/services/meat_en.jpg'),
    // The meat site has no Japanese or Korean version.
    meat: `https://meat.mordansoft.com/${['en', 'ja', 'ko'].includes(L.code) ? '' : L.dir + '/'}`,
  };
  const h = tpl.replace(/\{\{p:([^}]*)\}\}/g, (_, p) => local(L, p)).replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (vars[k] === undefined) throw new Error(`services-development/${L.code}: no value for ${m}`);
    return vars[k];
  });
  const out = `${ROOT}${pathOf(L).slice(1)}`;
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}index.html`, h);
}

let sm = readFileSync(`${ROOT}sitemap.xml`, 'utf8');
sm = sm.replace(/  <url>\s*<loc>https:\/\/mordansoft\.com\/(?:[a-z-]+\/)?services\/development\/<\/loc>[\s\S]*?<\/url>\n/g, '');
const alt = LANGS.map((L) => `    <xhtml:link rel="alternate" hreflang="${L.code}" href="${urlOf(L)}"/>`).join('\n');
sm = sm.replace('</urlset>', LANGS.map((L) => `  <url>\n    <loc>${urlOf(L)}</loc>\n${alt}\n    <priority>${L.code === 'en' ? '0.9' : '0.8'}</priority>\n  </url>\n`).join('') + '</urlset>');
writeFileSync(`${ROOT}sitemap.xml`, sm);
console.log(`services-development page in ${LANGS.length} languages; sitemap updated`);
