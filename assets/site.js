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
