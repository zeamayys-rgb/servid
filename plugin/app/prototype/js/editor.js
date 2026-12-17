/* Servid prototype: the review editor. Timeline, preview, chat, comments, history, versions and the final approval. */
(function(P){
var $=P.$,$$=P.$$,el=P.el,btn=P.btn,S=P.S,quick=P.quick,enter=P.enter,tm=P.tm,tf=P.tf,cur=P.cur,go=P.go,say=P.say;

/* editor */
var D=174,SC=[['1.1','Hook',0,18,'It rains in Accra. For most people, it is a normal wet afternoon.'],['1.2','Problem',18,17,'In Accra, a flood can build within hours.'],['2.1','Forecast',35,35,'The triage tool joins the forecast with maps that show who is exposed.'],['2.2','Brief',70,40,'The brief lists the places to check first.'],['2.3','Official',110,30,'The official decides. The tool does not.'],['3.1','Impact',140,34,'With an early brief, the trader can move her goods in time.']];
var C=[];SC.forEach(function(s){C.push({k:'scene',n:s[0]+' '+s[1],s:s[2],d:s[3]},{k:'voice',n:'Voice '+s[0],s:s[2]+1,d:s[3]-2})});
C.push({k:'cap',n:'Captions',s:0,d:D},{k:'music',n:'Rain',s:0,d:35},{k:'music',n:'Music',s:35,d:139},{k:'sfx',n:'Low tone',s:18,d:6},{k:'sfx',n:'Click',s:40,d:2},{k:'sfx',n:'Click',s:52,d:2},{k:'sfx',n:'Tick',s:76,d:2},{k:'sfx',n:'Tick',s:88,d:2},{k:'sfx',n:'Confirm',s:128,d:3},{k:'sfx',n:'Logo sound',s:168,d:5});
var TR=[['scene','Scenes'],['cap','Captions'],['voice','Voice'],['music','Music'],['sfx','Sound']];
var CM=[{t:42,on:'2.1 Forecast',x:'Make the map larger.',st:''}],H=[['Claude','Built 6 scenes from the storyline',0],['Claude','Rendered version 1',0]];
function scAt(t){for(var i=SC.length-1;i>=0;i--)if(t>=SC[i][2])return i;return 0}
function log(who,x,t){H.push([who,x,t]);drawSide()}
function drawTL(){
  var lanes=$('#lanes');lanes.textContent='';
  var r=el('div','trk ruler'),rl=el('div','lane');r.appendChild(el('span','tl-l','Time'));
  for(var t=0;t<D;t+=30){var sp=el('span','',tm(t));sp.style.left=(t/D*100)+'%';rl.appendChild(sp)}r.appendChild(rl);lanes.appendChild(r);
  TR.forEach(function(tr){var row=el('div','trk'),lane=el('div','lane');row.appendChild(el('span','tl-l',tr[1]));
    C.forEach(function(c,i){if(c.k!==tr[0])return;var b=btn('clip k-'+c.k+(i===S.sel?' on':''),c.n,function(e){e.stopPropagation();S.sel=i;S.t=c.s;drawTL();drawEd()});
      b.style.left=(c.s/D*100)+'%';b.style.width=(c.d/D*100)+'%';b.title=c.n+', starts '+tm(c.s);lane.appendChild(b)});
    row.appendChild(lane);lanes.appendChild(row)});
  var ov=el('div','ov'),ph=el('i','phd');ph.style.left=(S.t/D*100)+'%';ov.appendChild(ph);
  CM.forEach(function(c){var m=el('i','cm');m.style.left=(c.t/D*100)+'%';ov.appendChild(m)});lanes.appendChild(ov);
}
function drawEd(){
  var i=scAt(S.t),s=SC[i],c=C[S.sel];
  $('#tnow').textContent=tm(S.t)+' / '+tm(D);$('#f-hl').textContent=s[0]+' '+s[1];$('#f-cap').textContent=s[4];
  var p=$('.phd');if(p)p.style.left=(S.t/D*100)+'%';
  $$('#sl-list li').forEach(function(li,k){li.classList.toggle('on',k===i)});
  var fixed=c&&(c.k==='scene'||c.k==='cap');
  $('#sel-t').textContent=c?c.n+' · starts '+tf(c.s)+' · '+c.d+' s long':'Click a clip to select it. Click the timeline to move the playhead.';
  $('#nudge').hidden=!c||fixed;$('#fixed').hidden=!fixed;
  $('#cm-at').textContent='At '+tm(S.t)+' · on '+(c?c.n:s[0]+' '+s[1]);
}
function drawSide(){
  var cl=$('#cm-list');cl.textContent='';
  CM.forEach(function(c){var li=el('li');li.appendChild(el('b','',tm(c.t)));li.appendChild(el('span','',c.x));li.appendChild(el('em','',c.on));
    if(c.st)li.appendChild(el('span','sv-tag sv-tag--'+(c.st==='Resolved'?'done':'default'),c.st));
    else li.appendChild(btn('sv-btn sv-btn--sm','Send to Claude',function(e){e.stopPropagation();c.st='Sent to Claude';tab('tab','chat');drawSide();ask('At '+tm(c.t)+', on '+c.on+': '+c.x)}));
    li.onclick=function(){S.t=c.t;drawEd()};cl.appendChild(li)});
  var hl=$('#hs-list');hl.textContent='';
  H.slice().reverse().forEach(function(h){var li=el('li');li.appendChild(el('b','',h[0]));li.appendChild(el('span','',h[1]));li.appendChild(el('em','','at '+tm(h[2])));li.onclick=function(){S.t=h[2];drawEd()};hl.appendChild(li)});
  drawTL();
}
function tab(kind,n){var attr=kind==='tab'?'tab':'vtab',pane=kind==='tab'?'pane':'vpane';
  $$('[data-'+attr+']').forEach(function(b){b.setAttribute('aria-selected',b.dataset[attr]===n?'true':'false')});
  $$('[data-'+pane+']').forEach(function(p){p.hidden=p.dataset[pane]!==n})}
$$('[data-tab]').forEach(function(b){b.onclick=function(){tab('tab',b.dataset.tab)}});
$$('[data-vtab]').forEach(function(b){b.onclick=function(){tab('vtab',b.dataset.vtab)}});
function done(note){S.ver++;var v=$('#ver'),o=el('option','','Version '+S.ver);v.appendChild(o);v.value=o.value;
  CM.forEach(function(c){if(c.st==='Sent to Claude')c.st='Resolved'});say('c','Done. This is in version '+S.ver+'.');log('Claude',note,S.t)}
function ask(v){
  say('u',v);var short=v.length>64?v.slice(0,61)+'...':v;
  if(/\b(say|says|said|narrat\w*|word\w*|script|sentence|voice-?over)\b/i.test(v)){
    S.pend++;$('#final').disabled=true;say('c','This changes the narration. Approve the storyline change first. Then I apply it.');
    var card=el('div','m gatecard');card.appendChild(el('b','','Storyline change'));card.appendChild(el('span','',short));
    card.appendChild(btn('sv-btn sv-btn--approve sv-btn--sm','Approve storyline change',function(){card.remove();S.pend--;$('#final').disabled=S.pend>0;log('You','Approved a storyline change',S.t);done('Changed the narration and timed the scene again')}));
    $('#msgs').appendChild(card);$('#msgs').scrollTop=1e6;
  }else setTimeout(function(){done('Applied: '+short)},quick?0:500);
}
$('#chatform').onsubmit=function(e){e.preventDefault();var i=$('#chat-input'),v=i.value.trim();if(!v)return;i.value='';ask(v)};
$('#cmform').onsubmit=function(e){e.preventDefault();var i=$('#cm-input'),v=i.value.trim();if(!v)return;i.value='';var c=C[S.sel],s=SC[scAt(S.t)];
  CM.push({t:S.t,on:c?c.n:s[0]+' '+s[1],x:v,st:''});log('You','Commented: '+v,S.t)};
$('#tool-c').onclick=function(){tab('tab','comments');$('#cm-input').focus()};
$$('#nudge button').forEach(function(b){b.onclick=function(){var c=C[S.sel],d=+b.dataset.d,o=c.s;c.s=Math.max(0,Math.min(D-c.d,c.s+d));if(c.s===o)return;S.t=c.s;
  log('You','Moved "'+c.n+'" '+(d>0?'later':'earlier')+': '+tf(o)+' to '+tf(c.s),c.s);drawEd()}});
$('#lanes').onclick=function(e){var r=$('.ov').getBoundingClientRect();if(e.clientX<r.left)return;S.t=Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*D);S.sel=-1;drawTL();drawEd()};
$('#play').onclick=function(){var b=this;if(S.play){clearInterval(S.play);S.play=null;b.textContent='Play';return}
  b.textContent='Pause';if(S.t>=D)S.t=0;S.play=setInterval(function(){S.t=Math.min(D,S.t+1);drawEd();if(S.t>=D){clearInterval(S.play);S.play=null;b.textContent='Play'}},250)};
$('#final').onclick=function(){S.appr.final=true;log('You','Approved the final video',S.t);go('delivered')};
function fit(){var s=$('.stage'),f=$('.stage .sv-frame');if(!s||!s.clientWidth)return;var wide=innerWidth>=980;f.style.width=Math.max(200,Math.min(s.clientWidth-24,wide?(s.clientHeight-24)*16/9:9999))+'px'}
enter.editor=function(){drawTL();drawEd();fit()};
addEventListener('resize',function(){if(cur()==='editor')fit()});
SC.forEach(function(s,k){var li=el('li');li.appendChild(el('b','',s[0]));li.appendChild(el('span','',s[4]));li.appendChild(el('em','',s[1]+' · starts '+tm(s[2])));li.onclick=function(){S.t=s[2];drawEd()};$('#sl-list').appendChild(li)});
say('c','This is the first cut. Tell me what to change, or add comments on the timeline. I apply picture, sound and timing changes at once. A change to the narration needs your approval first.');

P.drawSide=drawSide;P.drawEd=drawEd;
})(window.Servid);
