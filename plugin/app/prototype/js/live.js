/* Servid app: live mode. This file does nothing when the page is opened as a file or from a plain web server:
   the app then stays the scripted prototype with sample data.
   When the Servid plugin serves the page, it puts a token in it. Then these steps are real:
   Connect (is Claude Code listening?), Home (your project folders), Folder (make a project folder),
   Check (count the files) and Gaps (Claude reads your documents). The steps after Gaps still use sample data. */
(function(P){
var T=window.SERVID_TOKEN;if(!T)return;
var $=P.$,$$=P.$$,el=P.el,btn=P.btn,S=P.S,enter=P.enter,go=P.go,Q=P.gapsData.Q;
var cur=null,QS=[],sample=false,timer=null;
var STEP={folder:'check the folder',check:'check the folder',gaps:'fill the gaps',look:'choose the look'},VIEW={folder:'check',check:'check',gaps:'gaps',look:'look'};

function api(path,body){
  return fetch(path,{method:body?'POST':'GET',headers:{'x-servid-token':T,'content-type':'application/json'},body:body?JSON.stringify(body):undefined})
    .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Servid met a problem ('+r.status+').');return j})});
}
function tag(e,text,kind){e.textContent=text;e.className='sv-tag'+(kind?' sv-tag--'+kind:'')}
function open(id){return api('/api/open',{id:id}).catch(function(e){alertLine(e.message)})}
function alertLine(t){var n=$('#live-note');if(n){n.textContent=t;n.hidden=!t}}

/* header and Connect: the real state of Claude Code, asked every 2 seconds */
tag($$('.sv-top>.sv-tag').pop(),'Live: check and gaps');
$('#connect .sv-lead').textContent='Servid runs on your computer and works through your own Claude Code. You never type a password or a key in this app. The folder check and the gap questions are real. The steps after them still use sample data.';
$('#cc-off .sv-h2').textContent='Claude Code does not listen';
$('#cc-off .sv-fine').textContent='Servid is open, but Claude does not wait for requests.';
$('#cc-off .todo').innerHTML='<li><b>Type <code>/servid:app</code></b> in Claude Code. Then check again.</li>';
$('#drive-btn').parentNode.children[1].textContent='Not built yet. Put your files in the project folder by hand.';
function state(){
  return api('/api/state').then(function(s){
    QS=s.questions;S.cc=s.claude!=='away';S.drive=true;P.conn();
    if(!S.cc){var p=$('#ccpill');p.textContent='Claude Code: not listening'}
    $('#drive-btn').hidden=true;tag($('#drive-tag'),'Later');$('#drive-tag').hidden=false;
    if(P.cur()==='home')home(s.projects);
    return s;
  },function(){S.cc=false;P.conn();$('#cc-off .sv-h2').textContent='Claude Code is closed';$('#cc-off .sv-fine').textContent='Start Claude Code and type /servid:app. It opens Servid again.'});
}
$('#cc-check').onclick=state;
setInterval(state,2000);state();

/* Home: the project folders on this computer */
function home(list){
  var ul=$('.vids');ul.textContent='';
  list.forEach(function(p){var li=el('li','sv-card'),d=el('div');d.appendChild(el('h2','sv-h2',p.name));d.appendChild(el('p','sv-fine',STEP[p.step]?'Phase 1 · Brief · next: '+STEP[p.step]:'Step: '+p.step+'. The app cannot show this step yet: go on by chat with /servid:start.'));li.appendChild(d);
    li.appendChild(btn('sv-btn','Continue',function(){cur=p.id;$('#pname').textContent=p.name;go(VIEW[p.step]||'gaps')}));ul.appendChild(li)});
  if(!list.length)ul.appendChild(el('li','sv-fine','No video yet. Start with New video.'));
}
enter.home=function(){state()};

/* Folder: make a real project folder. The copy from Drive is not built yet. */
$('#link .sv-h1').textContent='Name the video and make its folder';
$('#link .sv-lead').textContent='Servid makes a project folder on this computer. Put your documents and screenshots in it. The copy from Google Drive comes in a later version.';
$('#f-link').parentNode.hidden=true;
$('#copy-btn').textContent='Make the project folder';
$('#use-sample').textContent='Use the sample files';
var note=el('p','sv-fine');note.id='live-note';note.hidden=true;$('#copy-btn').parentNode.before(note);
$('#copy-done .sv-actions').appendChild(btn('sv-btn','Open the folder',function(){open(cur)}));
enter.link=function(){cur=null;sample=false;$('#f-name').value='';$('#copy-btn').disabled=false;$('#copy-done').hidden=true;$('#copy-list').hidden=true;alertLine('')};
$('#use-sample').onclick=function(){sample=true;if(!$('#f-name').value.trim()){$('#f-name').value='Sample video';$('#pname').textContent='Sample video'}alertLine('The folder gets a sample concept note and three sample screenshots. Their content is made up.')};
$('#copy-btn').onclick=function(){var b=this,n=$('#f-name');if(!n.value.trim()){alertLine('Give the video a name first.');n.focus();return}
  b.disabled=true;api('/api/project',{name:n.value,sample:sample}).then(function(p){cur=p.id;alertLine('');$('#copy-done p').innerHTML='Project folder: <code></code>';$('#copy-done code').textContent=p.path;$('#copy-done').hidden=false},
    function(e){b.disabled=false;alertLine(e.message)})};

/* Check: Servid counts the files in the project folder */
function row(li,text,t){li.children[1].textContent=text;tag(li.children[2],t[0],t[1])}
function drawCheck(){
  if(!cur){go('home');return}
  api('/api/project?id='+cur).then(function(p){
    var c=p.check,li=$$('#check .sv-rows li'),shots=c.screenshots>=3||c.prototype>0,miss=[];
    row(li[0],c.documents.length?c.documents.join(', ')+' in 01_Documents':'No document in 01_Documents',c.documents.length?['Found','done']:['Add a document','flag']);
    row(li[1],c.screenshots+' of 3 screenshots in 02_Assets/screenshots'+(c.prototype?', and a prototype page':''),shots?['Found','done']:['Add '+(3-c.screenshots)+' more','flag']);
    row(li[2],c.logos?c.logos+' files':'Not in the folder',c.logos?['Found','done']:['SERVIR logos','default']);
    row(li[3],'Claude looks for them in your documents',['Next step','default']);
    row(li[4],c.references?c.references+' files':'Not in the folder',c.references?['Found','done']:['You choose a look','default']);
    row(li[5],c.brand?c.brand+' files':'Not in the folder',c.brand?['Found','done']:['SERVIR Design System','default']);
    if(!c.documents.length)miss.push('Add a concept note or another document to 01_Documents.');
    if(!shots)miss.push('Add '+(3-c.screenshots)+' or more screenshots to 02_Assets/screenshots, or a prototype page to 02_Assets/prototype.');
    $('#check-wait .sv-h2').textContent='The check waits for your files';$('#check-wait p').textContent=miss.join(' ')+' Then check again.';
    $('#check-ok p').textContent='Claude reads your documents in the next step.';
    $('#pull-list').hidden=true;$('#check-wait').hidden=c.ok;$('#check-ok').hidden=!c.ok;$('#check-go').disabled=!c.ok;$('#recheck').disabled=false;
  },function(e){$('#check-wait p').textContent=e.message});
}
$('#recheck').parentNode.appendChild(btn('sv-btn','Open the folder',function(){open(cur)}));
$('#recheck').onclick=drawCheck;
enter.check=drawCheck;

/* Gaps: Claude reads the documents. Each answer that Claude found shows its file. Then the questions that are left. */
var card=$('#found'),rows=$('#found .found'),say=el('p','sv-fine'),again=btn('sv-btn','Try again',read);
card.insertBefore(say,rows);$('#found-ok').parentNode.appendChild(again);
function show(title,text,list,ok,retry){$('#found .sv-h2').textContent=title;say.textContent=text;say.hidden=!text;rows.hidden=!list;$('#found-ok').hidden=!ok;again.hidden=!retry}
function read(){
  show('Claude reads your documents','About 30 seconds.',false,false,false);
  api('/api/read-documents',{id:cur}).then(watch,function(e){show('Claude did not read your documents',e.message,false,false,true)});
}
function watch(){
  clearInterval(timer);
  timer=setInterval(function(){
    if(P.cur()!=='gaps'){clearInterval(timer);return}
    api('/api/project?id='+cur).then(function(p){var st=p.state.intake.status,last=p.reports[p.reports.length-1];
      if(st==='reading'){show('Claude reads your documents',last?last.text:'About 30 seconds.',false,false,false);return}
      clearInterval(timer);
      if(st==='done')found(p);else show('Claude did not read your documents',p.state.intake.note||'Claude Code stopped before it answered.',false,false,true);
    },function(){});
  },1000);
}
function found(p){
  var a=p.state.answers,n=0;rows.textContent='';Q.length=0;S.ans.length=0;
  QS.forEach(function(q){var x=a[q.key];
    if(x&&x.from==='document'){n++;var li=el('li');li.dataset.key=q.key;li.appendChild(el('span','',q.label));li.appendChild(el('b','',x.value));
      var c=btn('sv-link','Change');c.onclick=null;c.dataset.chg=[x.value].concat((q.o||[]).filter(function(o){return o!==x.value})).join('|');li.appendChild(c);
      li.appendChild(el('span','sv-fine','From '+x.source.split('/').pop()+(x.checked?'':' (quote not checked)')));rows.appendChild(li)}
    else{var sug=x&&x.from==='suggested';Q.push({key:q.key,q:q.q,h:(q.h||'')+(sug?(q.h?' ':'')+'Claude suggests: '+x.value:''),o:q.o,t:q.t,open:q.open});S.ans.push(x&&!sug?x.value:undefined)}});
  $('#found-ok').textContent=n?'These are right':'Answer the questions';
  show(n?'Claude found these in your documents':'Claude found no answers in your documents',n?'Each answer shows the file it comes from. Change one if it is wrong.':'Answer the questions yourself.',n>0,true,false);
  P.gapsData.reset();
}
enter.gaps=function(){
  if(!cur){go('home');return}
  api('/api/project?id='+cur).then(function(p){var st=p.state.intake.status;if(st==='done')found(p);else if(st==='reading'){show('Claude reads your documents','About 30 seconds.',false,false,false);P.gapsData.reset();watch()}else{P.gapsData.reset();read()}},
    function(e){show('Servid cannot open this project',e.message,false,false,false)});
};
P.onGapsDone=function(){
  if(!cur)return;var answers={};
  $$('#found .found li').forEach(function(li){var s=$('select',li);answers[li.dataset.key]=s?s.value:$('b',li).textContent});
  Q.forEach(function(q,i){if(S.ans[i])answers[q.key]=S.ans[i]});
  api('/api/answers',{id:cur,answers:answers}).then(function(){$('#qdone p').textContent='Saved in 04_Working/intake-log.md in your project folder. The steps after this one still use sample data.'},
    function(e){$('#qdone p').textContent='Servid could not save your answers: '+e.message});
};
})(window.Servid);
