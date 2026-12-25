// 모든 페이지 공통
document.getElementById('yr').textContent = new Date().getFullYear();

// 모바일 메뉴
var burger = document.getElementById('burger'), menu = document.getElementById('menu');
function menuSet(on){ menu.classList.toggle('on', on); burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기'); }
burger.addEventListener('click', function(){ menuSet(!menu.classList.contains('on')); });
menu.addEventListener('click', function(e){ if (e.target.closest('a')) menuSet(false); });
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') menuSet(false); });

// 부품별 측정 필터 (cases.html). 주소 끝의 #rev 같은 값으로도 열림
var chips = document.getElementById('chips');
if (chips) {
  var caseFilter = function(k){
    chips.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.f === k); });
    document.querySelectorAll('#caseList .case').forEach(function(c){ c.hidden = k !== 'all' && c.dataset.k.split(' ').indexOf(k) < 0; });
  };
  chips.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) caseFilter(b.dataset.f); });
  var fromHash = function(){ var k = location.hash.slice(1); if (/^\w+$/.test(k) && chips.querySelector('[data-f="' + k + '"]')) caseFilter(k); };
  fromHash(); addEventListener('hashchange', fromHash);
}

// 한 페이지였을 때의 주소(/#contact 등)로 들어온 방문자를 새 페이지로 안내
var moved = { cases:'cases.html', report:'cmm.html#report', equipment:'equipment.html', materials:'3d-printing.html#materials', process:'guide.html#process', faq:'guide.html#faq', guide:'guide.html#blog', contact:'contact.html', why:'about.html', fields:'about.html#area', 'svc-cmm':'cmm.html', 'svc-ra':'roughness.html', 'svc-3dp':'3d-printing.html', 'svc-jig':'jig.html' }[location.hash.slice(1)];
if (moved && document.querySelector('.hero')) location.replace(moved);

// 휴대폰에서 현재 서비스 탭이 화면 밖에 있으면 보이게 옮김
var tab = document.querySelector('.tabs a[aria-current]');
if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - 24;

// 유튜브 참고 영상: 누르면 그 자리에서 재생. 스크립트가 막힌 환경에서는 유튜브로 이동
document.addEventListener('click', function(e){
  var a = e.target.closest('a[data-yt]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0&hl=ko&cc_load_policy=1&cc_lang_pref=en&playsinline=1';
  f.title = a.getAttribute('aria-label').replace('영상 재생: ', '');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  a.replaceWith(f); f.focus();
});
