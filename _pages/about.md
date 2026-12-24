---
title: "Henry 소개"
permalink: /about/
description: "AX 컨설턴트 Henry가 지금 하는 일과 그동안 만든 것을 캐릭터 시트로 정리했다."
layout: hub_read
author_profile: false
classes: wide
---

<div class="view-toggle" markdown="0">
  <span class="view-toggle__label">🎮 캐릭터 시트</span>
  <a class="view-toggle__btn" href="/profile/">📄 텍스트 소개로 보기 →</a>
</div>

<div class="rpg" markdown="0">
<style>
.view-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  background:#eef3f6;border:1px solid #dbe6ee;border-radius:12px;padding:10px 16px;margin:0 0 18px;
  font-family:'Pretendard',sans-serif;}
.view-toggle__label{font-weight:800;color:#345a78;font-size:.95rem;}
.view-toggle__btn{font-weight:700;color:#fff!important;background:#3f6d91;border-radius:99px;
  padding:7px 16px;font-size:.86rem;text-decoration:none!important;transition:background .15s;}
.view-toggle__btn:hover{background:#345a78;}
.rpg{--ink:#141e2b;--blue:#3f6d91;--sky:#9bb8d0;--soft:#eef3f6;--line:#e5e7eb;--muted:#4f5e70;
  font-family:'Pretendard',sans-serif;}
.rpg *{box-sizing:border-box;}
.rpg .pixel-note{text-align:center;color:var(--muted);font-size:.85rem;margin:.2em 0 1.6em;}

/* ===== hero ===== */
.rpg-hero{background:radial-gradient(120% 160% at 20% 0%,#142446 0%,#141e2b 60%);
  border-radius:20px;padding:38px 28px 30px;color:#fff;position:relative;overflow:hidden;}
.rpg-hero::before{content:"";position:absolute;inset:0;background-image:
  linear-gradient(rgba(155,184,208,.08) 1px,transparent 1px),
  linear-gradient(90deg,rgba(155,184,208,.08) 1px,transparent 1px);background-size:34px 34px;}
.rpg-hero-in{position:relative;display:flex;gap:34px;align-items:center;flex-wrap:wrap;justify-content:center;}
.avatar-frame{position:relative;width:188px;height:236px;flex:none;border-radius:24px;
  padding:4px;background:linear-gradient(150deg,#9bb8d0,#3f6d91 60%,#345a78);
  box-shadow:0 16px 36px rgba(63,109,145,.42);animation:bob 3.4s ease-in-out infinite;}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.avatar-frame img{width:100%;height:100%;object-fit:contain;border-radius:20px;display:block;
  background:radial-gradient(120% 120% at 50% 18%,#16264a 0%,#0c1426 70%);}
.avatar-frame .scrim{display:none;}
.avatar-frame .orb{position:absolute;animation:orbpulse 2.4s ease-in-out infinite;}
.avatar-frame .orb.o1{top:-9px;right:-9px;width:20px;height:20px;border-radius:50%;
  background:#3f6d91;box-shadow:0 0 0 6px rgba(63,109,145,.22);}
.avatar-frame .orb.o2{bottom:24px;left:-11px;width:13px;height:13px;border-radius:50%;
  background:#9bb8d0;animation-delay:.6s;}
.avatar-frame .orb.o3{top:38%;right:-13px;width:9px;height:9px;border-radius:50%;
  background:#b4cbdd;animation-delay:1.1s;}
@keyframes orbpulse{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.1)}}
.rpg-id .kicker{font-size:.78rem;letter-spacing:.18em;color:#b4cbdd;font-weight:700;}
.rpg-id h2{margin:.15em 0 .1em;font-size:2rem;font-weight:800;letter-spacing:-.02em;color:#fff;border:none;}
.rpg-id .cls{color:#cbd5e1;font-size:1rem;}
.rpg-id .cls b{color:#9bb8d0;}
.rpg-badges{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;}
.rpg-badges span{background:rgba(155,184,208,.14);border:1px solid rgba(155,184,208,.35);
  color:#c9dae6;font-size:.78rem;font-weight:700;padding:5px 12px;border-radius:999px;}
.rpg-lv{margin-top:14px;font-size:.85rem;color:#94a3b8;}
.rpg-lv b{color:#fff;font-size:1.05rem;}
.xpbar{width:240px;height:10px;background:rgba(255,255,255,.12);border-radius:99px;margin-top:6px;overflow:hidden;}
.xpbar i{display:block;height:100%;width:64%;border-radius:99px;
  background:linear-gradient(90deg,#3f6d91,#9bb8d0);animation:xpglow 2.2s ease-in-out infinite;}
@keyframes xpglow{0%,100%{opacity:.85}50%{opacity:1}}

/* ===== sections ===== */
.rpg h3.sec{display:flex;align-items:center;gap:.5em;font-weight:800;letter-spacing:-.02em;
  margin:2.2em 0 .8em;border:none;font-size:1.25rem;color:var(--ink);}
.rpg h3.sec::after{content:"";flex:1;height:2px;border-radius:2px;
  background:linear-gradient(90deg,var(--blue),transparent);}

/* stats */
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:14px 26px;}
.stat{padding:4px 0;}
.stat .row{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px;}
.stat .nm{font-weight:700;font-size:.95rem;color:var(--ink);}
.stat .nm small{color:var(--muted);font-weight:500;margin-left:.45em;}
.stat .lv{font-weight:800;color:var(--blue);font-size:.92rem;}
.stat .bar{height:12px;background:#eef2f7;border-radius:99px;overflow:hidden;}
.stat .bar i{display:block;height:100%;width:0;border-radius:99px;
  background:linear-gradient(90deg,#3f6d91,#9bb8d0);transition:width 1.1s cubic-bezier(.22,1,.36,1);}
.stat .src{font-size:.8125rem;color:var(--muted);margin-top:4px;}
.stat.up .lv::after{content:" ▲";color:#3f7f6a;font-size:.8em;}

/* class tree */
.tree{display:flex;gap:0;flex-wrap:wrap;align-items:stretch;}
.tree .node{flex:1;min-width:150px;background:#fff;border:1.5px solid var(--line);border-radius:14px;
  padding:14px 14px 12px;position:relative;margin-right:26px;}
.tree .node:last-child{margin-right:0;border-color:var(--blue);
  box-shadow:0 10px 26px rgba(63,109,145,.14);}
.tree .node:not(:last-child)::after{content:"▶";position:absolute;right:-21px;top:50%;
  transform:translateY(-50%);color:#cbd5e1;font-size:.8rem;}
.tree .yr{font-size:.8125rem;color:var(--muted);font-weight:700;letter-spacing:.04em;}
.tree .jb{font-weight:800;color:var(--ink);margin:.15em 0 .1em;font-size:.95rem;}
.tree .ds{font-size:.8125rem;color:var(--muted);line-height:1.5;}
.tree .node:last-child .jb{color:var(--blue);}

/* equipment */
.equip{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;}
.eq{display:flex;gap:12px;align-items:center;background:#fff;border:1.5px solid var(--line);
  border-radius:14px;padding:12px 14px;}
.eq .ic{width:42px;height:42px;border-radius:10px;display:flex;align-items:center;justify-content:center;
  font-size:1.25rem;flex:none;}
.eq .nm{font-weight:700;font-size:.92rem;color:var(--ink);}
.eq .gr{font-size:.8125rem;font-weight:800;letter-spacing:.06em;}
.eq .ds{font-size:.8125rem;color:var(--muted);}
.eq.legend{border-color:#c2a878;}.eq.legend .ic{background:#f1eadc;}.eq.legend .gr{color:#7a5c22;}
.eq.epic{border-color:#8f93b8;}.eq.epic .ic{background:#e6e8f1;}.eq.epic .gr{color:#565b8c;}
.eq.rare{border-color:var(--sky);}.eq.rare .ic{background:var(--soft);}.eq.rare .gr{color:var(--blue);}

/* trophies */
.trophy{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:12px;}
.tp{background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:14px;text-align:center;
  transition:transform .2s,box-shadow .2s;}
.tp:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(15,23,42,.1);}
.tp .em{font-size:1.7rem;}
.tp .tt{font-weight:800;font-size:.86rem;color:var(--ink);margin:.35em 0 .15em;line-height:1.4;}
.tp .ds{font-size:.8125rem;color:var(--muted);line-height:1.45;}

/* quests */
.quest{display:flex;flex-direction:column;gap:10px;}
.q{display:flex;gap:13px;align-items:flex-start;background:#fff;border:1.5px solid var(--line);
  border-radius:14px;padding:13px 16px;}
.q .tag{flex:none;font-size:.7rem;font-weight:800;letter-spacing:.05em;padding:4px 10px;
  border-radius:999px;margin-top:2px;}
.q.main .tag{background:#f1eadc;color:#7a5c22;}
.q.weekly .tag{background:var(--soft);color:var(--blue);}
.q.side .tag{background:#f1f5f9;color:#475569;}
.q .qt{font-weight:700;font-size:.93rem;color:var(--ink);}
.q .qd{font-size:.8rem;color:var(--muted);margin-top:2px;line-height:1.5;}

.rpg-cta{margin-top:2.4em;text-align:center;background:var(--soft);border-radius:16px;padding:22px;}
.rpg-cta a{font-weight:700;}
@media(max-width:640px){.tree{flex-direction:column;}
  .tree .node{margin-right:0;margin-bottom:22px;}
  .tree .node:not(:last-child)::after{content:"▼";right:50%;top:auto;bottom:-19px;transform:translateX(50%);}}
</style>

<!-- ============ HERO ============ -->
<div class="rpg-hero"><div class="rpg-hero-in">
  <div class="avatar-frame" role="img" aria-label="Henry 일러스트, 카페에서 데이터를 보는 모습">
    <img src="/assets/images/henry-portrait.webp" alt="카페에서 데이터를 살펴보는 Henry 일러스트" width="640" height="736">
    <span class="scrim"></span>
    <span class="orb o1"></span><span class="orb o2"></span><span class="orb o3"></span>
  </div>
  <div class="rpg-id">
    <div class="kicker">PLAYER PROFILE</div>
    <h2>Henry</h2>
    <div class="cls">Class. <b>AX Consultant</b> · Data &amp; Automation Specialist</div>
    <div class="cls" style="font-size:.86rem;margin-top:6px;color:#94a3b8;">공공 데이터 3년 → AX 교육 13,019명 → 에이전틱 시스템 운영, 데이터 분석과 자동화로 일하는 방식을 바꿔왔습니다.</div>
    <div class="rpg-badges"><span>📊 Data</span><span>🤖 AI·Agentic</span><span>⚡ Automation</span><span>🎓 빅데이터 석사 수련 중</span></div>
    <div class="rpg-lv">LEVEL <b>28</b> <small>· 성과 1건 = 1레벨. 직접 만든 것만 카운트.</small>
      <div class="xpbar"><i></i></div>
    </div>
  </div>
</div></div>
<p class="pixel-note">감으로 쓴 숫자는 없습니다. 모든 스탯은 성과 기록 28건의 역량 태그 빈도로 계산했습니다. 🎮</p>

<!-- ============ STATS ============ -->
<h3 class="sec">⚔️ 스탯</h3>
<div class="stat-grid" id="stats"></div>

<!-- ============ CLASS TREE ============ -->
<h3 class="sec">🧭 전직 트리</h3>
<div class="tree">
  <div class="node"><div class="yr">~2020</div><div class="jb">경영학도</div><div class="ds">충남대학교 경영학&#8288;·컴퓨터공학 복수전공</div></div>
  <div class="node"><div class="yr">2022–2025</div><div class="jb">공공 Data Keeper</div><div class="ds">KCA 3년: 데이터 품질&#8288;·개방&#8288;·정책연구, RPA&#8288;·클라우드 전환</div></div>
  <div class="node"><div class="yr">2025</div><div class="jb">AX Educator</div><div class="ds">KMA: KT AX 디그리 2.0 운영, 수강생 13,019명</div></div>
  <div class="node"><div class="yr">2026~</div><div class="jb">AX Consultant ★</div><div class="ds">무늬랩스: 대기업 Copilot&#8288;·AX 도입 컨설팅. 활용 미션 설계, 현업 밀착 가이드, 성과 분석&#8288;·보고를 맡는다. 석사 수련도 병행한다.</div></div>
</div>

<!-- ============ EQUIPMENT ============ -->
<h3 class="sec">🎒 장비</h3>
<div class="equip">
  <div class="eq legend"><div class="ic">🦾</div><div><div class="gr">LEGENDARY</div><div class="nm">Claude Code 하네스</div><div class="ds">블로그 발행&#8288;·카드뉴스&#8288;·위키 작업을 맡기는 개인 시스템. v12 경량화 기록은 아래 케이스 스터디로</div></div></div>
  <div class="eq epic"><div class="ic">🐍</div><div><div class="gr">EPIC</div><div class="nm">Python</div><div class="ds">예측모델(scikit-learn 앙상블)&#8288;·K-Means 클러스터링&#8288;·ARIMA 시계열 분석</div></div></div>
  <div class="eq epic"><div class="ic">⚡</div><div><div class="gr">EPIC</div><div class="nm">Power Platform</div><div class="ds">Power Automate 피드백 993건 자동화, Copilot Studio&#8288;·Power Apps, SharePoint 사이트 2개 구축</div></div></div>
  <div class="eq rare"><div class="ic">📊</div><div><div class="gr">RARE</div><div class="nm">Power BI · Tableau</div><div class="ds">VOC 품질 KPI&#8288;·AX 절감시간 실시간 대시보드 구축, Tableau 부트캠프 수료</div></div></div>
  <div class="eq rare"><div class="ic">🗄️</div><div><div class="gr">RARE</div><div class="nm">SQL · DBeaver</div><div class="ds">SQLD 보유: 개방 데이터 81건 품질진단&#8288;·정비에 실전 사용</div></div></div>
  <div class="eq rare"><div class="ic">🎨</div><div><div class="gr">RARE</div><div class="nm">Figma · Vrew · GA4</div><div class="ds">AI 쇼츠 가이드 7편 제작, GA4 자격증(2026). 콘텐츠&#8288;·분석 보조 장비</div></div></div>
</div>

<!-- ============ TROPHIES ============ -->
<h3 class="sec">🏆 업적</h3>
<div class="trophy">
  <div class="tp"><div class="em">🏆</div><div class="tt">과기정통부 장관 표창 (2024.12)</div><div class="ds">공공데이터 활성화 유공: 데이터 품질&#8288;·개방&#8288;·연계 강화 성과로 수여</div></div>
  <div class="tp"><div class="em">🥇</div><div class="tt">평가 2년 연속 '우수' 등급</div><div class="ds">공공데이터 제공운영&#8288;·데이터기반행정 실태점검, 기관 최초, 품질관리 점수 만점</div></div>
  <div class="tp"><div class="em">💯</div><div class="tt">성과관리 수준진단 100점</div><div class="ds">전자정부 성과관리, 기관 최초 (2024): 9개 시스템 총괄, 3년 연속 90점 이상</div></div>
  <div class="tp"><div class="em">📘</div><div class="tt">가이드북 다운로드 3만+</div><div class="ds">ChatGPT 업무활용 가이드북 2.0 집필&#8288;·개정 총괄, 교육영상 9건 별도 제작</div></div>
  <div class="tp"><div class="em">⏱️</div><div class="tt">연 9,392시간 절감</div><div class="ds">RPA 9건 구축&#8288;·고도화 + 26억 규모 차세대 시스템 클라우드 전환, 절감 인력 4명 신규사업 전환</div></div>
  <div class="tp"><div class="em">🎓</div><div class="tt">수강생 13,019명 교육 운영</div><div class="ds">KT AX 디그리 2.0: 수료 6,124명, 전문가 심층 피드백 993건 지원</div></div>
  <div class="tp"><div class="em">🦥</div><div class="tt">AX 실전 노트 · 자동화 연대기</div><div class="ds">직접 만들고 써 본 자동화 과정을 남겼다. 지난 기록은 지금의 질문으로 다시 읽는다.</div></div>
</div>

<!-- ============ QUESTS ============ -->
<h3 class="sec">📜 퀘스트 로그</h3>
<div class="quest">
  <div class="q main"><span class="tag">MAIN</span><div><div class="qt">AI에게 넘기지 않을 것들</div><div class="qd">트렌드&#8288;·논문&#8288;·책과 <a href="/posts/?cat=ax">AX 실전 노트</a> 기록으로 내가 끝까지 해야 할 일을 살펴본다. <a href="/posts/what-we-keep/">연구 노트 첫 글</a>과 <a href="/keep/">서가부터 보기</a></div></div></div>
  <div class="q side"><span class="tag">STUDY</span><div><div class="qt">빅데이터 석사 연구</div><div class="qd">성균관대 정보통신대학원 빅데이터학과(2025.03~). 2027년 8월 졸업을 목표로 일과 연구를 병행 중</div></div></div>
  <div class="q side"><span class="tag">CLEAR</span><div><div class="qt">하네스 다이어트 v12 · 2026.09 기록</div><div class="qd">반년간 불어난 AI 하네스를 실측으로 진단: 워커 14→9, 고정 로딩 −31%, 정합성 이상 17→0 → <a href="/posts/harness-v12-slimming/">케이스 스터디</a></div></div></div>
  <div class="q side"><span class="tag">SIDE</span><div><div class="qt">LLM Wiki · 세컨브레인</div><div class="qd">공부하고 만든 개념을 출처와 함께 정리한다. <a href="/wiki/">Wiki 보기</a></div></div></div>
</div>

<div class="rpg-cta">파티 모집 중! 자동화 아이디어, 협업, 강의 문의는 <a href="/profile/">텍스트 소개 · 연락처</a>에서. 🌿</div>

<script>
/* ===== stats: data-driven from achievements DB ===== */
(function(){
  var stats=[
    {nm:'문제정의·기획',en:'Problem Framing',lv:9,g:92,src:'성과 12건: 약 20개 기관 분석과제 기획 컨설팅, 화장품 위해평가 B2B 모델 설계, AX 피드백 프로세스 기획 등',up:true},
    {nm:'데이터 분석',en:'Data Analysis',lv:8,g:84,src:'성과 8건: 식수인원 예측모델(MAE 8.17·R² 0.85), 기상특보 시계열 분석(ARIMA), K-Means 클러스터링 2건, 화장품 위해평가 모델',up:true},
    {nm:'자동화·프로세스',en:'Automation',lv:8,g:80,src:'성과 7건: RPA 9건 구축(연 9,392시간 절감·누적 1.3만건 처리), 수료증 발송 5배 가속, AI 쇼츠 제작 70% 단축',up:true},
    {nm:'AI·에이전틱',en:'AI & Agentic',lv:8,g:78,src:'성과 7건: ChatGPT 가이드북 2.0(3만 DL), AI 기술기준 정립, 9개 워커 에이전트 하네스 운영·실측 기반 경량화(고정 로딩 −31%)',up:true},
    {nm:'프로젝트 관리',en:'Project Mgmt',lv:7,g:74,src:'성과 7건: 26억 클라우드 전환 사업, 13,019명 교육 운영, 3년 유지보수 계약 관리(2.3억 절감)'},
    {nm:'보고서·문서화',en:'Documentation',lv:7,g:72,src:'성과 7건: 정책보고서 2개년 발간, 가이드북 집필·개정, 12년 만의 내규 전부개정'},
    {nm:'커뮤니케이션',en:'Communication',lv:7,g:70,src:'성과 5건: 개발자↔현업 요구사항 조율, 기관 간담회 11회, 인터뷰 영상 정리로 의견차 최소화'},
    {nm:'BI·시각화',en:'BI & Viz',lv:6,g:64,src:'성과 4건: VOC 품질 Power BI 대시보드, AX 절감시간 실시간 대시보드(총 3,547분 추적)'}
  ];
  var wrap=document.getElementById('stats');if(!wrap)return;
  stats.forEach(function(s){
    var d=document.createElement('div');d.className='stat'+(s.up?' up':'');
    d.innerHTML='<div class="row"><span class="nm">'+s.nm+'<small>'+s.en+'</small></span>'+
      '<span class="lv">Lv.'+s.lv+'</span></div>'+
      '<div class="bar"><i data-g="'+s.g+'"></i></div>'+
      '<div class="src">근거: '+s.src+'</div>';
    wrap.appendChild(d);
  });
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){e.target.style.width=e.target.dataset.g+'%';io.unobserve(e.target);}
  });},{threshold:.4});
  wrap.querySelectorAll('.bar i').forEach(function(i){io.observe(i);});
})();
</script>
</div>
