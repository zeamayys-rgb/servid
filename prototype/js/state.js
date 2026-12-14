/* Servid prototype: routing and state. Load this file first. The other files reach it through window.Servid. */
(function(){
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(c,x,f){var b=el('button',c,x);b.type='button';b.onclick=f;return b}
var order=['connect','home','link','check','gaps','look','brief','idea','mood','outline','voice','storyline','build','checks','editor','delivered'];
var gates=['brief','outline','storyline','final'];
var S={cc:false,drive:false,el:false,ok:false,appr:{},far:0,ver:1,t:42,sel:-1,pend:0,ans:[],built:false,play:null};
var quick=matchMedia('(prefers-reduced-motion:reduce)').matches,enter={};
function tm(s){s=Math.max(0,s);return Math.floor(s/60)+':'+('0'+Math.floor(s%60)).slice(-2)}
function tf(s){return tm(s)+'.'+Math.round(s*10)%10}
function cur(){var v=$('.view:not([hidden])');return v?v.id:'connect'}

/* navigation */
function show(id){
  var i=order.indexOf(id);if(i<0){i=0;id='connect'}
  S.far=Math.max(S.far,i);
  if(S.play){clearInterval(S.play);S.play=null;$('#play').textContent='Play'}
  $$('.view').forEach(function(v){v.hidden=v.id!==id});
  var proj=i>1;
  document.body.classList.toggle('ed',id==='editor');
  $('#track').hidden=!proj;$('#proj').hidden=!proj;$('#ask').hidden=!proj||id==='editor';
  $$('.sv-step').forEach(function(a){var k=order.indexOf(a.hash.slice(1));a.classList.toggle('sv-step--done',k<S.far&&k!==i);
    if(k===i){a.setAttribute('aria-current','step');if(a.scrollIntoView)a.scrollIntoView({block:'nearest',inline:'nearest'})}else a.removeAttribute('aria-current')});
  $('#drawer').hidden=true;
  if(enter[id])enter[id]();
  var w=$('#work');w.scrollTop=0;if(id!=='editor'&&w.getBoundingClientRect().top<0)w.scrollIntoView();
}
function go(id){if(location.hash==='#'+id)show(id);else location.hash=id}
addEventListener('hashchange',function(){show(location.hash.slice(1))});
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-go],[data-back]');if(!b||b.disabled)return;
  if(b.dataset.name)$('#pname').textContent=b.dataset.name;
  if(b.hasAttribute('data-go'))go(b.dataset.go);else go(order[Math.max(0,order.indexOf(cur())-1)]);
});

/* waiting lists */
function mark(li,t,c){var e=$('em',li);e.textContent=t;e.className='sv-tag'+(c?' sv-tag--'+c:'')}
function run(list,done,ms){var li=$$('li',list),n=0;li.forEach(function(x){mark(x,'Waiting','')});
  (function step(){if(n>=li.length){if(done)done();return}mark(li[n],'Working','default');setTimeout(function(){mark(li[n],'Done','done');n++;step()},quick?0:(ms||700))})()}

/* a chat message: for the editor chat and the Ask Claude drawer */
function say(w,x,box){var m=el('div','m '+w,x);box=box||$('#msgs');box.appendChild(m);box.scrollTop=1e6;return m}

/* shared with the other files */
var P=window.Servid={$:$,$$:$$,el:el,btn:btn,order:order,gates:gates,S:S,quick:quick,enter:enter,tm:tm,tf:tf,cur:cur,go:go,run:run,say:say};

/* start: runs after every file has loaded, in the same order as in the one-file prototype */
document.addEventListener('DOMContentLoaded',function(){P.conn();P.chk();P.gaps();P.voice();P.renderAppr();P.drawSide();P.drawEd();show(location.hash.slice(1))});
})();
