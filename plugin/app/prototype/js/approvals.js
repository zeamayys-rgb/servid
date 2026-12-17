/* Servid prototype: approvals and dialogs. The approval switches, the brief edit dialog, the route dialog and the saved-files dialog. */
(function(P){
var $=P.$,$$=P.$$,el=P.el,btn=P.btn,S=P.S,order=P.order,gates=P.gates,go=P.go;

/* approvals: a switch per approval; the brief can also be edited in a dialog */
var locked=['Video type','Language','Design'];
function setAppr(a,on){S.appr[a]=on;if(!on)gates.slice(gates.indexOf(a)+1).forEach(function(g){S.appr[g]=false});renderAppr()}
function renderAppr(){
  $$('.sv-approval').forEach(function(box){var a=box.dataset.a,on=!!S.appr[a];box.textContent='';
    var tg=btn('sv-switch','',function(){
      var later=gates.slice(gates.indexOf(a)+1).filter(function(g){return S.appr[g]});
      if(on&&later.length){if($('.sv-warn',box))return;var w=el('div','sv-warn');
        w.appendChild(el('span','','Turning this off also cancels these later approvals: '+later.join(', ')+'.'));
        w.appendChild(btn('sv-btn sv-btn--sm','Turn it off',function(){setAppr(a,false)}));w.appendChild(btn('sv-btn sv-btn--sm','Keep it on',renderAppr));box.appendChild(w)}
      else setAppr(a,!on)});
    tg.setAttribute('role','switch');tg.setAttribute('aria-checked',on?'true':'false');tg.setAttribute('aria-label',box.dataset.label);
    box.appendChild(tg);box.appendChild(el('b','',box.dataset.label));box.appendChild(el('span','sv-tag'+(on?' sv-tag--done':''),on?'On':'Off'));
    if(box.dataset.edit)box.appendChild(btn('sv-btn','Edit',function(){openEdit(box)}));
    var c=btn('sv-btn sv-btn--primary','Continue',function(){go(box.dataset.next)});c.disabled=!on;box.appendChild(c);
    box.appendChild(el('span','sv-fine','Approval '+(gates.indexOf(a)+1)+' of 4'));
  });
}
function openEdit(box){
  var dl=$(box.dataset.edit),body=$('#m-body'),dds=$$('dd',dl),m=$('#modal');body.textContent='';$('#m-title').textContent=box.dataset.title||'Edit';
  $$('dt',dl).forEach(function(dt,i){var lock=locked.indexOf(dt.textContent)>=0,v=dds[i].textContent,f=el(!lock&&v.length>50?'textarea':'input'),lab=el('label','',dt.textContent+(lock?' · set by Servid':''));
    if(f.tagName==='INPUT')f.type='text';else f.rows=2;f.className='sv-input';f.id='m-f'+i;f.value=v;f.disabled=lock;lab.htmlFor=f.id;var w=el('div','sv-field');w.appendChild(lab);w.appendChild(f);body.appendChild(w)});
  $('#m-note').textContent=S.appr[box.dataset.a]?'Saving a change turns this approval off.':'';
  m._box=box;m.showModal();
}
$('#mform').onsubmit=function(e){e.preventDefault();var m=$('#modal'),box=m._box,dds=$$('dd',$(box.dataset.edit)),ch=false;
  $$('#m-body input,#m-body textarea').forEach(function(f,i){var v=f.value.trim();if(!f.disabled&&v&&v!==dds[i].textContent){dds[i].textContent=v;ch=true}});
  m.close();if(ch&&S.appr[box.dataset.a])setAppr(box.dataset.a,false)};
$('#toroute').onclick=function(){$('#route').showModal()};$('#r-x').onclick=function(){$('#route').close()};$('#route').onclick=function(e){if(e.target===this)this.close()};
$('#m-x').onclick=$('#m-cancel').onclick=function(){$('#modal').close()};

/* saved files: Continue in Claude Code */
var SAVED=[['servid-state.json','Where you are, your choices and your approvals','link'],['intake-log.md','What Claude found in the folder, and your answers','gaps'],['brief.md','The brief','brief'],['idea-summary.md','The four idea boxes','idea'],['mood-board.md','The look and mood that you chose','mood'],['outline.md','The outline with times','outline'],['storyline.md','The storyline and the voice choice','storyline'],['scenes/ and audio/','The video project: scenes, voice, music, sound','build'],['review-log.md','Chat, comments and the history of changes','checks']];
$('#tocc').onclick=function(){var cur=order.indexOf(location.hash.slice(1)),ul=$('#c-rows'),a=$('.sv-step[aria-current]'),started=S.far>=order.indexOf('link');ul.textContent='';
  $('#c-lead').textContent=started?'Claude Code goes on from where you are now: '+(a&&cur>=order.indexOf('link')?a.firstChild.textContent:'your list of videos')+'.':'You have no video yet. After you start one, Servid saves each step here.';
  SAVED.forEach(function(f){var li=document.createElement('li'),ok=S.far>order.indexOf(f[2]);li.innerHTML='<b></b><span></span><em class="sv-tag'+(ok?' sv-tag--done':'')+'">'+(ok?'Saved':'Not yet')+'</em>';li.children[0].textContent=f[0];li.children[1].textContent=f[1];ul.appendChild(li)});
  $('#c-cmd').hidden=!started;$('#ccm').showModal()};
$('#c-x').onclick=function(){$('#ccm').close()};$('#ccm').onclick=function(e){if(e.target===this)this.close()};

P.renderAppr=renderAppr;
})(window.Servid);
