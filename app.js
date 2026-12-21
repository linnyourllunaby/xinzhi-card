const app = document.getElementById('app');
const storageKey = 'xinzhi-card-v1';
let saved = {read:[],wrong:[],history:[]};
let storageOK = true;
try {
  const raw = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if(raw && Array.isArray(raw.read) && Array.isArray(raw.wrong) && Array.isArray(raw.history)) saved=raw;
} catch(e) { storageOK=false; }
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(saved));storageOK=true}catch(e){storageOK=false}}
let tag='全部', query='', session=null;
const art = '<svg viewBox="0 0 320 260" role="img" aria-label="芯片线条示意图"><defs><linearGradient id="chipg" x2="1" y2="1"><stop stop-color="#397c79"/><stop offset="1" stop-color="#173f4c"/></linearGradient></defs><g fill="none" stroke="#71bfa9" stroke-width="2" opacity=".8"><path d="M75 72H40L20 52M75 94H25L10 109M75 118H35L12 141M75 143H42L20 164M75 167H43L24 190M245 72H277L299 50M245 94H291L310 110M245 118H285L308 140M245 143H279L301 165M245 167H279L297 190M105 48V25L88 8M131 48V14M158 48V10M185 48V14M212 48V25L229 8M105 192V219L88 236M131 192V231M158 192V236M185 192V231M212 192V219L229 236"/></g><g fill="#a4ebd0"><circle cx="20" cy="52" r="4"/><circle cx="10" cy="109" r="4"/><circle cx="20" cy="164" r="4"/><circle cx="299" cy="50" r="4"/><circle cx="310" cy="110" r="4"/><circle cx="301" cy="165" r="4"/></g><rect x="72" y="46" width="176" height="148" rx="16" fill="url(#chipg)" stroke="#9cdec3" stroke-width="2"/><rect x="89" y="62" width="142" height="116" rx="8" fill="#143b48" stroke="#5b9d8d"/><path d="M130 90h60v60h-60zM142 102h36v36h-36z" fill="none" stroke="#a4ebd0" stroke-width="3"/><circle cx="100" cy="73" r="3" fill="#a4ebd0"/></svg>';
function head(title,sub){return '<div class="eyebrow">XINZHI / LEARNING LAB</div><h1 class="page-title">'+title+'</h1><p class="sub">'+sub+'</p>'}
function cardHTML(c){
  return '<article class="card"><div class="card-top"><span class="tag">'+c.tag+'</span><span class="meta">'+c.time+' 分钟</span></div><h3>'+c.title+'</h3><p>'+c.brief+'</p><div class="row"><a class="linkbtn" href="#card/'+c.id+'">查看卡片 →</a><span class="meta">'+(saved.read.includes(c.id)?'已学习':'待学习')+'</span></div></article>';
}
function home(){
  const pct=Math.round(saved.read.length/CARDS.length*100);
  const last=saved.history.length?saved.history[saved.history.length-1]:null;
  app.innerHTML='<section class="hero"><div><div class="eyebrow">MICROCONTROLLER STUDY HUB</div><h1>芯知卡<br>单片机学习空间</h1><p>把单片机知识拆成易读的知识卡片，通过小测检验理解，回顾错题巩固基础。</p><div class="actions"><a class="btn primary" href="#learn">开始学习 →</a><a class="btn ghost" href="#quiz">进入自测</a></div></div><div class="chip-art">'+art+'</div></section>'+
  '<div class="section-head"><div><h2>学习概览</h2><p>记录保存在当前浏览器中</p></div></div><div class="stats"><div class="stat"><span>已学习卡片</span><strong>'+saved.read.length+' / '+CARDS.length+'</strong><div class="progress"><i style="width:'+pct+'%"></i></div></div><div class="stat"><span>最近一次自测</span><strong>'+(last?last.correct+'/'+last.total:'—')+'</strong><span>'+(last?'答对题数':'完成自测后显示')+'</span></div><div class="stat"><span>待复习错题</span><strong>'+saved.wrong.length+'</strong><a class="linkbtn" href="#review">查看错题 →</a></div></div>'+
  '<div class="section-head"><div><h2>推荐知识卡</h2><p>从 GPIO 和 LED 开始，逐步进入外设应用</p></div><a class="linkbtn" href="#learn">全部卡片 →</a></div><div class="grid">'+CARDS.slice(0,3).map(cardHTML).join('')+'</div>';
}
function learn(){
  app.innerHTML=head('知识卡片','按主题筛选，打开卡片查看概念、示例与流程。')+
  '<div class="filters"><div id="tags" class="row">'+['全部','基础入门','外设应用','综合练习'].map(function(t){return '<button data-tag="'+t+'" class="'+(tag===t?'active':'')+'">'+t+'</button>'}).join('')+'</div><input id="search" class="search" aria-label="搜索知识卡片" placeholder="搜索知识点"></div><div id="cards" class="grid"></div>';
  document.getElementById('search').value=query;
  renderCards();
}
function renderCards(){
  const list=filterCards(CARDS,tag,query);
  document.getElementById('cards').innerHTML=list.length?list.map(cardHTML).join(''):'<div class="empty">没有匹配的卡片，请尝试其他关键词。</div>';
}
function detail(id){
  const c=CARDS.find(function(x){return x.id===id});
  if(!c){app.innerHTML='<p>找不到该卡片。</p><a href="#learn">返回知识卡片</a>';return}
  const done=saved.read.includes(id);
  app.innerHTML='<a class="linkbtn" href="#learn">← 返回知识卡片</a><article class="panel detail"><span class="tag">'+c.tag+'</span><h1>'+c.title+'</h1><p>'+c.body+'</p><h2>应用示例</h2><div class="callout">'+c.example+'</div><h2>理解流程</h2><div class="formula">'+c.code+'</div><button class="btn '+(done?'':'dark')+'" data-read="'+id+'">'+(done?'已学习 · 取消标记':'标记为已学习')+'</button></article>';
}
function startQuiz(wrongOnly){
  let qs=wrongOnly?saved.wrong.map(function(i){return QUESTIONS[i]}).filter(Boolean):QUESTIONS.slice();
  if(!wrongOnly){for(let i=qs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[qs[i],qs[j]]=[qs[j],qs[i]]}qs=qs.slice(0,8)}
  if(!qs.length)return;
  session={qs:qs,answers:[],index:0,finished:false,review:wrongOnly};
  if(location.hash!=='#quiz')location.hash='quiz';else quiz();
}
function quiz(){
  if(!session){app.innerHTML=head('在线自测','每轮随机抽取 8 道选择题，作答后立即查看解析。')+'<div class="panel quiz"><h2>基础知识测验</h2><p>涵盖 GPIO、LED、按键、定时器、串口与 OLED。</p><button class="btn dark" data-start="all">开始答题</button></div>';return}
  if(session.finished){
    const n=scoreAnswers(session.qs,session.answers);
    app.innerHTML=head('自测结果','本轮答题已完成。')+'<div class="panel quiz"><div class="eyebrow">RESULT</div><h2>'+n+' / '+session.qs.length+' 题正确</h2><p>错题已加入复习列表，答对的复习题会自动移出。</p><div class="actions"><button class="btn dark" data-start="all">再测一次</button><a class="btn" href="#review">查看错题</a></div></div>';return;
  }
  const q=session.qs[session.index], ans=session.answers[session.index], answered=ans!==undefined;
  app.innerHTML=head(session.review?'错题练习':'在线自测','选择一个答案查看解析。')+
  '<div class="panel quiz"><div class="meta">第 '+(session.index+1)+' / '+session.qs.length+' 题</div><div class="progress"><i style="width:'+((session.index+1)/session.qs.length*100)+'%"></i></div><h2>'+q.q+'</h2><div class="options">'+q.opts.map(function(o,i){return '<button class="option '+(answered?(i===q.a?'correct':i===ans?'wrong':''):'')+'" data-answer="'+i+'" '+(answered?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+o+'</button>'}).join('')+'</div>'+
  (answered?'<div class="feedback"><b>'+(ans===q.a?'回答正确':'回答有误')+'</b>　'+q.why+'</div><button class="btn dark" data-next="1">'+(session.index===session.qs.length-1?'查看结果':'下一题 →')+'</button>':'')+'</div>';
}
function review(){
  const items=saved.wrong.map(function(i){return QUESTIONS[i]}).filter(Boolean);
  app.innerHTML=head('错题复习','集中回顾答错的知识点。')+(items.length?'<div class="panel"><div class="row"><h2>待复习 '+items.length+' 题</h2><button class="btn dark" data-start="review">开始复习</button></div>'+items.map(function(q){return '<div class="callout"><b>'+q.q+'</b><div>'+q.why+'</div><a class="linkbtn" href="#card/'+q.card+'">查看知识卡 →</a></div>'}).join('')+'</div>':'<div class="panel"><h2>暂无错题</h2><p class="muted">完成自测后，答错的题目会出现在这里。</p><a class="btn dark" href="#quiz">去自测</a></div>');
}
function route(){
  const r=location.hash.slice(1)||'home';
  const page=r.startsWith('card/')?'learn':r;
  document.querySelectorAll('nav a').forEach(function(a){if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(r==='home')home();else if(r==='learn')learn();else if(r==='quiz')quiz();else if(r==='review')review();else if(r.startsWith('card/'))detail(r.slice(5));else home();
  if(!storageOK)app.insertAdjacentHTML('afterbegin','<div class="callout">当前浏览器无法保存学习记录，关闭页面后记录可能丢失。</div>');
  window.scrollTo(0,0);
}
document.addEventListener('input',function(e){if(e.target.id==='search'){query=e.target.value;renderCards()}});
document.addEventListener('click',function(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tag){tag=b.dataset.tag;learn()}
  if(b.dataset.read){const id=b.dataset.read;saved.read=saved.read.includes(id)?saved.read.filter(function(x){return x!==id}):saved.read.concat(id);persist();detail(id)}
  if(b.dataset.start)startQuiz(b.dataset.start==='review');
  if(b.dataset.answer!==undefined && session && session.answers[session.index]===undefined){session.answers[session.index]=Number(b.dataset.answer);quiz()}
  if(b.dataset.next && session){
    if(session.index<session.qs.length-1){session.index++;quiz()}
    else{
      session.finished=true;
      saved.wrong=nextWrong(saved.wrong,session.qs,session.answers,QUESTIONS);
      saved.history.push({correct:scoreAnswers(session.qs,session.answers),total:session.qs.length,date:new Date().toISOString()});
      saved.history=saved.history.slice(-50);persist();quiz();
    }
  }
});
window.addEventListener('hashchange',route);
route();
