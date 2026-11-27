const data = window.RADAR_DATA;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
const formatDay = date => {const [year,month,day]=date.split('-').map(Number);return `${month}月${day}日`};
const weekday = date => days[new Date(`${date}T12:00:00+08:00`).getUTCDay()];
let currentQuery='';
const validChannels=new Set(['china','global','commercial']);
const hashChannel=location.hash.slice(1);
let currentChannel=validChannels.has(hashChannel)?hashChannel:'china';
const tacticOf=event=>{const detail=String(event.body||'').split('本条按')[0].split('这次动作')[0].slice(0,220);const s=`${event.title} ${detail}`.toLowerCase();if(/价格|定价|订阅|免费|试用|折扣|优惠|促销|price|pricing|subscription|pre-order|订金/.test(s))return'pricing';if(/开源|权重|github|open.source|developer|开发者|api/.test(s))return'developer';if(/合作|接入|集成|渠道|分发|marketplace|bedrock|apple|slack|partner|integration|工作流|货架/.test(s))return'distribution';if(/大会|活动|峰会|发布会|conference|event|creator|创作者|社区/.test(s))return'community';if(/客户|企业|案例|样板|采购|销售|enterprise|customer|clinic|school/.test(s))return'sales';if(/广告|campaign|brand|品牌|定位|slogan|创意|meta 广告/.test(s))return'brand';return'launch'};
const eventSignal=event=>{const detail=String(event.body||'').split('本条按')[0].split('这次动作把')[0].slice(0,300);return `${event.type||''} ${event.tag||''} ${event.title||''} ${detail}`.toLowerCase()};
const commercialAngleOf=event=>{const s=eventSignal(event);if(event.type==='adtech'||/广告收入|广告产品|广告主|广告活动|adtech|ad platform|advertiser/.test(s))return'ads';if(/价格|定价|订阅|付费|收费|免费试用|折扣|促销|预订|订金|price|pricing|subscription|pre-order/.test(s))return'pricing';if(/客户|采购|销售|合同|订单|企业版|enterprise|customer|contract|revenue|营收/.test(s))return'enterprise';if(/渠道分成|商业合作|货架|marketplace|partner program|distribution deal/.test(s))return'distribution';return'monetization'};
const isCommercialEvent=event=>{if(event.commercial===true||event.type==='adtech')return true;if(tacticOf(event)==='pricing')return true;const s=eventSignal(event);return /商业化|变现|收入模式|广告收入|营收|付费|订阅|定价|价格|预售|预订|订金|免费试用|企业采购|企业客户|大客户|销售合同|渠道分成|marketplace|pricing|subscription|revenue|monetization|pre-order/.test(s)};
const eventsForChannel=channel=>data.events.map((event,index)=>({...event,index})).filter(event=>channel==='commercial'?isCommercialEvent(event):(event.market||'global')===channel);
const takeVariants={
  china:{
    brand:['这次动作在抢品类心智：先用一个鲜明主张让海外用户记住它，再把注意力导向试用和购买。','比曝光量更值得看的是表达方式：它把复杂能力翻译成了海外用户能立即理解的使用理由。'],
    pricing:['价格不是最后一页的细节，而是出海定位的一部分。门槛越清楚，海外用户越容易完成第一次尝试。','这类促销真正降低的是决策成本：先让开发者敢用，再靠调用量和工作流形成留存。'],
    developer:['开源在这里承担获客：先让全球开发者跑起来，再用托管、推理和企业服务承接付费。','开发者入口本身就是内容渠道。一个可复现的仓库或 API，往往比一句“能力更强”更能带来试用。'],
    distribution:['真正值得看的是分发位置：进入海外用户已经采购和使用的平台，等于借合作伙伴完成第一轮销售。','这类合作的价值不只在背书，更在于把产品放进客户现成的工作流，缩短从知道到采用的距离。'],
    community:['活动承担的是现场获客和用户教育。让目标客户看到真实任务怎么完成，比单独讲参数更容易形成线索。','社区内容会替品牌生产案例：用户看见别人怎么用，才更容易把新工具带回自己的团队。'],
    sales:['企业案例最有用的地方，是替下一个海外客户降低决策风险；场景、结果和采购路径都比口号更重要。','这次动作把技术能力变成了可采购方案，重点应继续看客户复购、席位扩张和渠道复制。'],
    launch:['发布只是起点，关键是它有没有同时给出目标人群、使用场景和下一步入口。','值得追踪的是新品如何被包装成一个明确任务，而不只是“又一个更强模型”。']
  },
  global:{
    brand:['它卖的不是一串功能，而是一个更容易转述的品类位置；这种表达会直接影响传播效率。'],pricing:['把价格、免费额度或预订放到发布中心，等于直接用交易行为检验市场需求。'],developer:['免费能力、API 或开源仓库在这里就是获客入口，后续要看托管与企业版如何承接。'],distribution:['进入用户已有的平台，比再建一个新入口更容易获得首批真实使用。'],community:['现场演示和社区案例把抽象能力变成可模仿的用法，是 AI 产品最有效的用户教育之一。'],sales:['这类案例的价值是缩短企业采购：客户先看到同行怎么用，再判断是否值得试。'],launch:['发布文案把能力压缩成一个清楚承诺，接下来要看试用入口能否接住注意力。']
  }
};
const eventTake=event=>{const written=String(event.take||'').trim();if(written)return written;const market=event.market==='china'?'china':'global';const kind=tacticOf(event);const variants=takeVariants[market][kind];const seed=[...`${event.brand}${event.date}`].reduce((sum,ch)=>sum+ch.charCodeAt(0),0);return variants[seed%variants.length]};
const commercialTakeVariants={
  ads:['广告收入的关键不只是增加一个版位，而是能否在不伤害体验的前提下证明转化价值。','这次动作把流量或注意力接到了收入端，下一步要看广告主复投和用户体验是否同时成立。'],
  pricing:['价格在这里不是产品页细节，而是筛选客户、降低试用门槛和验证支付意愿的增长工具。','免费额度负责拉新，付费门槛负责验证需求；真正的商业化信号是用户是否持续使用并升级。'],
  enterprise:['企业商业化的核心是缩短采购路径：明确场景、交付方式和可验证结果，比泛泛讲能力更接近合同。','这个案例值得继续跟踪客户复购、席位扩张和渠道复制，它们比一次签约更能说明收入质量。'],
  distribution:['渠道合作只有在带来新客户、缩短集成或进入采购目录时，才真正从品牌背书变成商业化。','进入现成平台和工作流，等于借合作伙伴完成获客与信任建设，后续要看分成和转化效率。'],
  monetization:['这次动作开始回答“能力如何变成收入”，值得继续观察付费对象、计费单位和复购机制。','商业化不是宣布一个收费入口，而是形成从获客、试用到持续付费的完整闭环。']
};
const commercialTake=event=>{const angle=commercialAngleOf(event);const variants=commercialTakeVariants[angle];const seed=[...`${event.brand}${event.date}${event.title}`].reduce((sum,ch)=>sum+ch.charCodeAt(0),0);return variants[seed%variants.length]};
const commercialLabels={ads:'广告与赞助',pricing:'定价与付费',enterprise:'企业销售',distribution:'渠道变现',monetization:'收入模式'};
function eventHTML(event,index){const commercial=currentChannel==='commercial';const label=commercial?`<span class="event-type">${esc(commercialLabels[commercialAngleOf(event)])}</span>`:'';const insight=eventTake(event);const insightTitle=commercial?'商业化观察':'营销启示';return `<div class="event-row"><div class="event-gutter">${esc(event.date.slice(5).replace('-','.'))}</div><article class="event-card" id="event-${index}"><div class="event-top"><div class="event-meta"><span class="event-brand">${esc(event.brand)}</span>${label}</div></div><h4><a href="${esc(event.url)}" target="_blank" rel="noopener noreferrer">${esc(event.title)}</a></h4><p class="event-summary">${esc(event.body)}</p><div class="event-reason"><span><b>${insightTitle}：</b>${esc(insight)}</span><a href="${esc(event.url)}" target="_blank" rel="noopener noreferrer">查看出处 ↗</a></div></article></div>`}
function renderBrief(){
  const channelEvents=eventsForChannel(currentChannel);
  const latestDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const latest=channelEvents.filter(event=>event.date===latestDate).slice(0,3);
  const brief=document.getElementById('dailyBrief');
  brief.hidden=false;
  if(!latest.length){brief.innerHTML=`<div class="brief-copy"><div class="brief-date"><span>${esc(formatDay(latestDate))}</span><span>${esc(weekday(latestDate))}</span></div><h2>今日速览</h2><p>今日暂无已收录的事件。</p></div>`;return}
  const names={brand:'品牌表达',pricing:'价格与转化',developer:'开发者增长',distribution:'渠道分发',community:'活动与社区',sales:'企业销售',launch:'产品发布'};
  const tactics=[...new Set(latest.map(event=>names[tacticOf(event)]))];
  const channelNames={china:'中国 AI 出海',global:'海外 AI 营销',commercial:'AI 商业化'};
  const conclusions={china:'中国 AI 公司正在把模型能力翻译成海外用户看得懂、找得到、敢采用的产品入口。',global:'AI 公司正在用定位、价格和分发，把复杂能力变成一个可以立即试用或购买的理由。',commercial:'重点看 AI 公司如何把注意力接到价格、广告、订阅、渠道与企业合同上。'};
  const channelName=channelNames[currentChannel];
  const conclusion=conclusions[currentChannel];
  brief.innerHTML=`<div class="brief-copy"><div class="brief-date"><span>${esc(formatDay(latestDate))}</span><span>${esc(weekday(latestDate))}</span></div><h2>${esc(channelName)}速览</h2><p>本期关注 ${esc(tactics.join('、'))}。${esc(conclusion)}</p></div><ol class="brief-list">${latest.map((event,index)=>`<li><a href="#event-${event.index}"><span>${String(index+1).padStart(2,'0')}</span><strong>${esc(event.title)}</strong><small>${esc(event.brand)}</small></a></li>`).join('')}</ol>`;
}
function updateChannelUI(){document.querySelectorAll('.channel-tab').forEach(button=>{const active=button.dataset.channel===currentChannel;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active))});document.querySelectorAll('[data-channel-nav]').forEach(link=>link.classList.toggle('active',link.dataset.channelNav===currentChannel))}
function renderEvents(){
  const filtered=eventsForChannel(currentChannel).filter(event=>!currentQuery||`${event.brand} ${event.title} ${event.body} ${event.take} ${event.tag}`.toLowerCase().includes(currentQuery));
  const dates=[...new Set(filtered.map(event=>event.date))];
  document.getElementById('noResults').hidden=filtered.length!==0;
  document.getElementById('eventsList').innerHTML=dates.map(date=>{const dayEvents=filtered.filter(event=>event.date===date);return `<section class="day-section" id="day-${date}" aria-label="${formatDay(date)}"><div class="day-heading"><h3>${formatDay(date)}</h3><span>${weekday(date)}</span></div><div class="day-list">${dayEvents.map(event=>eventHTML(event,event.index)).join('')}</div></section>`}).join('');
  renderBrief();
}
const search=document.getElementById('searchInput');
search.addEventListener('input',()=>{currentQuery=search.value.trim().toLowerCase();renderEvents()});
document.querySelectorAll('.channel-tab').forEach(button=>button.addEventListener('click',()=>{currentChannel=button.dataset.channel;history.replaceState(null,'',`#${currentChannel}`);updateChannelUI();renderEvents()}));
document.querySelectorAll('[data-channel-nav]').forEach(link=>link.addEventListener('click',()=>{currentChannel=link.dataset.channelNav;history.replaceState(null,'',`#${currentChannel}`);updateChannelUI();renderEvents()}));
document.addEventListener('keydown',event=>{if(event.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){event.preventDefault();search.focus()}});
updateChannelUI();
renderEvents();
document.getElementById('chapterIndex').innerHTML=data.chapters.map((chapter,index)=>`<li><a href="#chapter-${index}"><b>${String(index+1).padStart(2,'0')}</b><span>${esc(chapter.title)}</span></a></li>`).join('');
document.getElementById('chapters').innerHTML=data.chapters.map((chapter,index)=>`<article class="chapter" id="chapter-${index}"><div class="chapter-head"><span class="chapter-number">${String(index+1).padStart(2,'0')}</span><h3>${esc(chapter.title)}</h3><span class="chapter-when">${esc(chapter.when)} · 2026</span></div><div class="chapter-body"><p>${esc(chapter.text)}</p><div class="chapter-insight"><b>这一幕意味着</b><p>${esc(chapter.meaning)}</p><div class="chapter-sources">${chapter.sources.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join('')}</div></div></div></article>`).join('');
const savedTheme=(()=>{try{return localStorage.getItem('radar-theme')}catch{return null}})();
if(savedTheme==='light'||savedTheme==='dark')document.body.dataset.theme=savedTheme;
function updateThemeLabel(){document.getElementById('themeText').textContent=document.body.dataset.theme==='dark'?'深色':'浅色';document.querySelector('meta[name="theme-color"]').content=document.body.dataset.theme==='dark'?'#12181b':'#f5f7f7'}
updateThemeLabel();
document.getElementById('themeToggle').addEventListener('click',()=>{document.body.dataset.theme=document.body.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('radar-theme',document.body.dataset.theme)}catch{}updateThemeLabel()});
const menuButton=document.getElementById('menuButton');
const backdrop=document.getElementById('menuBackdrop');
function closeMenu(){document.body.classList.remove('menu-open');backdrop.hidden=true;menuButton.setAttribute('aria-expanded','false')}
menuButton.addEventListener('click',()=>{const opening=!document.body.classList.contains('menu-open');document.body.classList.toggle('menu-open',opening);backdrop.hidden=!opening;menuButton.setAttribute('aria-expanded',String(opening))});
backdrop.addEventListener('click',closeMenu);
document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(other=>other.classList.toggle('active',other===link));closeMenu()}));
let toastTimer;
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2700)}
async function share(){const shareData={title:document.title,text:'中国 AI 出海、海外 AI 营销与 AI 商业化动态，持续更新。',url:location.origin+location.pathname};try{if(navigator.share){await navigator.share(shareData);return}await navigator.clipboard.writeText(shareData.url);toast('链接已复制，可以分享了')}catch(error){if(error.name!=='AbortError')toast('请复制浏览器地址栏的网址分享')}}
document.getElementById('shareButton').addEventListener('click',share);
document.getElementById('mobileShare').addEventListener('click',share);
