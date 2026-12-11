// Reveal-on-scroll for the doodle cards and sections
const items = document.querySelectorAll('.reveal');
if (items.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 90);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

// Bilingual support (中文 / ENG) synced across all portfolio pages
const LANG_KEY = 'ling_homepage_lang';
const I18N = {
  zh: {
    pageTitleHome: "Ling's homepage · 作品集",
    pageTitleAbout: '关于我 · 钟灵',
    navGallery: '作品 Gallery',
    navResume: '简历 Resume',
    navContact: '联系我 Contact',
    backHome: '← 返回主页',
    eyebrow: '✦ Hello, 欢迎来到我的小宇宙',
    tagline:
      '我是钟灵，一名对互联网产品充满兴趣、持续探索 AI 可能性的四川大学28届电子信息专业的学生。' +
      '我善于与人沟通，能够在产品、内容、技术与运营之间建立连接；关注 <b>AI 产品与数字化体验</b>，喜欢把复杂的问题梳理成清晰、可用、可持续迭代的方案。' +
      '这里收藏了我参与搭建、运营和优化的网页与工具 —— 点开封面，就能走进每一个作品的小世界。',
    btnResume: '简历',
    btnWorks: '作品',
    btnAbout: '关于我 ☺',
    galleryTitle: '作品<em>画廊</em> Gallery',
    gallerySub: '点击任意封面卡片，即刻跳转到对应作品',
    cat1Title: '独立搭建参会助手网站与分析师信息收集网站',
    cat1Desc: '从需求梳理、交互设计到上线部署，完成面向全球分析师的数字化参会与信息收集体验。',
    card1Num: '作品 No.01',
    card1Title: '腾讯云全球数字生态大会<br>分析师闭门会参会助手',
    card1Desc: '分析师指南站，以沉浸式视觉呈现全球行业分析师大会，一站式了解会议议程、相关产品与资料。',
    card2Num: '作品 No.02',
    card2Title: '分析师信息收集',
    card2Desc: '面向全球行业分析师的信息收集与圆桌报名平台，助力分析师大会闭门交流与生态共建。',
    cat2Title: '优化门户网站',
    cat2Desc: '持续优化 Mr.smARt Portal 的信息架构、统一工作台入口，独立搭建Agentic管线处理新增信息收集问卷',
    card3Num: '作品 No.03',
    card3Desc: 'AR 分析师门户首页，把好产品讲成好排名 —— 聚合产品排名、路线图与能力展示的统一入口。',
    cat3Title: '联合创建并负责营销和运营校园论坛',
    cat3Desc: '微信小程序「小竹校友圈」：参与产品共创、校园社群运营与活动传播。',
    card4Num: '校园论坛 · 联合创建 / 营销运营',
    card4Title: '小竹校友圈',
    card4Desc: '校园校友连接与社区运营项目，面向小程序场景持续优化内容、活动与用户增长。',
    visitProject: '进入作品页面',
    visitMiniProgram: '打开小程序',
    resumeTitle: '关于我的<br><em>更多故事</em>',
    resumeDesc: '如果你想了解我的经历、项目经验与能力侧重，可以打开完整简历。',
    resumeBtn: '打开完整简历 ↗',
    paperName: '钟灵',
    paperMeta: '简历 · 2026',
    paperRole: '沟通 · 营销 · 运营 · AI 探索',
    footerTitle: '☾ 联系我 Contact',
    footerEmail: '邮箱：zl3230706027@outlook.com',
    footerPhone: '电话：+86 19888785388',
    footerNote: '感谢你来到这里 ✦',
    aboutHeading: '关于我 <em>About Me</em>',
    aboutSub: '这些照片记录了我在主持、运动、公益与校园活动中的片段。',
    aboutSummary: '擅长主持，热爱运动，热心公益；善于沟通协调、组织活动、团队协作，<br>乐于联结多元想法，在实践中不断成长。',
  },
  en: {
    pageTitleHome: "Ling's homepage · Portfolio",
    pageTitleAbout: 'About Me · Jessica Zhong',
    navGallery: 'Works Gallery',
    navResume: 'Resume',
    navContact: 'Contact',
    backHome: '← Back to Home',
    eyebrow: '✦ Hello, welcome to my little universe',
    tagline:
      'I am Jessica Zhong, a Class of 2028 Electronic Information undergraduate at Sichuan University with a strong passion for internet products and AI exploration. ' +
      'Skilled in cross-functional communication, I bridge product, content, technology, and operations. Focused on <b>AI products and digital experiences</b>, I enjoy turning complex problems into clear, usable, and continuously evolving solutions. ' +
      'Here is a collection of websites and tools I have built, operated, and optimized — click any cover card to step inside.',
    btnResume: 'Resume',
    btnWorks: 'Works',
    btnAbout: 'About Me ☺',
    galleryTitle: 'My <em>Works</em> Gallery',
    gallerySub: 'Click any cover card to open the corresponding project',
    cat1Title: 'Independently Built Conference Guide & Analyst Registration Websites',
    cat1Desc: 'Led requirements scoping, interaction design, and deployment to deliver a digital conference and registration experience for global industry analysts.',
    card1Num: 'Work No.01',
    card1Title: 'TENCENT CLOUD GLOBAL INDUSTRY ANALYSTS CONFERENCE GUIDE',
    card1Desc: 'An immersive conference guide site for global industry analysts featuring the full agenda, related cloud products, and briefing materials.',
    card2Num: 'Work No.02',
    card2Title: 'Analyst Information Collection',
    card2Desc: 'A bilingual travel and event registration platform for global industry analysts joining the closed-door conference and ecosystem summit.',
    cat2Title: 'Portal Website Optimization',
    cat2Desc: 'Continuously optimized Mr.smARt Portal’s information architecture and unified workspace entry, and independently built an Agentic pipeline to handle newly added information-collection questionnaires.',
    card3Num: 'Work No.03',
    card3Desc: 'The AR analyst portal homepage that turns great products into great rankings — uniting evaluations, roadmaps, and product capabilities.',
    cat3Title: 'Co-Founded & Operated a Campus Forum',
    cat3Desc: 'WeChat Mini Program "Xiaozhu Alumni Circle": co-created the product and led campus community operations and growth campaigns.',
    card4Num: 'Campus Forum · Co-Founder / Marketing & Ops',
    card4Title: 'Xiaozhu Alumni Circle',
    card4Desc: 'A campus alumni community project that connects students and alumni while continuously optimizing content, events, and user growth on the WeChat Mini Program.',
    visitProject: 'Open Project',
    visitMiniProgram: 'Open Mini Program',
    resumeTitle: 'More About<br><em>My Story</em>',
    resumeDesc: 'Explore my internships, project experience, and core strengths in my full resume.',
    resumeBtn: 'Open Full Resume ↗',
    paperName: 'Jessica Zhong',
    paperMeta: 'Resume · 2026',
    paperRole: 'Communication · Marketing · Ops · AI',
    footerTitle: '☾ Contact Me',
    footerEmail: 'Email: zl3230706027@outlook.com',
    footerPhone: 'Phone: +86 19888785388',
    footerNote: 'Thanks for visiting ✦',
    aboutHeading: 'About <em>Me</em>',
    aboutSub: 'Snapshots from my hosting, sports, volunteering, and campus activities.',
    aboutSummary: 'Passionate about hosting, sports, and community service; skilled in communication,<br>event organization, and teamwork — connecting diverse ideas and growing through practice.',
  },
};

function getCurrentLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
}

function applySiteLang(lang) {
  const safeLang = lang === 'en' ? 'en' : 'zh';
  try {
    localStorage.setItem(LANG_KEY, safeLang);
  } catch {
    /* ignore storage errors */
  }
  const dict = I18N[safeLang];
  document.documentElement.lang = safeLang === 'en' ? 'en' : 'zh-CN';
  document.body.dataset.lang = safeLang;

  if (document.body.classList.contains('about-page')) {
    document.title = dict.pageTitleAbout;
  } else {
    document.title = dict.pageTitleHome;
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (key && dict[key] !== undefined) {
      el.innerHTML = dict[key];
    }
  });

  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.setLang === safeLang);
  });
}

document.querySelectorAll('[data-set-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    applySiteLang(btn.dataset.setLang);
  });
});

applySiteLang(getCurrentLang());
