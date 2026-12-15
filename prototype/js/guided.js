/* Servid prototype: the guided steps. Connect, folder, check, gaps, look, idea, mood, voice, build and the Ask Claude drawer. */
(function(P){
var $=P.$,$$=P.$$,el=P.el,btn=P.btn,S=P.S,quick=P.quick,enter=P.enter,run=P.run,say=P.say;

/* connect */
function conn(){
  $('#cc-off').hidden=S.cc;$('#cc-on').hidden=!S.cc;
  var p=$('#ccpill');p.textContent='Claude Code: '+(S.cc?'connected':'not connected');p.className='sv-tag sv-tag--'+(S.cc?'done':'flag');
  $('#drive-btn').hidden=S.drive;$('#drive-tag').hidden=!S.drive;
  var e=$('#el-tag');e.textContent=S.el?'Connected':'Later';e.className='sv-tag'+(S.el?' sv-tag--done':'');
  $('#cc-go').disabled=!(S.cc&&S.drive);
}
$('#cc-check').onclick=function(){var b=this;b.disabled=true;b.textContent='Checking';setTimeout(function(){S.cc=true;conn()},quick?0:700)};
$('#drive-btn').onclick=function(){S.drive=true;conn()};

/* folder link and check */
$('#f-name').oninput=function(){$('#pname').textContent=this.value.trim()||'New video'};
$('#use-sample').onclick=function(){$('#f-name').value='Accra flood triage walkthrough';$('#pname').textContent=$('#f-name').value;$('#f-link').value='https://drive.google.com/drive/folders/sample-folder';$('#link-hint').hidden=true};
$('#copy-btn').onclick=function(){var l=$('#f-link');if(!l.value.trim()){$('#link-hint').hidden=false;l.focus();return}
  $('#link-hint').hidden=true;this.disabled=true;$('#copy-list').hidden=false;run($('#copy-list'),function(){$('#copy-done').hidden=false})};
function chk(){
  $('#scr-t').textContent=(S.ok?'3 screenshots':'1 of 3 screenshots')+' in 02_Assets/screenshots';
  var g=$('#scr-g');g.textContent=S.ok?'Found':'Add 2 more';g.className='sv-tag sv-tag--'+(S.ok?'done':'flag');
  $('#check-wait').hidden=S.ok;$('#check-ok').hidden=!S.ok;$('#check-go').disabled=!S.ok;
}
$('#recheck').onclick=function(){var b=this;b.disabled=true;$('#pull-list').hidden=false;run($('#pull-list'),function(){S.ok=true;chk()})};

/* gap questions */
var Q=[{q:'How long should the video be?',o:['About 1 minute','2 to 3 minutes','Up to 5 minutes']},
 {q:'Does a funder set rules for the video?',h:'For example a length limit, or things that the video must show.',o:['No funder rules','Yes, and I will add the document to the folder','Yes, and I will type them here'],t:'Yes, and I will type them here'},
 {q:'What is the most important thing to show on the platform?',h:'One or two sentences are enough.',open:true},
 {q:'When do you need the video?',o:['This week','In two weeks','This month','No deadline']}],qi=-1;
function gaps(){$('#found').hidden=qi>=0;$('#qcard').hidden=qi<0||qi>=Q.length;$('#qdone').hidden=qi<Q.length;if(qi>=0&&qi<Q.length)drawQ();if(qi>=Q.length&&P.onGapsDone)P.onGapsDone()}
function drawQ(){
  var q=Q[qi],c=$('#qcard'),box=el('div','sv-choices'),other,next;c.textContent='';
  c.appendChild(el('p','sv-eyebrow','Question '+(qi+1)+' of '+Q.length));c.appendChild(el('h2','sv-h2',q.q));if(q.h)c.appendChild(el('p','sv-fine',q.h));
  function pick(v){S.ans[qi]=v;next.disabled=!v}
  if(q.open){other=el('textarea','sv-input');other.rows=3;other.id='q-text';other.setAttribute('aria-label',q.q);other.placeholder='Type your answer';other.value=S.ans[qi]||'';other.oninput=function(){pick(other.value.trim())};box.appendChild(other)}
  else{
    other=el('input','sv-input');other.type='text';other.id='q-other';other.setAttribute('aria-label','Your own answer');other.placeholder='Type your answer';other.hidden=true;other.oninput=function(){pick(other.value.trim())};
    q.o.concat(['Other']).forEach(function(o){var b=btn('sv-choice',o,function(){
      $$('.sv-choice',box).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      if(o==='Other'||o===q.t){other.hidden=false;other.focus();pick(other.value.trim())}else{other.hidden=true;pick(o)}});
      b.setAttribute('aria-pressed',S.ans[qi]===o?'true':'false');box.appendChild(b)});
    box.appendChild(other);
  }
  c.appendChild(box);
  var act=el('div','sv-actions');act.appendChild(btn('sv-btn','Back',function(){qi--;gaps()}));
  next=btn('sv-btn sv-btn--primary',qi===Q.length-1?'Finish':'Next',function(){qi++;gaps()});next.disabled=!S.ans[qi];act.appendChild(next);c.appendChild(act);
}
$('#found-ok').onclick=function(){qi=0;gaps()};
$('#q-again').onclick=function(){qi=0;gaps()};
$('#found').addEventListener('click',function(e){var b=e.target.closest('[data-chg]');if(!b)return;var s=el('select','sv-input');s.setAttribute('aria-label','Change the answer');b.dataset.chg.split('|').forEach(function(o){s.appendChild(el('option','',o))});b.parentNode.replaceChild(s,b.previousElementSibling);b.remove()});
/* for live mode (js/live.js): the questions can be replaced, and the answers are handed over when the last one is given */
P.gapsData={Q:Q,start:function(){qi=0;gaps()},reset:function(){qi=-1;gaps()}};

/* option cards */
$$('#lookopts .sv-option').forEach(function(b){b.onclick=function(){$$('#lookopts .sv-option').forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')});$('#ref-note').hidden=b.dataset.look!=='ref';$('#bf-type').textContent='Platform walkthrough · '+(b.dataset.look==='ref'?'your own reference video':$('strong',b).textContent)}});
$$('#mood .sv-option').forEach(function(b){b.onclick=function(){$$('#mood .sv-option').forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false')});var d=b.dataset.dir;$('#mix-box').hidden=d!=='mix';
  if(d!=='mix')$$('.sv-frame.live').forEach(function(f){f.className='sv-frame live '+d})}});

/* confirm or ask for a change */
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-ok],[data-chg2],[data-send]');if(!b)return;var bx=b.closest('.bx');
  if(b.hasAttribute('data-ok')){bx.textContent='';bx.appendChild(el('span','sv-tag sv-tag--done','Confirmed'))}
  else if(b.hasAttribute('data-chg2')){bx.textContent='';var t=el('textarea','sv-input');t.rows=2;t.placeholder='What should change?';t.setAttribute('aria-label','What should change?');
    var s=el('button','sv-btn sv-btn--sm','Send to Claude');s.type='button';s.setAttribute('data-send','');bx.appendChild(t);bx.appendChild(s);t.focus()}
  else{bx.textContent='';bx.appendChild(el('span','sv-tag sv-tag--default','Change sent to Claude'))}
});

/* voice */
function voice(){$('#ai-box').hidden=!$('#voice-ai').checked;$('#el-btn').hidden=S.el;$('#voices').hidden=!S.el}
$$('input[name=voice]').forEach(function(r){r.onchange=voice});
$('#el-btn').onclick=function(){S.el=true;conn();voice()};
$$('#voices [data-play]').forEach(function(b){b.onclick=function(){b.textContent='Playing';setTimeout(function(){b.textContent='Play sample'},quick?0:1200)}});

/* build */
enter.build=function(){if(S.built)return;S.built=true;$('#build-go').disabled=true;run($('#build-list'),function(){$('#build-go').disabled=false},900)};
$('#build-again').onclick=function(){S.built=false;enter.build()};

/* ask Claude drawer, for the guided steps */
$('#ask').onclick=function(){var d=$('#drawer');d.hidden=!d.hidden;if(!d.hidden&&!$('#dmsgs').children.length)say('c','Ask me about this step. In this prototype I give one sample answer.',$('#dmsgs'))};
$('#dclose').onclick=function(){$('#drawer').hidden=true};
$('#dform').onsubmit=function(e){e.preventDefault();var i=$('#d-input'),v=i.value.trim();if(!v)return;i.value='';say('u',v,$('#dmsgs'));say('c','This is a prototype, so I cannot answer yet. In the real app, Claude Code answers here.',$('#dmsgs'))};

P.conn=conn;P.chk=chk;P.gaps=gaps;P.voice=voice;
})(window.Servid);
