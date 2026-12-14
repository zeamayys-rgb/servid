/* Servid prototype: the walk. A behaviour check to run before and after a change to the prototype.

   It clicks through every step from Connect to Delivered, with the approvals, the brief edit
   dialog, the route dialog, the saved-files dialog and the editor. At each checkpoint it records
   what a person can see and do: the visible words, every control and its state, the state colours
   (blue, mint, amber), the open dialogs, the focus and the clip positions. It reads no class names,
   so a change of class names alone gives no difference.

   How to run it: open the prototype from a static server, with no # in the address. In the console:
     var s=document.createElement('script');s.src='walk.js';document.head.append(s)
     await servidWalk('before')            // saves the result in this browser under a label
   Change the code, load the page again, add the script again, then:
     await servidWalk('after','before')    // runs again and lists every difference
   The walk takes about 20 seconds. Play is checked by its button only: the play time is not exact. */
window.servidWalk=async function(label,against){
  var out=[],PAL={'rgb(217, 235, 211)':'mint','rgb(207, 226, 241)':'blue','rgb(227, 238, 246)':'blue-soft','rgb(255, 207, 133)':'amber','rgb(251, 230, 194)':'amber-soft','rgb(230, 222, 243)':'lilac'};
  function q(s,r){return (r||document).querySelector(s)}
  function qa(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function vis(e){return e.checkVisibility()}
  function txt(e){return e.textContent.replace(/\s+/g,' ').trim()}
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  async function until(f,what){for(var i=0;i<400;i++){if(f())return;await sleep(25)}throw new Error('Walk stopped after "'+(out.length?out[out.length-1].name:'start')+'": no '+what)}
  function byText(sel,t){var e=qa(sel).filter(function(x){return vis(x)&&txt(x)===t})[0];if(!e)throw new Error('Walk stopped: no visible "'+t+'" in '+sel);return e}
  function click(e){if(typeof e==='string'){var s=e;e=q(s);if(!e)throw new Error('Walk stopped: nothing matches '+s)}
    if(e.disabled)throw new Error('Walk stopped: "'+txt(e)+'" is disabled after "'+out[out.length-1].name+'"');e.click()}
  function type(e,v){if(typeof e==='string')e=q(e);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}
  function cur(){return qa('#work > section').filter(vis)[0].id}
  function view(id){return until(function(){return vis(q('#'+id))},'screen "'+id+'"')}
  function sw(){return q('#'+cur()+' [role=switch]')}
  function mid(){var l=q('#lanes'),r=l.lastElementChild.getBoundingClientRect();l.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+4}))}
  function snap(name){
    var words=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,a=document.activeElement;
    while((n=w.nextNode())){var p=n.parentElement;if(/^(SCRIPT|STYLE)$/.test(p.tagName)||!vis(p))continue;var t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)words.push(t)}
    var controls=qa('button,a[href],input,select,textarea').filter(vis).map(function(e){
      var s=e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+' "'+(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)?e.value:txt(e))+'"';
      if(e.disabled)s+=' disabled';if(e.checked)s+=' checked';if(e.tagName==='SELECT')s+=' options='+e.options.length;
      ['aria-pressed','aria-checked','aria-selected','aria-current'].forEach(function(k){if(e.hasAttribute(k))s+=' '+k+'='+e.getAttribute(k)});return s});
    var colours=[];qa('body *').filter(vis).forEach(function(e){var c=PAL[getComputedStyle(e).backgroundColor];if(c)colours.push(c+': '+(txt(e)||e.getAttribute('aria-label')||e.id||e.tagName).slice(0,40))});
    out.push({name:name,s:JSON.stringify({address:location.hash,screen:cur(),editorLayout:getComputedStyle(q('#work')).paddingTop==='0px',
      dialogs:qa('dialog[open]').map(function(d){return d.id}),focus:a&&a!==document.body?(a.id||a.tagName):'',
      hidden:qa('[id]').filter(function(e){return e.hidden}).map(function(e){return e.id}),
      previewColour:getComputedStyle(q('#f-hl').parentNode).backgroundColor,
      words:words,controls:controls,colours:colours,
      lanes:qa('#lanes [style]').map(function(e){return txt(e)+' @'+e.style.left+' +'+e.style.width})})});
  }
  function diff(a,b){var d=[];if(a.length!==b.length)d.push('The number of checkpoints differs: '+a.length+' and '+b.length);
    for(var i=0;i<Math.min(a.length,b.length);i++){if(a[i].s===b[i].s&&a[i].name===b[i].name)continue;var x=JSON.parse(a[i].s),y=JSON.parse(b[i].s),o={checkpoint:a[i].name};
      Object.keys(x).forEach(function(k){var u=x[k],v=y[k];if(JSON.stringify(u)===JSON.stringify(v))return;
        o[k]=Array.isArray(u)?{onlyBefore:u.filter(function(z){return v.indexOf(z)<0}).slice(0,8),onlyAfter:v.filter(function(z){return u.indexOf(z)<0}).slice(0,8),sameItemsOtherOrder:u.slice().sort().join()===v.slice().sort().join()}:{before:u,after:v}});
      d.push(o)}return d}

  if(location.hash.length>1)throw new Error('Start from a fresh load with no # in the address.');

  /* Connect, with the two header dialogs */
  await view('connect');snap('connect: not connected');
  click('#toroute');snap('route dialog open');click('#r-x');snap('route dialog closed');
  click('#tocc');snap('saved-files dialog, no video yet');click('#c-x');
  click('#cc-check');snap('connect: checking');
  await until(function(){return vis(q('#cc-on'))},'connections card');snap('connect: Claude Code connected');
  click('#drive-btn');snap('connect: Drive connected');
  click('#cc-go');await view('home');snap('home');

  /* Folder */
  click(byText('button','New video'));await view('link');snap('folder: empty');
  click('#copy-btn');snap('folder: hint for the missing link');
  type('#f-name','Test video');snap('folder: name typed');
  click('#use-sample');snap('folder: sample used');
  click('#copy-btn');snap('folder: copy started');
  await until(function(){return vis(q('#copy-done'))},'end of the copy');snap('folder: copy done');
  click('#ask');snap('ask Claude drawer open');
  type('#d-input','What is this step?');q('#dform').requestSubmit();snap('ask Claude drawer: sample answer');
  click('#dclose');snap('ask Claude drawer closed');

  /* Check */
  click(byText('button','Check the folder'));await view('check');snap('check: waits for the screens');
  click('#recheck');snap('check: second check started');
  await until(function(){return vis(q('#check-ok'))},'end of the second check');snap('check: passed');
  click('#check-go');await view('gaps');snap('gaps: found answers');

  /* Gaps */
  click(qa('#found [data-chg]')[1]);q('#found select').value='Funders';snap('gaps: change a found answer');
  click('#found-ok');snap('gaps: question 1');
  click(byText('#qcard button','2 to 3 minutes'));snap('gaps: question 1 answered');
  click(byText('#qcard button','Next'));snap('gaps: question 2');
  click(byText('#qcard button','Yes, and I will type them here'));snap('gaps: question 2, type the rules');
  type('#q-other','At most 3 minutes');snap('gaps: question 2 answered');
  click(byText('#qcard button','Next'));snap('gaps: question 3');
  type('#q-text','How a forecast becomes a brief');snap('gaps: question 3 answered');
  click(byText('#qcard button','Back'));snap('gaps: back to question 2');
  click(byText('#qcard button','Next'));click(byText('#qcard button','Next'));snap('gaps: question 4');
  click(byText('#qcard button','Other'));type('#q-other','By March');snap('gaps: question 4, other');
  click(byText('#qcard button','Finish'));snap('gaps: all answered');
  click('#q-again');snap('gaps: change my answers');
  click(byText('#qcard button','Next'));click(byText('#qcard button','Next'));click(byText('#qcard button','Next'));click(byText('#qcard button','Finish'));
  click(byText('#qdone button','Continue'));await view('look');snap('look: story first');

  /* Look */
  click('[data-look=tour]');snap('look: guided tour');
  click('[data-look=ref]');snap('look: own reference video');
  click('[data-look=quick]');snap('look: quick highlights');
  click(byText('#look button','Continue'));await view('brief');snap('brief: approval off');

  /* Brief: approval 1 and the edit dialog */
  click(sw());snap('brief: approval on');
  click(byText('#brief button','Edit'));snap('brief: edit dialog');
  type(qa('#m-body input,#m-body textarea')[4],'About 2 minutes');q('#mform').requestSubmit();snap('brief: saved, approval off');
  click(byText('#brief button','Edit'));click('#m-cancel');snap('brief: edit cancelled');
  click(sw());click(byText('#brief button','Continue'));await view('idea');snap('idea');

  /* Idea, mood, outline (approval 2), voice, storyline (approval 3) */
  click(qa('#idea [data-ok]')[0]);click(qa('#idea [data-chg2]')[0]);snap('idea: one box confirmed, one change open');
  type(q('#idea textarea'),'Say 2015 only once');click('#idea [data-send]');snap('idea: change sent');
  click(byText('#idea button','Continue'));await view('mood');snap('mood: direction A');
  click('[data-dir=b]');snap('mood: direction B');
  click('[data-dir=mix]');snap('mood: mix');
  type('#mix-text','Dark look, simple cuts');click('[data-dir=a]');snap('mood: back to A');
  click('[data-dir=b]');
  click(byText('#mood button','Continue'));await view('outline');snap('outline');
  click('#outline [data-chg2]');type(q('#outline textarea'),'Shorter part 2');click('#outline [data-send]');
  click(sw());snap('outline: change sent, approval on');
  click(byText('#outline button','Continue'));await view('voice');snap('voice: AI voice');
  click('#voice-own');snap('voice: own voice');
  click('#voice-ai');click('#el-btn');snap('voice: ElevenLabs connected');
  var pl=qa('#voices [data-play]')[1];click(pl);snap('voice: sample plays');
  await until(function(){return txt(pl)==='Play sample'},'end of the sample');click('#v2');snap('voice: voice 2 chosen');
  click(byText('#voice button','Continue'));await view('storyline');snap('storyline');
  click(qa('#storyline [data-chg2]')[0]);type(q('#storyline textarea'),'Name the market');click('#storyline [data-send]');
  click(sw());snap('storyline: row flagged, approval on');

  /* Turning an early approval off cancels the later ones */
  click('a[href="#brief"]');await view('brief');snap('brief again: three approvals on');
  click(sw());snap('brief: warning about later approvals');
  click(sw());snap('brief: the warning shows once');
  click(byText('#brief button','Keep it on'));snap('brief: kept on');
  click(sw());click(byText('#brief button','Turn it off'));snap('brief: turned off');
  click('a[href="#storyline"]');await view('storyline');snap('storyline: approval cancelled');
  click(byText('#storyline button','Back'));await view('voice');snap('back from storyline to voice');
  click('a[href="#brief"]');await view('brief');click(sw());
  click('a[href="#outline"]');await view('outline');click(sw());
  click('a[href="#storyline"]');await view('storyline');click(sw());snap('storyline: approvals on again');
  click(byText('#storyline button','Continue'));await view('build');

  /* Build and checks */
  await until(function(){return !q('#build-go').disabled},'end of the build');snap('build: done');
  click('#build-again');snap('build: run again');
  await until(function(){return !q('#build-go').disabled},'end of the second build');
  click('#build-go');await view('checks');snap('checks');
  click(byText('#checks button','Back'));await view('build');snap('build: back, no new run');
  click('#build-go');await view('checks');
  click(byText('#checks button','Open the first cut'));await view('editor');snap('editor: first cut');

  /* Editor: clips, playhead, comments, history, chat, the storyline-change card, versions, approval 4 */
  click(byText('#lanes button','Voice 2.1'));snap('editor: voice clip selected');
  click('#nudge [data-d="0.5"]');snap('editor: clip moved later');
  click('#nudge [data-d="-0.5"]');snap('editor: clip moved back');
  click(byText('#lanes button','2.2 Brief'));snap('editor: scene clip selected');
  mid();snap('editor: playhead in the middle');
  click('[data-tab=comments]');snap('editor: comments tab');
  click('#tool-c');type('#cm-input','Show the legend longer');q('#cmform').requestSubmit();snap('editor: comment added');
  click(byText('#cm-list button','Send to Claude'));snap('editor: comment sent to Claude');
  await until(function(){return q('#ver').options.length===2},'version 2');snap('editor: version 2');
  click('[data-tab=history]');snap('editor: history tab');
  click(q('#hs-list li'));snap('editor: history item opens its time');
  click('[data-vtab=story]');snap('editor: storyline tab');
  click(qa('#sl-list li')[5]);snap('editor: storyline row 3.1');
  click('[data-vtab=video]');click('[data-tab=chat]');
  type('#chat-input','Make the map larger');q('#chatform').requestSubmit();
  await until(function(){return q('#ver').options.length===3},'version 3');snap('editor: picture change applied');
  type('#chat-input','Change what the voice says in scene 1');q('#chatform').requestSubmit();snap('editor: storyline change waits for approval');
  click(byText('#msgs button','Approve storyline change'));snap('editor: storyline change approved');
  click('#play');snap('editor: playing');
  var t0=txt(q('#tnow'));await until(function(){return txt(q('#tnow'))!==t0},'move of the playhead');
  click('#play');mid();snap('editor: paused');
  click('#tocc');snap('saved-files dialog in the editor');
  q('#ccm').click();snap('saved-files dialog closed by a click outside');
  click('#toroute');q('#route').click();snap('route dialog closed by a click outside');
  click('#final');await view('delivered');snap('delivered');

  /* Home again, and an unknown address */
  click(byText('#delivered button','Back to your videos'));await view('home');
  click(qa('#home [data-go]')[2]);await view('outline');snap('home: the second video opens its outline');
  location.hash='nonsense';await view('connect');snap('an unknown address shows connect');

  try{localStorage.setItem('servidWalk:'+label,JSON.stringify(out))}catch(e){}
  var res={label:label,checkpoints:out.length};
  if(against){var b=JSON.parse(localStorage.getItem('servidWalk:'+against)||'null');
    if(!b)throw new Error('No saved walk with the label "'+against+'" in this browser.');
    res.differences=diff(b,out);res.same=out.length-res.differences.length}
  return res;
};
