// 견적 문의 양식 (contact.html 전용)
function quoteText(){
  var f = document.getElementById('quote'), svc = [];
  f.querySelectorAll('input[name=svc]:checked').forEach(function(c){ svc.push(c.value); });
  return {
    title: '[견적 문의] ' + f.company.value + ' - ' + (svc.join(', ') || '측정/제작'),
    body: ['회사명: ' + f.company.value, '담당자: ' + f.name.value, '연락처: ' + f.phone.value, '이메일: ' + f.email.value,
           '서비스: ' + (svc.join(', ') || '-'), '크기·무게: ' + f.size.value, '수량·납기: ' + f.qty.value, '', '요청 내용:', f.msg.value].join('\n')
  };
}
function smsOpen(text){
  var sep = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ? '&' : '?';
  location.href = 'sms:01052914537' + (text ? sep + 'body=' + encodeURIComponent(text) : '');
  return false;
}
function sendMailApp(){ var q = quoteText(); location.href = 'mailto:sowmail37@gmail.com?subject=' + encodeURIComponent(q.title) + '&body=' + encodeURIComponent(q.body + '\n\n※ 도면 파일을 첨부해 주세요.'); }

var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
var mailLink = document.querySelector('#contact a[href^="mailto:"]');
var MAILTXT = mailLink ? mailLink.textContent.trim() : '';
var TELD = '010-5291-4537';
var mdlBack = null;
function mdlOpen(title, msg, text, actions){
  mdlBack = document.activeElement;
  document.getElementById('mdlT').textContent = title;
  document.getElementById('mdlP').innerHTML = msg;
  var ta = document.getElementById('mdlTxt'); ta.value = text || ''; ta.style.display = text ? '' : 'none';
  var box = document.getElementById('mdlAct'); box.innerHTML = '';
  actions.forEach(function(a){
    var el = document.createElement('button'); el.type = 'button';
    el.className = 'btn ' + (a.primary ? 'btn-accent' : 'btn-line'); el.textContent = a.label; el.onclick = a.onclick;
    box.appendChild(el);
  });
  document.getElementById('mdl').hidden = false;
  var first = box.querySelector('button'); if (first) first.focus();
}
function mdlClose(){ document.getElementById('mdl').hidden = true; if (mdlBack) mdlBack.focus(); mdlBack = null; }
document.getElementById('mdl').addEventListener('click', function(e){ if (e.target.id === 'mdl') mdlClose(); });
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') mdlClose(); });
function copyText(t, btn, label){
  var done = function(){ if (btn){ btn.textContent = '복사됨 ✓'; setTimeout(function(){ btn.textContent = label; }, 1800); } };
  if (navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(t).then(done, function(){ legacyCopy(t); done(); }); }
  else { legacyCopy(t); done(); }
}
function legacyCopy(t){ var x = document.createElement('textarea'); x.value = t; x.style.position='fixed'; x.style.opacity='0'; document.body.appendChild(x); x.select(); try{ document.execCommand('copy'); }catch(e){} document.body.removeChild(x); }
function checkForm(){
  var f = document.getElementById('quote'), miss = [];
  if (!f.company.value.trim()) miss.push('회사명');
  if (!f.name.value.trim()) miss.push('담당자');
  if (!f.phone.value.trim() && !f.email.value.trim()) miss.push('연락처 또는 이메일');
  if (miss.length){ mdlOpen('입력 확인', miss.join(', ') + '을(를) 입력해 주세요.', '', [{ label: '확인', primary: true, onclick: mdlClose }]); return false; }
  return true;
}
function pcGuide(kind, text){
  var head = kind === 'sms'
    ? '문자는 휴대폰에서 보낼 수 있습니다. 아래 내용을 복사해 <b>' + TELD + '</b>로 문자 보내 주세요.'
    : 'PC에 메일 프로그램이 없으면 메일 앱이 열리지 않습니다. 아래 내용을 복사해 쓰시는 메일(Gmail, 네이버 메일 등)에서 <b>' + MAILTXT + '</b>로 보내 주세요.';
  var acts = [
    { label: '내용 복사', primary: true, onclick: function(){ copyText(text, this, '내용 복사'); } }
  ];
  if (kind !== 'sms') acts.push({ label: '메일 주소 복사', onclick: function(){ copyText(MAILTXT, this, '메일 주소 복사'); } });
  if (kind !== 'sms') acts.push({ label: '메일 앱으로 열기', onclick: function(){ mdlClose(); sendMailApp(); } });
  acts.push({ label: '닫기', onclick: mdlClose });
  mdlOpen(kind === 'sms' ? '문자로 문의하기' : '메일로 문의하기', head + '<br>급하시면 <b>' + TELD + '</b>로 전화 주세요.', text, acts);
}
function sendSms(){
  if (!checkForm()) return;
  var q = quoteText(), t = q.title + '\n' + q.body;
  if (!isMobile) return pcGuide('sms', t);
  smsOpen(t);
}
function sendMail(){
  if (!checkForm()) return;
  var q = quoteText();
  if (!isMobile) return pcGuide('mail', '제목: ' + q.title + '\n\n' + q.body + '\n\n※ 도면 파일을 첨부해 주세요.');
  sendMailApp();
}
if (mailLink) mailLink.addEventListener('click', function(e){
  if (isMobile) return;
  e.preventDefault();
  mdlOpen('메일 주소', '<b>' + MAILTXT + '</b><br>도면과 문의 내용을 이 주소로 보내 주세요.', '', [
    { label: '메일 주소 복사', primary: true, onclick: function(){ copyText(MAILTXT, this, '메일 주소 복사'); } },
    { label: '메일 앱으로 열기', onclick: function(){ mdlClose(); location.href = mailLink.href; } },
    { label: '닫기', onclick: mdlClose }
  ]);
});

// 서비스 페이지에서 넘어오면 해당 서비스를 미리 선택
var pre = { cmm:'3차원 측정', ra:'조도 측정', print:'3D 프린팅', jig:'지그·치구 제작', rev:'역설계 데이터' }[location.hash.slice(1)];
if (pre) document.querySelectorAll('#quote input[name=svc]').forEach(function(c){ if (c.value === pre) c.checked = true; });
