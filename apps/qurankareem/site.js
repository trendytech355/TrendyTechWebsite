(() => {
  const supported = [
    ['en','English'],['ar','العربية'],['ur','اردو'],['tr','Türkçe'],['fr','Français'],['es','Español'],
    ['hi','हिन्दी'],['id','Bahasa Indonesia'],['fa','فارسی'],['fil','Filipino'],['it','Italiano'],['de','Deutsch'],['nl','Nederlands'],
  ];
  const rtl = new Set(['ar','ur','fa']);
  const pathname = location.pathname;
  const tutorialRoot = '/apps/qurankareem/tutorials/';
  const isTutorial = pathname.startsWith(tutorialRoot);
  const tutorialPath = pathname.slice(tutorialRoot.length).replace(/index\.html$/, '').replace(/\/$/, '');
  const page = isTutorial ? 'tutorial' : pathname.includes('/terms/') ? 'terms' : pathname.includes('/privacy/') ? 'privacy' : pathname.includes('/delete-account/') ? 'deletion' : pathname.includes('/about/') ? 'about' : pathname.includes('/ai-guide/') ? 'aiGuide' : 'home';
  const root = '/apps/qurankareem/';
  const hrefs = { home: root, privacy: root + 'privacy/', deletion: root + 'delete-account/', about: root + 'about/', aiGuide: root + 'ai-guide/', terms: root + 'terms/', tutorials: tutorialRoot };
  const guideNavLabels = { en: 'AI key guide', ar: 'دليل ربط مفتاح الذكاء الاصطناعي', ur: 'AI کلید رہنما', tr: 'AI anahtar rehberi', fr: 'Guide de clé IA', es: 'Guía de clave IA', hi: 'AI कुंजी गाइड', id: 'Panduan kunci AI', fa: 'راهنمای کلید هوش مصنوعی', fil: 'Gabay sa AI key', it: 'Guida chiave IA', de: 'KI-Schlüsselhilfe', nl: 'AI-sleutelgids' };
  let queryLanguage = new URLSearchParams(location.search).get('lang');
  let storedLanguage = '';
  try { storedLanguage = localStorage.getItem('qk-site-language') || ''; } catch {}
  const browserLanguage = (navigator.language || 'en').toLowerCase().split('-')[0];
  let language = supported.some(([code]) => code === queryLanguage) ? queryLanguage
    : supported.some(([code]) => code === storedLanguage) ? storedLanguage
    : supported.some(([code]) => code === browserLanguage) ? browserLanguage : 'en';

  const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const link = (key, label, current = false) => `<a href="${hrefs[key]}?lang=${encodeURIComponent(language)}"${current ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const paragraph = (text) => `<p>${esc(text)}</p>`;
  const section = (title, body) => `<section class="panel"><h2>${esc(title)}</h2>${body}</section>`;
  const sourceLink = (href, label) => `<a class="text-link" href="${href}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;

  const tutorialLabels = ['إرشادات الاستخدام','Tutorials','استعمال کی رہنمائی','Kullanım kılavuzu','Tutoriels','Tutoriales','ट्यूटोरियल','Tutorial','راهنماها','Mga tutorial','Tutorial','Anleitungen','Handleidingen'];
  const tutorialLanguages = ['ar','en','ur','tr','fr','es','hi','id','fa','fil','it','de','nl'];
  const tutorialLink = () => link('tutorials', tutorialLabels[tutorialLanguages.indexOf(language)], isTutorial);
  const latestFeatures = [
    ['Reading and appearance', 'Choose the Madinah or Qatar Mushaf, read in single-page, two-page, or reflow layouts, and adjust colors, bold text, night mode, and auto-scroll. Search Quran words and jump straight to an ayah.'],
    ['Recitation and learning', 'Choose a reciter, play one ayah or continue listening, repeat verses, and listen in the background. Learn Tilawa lets you practice word by word, and Learn Tajweed and the color-coded Mushaf help you study recitation rules.'],
    ['Tafsir, translation, and stories', 'Read tafsir, translations, and transliteration, browse Quran stories, and optionally discuss an ayah with AI. Download supported recitations, tafsir, translations, and Mushaf content for offline use.'],
    ['Personal reading and Khatma', 'Keep separate Mushafs with their own reading progress, bookmarks, notes, and favorites. Plan a Khatma around your target and reading days, choose how progress is saved, and set reminders.'],
    ['Sharing and daily use', 'Share an ayah as a card, share reading or Khatma progress, and use Read Together for recitation and memorisation groups. Find the Qibla and set a Friday reminder for Surah Al-Kahf.'],
  ];
  const featureOverview = '<section class="panel" lang="en" dir="ltr"><h2>Feature overview</h2><p>Some features depend on your app version, device, or reading mode.</p>' +
    latestFeatures.map(([title, description]) => '<h3>' + esc(title) + '</h3>' + paragraph(description)).join('') +
    '<p>%%TUTORIAL_LINK%%</p></section>';

  const sharingPath = 'tips/read-together';
  const sharing = {
    en: {
      title: 'How to share Quran reading progress with friends',
      intro: 'With Read Together in Quran Kareem, you can follow each other’s Khatma progress. Each person decides what to share.',
      steps: [
        'Sign in, then tap Read together on the home screen. If prompted, choose a username.',
        'Under People, tap Invite someone and enter your friend’s username.',
        'Choose whether they can see your pages read and finish date or only whether you’re on track. Tap Send invitation.',
      ],
      extra: 'For a recitation or memorisation circle, open Groups and choose Create a group. You can stop sharing at any time.',
    },
    ar: {
      title: 'كيفية مشاركة تقدم الختمة مع الأصدقاء',
      intro: 'تتيح لك ميزة «نقرأ معاً» في تطبيق القرآن الكريم متابعة تقدمك وتقدم أصدقائك في الختمة. يختار كل شخص ما يشاركه.',
      steps: [
        'سجّل الدخول، ثم اضغط «نقرأ معاً» في الصفحة الرئيسية. اختر اسم مستخدم إذا طُلب منك ذلك.',
        'في «الأفراد»، اضغط «دعوة شخص» وأدخل اسم المستخدم الخاص بصديقك.',
        'اختر ما يمكن لصديقك رؤيته: الصفحات المقروءة وموعد الختم، أو ما إذا كنت ملتزماً بالخطة فقط. ثم اضغط «إرسال الدعوة».',
      ],
      extra: 'لإنشاء حلقة تلاوة أو حفظ، افتح «المجموعات» واختر «إنشاء مجموعة». يمكنك إيقاف المشاركة في أي وقت.',
    },
  };
  const aiTitles = {
    en: 'How to connect an OpenAI, Gemini or Claude API key',
    ar: 'كيفية ربط مفتاح API من OpenAI أو Gemini أو Claude',
  };

  function updateSearchLinks(description) {
    const base = 'https://trendytech.info' + pathname.replace(/index\.html$/, '');
    const address = code => base + '?lang=' + code;
    const canonical = document.querySelector('link[rel="canonical"]');
    canonical.href = ['en', 'ar'].includes(queryLanguage) ? address(queryLanguage) : base;
    document.querySelector('meta[name="description"]').content = description;
  }

  function render(t) {
    const legal = window.qkLegalTranslations[language] || window.qkLegalTranslations.en;
    document.documentElement.lang = language;
    document.documentElement.dir = rtl.has(language) ? 'rtl' : 'ltr';
    const guide = window.qkAiGuideTranslations?.[language] || window.qkAiGuideTranslations?.en;
    const tutorial = window.qkTutorials?.[language];
    const entry = tutorial?.entries[tutorialPath];
    const tutorialTitle = entry?.[0] || tutorialLabels[tutorialLanguages.indexOf(language)];
    const pageTitle = ({tutorial:tutorialTitle,home:t.homeTitle,privacy:t.privacyTitle,deletion:t.deletionTitle,about:t.aboutTitle,aiGuide:guide?.title,terms:legal.termsTitle})[page];
    document.title = `${t.app} — ${pageTitle || t.app}`;
    const sharingGuide = tutorialPath === sharingPath ? sharing[language] : null;
    const searchTitle = sharingGuide?.title || (page === 'aiGuide' && aiTitles[language]);
    if (searchTitle) document.title = searchTitle + ' | ' + t.app;
    if (tutorialPath === sharingPath || page === 'aiGuide') {
      updateSearchLinks(sharingGuide?.intro || guide?.intro || entry?.[1] || '');
    }
    const select = `<label class="language"><span>${esc(t.language)}</span><select id="language" aria-label="${esc(t.language)}">${supported.map(([code,name]) => `<option value="${code}"${code === language ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>`;
    const nav = `<nav class="nav" aria-label="${esc(t.app)}">${link('home',t.home,page==='home')}${link('privacy',t.privacy,page==='privacy')}${link('deletion',t.deletion,page==='deletion')}${link('about',t.about,page==='about')}${link('aiGuide',guideNavLabels[language] || guideNavLabels.en,page==='aiGuide')}${tutorialLink()}</nav>`;
    let content = '';
    if (isTutorial && tutorial) {
      const href = (path) => tutorialRoot + (path ? path + '/' : '') + '?lang=' + language;
      const card = ([path, [title, description]]) => `<a class="card" href="${href(path)}"><h3>${esc(title)}</h3>${paragraph(description)}</a>`;
      const entries = Object.entries(tutorial.entries);
      // Screenshots: one list of images per step (or one list for a tip without steps), shown right under its text.
      // A language with its own captures names their folder in shotFolder (Arabic: images/ar/, same file names); the others use images/.
      const shots = window.qkTutorials.screenshots?.[tutorialPath] || [];
      const shotInfo = window.qkTutorials.shots || {};
      const shotAlt = (file, step) => (step ? tutorial.shotStep.replace('{n}', step) : tutorial.shotTip).replace('{screen}', tutorial.screens?.[shotInfo[file]?.[0]] || tutorialTitle);
      const figures = (files, step) => files?.length ? `<div class="tutorial-shots">${files.map(file => `<figure class="tutorial-shot"><img src="${tutorialRoot}images/${tutorial.shotFolder || ''}${file}.jpg" alt="${esc(shotAlt(file, step))}" width="${shotInfo[file]?.[1] || 640}" height="${shotInfo[file]?.[2] || 1312}" loading="lazy"></figure>`).join('')}</div>` : '';
      const body = sharingGuide
        ? `<article class="panel">${paragraph(sharingGuide.intro)}${figures(shots[0], 0)}
           <ol>${sharingGuide.steps.map(step => '<li>' + esc(step) + '</li>').join('')}</ol>
           ${paragraph(sharingGuide.extra)}<p>${tutorialLink()}</p></article>`
        : entry
        ? `<article class="panel">${paragraph(entry[1])}${entry[2].length ? '<ol class="tutorial-steps">' + entry[2].map((item, index) => '<li>' + esc(item) + figures(shots[index], index + 1) + '</li>').join('') + '</ol>' : figures(shots[0], 0)}<p>${tutorialLink()}</p></article>`
        : `<h2>${esc(tutorial.guides)}</h2><div class="cards">${entries.filter(([path]) => !path.startsWith('tips/')).map(card).join('')}</div><h2>${esc(tutorial.tips)}</h2><div class="cards">${entries.filter(([path]) => path.startsWith('tips/')).map(card).join('')}</div><p>${link('aiGuide', guideNavLabels[language] || guideNavLabels.en)}</p>`;
      content = `<header class="hero"><h1>${esc(sharingGuide?.title || tutorialTitle)}</h1></header>${body}`;
    } else if (page === 'terms') {
      content = `<header class="hero"><h1>${esc(legal.termsTitle)}</h1><p class="notice">${esc(t.translationNote)}</p></header><article class="panel">${legal.termsText.map(paragraph).join('')}<p>${sourceLink('https://www.apple.com/legal/internet-services/itunes/dev/stdeula/', 'Apple — Standard EULA')}</p><p>${link('privacy', t.privacy)}</p></article>`;
    } else if (page === 'home') {
      content = `<header class="hero"><h1>${esc(t.homeTitle)}</h1>${paragraph(t.homeIntro)}<p class="notice">${esc(t.translationNote)}</p></header><div class="cards"><a class="card" href="${hrefs.privacy}?lang=${language}"><h2>${esc(t.homePrivacyTitle)}</h2><p>${esc(t.homePrivacyText)}</p></a><a class="card" href="${hrefs.deletion}?lang=${language}"><h2>${esc(t.homeDeleteTitle)}</h2><p>${esc(t.homeDeleteText)}</p></a><a class="card" href="${hrefs.about}?lang=${language}"><h2>${esc(t.homeAboutTitle)}</h2><p>${esc(t.homeAboutText)}</p></a><a class="card" href="${hrefs.aiGuide}?lang=${language}"><h2>${esc(guide?.title || guideNavLabels.en)}</h2><p>${esc(guide?.intro || '')}</p></a></div>`;
    } else if (page === 'privacy') {
      content = `<header class="hero"><h1>${esc(t.privacyTitle)}</h1><p class="meta">${esc(t.effectiveDate)}</p><p class="meta">${esc(t.updatedDate)}</p>${paragraph(t.privacyIntro)}<p class="notice">${esc(t.translationNote)}</p></header><article class="panel"><h2>${esc(t.infoTitle)}</h2><ul>${['accountData','syncedData','aiData','subscriptionData','contentData','deviceData'].map(k=>`<li>${esc(t[k])}</li>`).join('')}</ul><h2>${esc(t.useTitle)}</h2>${paragraph(t.useText)}<h2>${esc(t.providersTitle)}</h2>${paragraph(t.providersText)}${paragraph(t.translationReportText)}<h2>${esc(t.securityTitle)}</h2>${paragraph(t.securityText)}<h2>${esc(t.choicesTitle)}</h2>${paragraph(t.choicesText)}<p><a class="text-link" href="${hrefs.deletion}?lang=${language}">${esc(t.deletionLink)}</a></p><h2>${esc(t.childrenTitle)}</h2>${paragraph(t.childrenText)}</article>`;
    } else if (page === 'deletion') {
      content = `<header class="hero"><h1>${esc(t.deletionTitle)}</h1>${paragraph(t.deletionIntro)}<p class="notice">${esc(t.translationNote)}</p></header><article class="panel"><ol>${['step1','step2','step3','step4'].map(k=>`<li>${esc(t[k])}</li>`).join('')}</ol>${paragraph(t.verifyText)}<h2>${esc(t.localTitle)}</h2>${paragraph(t.localText)}<h2>${esc(t.deletedTitle)}</h2>${paragraph(t.deletedText)}<h2>${esc(t.notDeletedTitle)}</h2><ul>${['downloadsRemain','subscriptionRemains','storeRecords'].map(k=>`<li>${esc(t[k])}</li>`).join('')}</ul>${paragraph(t.needHelp)}</article>`;
    } else if (page === 'aiGuide' && guide) {
      const providers = [
        ['OpenAI','https://platform.openai.com/api-keys'],
        ['Gemini','https://aistudio.google.com/app/apikey'],
        ['Claude','https://console.anthropic.com/settings/keys'],
      ];
      const providerCards = providers.map(([name,url]) => `<article class="card provider-card"><h2>${esc(name)}</h2><ol>${guide.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol><a class="provider-link" href="${url}" target="_blank" rel="noopener noreferrer">${esc(guide.open)} ↗</a></article>`).join('');
      const intro = language === 'en'
        ? 'To use your own AI account for tafsir discussions in Quran Kareem, create an API key with your provider and enter it in the app’s advanced AI settings.'
        : language === 'ar'
        ? 'لاستخدام حسابك في مناقشة التفسير بالذكاء الاصطناعي في تطبيق القرآن الكريم، أنشئ مفتاح API لدى مزوّد الخدمة ثم أدخله في إعدادات الذكاء الاصطناعي المتقدمة في التطبيق.'
        : '';
      content = `<header class="hero"><h1>${esc(aiTitles[language] || guide.title)}</h1>${intro ? paragraph(intro) : ''}${paragraph(guide.intro)}<p class="notice">${esc(guide.notice)}</p></header><section class="panel"><h2>${esc(guide.chooseTitle)}</h2>${paragraph(guide.chooseText)}<div class="cards providers">${providerCards}</div></section><section class="panel"><h2>${esc(guide.connectTitle)}</h2><ol>${guide.connect.map(step => `<li>${esc(step)}</li>`).join('')}</ol></section><section class="panel guide-warning"><h2>${esc(guide.safetyTitle)}</h2><ul>${guide.safety.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>`;
    } else {
      const credits = `<section class="panel"><h2>${esc(t.sourcesTitle)}</h2>${paragraph(t.sourcesIntro)}<ul><li>${sourceLink('https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/','Quran Foundation — QCF V4 Tajweed fonts')}: ${esc(t.qcfCredit)}</li><li>${sourceLink('https://github.com/quran-ws/quran-svg','quran-ws/quran-svg')}: ${esc(t.svgCredit)}</li><li>${sourceLink('https://tanzil.net/docs/Text_License','Tanzil Project — Quran text license')}: ${esc(t.tanzilCredit)}</li><li>${sourceLink('https://api-docs.quran.com/docs/api-reference/','Quran Foundation / Quran.com Content API')}: ${esc(t.tafsirCredit)}</li><li>${sourceLink('https://everyayah.com/','EveryAyah.com')} · ${sourceLink('https://alquran.cloud/','AlQuran Cloud')}: ${esc(t.recitationCredit)}</li></ul><p>${esc(t.sourceTerms)}</p><p>${link('privacy',t.privacy)} · ${link('deletion',t.deletion)}</p></section>`;
      content = `<header class="hero"><h1>${esc(t.aboutTitle)}</h1>${paragraph(t.aboutIntro)}<p class="notice">${esc(t.translationNote)}</p></header>${section(t.readingTitle,paragraph(t.readingText))}${section(t.tajwidTitle,paragraph(t.tajwidText))}${section(t.tafsirTitle,paragraph(t.tafsirText))}${section(t.personalTitle,paragraph(t.personalText))}${section(t.aiTitle,paragraph(t.aiText))}${credits}`;
    }
    if (page === 'home') {
      const tip = window.qkTutorials?.[language]?.entries[sharingPath];
      if (tip || sharing[language]) {
        content += `<div class="cards"><a class="card" href="${tutorialRoot}${sharingPath}/?lang=${language}">
          <h2>${esc(sharing[language]?.title || tip[0])}</h2>${paragraph(sharing[language]?.intro || tip[1])}</a></div>`;
      }
    }
    if (page === 'about') content += featureOverview.replace('%%TUTORIAL_LINK%%', tutorialLink());
    document.getElementById('app').innerHTML = `<div class="top"><a class="brand" href="${hrefs.home}?lang=${language}"><img class="brand-icon" src="${root}quran-kareem-icon.png" alt=""><span>${esc(t.app)}</span></a>${select}</div>${nav}${content}<footer class="footer"><p>${esc(t.contact)}: <a class="ltr" href="mailto:trendytech355@gmail.com">trendytech355@gmail.com</a></p><p>${link('privacy',t.privacy)} · ${link('deletion',t.deletion)} · ${link('about',t.about)} · ${link('aiGuide',guideNavLabels[language] || guideNavLabels.en)}</p></footer>`;
    if (page === 'privacy') document.querySelector('article.panel').insertAdjacentHTML('beforeend', `<h2>${esc(legal.diagnosticsTitle)}</h2>${paragraph(legal.diagnosticsText)}<h2>${esc(legal.retentionTitle)}</h2>${paragraph(legal.retentionText)}`);
    if (page === 'deletion') document.querySelector('article.panel').insertAdjacentHTML('beforeend', `<h2>${esc(legal.retentionTitle)}</h2>${paragraph(legal.retentionText)}`);
    document.querySelector('.nav').insertAdjacentHTML('beforeend', link('terms', legal.termsTitle, page === 'terms'));
    document.querySelector('.footer').insertAdjacentHTML('beforeend', `<p>${link('terms', legal.termsTitle)}</p>`);
    document.getElementById('language').addEventListener('change', (event) => {
      language = event.target.value;
      queryLanguage = language;
      try { localStorage.setItem('qk-site-language', language); } catch {}
      const url = new URL(location.href); url.searchParams.set('lang', language); history.replaceState({}, '', url);
      render(window.qkTranslations[language] || window.qkTranslations.en);
    });
  }

  Promise.all(['translations.json', 'legal-translations.json', ...(isTutorial || page === 'home' ? ['tutorials/data.json'] : [])].map(file => fetch(root + file).then((response) => {
    if (!response.ok) throw new Error('Unable to load translations');
    return response.json();
  }).catch(error => {
    if (page === 'home' && file === 'tutorials/data.json') return null;
    throw error;
  }))).then(([translations, legal, tutorials]) => {
    window.qkLegalTranslations = legal;
    window.qkTranslations = translations;
    window.qkTutorials = tutorials;
    render(translations[language] || translations.en);
  }).catch(() => {
    if (isTutorial) return;
    document.getElementById('app').textContent = 'Quran Kareem pages are temporarily unavailable. Please try again later.';
  });
})();
