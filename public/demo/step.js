/* 데모 단계 캡션: 살피 · 숨길 데모와 같은 모양(어두운 알약 + 흰 번호 원)
   demoStep.show(번호, 글)      — 직접 부를 때
   demoStep.phase('③ 글 — 설명') — 기존 데모의 단계 글(①~⑳)을 그대로 넘길 때. 번호 없는 글(준비 · 종료)이면 숨김
   폰 데모는 데모 html 의 <script> 에 data-host="#phone1" 을 주면 그 폰 화면 안(탭바보다 위)에 띄움. 없으면 화면 왼쪽 아래 */
(function () {
  'use strict';
  var me = document.currentScript, hostSel = me && me.dataset.host;
  var css = document.createElement('style');
  css.textContent =
    '.demo-step{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;' +
    'background:rgba(16,21,34,.8);color:#fff;font:800 13px/1.35 Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif;letter-spacing:-.01em;transition:opacity .3s ease;pointer-events:none}' +
    '.demo-step.in-phone{position:absolute;left:12px;right:auto;max-width:calc(100% - 24px);bottom:122px;font-size:12px;box-shadow:0 4px 14px rgba(0,0,0,.18)}' +
    '.demo-step i{display:grid;place-items:center;flex:none;width:22px;height:22px;border-radius:999px;background:#fff;color:#101522;font-style:normal;font-size:11.5px;font-weight:950}' +
    '.demo-step.hide{opacity:0}';
  document.head.appendChild(css);
  var el = null, CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  function mount() {
    if (el) return el;
    el = document.createElement('div'); el.className = 'demo-step hide';
    var host = hostSel && document.querySelector(hostSel);
    if (host) {
      el.classList.add('in-phone');
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    }
    (host || document.body).appendChild(el);
    return el;
  }
  function show(n, text) {
    var e = mount();
    e.classList.add('hide');
    setTimeout(function () {
      e.innerHTML = '<i>' + n + '</i><span></span>';
      e.lastChild.textContent = text;
      e.classList.remove('hide');
    }, 220);
  }
  function hide() { if (el) el.classList.add('hide'); }
  function phase(text) {
    var n = CIRCLED.indexOf((text || '').trim().charAt(0));
    if (n < 0) return hide();
    var t = text.trim().slice(1).trim();
    t = t.split(' — ')[0];  // 데모 화면 위라 앞 제목만
    show(n + 1, t);
  }
  window.demoStep = { show: show, hide: hide, phase: phase };
})();
