const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function safeParseObject(value) {
  try {
    const parsed = JSON.parse(value || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

/* R27：对话记录落在 localStorage，刷新页面后仍能继续浏览。 */
const CHAT_HISTORY_KEY = "event-chat-history";
const CHAT_HISTORY_LIMIT = 40;

function readChatHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CHAT_HISTORY_KEY) || "[]");
    return Array.isArray(parsed)
      ? parsed
          .filter((item) => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
          .slice(-CHAT_HISTORY_LIMIT)
      : [];
  } catch {
    return [];
  }
}

function saveChatHistory() {
  try {
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(state.chatHistory.slice(-CHAT_HISTORY_LIMIT)));
  } catch {
    /* 隐私模式下 localStorage 不可写，忽略即可。 */
  }
}

function pushChatMessage(role, content, sources = []) {
  state.chatHistory.push({ role, content, sources: Array.isArray(sources) ? sources.slice(0, 8) : [] });
  state.chatHistory = state.chatHistory.slice(-CHAT_HISTORY_LIMIT);
  saveChatHistory();
}

const state = {
  page: "home",
  lang: (localStorage.getItem("ling_homepage_lang") || localStorage.getItem("event-language")) === "zh" ? "zh" : (localStorage.getItem("ling_homepage_lang") === "en" ? "en" : (localStorage.getItem("event-language") === "zh" ? "zh" : "en")),
  selectedTracks: safeParseObject(localStorage.getItem("event-selected-tracks")),
  pendingBreakoutSelections: {},
  dirtyBreakoutSlots: new Set(),
  selectedAnalystId: localStorage.getItem("event-selected-analyst") || "",
  attendee: null,
  chatFullscreen: false,
  questions: [],
  questionSubmitting: false,
  speechIndex: 0,
  chatHistory: readChatHistory(),
  chatBusy: false,
};



const zhText = {
  "2026 Tencent Global Digital Ecosystem Summit & Analyst Meeting": "腾讯云全球行业分析师闭门会 2026腾讯全球数字生态大会",
  "Tencent Cloud · 2026 Global Digital Ecosystem Summit": "腾讯云 · 2026全球数字生态大会",
  "Home": "首页",
  "Event Info": "参会信息",
  "Agenda": "会议日程",
  "Materials": "会议资料",
  "Tap the card for details": "点击卡片查看详情",
  "TENCENT CLOUD · ANALYST CLOSED-DOOR CONFERENCE": "腾讯云 · 分析师闭门会",
  "2026 Tencent Global Digital Ecosystem Summit": "2026腾讯全球数字生态大会",
  "Analyst Closed-Door Meeting": "分析师闭门会",
  "Multi-Agent & Data-Driven Flywheel: Transforming Real-World Productivity": "群智协同 · 数动飞轮：激发全场景生产力",
  "Oct 28–30, 2026": "2026年10月28–30日",
  "Shenzhen, China": "中国深圳",
  "Tencent Binhai Towers: No. 33 Haitian 2nd Road, Nanshan District, Shenzhen, Guangdong Province, China": "腾讯滨海大厦：广东省深圳市南山区海天二路33号",
  "Hello!": "您好！",
  "I am": "我是",
  "your conference assistant.": "您的参会助理。",
  "Ask me anything.": "有问题，随时问我。",
  "Attendees, speakers and event guidelines": "参会名单、嘉宾介绍与会务指引",
  "Three-day agenda and track registration": "三天完整日程与分论坛报名",
  "Share questions, topics and event advice with us": "欢迎分享问题或建议",
  "Slides, briefings and event materials": "演讲PPT、速览与会议资料",
  "Questions? Ask me!": "有问题？问我吧！",
  "I will do my best to help.": "我会尽力为您解答。",
  "I will do my best to help.\nPowered by Hy": "我会尽力为您解答。\nPowered by Hy",
  "Event at a Glance": "会务速览",
  "October 28, 2026": "2026年10月28日",
  "October 29–30, 2026": "2026年10月29~30日",
  "Shenzhen Convention & Exhibition Center: No.1 Zhancheng Road, Heping Community, Fuhai Street, Bao'an District, Shenzhen": "深圳会展中心：深圳市宝安区福海街道和平社区展城路1号",
  "Shuttle": "会务接驳",
  "On 28th morning: Shuttle bus between the hotel and the analyst conference venue (Tencent Binhai Towers)\nDeparture time and place: TBD\nReturn time and place：TBD\n\nOn 29th morning: Shuttle bus between the hotel to the digital ecosystem summit venue (Shenzhen Convention & Exhibition Center）\nDeparture time and place: TBD\nReturn time and place：TBD": "28日上午：酒店至分析师大会会场（腾讯滨海大厦）接驳班车\n出发时间与地点：待定\n返回时间与地点：待定\n\n29日上午：酒店至数字生态大会峰会会场（深圳会展中心）接驳班车\n出发时间与地点：待定\n返回时间与地点：待定",
  "Event Contacts": "会务联系人",
  "敏感信息已隐藏": "敏感信息已隐藏",
  "敏感信息已隐藏": "敏感信息已隐藏",
  "敏感信息已隐藏": "敏感信息已隐藏",
  "Closed-Door Main Forum": "闭门会主论坛",
  "Tencent Binhai Towers, 39F": "滨海大厦39楼",
  "Closed-Door Breakout Forums": "闭门会分论坛",
  "Tencent Binhai Towers, 25F": "滨海大厦25楼",
  "Main Summit Venue": "主峰会会场",
  "The Digital Ecosystem Summit": "数字生态大会",
  "Closed-Door Venues": "闭门会会场",
  "The Analyst Conference": "分析师大会",
  "Tencent Binhai Towers, 39F (Main Forum) · 25F (Breakout Forums)": "腾讯滨海大厦39楼（主论坛）· 25楼（分论坛）",
  "Hotel Address": "酒店地址",
  "敏感信息已隐藏": "敏感信息已隐藏",
  "View My Schedule": "查看我的日程",
  "My Schedule": "我的日程",
  "My Personal Schedule": "我的个人日程",
  "Sign in with your badge name to see your assigned breakout forum, 1-1 meeting time, location and product team.": "使用胸牌上的姓名登录，查看分配给您的分论坛、1 对 1 会谈时间、地点与产品团队。",
  "Remember me on this device": "在此设备记住我",
  "Sign In": "登录",
  "Change Password": "修改密码",
  "Sign Out": "退出登录",
  "Welcome": "欢迎",
  "Current Password": "当前密码",
  "New Password": "新密码",
  "Save Password": "保存密码",
  "My Breakout Forum": "我的分论坛",
  "1-1 Talk Time": "1 对 1 会谈时间",
  "1-1 Location": "1 对 1 地点",
  "Product Team": "产品团队",
  "To be announced": "待公布",
  "Room 2513 + AI Zone, Tencent Binhai Towers 25F": "滨海大厦25楼 2513 会议室 + AI 体验区",
  "Ask the AI Assistant": "问答助手",
  "Tencent Cloud product Q&A with official source links. Answers and links follow the language of your question.": "腾讯云产品问答并附官方来源链接；回答与链接跟随您提问所使用的语言。",
  "Your assigned forum and 1-1 meeting are managed by the organiser and appear here once published.": "您的分论坛与 1 对 1 会谈由主办方分配，公布后将在此显示。",
  "Your breakout forum and 1-1 meeting are assigned by the organiser. Sign in to see them.": "您的分论坛与 1 对 1 会谈由主办方分配，登录后即可查看。",
  "Open My Schedule": "打开我的日程",
  "Explore the full three-day agenda. Sign in to View My Schedule to see your assigned breakout forum, 1-1 meeting time, location and product team.": "查看三天完整议程；登录「查看我的日程」即可看到分配给您的分论坛、1 对 1 会谈时间、地点与产品团队。",
  "Hailong Zhang · Vice President, Tencent Cloud": "张海龙 · 腾讯云副总裁",
  "Global Cloud Strategy": "全球云战略",
  "Leads global cloud strategy and ecosystem development, with a focus on enterprise AI platforms and international markets.": "负责全球云业务战略与生态发展，重点关注企业级AI平台与国际市场。",
  "Ming Li · General Manager, AI Platform": "李明 · AI Platform总经理",
  "AI Platform & AgentOps": "AI平台与AgentOps",
  "Leads model platforms, agent engineering and governance systems across industry deployments.": "负责模型平台、智能体工程与治理体系，推动多行业落地。",
  "Qi Wang · Head of WorkBuddy Product": "王琪 · WorkBuddy产品负责人",
  "Enterprise Agent Collaboration": "企业级智能体协作",
  "Focuses on enterprise agent collaboration, trusted Q&A and end-to-end traceability.": "聚焦企业级智能体协作、可信问答与全流程可追溯。",
  "Sheng Chen · Head of EdgeOne Product": "陈晟 · EdgeOne产品负责人",
  "Edge Security & Acceleration": "边缘安全与加速",
  "Leads edge acceleration, application security and global network product planning.": "负责边缘加速、应用安全与全球网络产品规划。",
  "Tap any day to expand its detailed agenda.": "点击任意一天，展开当天详细日程。",
  "Collapse": "收起",
  "Related Products": "相关产品",
  "The products and platforms powering this event": "驱动本次大会的重磅产品与平台",
  "RELATED PRODUCTS": "相关产品",
  "From foundational cloud AI infrastructure to agentic applications — the products powering this event. Tap Visit product site on any card, then choose the English or Chinese site.": "从基础云 AI 基础设施到智能体应用——驱动本次大会的产品。点击卡片上的“跳转产品网站”，再选择英文版或中文版官网。",
  "Visit product site": "跳转产品网站",
  "Choose a site version": "选择网站版本",
  "Pick the language of the official product site you want to open.": "请选择要打开的产品官网语言版本。",
  "Chinese Website": "中文版网站",
  "English Website": "英文版网站",
  "Close": "关闭",
  "Forging the Foundational Cloud AI Infrastructure to Power Agentic AI": "打造坚实的云上 AI 基础设施，驱动智能体时代",
  "Pioneering the AI-Native Era with Agentic AI Applications and Services": "以智能体 AI 应用与服务，开创 AI 原生时代",
  "Unified gateway for Hunyuan and third-party large models — one API for tokens, billing and rate control.": "混元与第三方大模型的统一接入网关，一个 API 管理调用量、计费与限流。",
  "Conversational data agent that turns natural language into queries, dashboards and insights.": "对话式数据智能体，用自然语言完成查询、看板与洞察分析。",
  "TCE Sovereignty": "TCE 专有云",
  "Sovereign cloud infrastructure keeping data, operations and compliance fully under your control.": "自主可控的专有云基础设施，数据、运营与合规尽在掌握。",
  "AI Storage": "AI 存储",
  "Storage tuned for AI workloads — high-throughput datasets, checkpoints and vector data.": "面向 AI 负载优化的存储，支撑高吞吐数据集、Checkpoint 与向量数据。",
  "WorkBuddy": "WorkBuddy",
  "Cloud Smart Advisor": "智能顾问",
  "WorkBuddy — an all-scenario AI office workstation that connects seamlessly with the Tencent office ecosystem.": "WorkBuddy——全场景 AI 办公工作台，可完美连接腾讯办公生态。",
  "AI Development Platform to build, evaluate and operate production-grade agents at scale.": "AI 开发平台，支持大规模构建、评测与运营生产级智能体。",
  "Conversational cloud assistant for provisioning, ops and cost — ask, and the cloud acts.": "对话式云助手，资源开通、运维与成本管理一句话搞定。",
  "Build and ship web apps and AI agents at the edge with EdgeOne Makers — no servers needed.": "EdgeOne Makers：在边缘构建并发布 Web 应用与 AI 智能体，无需服务器。",
  "Tencent Meeting": "腾讯会议",
  "AI-powered meetings with real-time transcription, summaries and cross-language notes.": "AI 加持的云会议，实时转写、智能总结与跨语言纪要。",
  "AGENDA · 3 DAYS": "三天议程",
  "The Analyst Conference & the Digital Ecosystem Agenda": "分析师闭门会与数字生态大会议程",
  "Explore the full three-day agenda. Open View My Schedule, choose your name, and register for breakout sessions from your personal agenda.": "查看三天完整议程；打开“查看我的日程”并选择姓名，即可在个人日程中报名分论坛。",
  "Breakout registration has moved to your personal schedule.": "分论坛报名已移至个人日程。",
  "Open View My Schedule": "打开“查看我的日程”",
  "BREAKOUT REGISTRATION": "分论坛报名",
  "Choose My Breakout Sessions": "选择我的分论坛",
  "One session per time slot": "每个时段限选一场",
  "Your breakout selections are saved to EdgeOne Blob and appear in the administration dashboard.": "您的分论坛选择会保存至 EdgeOne Blob，并同步显示在后台网站。",
  "Choose your sessions, then confirm to sync them to the event dashboard.": "选择分论坛后点击确认，即可同步到活动后台。",
  "Confirm & Submit": "确认提交",
  "Follow the core program across all three days, then choose your name to see assigned 1-1 meetings and registered breakouts.": "按会议主线查看三天核心安排，并选择姓名查看已分配的1对1会谈和已报名分论坛。",
  "Breakout selections on the agenda page are saved to EdgeOne Blob and appear in the administration dashboard.": "会议日程页中的分论坛选择会保存至 EdgeOne Blob，并同步显示在后台网站。",
  "No schedule items are available yet.": "暂无可显示的个人日程。",
  "PERSONAL AGENDA": "个人日程",
  "EO Blob Sync": "EO Blob 同步",
  "DAY 1": "第一天",
  "OCT 28": "10月28日",
  "DAY 2": "第二天",
  "OCT 29": "10月29日",
  "DAY 3": "第三天",
  "OCT 30": "10月30日",
  "Tencent Binhai Towers, 1F": "滨海大厦1楼",
  "Registration & Tencent Exhibition Hall Tour": "签到与腾讯展厅参观",
  "Main Hall, 39F": "39楼主会场",
  "Plenary: AI and Tencent Cloud's Global Business": "主论坛：AI与腾讯云全球业务",
  "14:00–17:30 Breakout Registration (select one)": "14:00–17:30 分论坛报名（单选）",
  "Agent architecture, observability and governance": "智能体架构、可观测与治理",
  "Model services, MLOps and data platforms": "模型服务、MLOps与数据平台",
  "AI Infrastructure": "AI基础设施",
  "Training, inference and performance optimization": "训练、推理与性能优化",
  "Hotel Ballroom": "酒店宴会厅",
  "Global Analyst Networking Dinner": "全球分析师交流晚宴",
  "Product Workshop: AgentOps, Security and Cost": "产品深度工作坊：AgentOps、安全与成本",
  "13:30–15:00 Breakout Registration (select one)": "13:30–15:00 分论坛报名（单选）",
  "Edge acceleration and global application security": "边缘加速与全球应用安全",
  "Database + AI": "数据库 + AI",
  "Database intelligence and high availability": "数据库智能化与高可用",
  "WorkBuddy in Practice": "WorkBuddy实战",
  "Collaboration orchestration and quality gates": "协作编排与质量门禁",
  "By Appointment": "预约制",
  "1:1 Analyst Briefings": "1对1分析师交流",
  "Industry Trends Roundtable": "行业趋势圆桌",
  "Industry Solutions": "行业解决方案",
  "Financial services, globalization and smart manufacturing": "金融、出海与智能制造",
  "Ecosystem Partnerships": "生态合作",
  "Joint innovation and channel strategy": "伙伴联合创新与渠道策略",
  "Product Roadmap": "产品路线图",
  "Release planning and GA/Beta Q&A": "版本规划与GA/Beta答疑",
  "Closing Remarks & Follow-up": "闭幕总结与后续跟进",
  "Post Your Comments": "发布留言",
  "POST YOUR COMMENTS": "发布留言",
  "Comments": "留言",
  "Watch the Main Summit Live": "观看主峰会直播",
  "Follow the main summit livestream in real time.": "点击按钮即可实时观看主峰会直播画面。",
  "Watch Live": "观看直播",
  "The livestream link will be available soon. Stay tuned.": "直播链接即将上线，敬请期待。",
  "Copied": "已复制",
  "Copy": "复制",
  "Click to copy": "点击复制",
  "Wi-Fi Guest Code": "Wi-Fi 访客码",
  "Is there any question or topic you would like to post here sharing with us?": "您是否有任何问题或话题希望在此与我们分享？",
  "What advice on this analyst event would you like to share with us?": "您对本次分析师活动有哪些建议希望与我们分享？",
  "EO Blob Sync": "EO Blob 同步",
  "Name": "姓名",
  "Institution": "机构",
  "Email": "邮箱",
  "Leave your email and the product team will follow up with an answer to your question.": "留下邮箱后续产品团队会针对问题作答",
  "Product Involved": "涉及的产品",
  "Not product-specific": "不限产品",
  "Please enter a valid email address.": "请输入有效的邮箱地址。",
  "Please leave your email — the product team will follow up.": "请填写邮箱，后续由产品团队跟进作答。",
  "Current Session": "当前分会场",
  "Main Hall": "主会场",
  "AI Agents Breakout": "AI Agents分论坛",
  "AI Platform Breakout": "AI Platform分论坛",
  "AI Infrastructure Breakout": "AI基础设施分论坛",
  "Agentic AI Applications Breakout": "智能体AI应用分论坛",
  "Demo Area": "Demo区",
  "Not specified": "未指定",
  "Other": "其他",
  "Username": "用户名",
  "Enter your given name": "输入名字（不含姓氏）（given name）",
  "Password": "密码",
  "Use the username provided in your event registration record.": "请使用活动报名记录中提供的用户名。",
  "Initial password: the last 2 digits of the ID or passport number you submitted.": "初始密码为您提交的证件号（身份证/护照）后两位。",
  "Sign in with your username to see your assigned breakout forum, 1-1 meeting time, location and product team.": "使用用户名登录，查看您被分配的分论坛、1对1交流时间与地点、以及对接的产品团队。",
  "Share your comments, questions or advice": "请分享您的留言、问题或建议",
  "Post Comments": "提交留言",
  "Your comments and email go straight to the event team; they will follow up with you after the event.": "您的留言和邮箱将直接同步给活动团队，活动结束后由团队跟进。",
  "To avoid inappropriate content appearing directly on screen, the moderator can hide or mark questions as answered. New questions automatically pop up in the current MVP.": "为避免不当内容直接上屏，主持人可隐藏问题或标记为已回答；当前版本默认新问题自动弹出。",
  "Live Question Queue": "现场问题队列",
  "Connecting to the live question service...": "正在连接实时问题服务……",
  "EVENT MATERIALS": "会议资料",
  "The Analyst Conference Materials": "分析师闭门会资料",
  "Access authorized presentation materials, event briefs, post-event summaries and the digital photo album. Unauthorized materials will not be available for download.": "集中查看已授权演讲材料、会议速览、会后总结与电子相册；未授权资料不开放下载。",
  "Presentation Slides": "演讲材料",
  "Keynote, global business and AI strategy materials": "主题演讲、全球业务与AI战略材料",
  "Pending Authorization": "待授权",
  "6 files": "6份",
  "Seminars Materials": "研讨会资料",
  "AI Agents, AI Platform, AI Infrastructure and more": "AI Agents、AI Platform、AI基础设施等专题",
  "Partially Available": "部分可用",
  "12 files": "12份",
  "Essential Information": "重要信息速览",
  "Event Guidance": "参会指南",
  "Connect to 敏感信息已隐藏 to authenticate. The passcode is valid for 8 hours. To ensure normal use, please turn off your system's random MAC address feature.": "请连接 敏感信息已隐藏 进行验证使用，该验证码有效期 8 小时；为确保正常使用，请关闭系统随机 MAC 功能。",
  "The Event Photo Streaming Album": "活动照片直播相册",
  "Official highlights from the summit and analyst meeting": "大会与分析师闭门会官方精选照片",
  "Available After Event": "会后开放",
  "Invitees Only": "仅受邀者可见",
  "Attendees": "参会",
  "Live": "互动",
  "Got It": "知道了",
  "Type your question...": "请输入您的问题……",
  "Question": "问题",
  "Send": "发送",
  "Your name or Anonymous": "可填写姓名或匿名",
  "Gartner / IDC / ...": "Gartner / IDC / ……",
  "Type the question you would like to ask the speakers": "请输入想向嘉宾提出的问题",
  "Plenary presentation materials will be available after speaker authorization, normally within two business days after the event.": "主论坛演讲材料将在演讲嘉宾确认授权后开放，预计会后两个工作日内更新。",
  "Only materials from your registered breakout sessions will be shown. Sensitive roadmap pages will be access-controlled.": "仅展示您已报名分论坛的演讲材料；敏感路线图页面将按权限控制。",
  "Official event photos will be uploaded after the conference. Access is limited to invited attendees.": "官方照片将在会后上传，访问仅对受邀参会者开放。",
  "Materials will be available after speaker authorization. Bookmark this page for updates.": "资料将在嘉宾授权后开放，可收藏本页面以获取后续更新。",
  "Questions about Tencent Cloud? Ask me.": "想了解腾讯云产品就问我吧",
  "I will do my best to help.": "我会尽力为您解答。",
  "Tencent Cloud AI Assistant": "腾讯云 AI 助手",
  "Tencent Hunyuan · Official sources only": "腾讯混元 · 仅使用官方信源",
  "Ask about Tencent Cloud products or event arrangements.": "可咨询腾讯云产品或会议安排。",
  "The response and official source links follow the language of your question.": "回答语言和官方资料链接将自动跟随您的提问语言。",
  "Type a message...": "请输入问题……",
  "Open AI assistant": "打开 AI 助手",
  "Close AI assistant": "关闭 AI 助手",
  "Sources": "参考来源",
  "MAIN CONFERENCE FLOW": "会议主线",
  "Conference Mainline": "会议主线",
  "View My Schedule": "查看我的日程",
  "Choose your name to see your personal agenda, registered breakouts and assigned 1-1 meetings.": "选择姓名后查看按时间排序的个人日程、已报名分论坛及已分配的1对1会谈。",
  "My Personal Schedule": "我的个人日程",
  "Choose Your Name": "选择您的姓名",
  "Not provided": "未提供",
  "Arrival & Registration": "抵达与签到",
  "Tencent Binhai Towers Check-in": "滨海大厦签到处",
  "Hotel departure and arrival at Tencent Binhai Towers. Collect your badge, materials bag and WorkBuddy welcome card — it carries your personal agenda, track recommendations, speaker bios and Q&A entry.": "酒店出发，抵达滨海大厦；领取胸牌、资料袋与 WorkBuddy welcome card（支持查看个人日程、分论坛推荐、演讲嘉宾介绍与提问反馈）。",
  "Tencent Exhibition Hall Tour": "走进腾讯展厅参观",
  "Tencent Binhai Towers Exhibition Hall": "滨海大厦展厅",
  "Guided exhibition hall visit.": "展厅参观。",
  "Seating, Welcome Coffee & Retrospective Reel": "入座 + 茶歇 + Welcome Coffee + 六届回顾视频",
  "Transition from the exhibition hall into the 39F main venue, with welcome coffee and a rolling reel of the past six editions.": "从展厅进入39楼主会场，茶歇与 Welcome Coffee 在39楼，过往六届视频回顾轮播。",
  "39F Banquet Hall": "39楼宴会厅",
  "VP Keynote 1 · Tencent Cloud AI (TBD)": "VP 主题演讲 1 · 腾讯云AI（待定）",
  "Executive Keynote 2 · Global Business Progress (TBD)": "高管主题演讲 2 · 腾讯云全球业务进展（待定）",
  "Executive Keynote 3 · Global Services Capability (TBD)": "高管主题演讲 3 · 腾讯云全球服务能力（待定）",
  "Analyst Networking Lunch": "工作午餐 · Analyst Networking Lunch",
  "Lunch Break & Venue Transition": "午间休息与换场",
  "39F Banquet Hall → Room 2513": "39楼宴会厅 → 2513会议室",
  "Afternoon venue: main room 2513; breakout rooms 2519, 2520 and 2515.": "下午场在25楼进行：主会场2513，分论坛2519、2520、2515。",
  "Breakout Check-in": "分论坛签到",
  "Room 2513 Check-in": "2513会议室签到处",
  "Guided entry by registered track, with color identifiers or table cards.": "按报名 track 引导入场，发放颜色标识或桌卡。",
  "Track Opening": "分论坛开场",
  "Room 2513": "2513会议室",
  "What today's track covers, the research areas it fits, how to raise and record questions on site, and how to book follow-up 1-1s.": "介绍本 track 讨论内容、适合的研究方向、现场如何提问与记录观点、后续如何约 1-1。",
  "Parallel Breakout Tracks: AI Infra · AI Platform · AI Agents": "三大分论坛并行：AI Infra · AI Platform · AI Agents",
  "Rooms 2519 / 2520 / 2515": "2519 / 2520 / 2515 会议室",
  "Simultaneous Chinese-English interpretation; whether slides need to be bilingual is TBD.": "分论坛中英双语，需要同传；Slides 是否需要双语待定。",
  "Targeted 1-1s, Product Demos & Video Testimonials": "定向1对1、产品Demo互动体验与证言视频录制",
  "Room 2513 + AI Zone": "2513会议室 + AI互动区",
  "P0/P1 analysts join targeted 1-1s in Room 2513; other analysts experience WorkBuddy and Yuanbao Create Fun AI in the AI Zone, with tea social and testimonial recording.": "P0/P1 分析师进入定向 1-1；其他分析师参与 WorkBuddy、元宝 Create Fun AI 互动体验、茶歇社交及证言视频录制。",
  "Return to Hotel": "返回酒店",
  "Shuttle Lobby": "会务引导集合点",
  "Guided escort and shuttle bus.": "会务引导，shuttle bus 返程。",
  "Prepare for the Reception Dinner": "晚宴前整理与休息",
  "Hotel": "酒店",
  "Reserved time for analysts to rest and catch up on work.": "给分析师留出休息整理和处理工作的时间。",
  "Global Analyst Reception Dinner": "全球分析师晚宴",
  "Dinner, social, group photo and a light performance.": "晚宴、社交、合影、轻演出。",
  "All day": "全天",
  "Shenzhen Convention & Exhibition Center": "深圳会展中心",
  "2026 Tencent Global Digital Ecosystem Summit · Main Summit": "2026腾讯全球数字生态大会 · 主峰会",
  "Analysts join the main summit of the 2026 Tencent Global Digital Ecosystem Summit: opening keynote, product launches and the ecosystem exhibition.": "分析师参加 2026腾讯全球数字生态大会主峰会：开幕主题演讲、产品发布与生态展览体验。",
  "Morning": "上午",
  "SZCEC Main Venue": "深圳会展中心主会场",
  "Main Summit Opening Keynote": "主峰会开幕主题演讲",
  "Afternoon": "下午",
  "SZCEC Sub-venues": "深圳会展中心分会场",
  "Product Launch Sessions & Ecosystem Forums": "产品发布专场与生态论坛",
  "2026 Tencent Global Digital Ecosystem Summit · Main Summit Day 2": "2026腾讯全球数字生态大会 · 主峰会第二日",
  "Main summit continues with industry forums and technical deep-dive sessions.": "主峰会第二日：行业论坛与技术深耕专场。",
  "Industry Forums & Technical Deep Dives": "行业论坛与技术专场",
  "Main Summit Closing": "主峰会闭幕",
  /* R21：闭门会议程注入（逐字对照 10月28日闭门会议程截图） */
  /* R34：Day1 英文议程以官方 Excel（6th Tencent Cloud Global Industry Analyst Conference — Agenda）为准 */
  "6th Tencent Cloud Global Industry Analyst Conference — Agenda": "第六届腾讯云全球行业分析师大会——议程",
  "Wednesday, 28 October 2026": "2026年10月28日（星期三）",
  "Tencent Binhai Towers, Shenzhen, China": "中国深圳 · 腾讯滨海大厦",
  "Chinese / English (English slide decks)": "中文 / 英文（演讲材料为英文）",
  "Tencent Binhai Towers, 1F": "腾讯滨海大厦1F",
  "Tencent Binhai Towers, 39F Banquet Hall": "腾讯滨海大厦39F宴会厅",
  "Tencent Binhai Towers, 25F, Room 2513": "腾讯滨海大厦25F 2513会议室",
  "Exhibition Hall Tour — Tencent Binhai Towers": "腾讯滨海大厦展厅参观",
  "Wang Huixing · CTO, Tencent Cloud": "Wang Huixing · 腾讯云CTO",
  "Xu Yongzhou · Vice President, Tencent Cloud": "Xu Yongzhou · 腾讯云副总裁",
  "Poshu Yeung · Senior Vice President, Tencent Cloud International": "Poshu Yeung · 腾讯云国际高级副总裁",
  "Tencent Cloud AI Product Capabilities: An Overview": "腾讯云AI产品能力整体介绍",
  "A product-level view, with flagship case studies, of Tencent Cloud’s full-stack AI progress and differentiation over the past 12 months.": "从产品维度结合标杆案例，分享腾讯云过去12个月全栈AI的进展与差异化优势。",
  "Tencent Cloud Global Technical Operations: Progress and Roadmap": "腾讯云全球技术运营能力进展与路线图",
  "A technical review of the global technology, operations and service capabilities built over the past 12 months, plus flagship project delivery and future deployment plans.": "从技术维度回顾过去12个月建设的全球技术、运营与服务能力，以及标杆项目交付与未来部署规划。",
  "Tencent Cloud International Business: Progress Update (Fireside Chat)": "腾讯云国际业务进展介绍（Fireside Chat）",
  "A business review of Tencent Cloud’s overseas expansion: flagship customers, regional strategy and priorities for the next 12 months.": "从业务维度回顾腾讯云海外拓展：标杆客户、区域策略以及未来12个月的重点工作。",
  "Track 1 · Room 2519": "分论坛 1 · 2519会议室",
  "Track 2 · Room 2515": "分论坛 2 · 2515会议室",
  "Track 1": "分论坛 1",
  "Track 2": "分论坛 2",
  "Visible, Auditable, Controllable: TokenHub’s Approach to Agent Cost Governance": "可见、可审计、可控：TokenHub 的智能体成本治理方案",
  "Making the cost of running AI agents visible, measurable and manageable.": "让智能体的运行成本可见、可计量、可管理。",
  "From Super Individual to Super Team (WorkBuddy)": "从超级个体到超级团队（WorkBuddy）",
  "Building an end-to-end solution for R&D, ideation and content with Tencent AI agents.": "基于腾讯智能体，构建覆盖研发、创意与内容的一体化方案。",
  "Building a New Foundation for AI Agents": "构建 AI 智能体的新底座",
  "Why upgrading from containers to Agent Runtime is the key to embracing the agentic AI era.": "从容器升级到 Agent Runtime，是拥抱智能体时代的关键。",
  "Data Monetization and Value Innovation": "数据变现与价值创新",
  "Innovation in Tencent Cloud’s lakehouse.": "腾讯云湖仓的创新。",
  "Building Enterprise-Grade AI Agents from Scratch": "从零构建企业级 AI 智能体",
  "An enterprise agent development platform for data-sensitive organizations.": "面向数据敏感型企业的智能体开发平台。",
  "New Trends in How Global Customers Address Geopolitical Risk": "全球客户应对地缘风险的新趋势",
  "An outlook on deploying Tencent Cloud’s sovereign cloud capabilities.": "腾讯云主权云能力的落地展望。",
  "From Generation to Delivery: Industry-Leading AI Agents for Audio, Video and Media": "从生成到交付：面向音视频与媒体的行业领先 AI 智能体",
  "Meeting the Massive Storage Challenge of AI Agents": "应对 AI 智能体带来的海量存储挑战",
  "Tencent Cloud’s storage capabilities: greater scale, higher speed, better quality, lower cost.": "腾讯云存储能力：更大容量、更快速度、更优质量、更低成本。",
  "Tencent Hunyuan Foundation Models": "腾讯混元大模型",
  "Security Protection: The Core Capability for Deploying AI Agents in Production": "安全保护：AI 智能体生产落地的核心能力",
  "AI Agents in Practice: Marketing Cloud": "AI 智能体实践：营销云",
  "Dinner — Venue Hidden": "晚宴 · 敏感信息已隐藏",
  "Block J, Phase 5, Shenzhen Bay Huiyun Center, Baishi 3rd Road, Nanshan District, Shenzhen, China": "中国深圳市南山区白石三道深圳湾云中心五期J座",
  "Lunch": "午餐",
  "14:00–15:30 & 16:00–17:30": "14:00–15:30 及 16:00–17:30",
  "Tencent Binhai Towers 25F": "腾讯滨海大厦25F",
  "Rooms 2519 / 2515": "2519 / 2515会议室",
  "TBD": "待定",
  "Tea Break & Demo": "茶歇&Demo",
  "Sha Kaibo, VP, Tencent Cloud": "沙开波，腾讯云副总裁",
  "1-on-1 Meetings": "1 on1 沟通交流",
  "Tencent Global Digital Ecosystem Summit · Oct 29": "10月29日腾讯全球数字生态大会",
  "Guided program for analysts across the summit day.": "分析师参会引导安排。",
  "Daytime": "全天",
  "Ecosystem Exhibition": "生态展厅",
  "Guided: Ecosystem Exhibition Tour": "引领分析师逛展",
  "Guided: Main Summit Keynote": "引领分析师参加主峰会Keynote",
  "Tencent Cloud International Session": "Tencent Cloud International Session（海外分析师专场）",
  "Guided: Tencent Cloud International Session": "引领海外分析师参加 Tencent Cloud International Session",
  "Product Sub-venues": "产品分论坛",
  "Breakout Forums · Analysts Choose Freely": "分论坛 · 分析师自行选择参会（中文为主）",
  "Tencent Global Digital Ecosystem Summit · Oct 30": "10月30日腾讯全球数字生态大会",
  "Analysts choose sessions freely and attend on their own.": "分析师自行选择参会"
};

const translationNodes = [];
const translationAttributes = [];

function t(english) {
  return state.lang === "zh" ? (zhText[english] || english) : english;
}

const heroTitles = {
  zh: ["腾讯云全球行业\n分析师闭门会", "2026腾讯全球数字生态大会"],
  en: ["TENCENT CLOUD GLOBAL INDUSTRY ANALYSTS CONFERENCE (CLOSED-DOOR)", "2026 TENCENT GLOBAL DIGITAL ECOSYSTEM SUMMIT"],
};

const mainlineAgenda = [
  {
    date: "2026-10-28",
    labelEn: "DAY 1 · OCT 28",
    labelZh: "第一天 · 10月28日",
    confEn: "Tencent Cloud Global Industry Analysts Conference (Closed-Door)",
    confZh: "腾讯云全球行业分析师闭门会",
    items: [
      { time: "09:30–10:30", titleEn: "Exhibition Hall Tour — Tencent Binhai Towers", titleZh: "腾讯滨海大厦展厅参观", locationEn: "Tencent Binhai Towers, 1F", locationZh: "腾讯滨海大厦1F" },
      { time: "10:30–12:00", titleEn: "Keynotes: AI Product Capabilities · Global Technical Operations · International Business", titleZh: "主题演讲：AI产品能力 · 全球技术运营 · 国际业务", locationEn: "Tencent Binhai Towers, 39F Banquet Hall", locationZh: "腾讯滨海大厦39F宴会厅" },
      { time: "12:00–13:00", titleEn: "Lunch", titleZh: "午餐", locationEn: "Tencent Binhai Towers, 39F Banquet Hall", locationZh: "腾讯滨海大厦39F宴会厅" },
      { time: "14:00–17:30", titleEn: "Parallel Tracks: AI Infrastructure / Agentic AI Applications", titleZh: "双轨研讨会：AI基础设施底座 / Agentic AI 应用服务", locationEn: "Tencent Binhai Towers 25F · Rooms 2519/2515", locationZh: "腾讯滨海大厦25F · 2519/2515会议室", breakout: true, registrationSlot: "Oct 28, 14:00–17:30" },
      { time: "17:30–18:30", titleEn: "1-on-1 Meetings", titleZh: "1 on1 沟通交流", locationEn: "Room 2513", locationZh: "2513会议室", oneOnOne: true },
      { time: "19:00–21:00", titleEn: "Dinner — Venue Hidden", titleZh: "晚宴：敏感信息已隐藏", locationEn: "Nanshan District, Shenzhen", locationZh: "深圳南山区" },
    ],
  },
  {
    date: "2026-10-29",
    labelEn: "DAY 2 · OCT 29",
    labelZh: "第二天 · 10月29日",
    confEn: "2026 Tencent Global Digital Ecosystem Summit",
    confZh: "2026腾讯全球数字生态大会",
    items: [
      { time: "All day", titleEn: "Ecosystem Summit Day · Guided Program (awaiting update)", titleZh: "腾讯全球数字生态大会 · 引领参会（待更新）", locationEn: "Shenzhen Convention & Exhibition Center", locationZh: "深圳会展中心" },
    ],
  },
  {
    date: "2026-10-30",
    labelEn: "DAY 3 · OCT 30",
    labelZh: "第三天 · 10月30日",
    confEn: "2026 Tencent Global Digital Ecosystem Summit",
    confZh: "2026腾讯全球数字生态大会",
    items: [
      { time: "All day", titleEn: "Ecosystem Summit Day · Participation is optional", titleZh: "腾讯全球数字生态大会 · 参会可自愿选择", locationEn: "Shenzhen Convention & Exhibition Center", locationZh: "深圳会展中心" },
    ],
  },
];

const breakoutCatalog = [
  {
    date: "2026-10-28",
    dayEn: "DAY 1 · OCT 28",
    dayZh: "第一天 · 10月28日",
    slot: "Oct 28, 14:00–17:30",
    time: "14:00–17:30",
    options: [
      { track: "AI Infrastructure Foundation", descriptionEn: "TokenHub cost observability, Agent Runtime, lakehouse data, sovereign cloud, AI storage, Hunyuan (Room 2519)", descriptionZh: "TokenHub成本可观测、Agent Runtime、湖仓数据、主权云、AI存储、混元大模型（2519会议室）" },
      { track: "Agentic AI Applications & Services", descriptionEn: "Super teams, agent dev platform, media AI, agent security, marketing cloud AI (Room 2515)", descriptionZh: "超级团队、智能体开发平台、音视频AI、Agent安全接入、营销云AI（2515会议室）" },
    ],
  },
];

const workbuddyTriggerButton = `<button class="workbuddy-inline-trigger" data-workbuddy-open type="button"><strong>WorkBuddy</strong></button>`;
const speechSlides = {
  zh: [
    `想了解 ${workbuddyTriggerButton} 吗？<br><span class="speech-cta">戳我体验吧！</span>`,
    `点击下载 ${workbuddyTriggerButton}<br><span class="speech-cta">我帮你写纪要</span>`,
    `点击下载 ${workbuddyTriggerButton}<br><span class="speech-cta">我帮你写代码</span>`,
    `点击下载 ${workbuddyTriggerButton}<br><span class="speech-cta">我帮你做调研</span>`,
  ],
  en: [
    `Want to explore ${workbuddyTriggerButton}?<br><span class="speech-cta">Tap to try it!</span>`,
    `Get ${workbuddyTriggerButton}<br><span class="speech-cta">I'll take your meeting notes</span>`,
    `Get ${workbuddyTriggerButton}<br><span class="speech-cta">I'll write code with you</span>`,
    `Get ${workbuddyTriggerButton}<br><span class="speech-cta">I'll run your research</span>`,
  ],
};

const platformLabels = {
  zh: ["Mac x64", "Mac ARM64", "Windows x64|兼容 ARM64", "Linux", "iOS 下载", "Android 下载", "鸿蒙电脑版", "鸿蒙手机版"],
  en: ["Mac x64", "Mac ARM64", "Windows x64|ARM64 compatible", "Linux", "iOS Download", "Android Download", "HarmonyOS PC", "HarmonyOS Mobile"],
};

function renderHeroTitles() {
  const [primary, secondary] = heroTitles[state.lang];
  const primaryNode = $("#heroTitlePrimary");
  const secondaryNode = $("#heroTitleSecondary");
  if (primaryNode) {
    // Render a trailing qualifier like "(CLOSED-DOOR)" as a smaller tag, matching the KV art.
    const qualifier = primary.match(/^(.*\S)\s+(\([^()]*\))$/);
    if (qualifier) {
      // Keep "(CLOSED-DOOR)" glued to the word before it so it never wraps to its own line.
      const head = qualifier[1];
      const cut = head.lastIndexOf(" ");
      const lead = cut > 0 ? head.slice(0, cut) : "";
      const lastWord = cut > 0 ? head.slice(cut + 1) : head;
      primaryNode.textContent = "";
      if (lead) primaryNode.append(document.createTextNode(`${lead} `));
      const group = document.createElement("span");
      group.className = "hero-title-qual";
      const word = document.createElement("span");
      word.className = "hero-title-word";
      word.textContent = lastWord;
      const tag = document.createElement("span");
      tag.className = "hero-title-tag";
      tag.textContent = qualifier[2];
      group.append(word, tag);
      primaryNode.append(group);
    } else {
      primaryNode.textContent = primary;
    }
  }
  if (secondaryNode) secondaryNode.textContent = secondary;
}

function renderHeroSpeech({ animate = false } = {}) {
  const speech = $("#heroSpeech");
  if (!speech) return;
  const render = () => {
    speech.innerHTML = speechSlides[state.lang][state.speechIndex % speechSlides[state.lang].length];
    speech.classList.remove("is-switching");
  };
  if (!animate) {
    render();
    return;
  }
  speech.classList.add("is-switching");
  window.setTimeout(render, 180);
}

function renderWorkBuddyDialogCopy() {
  const title = $("#workbuddyDialogTitle");
  const intro = $("#workbuddyDialogIntro");
  const platformHeading = $("#workbuddyPlatformHeading");
  if (title) title.textContent = state.lang === "zh" ? "选择 WorkBuddy 体验入口" : "Choose your WorkBuddy experience";
  if (intro) intro.textContent = state.lang === "zh"
    ? "根据您的语言偏好选择访问入口，并查看当前支持的平台版本。"
    : "Choose your preferred language and see the currently supported platforms.";
  if (platformHeading) platformHeading.textContent = state.lang === "zh" ? "可用版本" : "Available versions";
  $$(".platform-card").forEach((card, index) => {
    const label = platformLabels[state.lang][index];
    const [main, note] = label.split("|");
    const text = card.querySelector("span:last-child");
    if (text) text.innerHTML = `${main}${note ? `<small>${note}</small>` : ""}`;
  });
  $(".workbuddy-trigger")?.setAttribute("aria-label", state.lang === "zh" ? "打开 AI 助手" : "Open AI assistant");
}

function openWorkBuddyDialog() {
  $("#workbuddyDialog")?.classList.add("show");
  document.body.classList.add("dialog-open");
  $("#workbuddyDialogClose")?.focus();
}

function closeWorkBuddyDialog() {
  $("#workbuddyDialog")?.classList.remove("show");
  document.body.classList.remove("dialog-open");
}

function chatWelcomeMessage() {
  /* R52：文案统一为「腾讯云官方资料」（原「腾讯云国际站官方资料」——检索源同时覆盖
     cloud.tencent.com 中国站与国际站，不再单提国际站） */
  return state.lang === "zh"
    ? "您好，我可以回答会议安排和腾讯云产品问题。产品回答仅使用腾讯云官方资料，并附上参考来源。"
    : "Hello. I can help with event arrangements and Tencent Cloud product questions. Product answers use official Tencent Cloud documentation and include sources.";
}

function isTrustedSourceUrl(value) {
  try {
    const url = new URL(value);
    const allowedHosts = ["www.tencentcloud.com", "intl.cloud.tencent.com", "cloud.tencent.com"];
    return url.protocol === "https:" && allowedHosts.includes(url.hostname);
  } catch {
    return false;
  }
}

// English questions must land on a fully English page. The cloud function
// already adds this, so the front end only fills the gap for cached or
// fallback responses that predate the change.
function withEnglishLangParam(value) {
  if (state.lang !== "en") return value;
  try {
    const url = new URL(value, location.origin);
    if (url.hostname !== "www.tencentcloud.com" && url.hostname !== "intl.cloud.tencent.com") return value;
    url.searchParams.set("lang", "EN");
    return url.toString();
  } catch {
    return value;
  }
}

function appendChatMessage(role, content, sources = []) {
  const messages = $("#chatDockMessages");
  if (!messages) return;
  const item = document.createElement("article");
  item.className = `chat-message ${role}`;

  const label = document.createElement("span");
  label.className = "chat-message-label";
  label.textContent = role === "user"
    ? (state.lang === "zh" ? "您" : "You")
    : (state.lang === "zh" ? "AI 助手" : "AI Assistant");

  const text = document.createElement("p");
  text.textContent = content;
  item.append(label, text);

  const trustedSources = Array.isArray(sources)
    ? sources.filter((source) => source?.url && isTrustedSourceUrl(source.url)).slice(0, 8)
    : [];
  if (role === "assistant" && trustedSources.length) {
    const sourceBox = document.createElement("div");
    sourceBox.className = "chat-sources";
    const heading = document.createElement("b");
    heading.textContent = t("Sources");
    sourceBox.appendChild(heading);
    trustedSources.forEach((source, index) => {
      const link = document.createElement("a");
      link.href = withEnglishLangParam(source.url);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const siteLabel = source.site === "cn"
        ? (state.lang === "zh" ? "（国内站）" : " (China site)")
        : (state.lang === "zh" ? "（国际站）" : " (International)");
      link.textContent = `[${index + 1}] ${source.title || "Tencent Cloud Documentation"}${siteLabel}`;
      sourceBox.appendChild(link);
    });
    item.appendChild(sourceBox);
  }

  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

function renderChatCopy() {
  const title = $("#chatDockTitle");
  const status = $("#chatDockStatus");
  const note = $("#chatDockNote");
  const input = $("#chatDockInput");
  const submit = $("#chatDockSubmit");
  const launcher = $("#chatLauncher");
  const close = $("#chatDockClose");
  if (title) title.textContent = t("Tencent Cloud AI Assistant");
  if (status) status.textContent = t("Tencent Hunyuan · Official sources only");
  if (note) note.textContent = t("The response and official source links follow the language of your question.");
  if (input) input.placeholder = t("Type a message...");
  if (submit && !state.chatBusy) submit.textContent = t("Send");
  if (launcher) launcher.setAttribute("aria-label", t("Open AI assistant"));
  if (close) close.setAttribute("aria-label", t("Close AI assistant"));

  /* R27：有历史就重放历史，没有才显示欢迎语。 */
  const messages = $("#chatDockMessages");
  if (messages) {
    messages.replaceChildren();
    if (state.chatHistory.length) {
      state.chatHistory.forEach((item) =>
        appendChatMessage(item.role, item.content, Array.isArray(item.sources) ? item.sources : [])
      );
    } else {
      appendChatMessage("assistant", chatWelcomeMessage());
    }
    messages.scrollTop = messages.scrollHeight;
  }
}

function toggleChatFullscreen(force) {
  const dock = $("#chatDock");
  if (!dock) return;
  const next = typeof force === "boolean" ? force : !dock.classList.contains("fullscreen");
  dock.classList.toggle("fullscreen", next);
  state.chatFullscreen = next;
  document.body.classList.toggle("chat-fullscreen-open", next);
  $("#chatDockFullscreen")?.setAttribute("aria-pressed", next ? "true" : "false");
}

function openChatDock(initialMessage = "", { fullscreen = false } = {}) {
  const dock = $("#chatDock");
  if (!dock) return;
  dock.classList.add("show");
  dock.setAttribute("aria-hidden", "false");
  toggleChatFullscreen(Boolean(fullscreen));
  window.setTimeout(() => $("#chatDockInput")?.focus(), 80);
  if (initialMessage) sendChatMessage(initialMessage);
}

function closeChatDock() {
  const dock = $("#chatDock");
  if (!dock) return;
  dock.classList.remove("show");
  dock.setAttribute("aria-hidden", "true");
  toggleChatFullscreen(false);
  $("#chatLauncher")?.focus();
}

async function sendChatMessage(rawMessage) {
  const message = String(rawMessage || "").trim();
  if (!message || state.chatBusy) return;

  const input = $("#chatDockInput");
  const submit = $("#chatDockSubmit");
  const history = state.chatHistory.slice(-6);
  state.chatBusy = true;
  if (input) input.value = "";
  if (submit) {
    submit.disabled = true;
    submit.textContent = state.lang === "zh" ? "思考中……" : "Thinking...";
  }

  appendChatMessage("user", message);
  pushChatMessage("user", message);

  const pending = document.createElement("article");
  pending.className = "chat-message assistant pending";
  pending.innerHTML = `<span class="chat-message-label">${state.lang === "zh" ? "AI 助手" : "AI Assistant"}</span><p>${state.lang === "zh" ? "正在检索腾讯云国际站并生成回答……" : "Searching Tencent Cloud International and preparing an answer..."}</p>`;
  $("#chatDockMessages")?.appendChild(pending);
  pending.scrollIntoView({ block: "nearest" });
  const pendingText = pending.querySelector("p");
  const scrollMessages = () => {
    const messages = $("#chatDockMessages");
    if (messages) messages.scrollTop = messages.scrollHeight;
  };

  try {
    const response = await fetch("/api/workbuddy-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, lang: state.lang, stream: true }),
    });
    const contentType = response.headers.get("content-type") || "";

    if (!response.ok || contentType.includes("application/json")) {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
      const reply = String(data.reply || "").trim();
      if (!reply) throw new Error("EMPTY_REPLY");
      pending.remove();
      appendChatMessage("assistant", reply, data.sources);
      pushChatMessage("assistant", reply, data.sources);
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("STREAM_UNSUPPORTED");

    const decoder = new TextDecoder();
    let buffer = "";
    let streamedText = "";
    let finalReply = "";
    let sources = [];

    const handleEvent = (event) => {
      if (event.type === "sources") {
        sources = Array.isArray(event.sources) ? event.sources : sources;
      } else if (event.type === "delta") {
        streamedText += String(event.text || "");
        if (pendingText) {
          pendingText.textContent = streamedText.replace(/\s*https?:\/\/\S*/gi, "");
          scrollMessages();
        }
      } else if (event.type === "fallback") {
        finalReply = String(event.reply || "");
        sources = Array.isArray(event.sources) ? event.sources : sources;
      } else if (event.type === "done") {
        finalReply = String(event.reply || finalReply || streamedText);
      }
    };

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          handleEvent(JSON.parse(line));
        } catch {
          // Skip malformed lines without breaking the stream.
        }
      }
    }

    pending.remove();
    const reply = (finalReply || streamedText).trim();
    if (!reply) throw new Error("EMPTY_REPLY");
    appendChatMessage("assistant", reply, sources);
    pushChatMessage("assistant", reply, sources);
  } catch {
    pending.remove();
    const fallback = state.lang === "zh"
      ? "暂时无法连接 AI 助手，请稍后再试。腾讯云产品信息请以国际站官方文档为准。"
      : "The AI assistant is temporarily unavailable. Please try again later and refer to Tencent Cloud International documentation for product information.";
    appendChatMessage("assistant", fallback);
  } finally {
    state.chatBusy = false;
    if (submit) {
      submit.disabled = false;
      submit.textContent = t("Send");
    }
    input?.focus();
  }
}

function initializeTranslationTargets() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const english = node.nodeValue.trim();
    if (!english || !Object.prototype.hasOwnProperty.call(zhText, english)) continue;
    const leading = node.nodeValue.match(/^\s*/)?.[0] || "";
    const trailing = node.nodeValue.match(/\s*$/)?.[0] || "";
    translationNodes.push({ node, english, leading, trailing });
  }

  const attributes = ["placeholder", "aria-label", "data-resource", "data-resource-detail", "title"];
  $$('*').forEach((element) => {
    attributes.forEach((attribute) => {
      const english = element.getAttribute(attribute);
      if (english && Object.prototype.hasOwnProperty.call(zhText, english)) {
        translationAttributes.push({ element, attribute, english });
      }
    });
  });
}

/* The top-left "Tencent Cloud" block links to the official site and the href has
   to follow the active language, otherwise an English visitor lands on /zh. */
const BRAND_LINKS = {
  en: "https://www.tencentcloud.com/?lang=en&pg=",
  zh: "https://www.tencentcloud.com/zh?lang=zh&pg=",
};

function syncBrandLink() {
  const link = $("#brandHomeLink");
  if (!link) return;
  link.href = state.lang === "zh" ? BRAND_LINKS.zh : BRAND_LINKS.en;
  link.setAttribute("aria-label", state.lang === "zh" ? "腾讯云官网" : "Tencent Cloud official site");
}

function applyLanguage() {
  document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
  const returnTab = $("#frozenReturnTab");
  if (returnTab) {
    returnTab.textContent = state.lang === "zh" ? "← 返回主页" : "← Back to Home";
  }
  syncBrandLink();
  document.title = t("2026 Tencent Global Digital Ecosystem Summit & Analyst Meeting");
  translationNodes.forEach(({ node, english, leading, trailing }) => {
    node.nodeValue = `${leading}${t(english)}${trailing}`;
  });
  translationAttributes.forEach(({ element, attribute, english }) => {
    element.setAttribute(attribute, t(english));
  });
  $$("[data-en-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", state.lang === "zh" ? el.dataset.zhPlaceholder : el.dataset.enPlaceholder);
  });
  $$("[data-agenda-lang]").forEach((element) => {
    element.hidden = element.dataset.agendaLang !== state.lang;
  });
  $$('[data-lang]').forEach((button) => button.classList.toggle("active", button.dataset.lang === state.lang));
  renderHeroTitles();
  renderHeroSpeech();
  renderWorkBuddyDialogCopy();
  renderChatCopy();
  renderMainline();
  if (state.attendee) renderAttendeeDashboard(state.attendee);
  syncScheduleButton();
  syncBreakoutForums();
  renderQuestions();
  updateQuestionSubmitState();
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function navigate(page, { scroll = true } = {}) {
  state.page = page;
  $$(".page").forEach((section) => section.classList.toggle("active", section.dataset.page === page));
  $$('[data-nav]').forEach((button) => button.classList.toggle("active", button.dataset.nav === page));
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", page === "home" ? location.pathname : `#${page}`);
  if (page === "qa") loadQuestions();
}

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function renderMainline() {
  const host = $("#conferenceMainline");
  if (!host) return;
  host.replaceChildren();
  mainlineAgenda.forEach((day, index) => {
    const column = document.createElement("section");
    column.className = "mainline-day";
    column.dataset.dayTarget = `d${index + 1}`;
    column.setAttribute("role", "button");
    column.setAttribute("tabindex", "0");
    column.setAttribute("aria-expanded", "false");
    const heading = document.createElement("b");
    heading.textContent = state.lang === "zh" ? day.labelZh : day.labelEn;
    /* R27：日期右侧标注当天所属的大会名称。 */
    const headRow = document.createElement("div");
    headRow.className = "mainline-head-row";
    const confTag = document.createElement("span");
    confTag.className = "mainline-conf";
    confTag.textContent = state.lang === "zh" ? day.confZh : day.confEn;
    headRow.append(heading, confTag);
    const route = document.createElement("div");
    route.className = "mainline-route";
    day.items.forEach((item) => {
      const node = document.createElement("div");
      node.className = `mainline-node${item.breakout ? " is-breakout" : ""}${item.oneOnOne ? " is-one-on-one" : ""}`;
      node.innerHTML = `<span>${item.time}</span><strong>${state.lang === "zh" ? item.titleZh : item.titleEn}</strong><small>${state.lang === "zh" ? item.locationZh : item.locationEn}</small>`;
      route.appendChild(node);
    });
    column.append(headRow, route);
    column.addEventListener("click", () => toggleAgendaDetail(column));
    column.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleAgendaDetail(column);
      }
    });
    host.appendChild(column);
  });
  syncMainlineActiveState();
  bindLightFollow(host);
}

/* The detailed day-by-day agenda expands in place, directly under the
   Conference Mainline day columns (no page scroll); clicking the same day
   again — or the Collapse button at the bottom of the schedule — folds it. */
function toggleAgendaDetail(column) {
  const detail = $("#agendaDetail");
  if (!detail) return;
  const wasOpen = !detail.hidden && column.classList.contains("active-day");
  $$(".mainline-day").forEach((el) => {
    el.classList.remove("active-day");
    el.setAttribute("aria-expanded", "false");
  });
  if (wasOpen) {
    detail.hidden = true;
    return;
  }
  column.classList.add("active-day");
  column.setAttribute("aria-expanded", "true");
  activateAgendaDay(column.dataset.dayTarget);
  detail.hidden = false;
}

function collapseAgendaDetail() {
  const detail = $("#agendaDetail");
  if (!detail) return;
  detail.hidden = true;
  $$(".mainline-day").forEach((el) => {
    el.classList.remove("active-day");
    el.setAttribute("aria-expanded", "false");
  });
}

function activateAgendaDay(day) {
  $$(".day-tab").forEach((item) => item.classList.toggle("active", item.dataset.day === day));
  $$(".day-panel").forEach((panel) => panel.classList.toggle("active", panel.dataset.dayPanel === day));
}

/* R23: home date pills jump straight to that day's detail under the mainline. */
function openAgendaDay(day) {
  navigate("agenda", { scroll: true });
  requestAnimationFrame(() => {
    $$(".mainline-day").forEach((column) => {
      const on = column.dataset.dayTarget === day;
      column.classList.toggle("active-day", on);
      column.setAttribute("aria-expanded", on ? "true" : "false");
    });
    activateAgendaDay(day);
    const detail = $("#agendaDetail");
    if (detail) detail.hidden = false;
  });
}

function syncMainlineActiveState() {
  const detail = $("#agendaDetail");
  if (!detail || detail.hidden) return;
  const activeTab = $$(".day-tab").find((item) => item.classList.contains("active"));
  if (!activeTab) return;
  $$(".mainline-day").forEach((el) => {
    const on = el.dataset.dayTarget === activeTab.dataset.day;
    el.classList.toggle("active-day", on);
    el.setAttribute("aria-expanded", on ? "true" : "false");
  });
}

/* ===== Mouse light-follow glow =====
   Adapted from the reusable light-follow.js, tuned dark to match the near-black
   key visual. Boxes in the Conference Mainline and Conference Resources sections
   get a subtle blue glow that follows the pointer. Overlay is an injected
   <span class="light-glow"> so it never clashes with .resource-card::after. */
const LIGHT_FOLLOW_SELECTOR = [
  ".agenda-mainline-panel",
  '[data-page="qa"] .panel',
  ".mainline-day",
  '[data-page="resources"] .section-hero',
  '[data-page="resources"] .panel',
  ".resource-card",
  '[data-page="products"] .section-hero',
  ".product-col",
  ".product-card",
].join(", ");

function bindLightFollow(root) {
  let nodes;
  try {
    nodes = (root || document).querySelectorAll(LIGHT_FOLLOW_SELECTOR);
  } catch {
    return;
  }
  nodes.forEach((el) => {
    if (el.dataset.lightBound) return;
    el.dataset.lightBound = "1";
    el.setAttribute("data-light", "");
    const glow = document.createElement("span");
    glow.className = "light-glow";
    glow.setAttribute("aria-hidden", "true");
    el.prepend(glow);
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      el.style.setProperty("--light-x", `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`);
      el.style.setProperty("--light-y", `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`);
    });
  });
}

bindLightFollow();

/* ===== Attendee sign-in and personal agenda =====
   The username comes from 网站账户和密码.xlsx Sheet3, and the final two characters
   of the submitted ID/passport number are the initial password. Attendees who never
   submitted an ID number get no password. Verification happens in the attendee-auth
   cloud function, so no credential ever reaches the browser. */

const ATTENDEE_TOKEN_KEY = "event-attendee-token";

function getAttendeeToken() {
  try {
    return localStorage.getItem(ATTENDEE_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

function setAttendeeToken(token) {
  try {
    if (token) localStorage.setItem(ATTENDEE_TOKEN_KEY, token);
    else localStorage.removeItem(ATTENDEE_TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
}

async function attendeeRequest(path, options = {}) {
  const token = getAttendeeToken();
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["x-session-token"] = token;
  const response = await fetch(path, { ...options, headers, cache: "no-store" });
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (!response.ok) {
    const error = new Error(data.error || `HTTP ${response.status}`);
    error.code = data.error || "";
    throw error;
  }
  return data;
}

function t2(en, zh) {
  return state.lang === "zh" ? zh : en;
}

function setLoginError(message) {
  const node = $("#attendeeLoginError");
  if (!node) return;
  node.textContent = message || "";
  node.hidden = !message;
}

function loginErrorMessage(code) {
  if (code === "NAME_NOT_FOUND") {
    return t2(
      "We could not find that username. Use the username provided in your event registration record.",
      "未找到该用户名。请使用活动报名记录中提供的用户名。"
    );
  }
  if (code === "NO_PASSWORD_ASSIGNED") {
    return t2(
      "No password has been issued for this account yet because no ID or passport number was submitted. Please contact the event team (敏感信息已隐藏).",
      "该账号未提交证件号，暂未开通登录，请联系会务组（敏感信息已隐藏）。"
    );
  }
  if (code === "INVALID_CREDENTIALS") {
    return t2(
      "That password is not correct. The initial password is the last 2 digits of the ID or passport number you submitted.",
      "密码不正确。初始密码为您提交的证件号（身份证/护照）后两位。"
    );
  }
  if (code === "TOO_MANY_ATTEMPTS") {
    return t2("Too many attempts. Please wait a few minutes and try again.", "尝试次数过多，请稍后再试。");
  }
  return t2("Sign-in failed. Please try again.", "登录失败，请稍后重试。");
}

function showAttendeeLogin() {
  $("#attendeeLoginView")?.removeAttribute("hidden");
  $("#attendeeDashboard")?.setAttribute("hidden", "");
  $("#attendeePasswordForm")?.setAttribute("hidden", "");
}

function assignmentCards(profile) {
  const item = profile.assignment || {};
  return [
    {
      key: "forum",
      label: t2("My Breakout Forum", "我的分论坛"),
      value: item.forumId ? t2(item.forumNameEn, item.forumNameZh) : t2("To be announced", "待公布"),
      meta: [item.forumRoom, item.forumTime].filter(Boolean).join(" · "),
    },
    {
      key: "time",
      label: t2("1-1 Talk Time", "1 对 1 会谈时间"),
      value: item.oneOnOneTime || t2("To be announced", "待公布"),
      meta: item.oneOnOneDate || "",
    },
    {
      key: "location",
      label: t2("1-1 Location", "1 对 1 地点"),
      value: item.oneOnOneLocation || t2("Room 2513 + AI Zone, Tencent Binhai Towers 25F", "滨海大厦 25F 2513 会议室 + AI 体验区"),
      meta: "",
    },
    {
      key: "team",
      label: t2("Product Team", "产品团队"),
      value: item.productTeamEn || t2("To be announced", "待公布"),
      meta: item.productTeamZh && state.lang === "zh" ? item.productTeamZh : "",
    },
    {
      key: "host",
      label: t2("1-1 Tencent Host", "1 对 1 腾讯对接人"),
      value: (state.lang === "zh" ? (item.noteZh || item.note) : item.note) || t2("To be announced", "待公布"),
      meta: "",
    },
  ];
}

function renderAttendeeDashboard(profile) {
  $("#attendeeLoginView")?.setAttribute("hidden", "");
  $("#attendeeDashboard")?.removeAttribute("hidden");

  const welcome = $("#attendeeWelcome");
  if (welcome) welcome.textContent = t2(`Welcome, ${profile.name}`, `欢迎，${profile.name}`);
  const meta = $("#attendeeMeta");
  if (meta) {
    meta.textContent = [profile.institution, profile.passwordChanged
      ? t2("Password updated", "密码已更新")
      : t2("Using initial password", "使用初始密码")].filter(Boolean).join(" · ");
  }

  const grid = $("#assignmentGrid");
  if (grid) {
    grid.replaceChildren();
    assignmentCards(profile).forEach((card) => {
      const node = document.createElement("article");
      node.className = `assignment-card assignment-${card.key}`;
      const label = document.createElement("span");
      label.className = "assignment-label";
      label.textContent = card.label;
      const value = document.createElement("strong");
      value.className = "assignment-value";
      value.textContent = card.value;
      node.append(label, value);
      if (card.meta) {
        const small = document.createElement("small");
        small.className = "assignment-meta";
        small.textContent = card.meta;
        node.appendChild(small);
      }
      grid.appendChild(node);
    });
  }

  renderAttendeeTimeline(profile);
}

function renderAttendeeTimeline(profile) {
  const host = $("#personalTimeline");
  const empty = $("#personalScheduleEmpty");
  if (!host) return;
  host.replaceChildren();

  const rows = [];
  mainlineAgenda.forEach((day) => {
    day.items.forEach((item) => {
      if (item.breakout || item.oneOnOne) return;
      rows.push({
        date: day.date,
        time: item.time,
        title: state.lang === "zh" ? item.titleZh : item.titleEn,
        detail: state.lang === "zh" ? item.locationZh : item.locationEn,
        kind: "mainline",
      });
    });
  });

  const item = profile.assignment || {};
  if (item.forumId) {
    rows.push({
      date: item.forumDate || item.oneOnOneDate || "",
      time: item.forumTime || "",
      title: t2(item.forumNameEn, item.forumNameZh) || t2("My Breakout Forum", "我的分论坛"),
      detail: item.forumRoom ? t2(`Assigned breakout · ${item.forumRoom}`, `已分配分论坛 · ${item.forumRoom}`) : t2("Assigned breakout", "已分配分论坛"),
      kind: "breakout",
    });
  }
  if (item.oneOnOneTime) {
    rows.push({
      date: item.oneOnOneDate || "",
      time: item.oneOnOneTime,
      title: t2(`1-1 Meeting · ${item.productTeamEn || "Tencent Cloud"}`, `1 对 1 会谈 · ${item.productTeamZh || item.productTeamEn || "腾讯云"}`),
      detail: [item.oneOnOneLocation, state.lang === "zh" ? (item.noteZh || item.note) : item.note]
        .filter(Boolean).join(" · "),
      kind: "one-on-one",
    });
  }

  rows.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  rows.forEach((row) => {
    const card = document.createElement("article");
    card.className = `personal-timeline-item ${row.kind}`;
    const time = document.createElement("div");
    time.className = "personal-time";
    const day = document.createElement("b");
    day.textContent = row.date ? row.date.slice(5).replace("-", "/") : "";
    const clock = document.createElement("span");
    clock.textContent = row.time;
    time.append(day, clock);
    const copy = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = row.title;
    copy.appendChild(strong);
    if (row.detail) {
      const small = document.createElement("small");
      small.textContent = row.detail;
      copy.appendChild(small);
    }
    card.append(time, copy);
    host.appendChild(card);
  });
  if (empty) empty.hidden = rows.length > 0;
}

/* ===== R54-1：分论坛区块按登录态展开 =====
   登录前只显示分论坛主题头（含会议室）；登录后展开分析师被分配的那条分论坛，
   其余分论坛的时段卡片收起，留下的那条横向铺满整个宽度，并给出「申请更换分论坛」入口。 */
const BREAKOUT_FORUM_OPTIONS = [
  {
    id: "ai-infra",
    nameEn: "Track 1 · Forging the Foundational Cloud AI Infrastructure to Power Agentic AI (Room 2519)",
    nameZh: "分论坛 1 · 打造坚实的云上 AI 基础设施，驱动智能体时代（2519会议室）",
  },
  {
    id: "ai-agents",
    nameEn: "Track 2 · Pioneering the AI-Native Era with Agentic AI Applications and Services (Room 2515)",
    nameZh: "分论坛 2 · 以 Agentic AI 应用与服务，开创 AI 原生时代（2515会议室）",
  },
];

function currentBreakoutFocus() {
  const id = state.attendee?.assignment?.forumId || "";
  return BREAKOUT_FORUM_OPTIONS.some((item) => item.id === id) ? id : "";
}

function syncBreakoutForums() {
  const wraps = $$(".breakout-track-wrap");
  if (!wraps.length) return;
  const focus = currentBreakoutFocus();
  const expanded = Boolean(state.attendee && focus);
  wraps.forEach((wrap) => {
    if (expanded) wrap.dataset.forumFocus = focus;
    else delete wrap.dataset.forumFocus;
    $$(".breakout-detail", wrap).forEach((node) => {
      node.hidden = !expanded;
    });
    $$(".breakout-detail .session-card", wrap).forEach((card) => {
      /* 聚焦时只留含有被分配分论坛的时段卡片，避免留下空壳 */
      card.hidden = expanded ? !card.querySelector(`[data-forum="${focus}"]`) : false;
    });
  });
  renderBreakoutSwitch();
}

function renderBreakoutSwitch() {
  const hosts = $$(".breakout-switch-host");
  if (!hosts.length) return;
  const profile = state.attendee;
  const assignment = profile?.assignment || {};
  const focus = currentBreakoutFocus();
  hosts.forEach((host) => {
    host.replaceChildren();
    if (!profile || !focus) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    const box = document.createElement("div");
    box.className = "breakout-switch";

    const title = document.createElement("b");
    title.className = "breakout-switch-title";
    title.textContent = t2("Request a Forum Change", "申请更换分论坛");
    const current = document.createElement("span");
    current.className = "breakout-switch-current";
    const currentName = state.lang === "zh" ? assignment.forumNameZh : assignment.forumNameEn;
    current.textContent = `${t2("Assigned now", "当前分配")}：${currentName || "—"}${assignment.forumRoom ? ` · ${assignment.forumRoom}` : ""}`;
    box.append(title, current);

    const targetField = document.createElement("label");
    targetField.className = "breakout-switch-field";
    const targetLabel = document.createElement("span");
    targetLabel.className = "switch-label";
    targetLabel.textContent = t2("Switch to", "申请更换为");
    const select = document.createElement("select");
    select.className = "field breakout-switch-target";
    BREAKOUT_FORUM_OPTIONS.forEach((option) => {
      const node = document.createElement("option");
      node.value = option.id;
      node.textContent = state.lang === "zh" ? option.nameZh : option.nameEn;
      if (option.id === focus) node.disabled = true;
      else node.selected = true;
      select.appendChild(node);
    });
    targetField.append(targetLabel, select);

    const reasonField = document.createElement("label");
    reasonField.className = "breakout-switch-field";
    const reasonLabel = document.createElement("span");
    reasonLabel.className = "switch-label";
    reasonLabel.textContent = t2("Reason (optional)", "原因（选填）");
    const reason = document.createElement("textarea");
    reason.className = "field breakout-switch-reason";
    reason.rows = 2;
    reason.placeholder = t2(
      "Tell us why you would like to switch, e.g. topic interest or a schedule clash.",
      "请简单说明希望更换的原因，例如更关注某个议题或时间冲突。"
    );
    reasonField.append(reasonLabel, reason);

    const actions = document.createElement("div");
    actions.className = "breakout-switch-actions";
    const submit = document.createElement("button");
    submit.className = "primary-btn breakout-switch-submit";
    submit.type = "button";
    submit.textContent = t2("Submit request", "提交申请");
    const status = document.createElement("span");
    status.className = "breakout-switch-status";
    submit.addEventListener("click", () => submitBreakoutSwitch(box, focus));
    actions.append(submit, status);

    box.append(targetField, reasonField, actions);
    host.appendChild(box);
  });
}

async function submitBreakoutSwitch(box, currentForumId) {
  const select = box.querySelector(".breakout-switch-target");
  const reason = box.querySelector(".breakout-switch-reason");
  const status = box.querySelector(".breakout-switch-status");
  const button = box.querySelector(".breakout-switch-submit");
  const targetForumId = select?.value || "";
  if (!targetForumId || targetForumId === currentForumId) {
    if (status) status.textContent = t2("Please pick a different forum.", "请选择另一个分论坛。");
    return;
  }
  if (button) button.disabled = true;
  if (status) status.textContent = t2("Submitting...", "提交中……");
  try {
    await attendeeRequest("/api/breakout-switch", {
      method: "POST",
      body: JSON.stringify({ targetForumId, currentForumId, reason: reason?.value || "" }),
    });
    if (status) {
      status.textContent = t2("Request submitted. The event team will confirm with you.", "申请已提交，会务组会尽快与您确认。");
    }
    if (reason) reason.value = "";
    showToast(t2("Your forum change request has been submitted.", "更换分论坛申请已提交。"));
  } catch (error) {
    if (status) {
      status.textContent = error.code === "NOT_AUTHENTICATED"
        ? t2("Your session expired. Please sign in again.", "登录已过期，请重新登录。")
        : t2("Could not submit the request. Please try again.", "提交失败，请稍后重试。");
    }
  } finally {
    if (button) button.disabled = false;
  }
}

async function submitAttendeeLogin(event) {
  event.preventDefault();
  const nameInput = $("#attendeeLoginName");
  const passwordInput = $("#attendeeLoginPassword");
  const button = $("#attendeeLoginSubmit");
  setLoginError("");
  if (button) button.disabled = true;
  try {
    const data = await attendeeRequest("/api/attendee-auth", {
      method: "POST",
      body: JSON.stringify({
        action: "login",
        name: nameInput?.value || "",
        password: passwordInput?.value || "",
        remember: Boolean($("#attendeeRemember")?.checked),
      }),
    });
    if (data.token) setAttendeeToken(data.token);
    state.attendee = data.profile || null;
    if (passwordInput) passwordInput.value = "";
    if (state.attendee) renderAttendeeDashboard(state.attendee);
    syncScheduleButton();
    syncBreakoutForums();
  } catch (error) {
    setLoginError(loginErrorMessage(error.code));
  } finally {
    if (button) button.disabled = false;
  }
}

async function submitPasswordChange(event) {
  event.preventDefault();
  /* R49：event.currentTarget 在 await 之后会被浏览器置为 null（事件派发已结束），
     必须先把表单引用抓在手里，否则成功分支会在 form.reset() 处抛错、被 catch 吞成"更新失败"。 */
  const form = event.currentTarget;
  const status = $("#attendeePasswordStatus");
  const currentInput = $("#attendeeCurrentPassword");
  const nextInput = $("#attendeeNewPassword");
  const current = currentInput?.value || "";
  const next = nextInput?.value || "";
  if (next.length < 4) {
    if (status) status.textContent = t2("Use at least 4 characters.", "密码至少 4 位。");
    return;
  }
  if (status) status.textContent = t2("Saving...", "保存中……");
  try {
    await attendeeRequest("/api/attendee-auth", {
      method: "POST",
      body: JSON.stringify({ action: "change-password", currentPassword: current, newPassword: next }),
    });
    if (status) status.textContent = t2("Password updated.", "密码已更新。");
    if (currentInput) currentInput.value = "";
    if (nextInput) nextInput.value = "";
    if (form && typeof form.reset === "function") form.reset();
    if (state.attendee) {
      state.attendee.passwordChanged = true;
      renderAttendeeDashboard(state.attendee);
    }
    showToast(t2("Your password has been updated.", "您的密码已更新。"));
  } catch (error) {
    if (status) {
      status.textContent = error.code === "INVALID_CREDENTIALS"
        ? t2("The current password is not correct.", "当前密码不正确。")
        : t2("Could not update the password.", "密码更新失败。");
    }
  }
}

async function signOutAttendee() {
  try {
    await attendeeRequest("/api/attendee-auth", { method: "POST", body: JSON.stringify({ action: "logout" }) });
  } catch {
    /* Signing out locally is still correct when the service is unavailable. */
  }
  setAttendeeToken("");
  state.attendee = null;
  showAttendeeLogin();
  syncBreakoutForums();
}

async function openPersonalScheduleDialog() {
  $("#personalScheduleDialog")?.classList.add("show");
  document.body.classList.add("dialog-open");
  setLoginError("");
  if (state.attendee) {
    renderAttendeeDashboard(state.attendee);
    return;
  }
  showAttendeeLogin();
  if (!getAttendeeToken()) {
    try {
      const data = await attendeeRequest("/api/attendee-auth?action=session");
      if (data?.ok && data.profile) {
        if (data.token) setAttendeeToken(data.token);
        state.attendee = data.profile;
        renderAttendeeDashboard(data.profile);
        syncBreakoutForums();
      }
    } catch {
      /* Stay on the sign-in view. */
    }
  }
}

function closePersonalScheduleDialog() {
  $("#personalScheduleDialog")?.classList.remove("show");
  document.body.classList.remove("dialog-open");
}

/* R55-1：登录后 hero「我的日程」按钮文本跟随当前语言（英文版显示 "My Schedule"）。
   restoreAttendeeSession 动态改写 textContent 会让该节点脱离翻译快照，
   切换语言后必须在这里显式同步，不能依赖 translationNodes。 */
function syncScheduleButton() {
  const button = $("#openPersonalSchedule");
  if (!button || !state.attendee) return;
  button.textContent = state.lang === "zh" ? "我的日程" : "My Schedule";
}

async function restoreAttendeeSession() {
  try {
    const data = await attendeeRequest("/api/attendee-auth?action=session");
    if (data?.ok && data.profile) {
      if (data.token) setAttendeeToken(data.token);
      state.attendee = data.profile;
      syncScheduleButton();
      syncBreakoutForums();
    }
  } catch {
    /* Not signed in yet. */
  }
}

function restoreTrackSelections() {
  $$(".day-panel > .track-group").forEach((group) => group.setAttribute("aria-hidden", "true"));
}

function renderQuestions() {
  const list = $("#questionList");
  if (!list) return;
  list.replaceChildren();

  if (!state.questions.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = state.lang === "zh" ? "暂无留言，欢迎分享第一条意见。" : "No comments yet. Be the first to share.";
    list.appendChild(empty);
    return;
  }

  [...state.questions].reverse().forEach((item) => {
    const card = document.createElement("article");
    card.className = "question-card";
    const meta = document.createElement("div");
    meta.className = "question-meta";
    const author = document.createElement("span");
    author.textContent = item.organization ? `${item.name} · ${item.organization}` : item.name;
    const session = document.createElement("span");
    session.textContent = item.session;
    const time = document.createElement("span");
    time.textContent = new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    meta.append(author, session);
    /* 涉及的产品单独做成一个高亮小标签，方便主持人按产品分流；邮箱不上墙。 */
    const productName = String(item.product || "").trim();
    if (productName && productName !== "Not product-specific" && productName !== "不限产品") {
      const product = document.createElement("span");
      product.className = "question-product";
      product.textContent = productName;
      meta.append(product);
    }
    meta.append(time);
    const text = document.createElement("p");
    text.textContent = String(item.question || "");
    card.append(meta, text);
    list.appendChild(card);
  });
}

async function loadQuestions() {
  const list = $("#questionList");
  if (!list) return;
  try {
    const response = await fetch("/api/questions?limit=50", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    state.questions = Array.isArray(data.items) ? data.items : [];
    renderQuestions();
    const count = $("#questionCount");
    if (count) count.textContent = state.lang === "zh"
      ? `${state.questions.length}个问题`
      : `${state.questions.length} question${state.questions.length === 1 ? "" : "s"}`;
  } catch {
    list.innerHTML = `<div class="empty-state">${state.lang === "zh" ? "正在连接实时问题服务，请稍后刷新。" : "The live question service is connecting. Please refresh shortly."}</div>`;
  }
}

async function submitQuestion(form) {
  const submitButton = $("button[type='submit']", form);
  const payload = {
    name: $("[name='name']", form)?.value || (state.lang === "zh" ? "匿名分析师" : "Anonymous Analyst"),
    organization: $("[name='organization']", form)?.value || "",
    email: String($("[name='email']", form)?.value || "").trim(),
    product: String($("[name='productOther']", form)?.value || "").trim() || "Not product-specific",
    session: $("[name='session']", form)?.value || (state.lang === "zh" ? "未指定" : "Not specified"),
    question: $("[name='question']", form)?.value || "",
    language: state.lang,
  };

  if (payload.question.trim().length < 3) {
    showToast(state.lang === "zh" ? "留言至少需要3个字符。" : "Please enter comments with at least 3 characters.");
    return;
  }

  /* R30：邮箱必填 — 产品团队会后按邮箱跟进作答。 */
  if (!payload.email) {
    showToast(state.lang === "zh" ? "请填写邮箱，后续由产品团队跟进作答。" : "Please leave your email — the product team will follow up.");
    $("[name='email']", form)?.focus();
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
    showToast(state.lang === "zh" ? "请输入有效的邮箱地址。" : "Please enter a valid email address.");
    $("[name='email']", form)?.focus();
    return;
  }

  /* R50：提交态交给 updateQuestionSubmitState() 统一管理（含按钮文案），
     否则这里直接写 textContent 会替换掉按钮的可翻译文本节点，切到中文后按钮永远是英文。 */
  state.questionSubmitting = true;
  updateQuestionSubmitState();
  try {
    const response = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || data.error || `HTTP ${response.status}`);
    form.reset();
    showToast(state.lang === "zh" ? "留言已提交，活动团队将通过您留下的邮箱跟进。" : "Your comments have been posted. The event team will follow up by email.");
    await loadQuestions();
  } catch (error) {
    showToast(state.lang === "zh" ? `提交失败：${String(error.message || error)}` : `Submission failed: ${String(error.message || error)}`);
  } finally {
    state.questionSubmitting = false;
    updateQuestionSubmitState();
  }
}

/* 第三点：必填项（Email / 留言）为空时，禁用“Post Comments”按钮并给出未填写提示。 */
function updateQuestionSubmitState() {
  const form = $("#questionForm");
  if (!form) return;
  const submitButton = $("button[type='submit']", form);
  const hint = $("#questionFormHint");
  const email = String($("[name='email']", form)?.value || "").trim();
  const question = String($("[name='question']", form)?.value || "").trim();
  let message = "";
  if (!email) {
    message = state.lang === "zh" ? "您还未填写 Email" : "Please fill in your Email";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    message = state.lang === "zh" ? "请输入有效的邮箱地址" : "Please enter a valid email address";
  } else if (!question) {
    message = state.lang === "zh" ? "您还未填写留言" : "Please fill in your comment";
  }
  const invalid = Boolean(message);
  if (submitButton) {
    if (state.questionSubmitting) {
      /* 提交中：强制禁用并借道 zhText 翻译按钮文案，避免写死英文导致切语言后永远显示英文 */
      submitButton.disabled = true;
      submitButton.textContent = t2("Submitting...", "提交中……");
    } else {
      submitButton.disabled = invalid;
      submitButton.textContent = t2("Post Comments", "提交留言");
    }
  }
  if (hint) {
    if (state.questionSubmitting) {
      hint.hidden = true;
    } else if (invalid) {
      hint.textContent = message;
      hint.hidden = false;
    } else {
      hint.hidden = true;
    }
  }
}

/* ===== R17：chatbot 按钮全屏拖动（松手固定落点，位置记忆在 localStorage） ===== */
let chatLauncherDragged = false;

function initChatLauncherDrag() {
  const launcher = $("#chatLauncher");
  if (!launcher) return;
  const POS_KEY = "chatLauncherPos";
  const EDGE = 8;

  function clamp(x, y) {
    const w = launcher.offsetWidth || 64;
    const h = launcher.offsetHeight || 64;
    return {
      x: Math.min(Math.max(EDGE, x), window.innerWidth - w - EDGE),
      y: Math.min(Math.max(EDGE, y), window.innerHeight - h - EDGE),
    };
  }

  function placeLauncher(x, y) {
    const p = clamp(x, y);
    launcher.style.left = `${p.x}px`;
    launcher.style.top = `${p.y}px`;
    launcher.style.right = "auto";
    launcher.style.bottom = "auto";
  }

  /* 恢复上次拖动的位置（等首帧布局完成后再落位，避免读到 0 尺寸） */
  try {
    const saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      requestAnimationFrame(() => placeLauncher(saved.x, saved.y));
    }
  } catch {}

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;

  launcher.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rect = launcher.getBoundingClientRect();
    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    originX = rect.left;
    originY = rect.top;
    try { launcher.setPointerCapture(event.pointerId); } catch {}
  });

  launcher.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < 6) return; /* 6px 内视为点击 */
    moved = true;
    launcher.classList.add("dragging");
    placeLauncher(originX + dx, originY + dy);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    launcher.classList.remove("dragging");
    if (!moved) return;
    chatLauncherDragged = true;
    setTimeout(() => { chatLauncherDragged = false; }, 0);
    const rect = launcher.getBoundingClientRect();
    try { localStorage.setItem(POS_KEY, JSON.stringify({ x: rect.left, y: rect.top })); } catch {}
  };
  launcher.addEventListener("pointerup", endDrag);
  launcher.addEventListener("pointercancel", () => {
    dragging = false;
    launcher.classList.remove("dragging");
  });
}

/* ===== R17：hero 背景视频自动播放兜底 =====
   静音视频一般可以直接自动播放，但部分浏览器（Safari 低电量模式、无头环境）
   会拦下 autoplay —— 这里在初始化、页面回到前台、任意首次交互时再踢一脚。 */
function initHeroVideo() {
  const video = document.querySelector(".hero-bg-video");
  if (!video) return;
  const kick = () => {
    if (video.paused) video.play().catch(() => {});
  };
  kick();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) kick();
  });
  document.addEventListener("pointerdown", kick, { passive: true });
}

function openResource(title, body, image = "", imageAlt = "", showWifi = false) {
  $("#resourceDialogTitle").textContent = title;
  $("#resourceDialogBody").textContent = body;
  /* R17：Wi-Fi 访客码卡片只在「重要信息速览」弹窗显示，位于会场地图上方 */
  const wifiCard = $("#resourceWifiCard");
  if (wifiCard) {
    wifiCard.hidden = !showWifi;
    if (showWifi) {
      $("#wifiTitle").textContent = t("Wi-Fi Guest Code");
      $("#wifiCopyBtn").textContent = t("Copy");
      $("#wifiNote").textContent = state.lang === "zh"
        ? "请连接 敏感信息已隐藏 进行验证使用，该验证码有效期 8 小时；为确保正常使用，请关闭系统随机 MAC 功能。"
        : "Connect to 敏感信息已隐藏 to authenticate. The passcode is valid for 8 hours. To ensure normal use, please turn off your system's random MAC address feature.";
    }
  }
  const figure = $("#resourceDialogFigure");
  const imageNode = $("#resourceDialogImage");
  const caption = $("#resourceDialogCaption");
  if (figure && imageNode && caption) {
    figure.classList.toggle("show", Boolean(image));
    imageNode.src = image || "";
    imageNode.alt = image ? imageAlt : "";
    caption.textContent = image ? (state.lang === "zh" ? "滨海大厦25楼指引图" : "Tencent Binhai Towers 25F guide map") : "";
  }
  $("#resourceDialog").classList.add("show");
}

function closeResource() {
  $("#resourceDialog").classList.remove("show");
}

/* ===== 重磅产品：点击「跳转产品网站」后先选择中文版 / 英文版 ===== */
/* R17：主峰会直播链接。目前留空 —— 点击卡片会提示「链接即将上线」；
   拿到正式链接后填在这里即可，无需再改其他代码。 */
const MAIN_SUMMIT_LIVE_URL = "";

const PRODUCT_SITES = {
  "tokenhub": { en: "https://www.tencentcloud.com/products/tokenhub?lang=en", zh: "https://cloud.tencent.com/product/tokenhub" },
  "databuddy": { en: "https://www.tencentcloud.com/products/databuddy?from_qcintl=topnav", zh: "https://cloud.tencent.com/product/databuddy?ls=sdk-topnav" },
  "tce": { en: "https://www.tencentcloud.com/products/tce?lang=en", zh: "https://cloud.tencent.com/product/tce" },
  "ai-storage": { en: "https://www.tencentcloud.com/products/cos?from_qcintl=topnav", zh: "https://cloud.tencent.com/product/cos?ls=sdk-topnav" },
  "workbuddy": { en: "https://www.workbuddy.ai/", zh: "https://www.workbuddy.cn/home/" },
  "adp": { en: "https://adp.tencentcloud.com/en", zh: "https://adp.tencentcloud.com/zh" },
  "cloudq": { en: "https://www.tencentcloud.com/products/advisor?from_qcintl=topnav", zh: "https://cloud.tencent.com/product/advisor?ls=sdk-topnav" },
  "wand": { en: "https://wand.tencentcloud.com/", zh: "https://wand.tencentcloud.com/zh" },
};

let pendingProductSlug = "";

function openProductLink(slug) {
  if (!PRODUCT_SITES[slug]) return;
  pendingProductSlug = slug;
  const card = document.querySelector(`.product-card[data-product="${slug}"]`);
  const name = card?.querySelector("b")?.textContent?.trim() || "";
  const title = $("#productLinkDialogTitle");
  const body = $("#productLinkDialogBody");
  if (title) title.textContent = name || t("Choose a site version");
  if (body) body.textContent = t("Pick the language of the official product site you want to open.");
  const zhBtn = $("#productLinkZh");
  const enBtn = $("#productLinkEn");
  if (zhBtn) zhBtn.textContent = t("Chinese Website");
  if (enBtn) enBtn.textContent = t("English Website");
  $("#productLinkDialog")?.classList.add("show");
}

function closeProductLink() {
  $("#productLinkDialog")?.classList.remove("show");
}

/* R45: clicking WorkBuddy (the hero mascot or the inline button inside the
   speech bubble) opens the official WorkBuddy site for the active language. */
function openWorkBuddyDownload() {
  const site = PRODUCT_SITES.workbuddy;
  window.open(state.lang === "zh" ? site.zh : site.en, "_blank", "noopener,noreferrer");
}

function openProductSite(lang) {
  const site = PRODUCT_SITES[pendingProductSlug];
  if (!site) return;
  closeProductLink();
  window.open(lang === "zh" ? site.zh : site.en, "_blank", "noopener,noreferrer");
}

/* ===== 首页主方框：R16 起「黑色遮罩」方案已停用 =====
   黑色 veil 会在标题周围留下黑框；彩色板块改为
   .hero-prism-move 的 CSS linear 无限平移（见 style.css prismSlide）。 */

function bindEvents() {
  $$('[data-nav]').forEach((button) => button.addEventListener("click", () => navigate(button.dataset.nav)));
  $$('[data-lang]').forEach((button) => button.addEventListener("click", () => {
    state.lang = button.dataset.lang === "en" ? "en" : "zh";
    localStorage.setItem("event-language", state.lang);
    localStorage.setItem("ling_homepage_lang", state.lang);
    applyLanguage();
  }));

  document.addEventListener("click", (event) => {
    /* R45：点击 WorkBuddy（首页形象 / 气泡里的 WorkBuddy 按钮）按语言跳转官方下载页。 */
    if (event.target.closest("[data-workbuddy-open]")) {
      event.preventDefault();
      openWorkBuddyDownload();
      return;
    }
    /* .workbuddy-trigger 是提问条上的 AI 助手入口，仍然展开站内全屏对话框。 */
    if (event.target.closest(".workbuddy-trigger")) {
      event.preventDefault();
      openChatDock("", { fullscreen: true });
    }
  });
  $("#workbuddyDialogClose")?.addEventListener("click", closeWorkBuddyDialog);
  $("#workbuddyDialog")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeWorkBuddyDialog();
  });
  $("#openPersonalSchedule")?.addEventListener("click", openPersonalScheduleDialog);
  $$('[data-open-personal-schedule]').forEach((button) => button.addEventListener("click", openPersonalScheduleDialog));
  $("#agendaCollapse")?.addEventListener("click", collapseAgendaDetail);
  $("#personalScheduleDialogClose")?.addEventListener("click", closePersonalScheduleDialog);
  $("#personalScheduleDialog")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closePersonalScheduleDialog();
  });
  $("#attendeeLoginForm")?.addEventListener("submit", submitAttendeeLogin);
  $("#attendeePasswordForm")?.addEventListener("submit", submitPasswordChange);
  $("#attendeeSignOutBtn")?.addEventListener("click", signOutAttendee);
  $("#attendeeChangePasswordBtn")?.addEventListener("click", () => {
    const form = $("#attendeePasswordForm");
    if (!form) return;
    form.hidden = !form.hidden;
    if (!form.hidden) $("#attendeeCurrentPassword")?.focus();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if ($("#workbuddyDialog")?.classList.contains("show")) closeWorkBuddyDialog();
    if ($("#personalScheduleDialog")?.classList.contains("show")) closePersonalScheduleDialog();
    if ($("#productLinkDialog")?.classList.contains("show")) closeProductLink();
    if ($("#chatDock")?.classList.contains("show")) closeChatDock();
  });

  $$(".day-tab").forEach((button) => button.addEventListener("click", () => {
    $$(".day-tab").forEach((item) => item.classList.toggle("active", item === button));
    $$(".day-panel").forEach((panel) => panel.classList.toggle("active", panel.dataset.dayPanel === button.dataset.day));
  }));

  $$("[data-jump-day]").forEach((pill) => pill.addEventListener("click", (event) => {
    event.preventDefault();
    openAgendaDay(pill.dataset.jumpDay);
  }));

  $("#questionForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(event.currentTarget);
  });

  /* 第三点：Email / 留言内容实时校验，空则禁用提交按钮并提示 */
  const qForm = $("#questionForm");
  if (qForm) {
    qForm.addEventListener("input", updateQuestionSubmitState);
    qForm.addEventListener("change", updateQuestionSubmitState);
    updateQuestionSubmitState();
  }

  $("#homeAskForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#homeAskInput");
    const message = input?.value || "";
    if (!message.trim()) {
      openChatDock();
      return;
    }
    if (input) input.value = "";
    openChatDock(message);
  });

  $("#chatLauncher")?.addEventListener("click", () => {
    /* R17：拖动结束后的那次 click 不算点击，避免拖完顺手弹开对话面板 */
    if (!chatLauncherDragged) openChatDock();
  });
  /* R30：首页 Event Guidance 的复制按钮直接复用弹窗的复制逻辑 */
  $("#homeWifiCopyBtn")?.addEventListener("click", () => $("#wifiCopyBtn")?.click());
  $("#wifiCopyBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("敏感信息已隐藏");
    } catch {
      const input = document.createElement("textarea");
      input.value = "敏感信息已隐藏";
      document.body.appendChild(input);
      input.select();
      try { document.execCommand("copy"); } catch {}
      input.remove();
    }
    showToast(t("Copied"));
  });
  /* R45：会务联系人电话号码 —— 点击即可复制 */
  $$("[data-copy-phone]").forEach((button) => button.addEventListener("click", async () => {
    const value = button.dataset.copyPhone || "";
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      const input = document.createElement("textarea");
      input.value = value;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try { copied = document.execCommand("copy"); } catch {}
      input.remove();
    }
    showToast(copied ? t("Copied") : value);
    button.classList.add("is-copied");
    window.setTimeout(() => button.classList.remove("is-copied"), 1400);
  }));
  /* R17：观看主峰会直播 —— 链接确定后填到 MAIN_SUMMIT_LIVE_URL 即可生效 */
  $("#mainSummitLiveBtn")?.addEventListener("click", () => {
    if (MAIN_SUMMIT_LIVE_URL) {
      window.open(MAIN_SUMMIT_LIVE_URL, "_blank", "noopener");
    } else {
      showToast(t("The livestream link will be available soon. Stay tuned."));
    }
  });
  $("#chatDockFullscreen")?.addEventListener("click", () => toggleChatFullscreen());
  $("#chatDockClose")?.addEventListener("click", closeChatDock);
  $("#chatDockForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    sendChatMessage($("#chatDockInput")?.value || "");
  });

  $$('[data-resource]').forEach((button) => button.addEventListener("click", () => {
    openResource(
      button.dataset.resource,
      button.dataset.resourceDetail || t("Materials will be available after speaker authorization. Bookmark this page for updates."),
      button.dataset.resourceImage || "",
      button.dataset.resourceImageAlt || "",
      button.dataset.resourceWifi === "1"
    );
  }));

  $("#resourceDialogClose")?.addEventListener("click", closeResource);
  $("#resourceDialog")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeResource();
  });

  $$("[data-product-link]").forEach((button) => {
    button.addEventListener("click", () => openProductLink(button.dataset.productLink));
  });
  $("#productLinkZh")?.addEventListener("click", () => openProductSite("zh"));
  $("#productLinkEn")?.addEventListener("click", () => openProductSite("en"));
  $("#productLinkDialogClose")?.addEventListener("click", closeProductLink);
  $("#productLinkCancel")?.addEventListener("click", closeProductLink);
  $("#productLinkDialog")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeProductLink();
  });
}

const ATTENDEE_PAGES = ["agenda", "qa", "resources"];
const initialPage = location.hash.replace("#", "");
if (ATTENDEE_PAGES.includes(initialPage)) state.page = initialPage;

initializeTranslationTargets();
bindEvents();
initChatLauncherDrag();
initHeroVideo();
restoreTrackSelections();
applyLanguage();
navigate(state.page, { scroll: false });
showAttendeeLogin();
restoreAttendeeSession();
window.addEventListener("hashchange", () => {
  const page = location.hash.replace("#", "");
  navigate(ATTENDEE_PAGES.includes(page) ? page : "home", { scroll: false });
});
setInterval(() => {
  if (state.page === "qa" && !document.hidden) loadQuestions();
}, 5000);
// Hero speech bubble ticker: rotates the WorkBuddy promo lines every 3.6s.
setInterval(() => {
  if (document.hidden) return;
  state.speechIndex = (state.speechIndex + 1) % speechSlides[state.lang].length;
  renderHeroSpeech({ animate: true });
}, 3600);

/* ===== Opening splash ===== */
(function () {
  const splash = document.getElementById("splash");
  if (!splash) return;
  const title = document.getElementById("splashTitle");
  let letterCount = 0;
  if (title) {
    const words = (title.dataset.text || "").trim().split(/\s+/);
    const frag = document.createDocumentFragment();
    let i = 0;
    words.forEach((word, wi) => {
      const wrap = document.createElement("span");
      wrap.className = "splash-word";
      if (/^6th$/i.test(word)) wrap.classList.add("splash-word-sixth");
      for (const ch of word) {
        const s = document.createElement("span");
        s.className = "splash-letter";
        s.textContent = ch;
        s.style.animationDelay = (0.15 + i * 0.028).toFixed(3) + "s";
        i += 1;
        wrap.appendChild(s);
      }
      frag.appendChild(wrap);
      if (wi < words.length - 1) frag.appendChild(document.createTextNode(" "));
    });
    title.appendChild(frag);
    letterCount = i;
  }
  document.documentElement.classList.add("splash-lock");
  const revealEnd = 0.15 + letterCount * 0.028 + 0.75;
  const exitAt = Math.max(revealEnd + 0.35, 2.5) * 1000;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const exitDelay = reduce ? 700 : exitAt;
  const exitDuration = reduce ? 450 : 1000;
  const followDelay = reduce ? 0 : 80;
  const enterDuration = reduce ? 0 : 1900;
  setTimeout(() => {
    splash.classList.add("exit");
    // The page starts rising slightly after the splash, so it feels pulled up behind it.
    setTimeout(() => document.body.classList.remove("splash-active"), followDelay);
    setTimeout(() => document.documentElement.classList.remove("splash-lock"), Math.min(350, exitDuration));
    setTimeout(() => splash.remove(), exitDuration + 80);
    // Drop the transform once the page has settled, so fixed children keep viewport positioning.
    setTimeout(() => document.body.classList.add("splash-ready"), enterDuration);
  }, exitDelay);
})();
