(function(){
var E=window.Eclat3D,body=document.body,root=body.dataset.root||'/';
if(root.slice(-1)!=='/')root+='/';
var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* scroll reveal */
var io=new IntersectionObserver(function(list){list.forEach(function(e){if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}})},{threshold:.08});
$$('.reveal').forEach(function(n){io.observe(n)});

/* header */
function onScroll(){body.classList.toggle('scrolled',window.scrollY>40)}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();
var burger=$('.burger');
if(burger)burger.onclick=function(){burger.setAttribute('aria-expanded',body.classList.toggle('menu-open'))};

/* cart drawer */
function open(on){var d=$('.drawer');if(!d)return;d.classList.toggle('open',on);d.setAttribute('aria-hidden',!on);if(on){var c=$('button[data-close]',d);if(c)c.focus()}}
function refresh(show){
 return fetch(body.dataset.cart+'?section_id=cart-drawer').then(function(r){return r.text()}).then(function(html){
  var next=new DOMParser().parseFromString(html,'text/html').querySelector('.drawer-body');
  if(!next)return;
  $('.drawer-body').replaceWith(next);
  var n=$('.count');n.textContent=next.dataset.count;n.classList.remove('pop');void n.offsetWidth;n.classList.add('pop');
  if(show)open(true);
 });
}
function post(url,data){return fetch(root+url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)}).then(function(r){if(!r.ok)return r.json().then(function(j){throw new Error(j.description||'Could not update your cart. Please try again.')})})}
document.addEventListener('eclat:added',function(){refresh(true)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){open(false);body.classList.remove('menu-open')}});
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-close],.cart-open,[data-add],[data-line]');if(!t)return;
 if(t.hasAttribute('data-close'))open(false);
 else if(t.classList.contains('cart-open')){e.preventDefault();open(true)}
 else if(t.dataset.add){
  var label=t.textContent;t.disabled=true;t.textContent='Adding';
  post('cart/add.js',{items:[{id:+t.dataset.add,quantity:1}]}).then(function(){t.textContent='Added';return refresh(true)})
  .catch(function(err){t.textContent=err.message}).then(function(){setTimeout(function(){t.textContent=label;t.disabled=false},2000)});
 }else if(t.dataset.line){
  t.disabled=true;post('cart/change.js',{id:t.dataset.line,quantity:+t.dataset.q}).then(function(){return refresh(false)}).catch(function(){t.disabled=false});
 }
});

/* sort */
var sort=$('[data-sort]');
if(sort)sort.onchange=function(){var u=new URL(location.href);u.searchParams.set('sort_by',sort.value);u.searchParams.delete('page');location.href=u};

/* 3D objects: product cards, hero lineup, ritual steps. They turn slowly all the time, so phones see it too. */
var objs=[],lastT=0,mapData={};
try{mapData=JSON.parse(($('#eclat-map')||{}).textContent||'{}')}catch(e){}
function draw(o){
 var s=o.hf();if(!s||s===o.s)return;o.s=s;
 o.box=E.makeBox({type:o.kind,img:o.img,g:E.GEO[o.kind]},s);o.host.innerHTML='';o.host.appendChild(o.box);o.box.turn(o.y,o.x);
 if(o.after)o.after(o,s);
}
function reg(host,kind,img,hf,opt){
 if(!E||!E.GEO[kind])return null;
 var o={host:host,kind:kind,img:img,hf:hf,y:(opt&&opt.y)||26,sp:(opt&&opt.sp)||.32,x:opt&&opt.x!=null?opt.x:-6,on:true,hover:false,off:0,s:0,after:opt&&opt.after};
 new IntersectionObserver(function(e){o.on=e[0].isIntersecting}).observe(host);
 draw(o);objs.push(o);return o;
}
function mount(scope){
 $$('.card-3d',scope).forEach(function(n,i){
  if(n.dataset.ready)return;n.dataset.ready=1;var media=n.parentNode;
  var o=reg(n,n.dataset.box,n.dataset.img,function(){return media.clientHeight*.8/540},{y:20+i*47,sp:.3});
  if(o){media.onmouseenter=function(){o.hover=true};media.onmouseleave=function(){o.hover=false}}
 });
}
function hero(scope){
 $$('[data-hero]',scope).forEach(function(h){
  if(h.dataset.ready)return;h.dataset.ready=1;
  var stage=$('[data-hero-stage]',h),els=$$('.hl',h),list=[];
  els.forEach(function(a){var m=mapData[a.dataset.kind];if(m){a.href=m.url;a.setAttribute('aria-label',m.title)}});
  function scale(){
   var W=stage.clientWidth,n=W<700?3:5,H=stage.clientHeight-80-26;
   els.forEach(function(a,i){a.hidden=n===3&&(i===0||i===4)});
   return Math.max(.2,Math.min(H/522,W*.94/(n*144*1.32)));
  }
  els.forEach(function(a,i){
   var host=$('.hl-obj',a);
   var o=reg(host,a.dataset.kind,a.dataset.img,scale,{y:i*72+12,sp:.26+i%2*.08,x:-4,after:function(o,s){var g=E.GEO[o.kind];a.style.width=g.w*s+'px';a.style.height=g.h*s+'px'}});
   if(o)list.push(o);
  });
  var cx=0;
  stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect();cx=((e.clientX-r.left)/r.width-.5)*50;list.forEach(function(o){o.off=cx})});
  stage.addEventListener('pointerleave',function(){list.forEach(function(o){o.off=0})});
 });
}
function ritual(scope){
 $$('[data-ritual]',scope).forEach(function(root){
  if(root.dataset.ready)return;root.dataset.ready=1;
  var d=root.dataset,labels={gel:d.lCleanse,hydrating:d.lCleanse,glycolic:d.lTone,peptide:d.lTone,serum:d.lTreat};
  $$('.ritual-panel',root).forEach(function(panel){
   $$('.step',panel).forEach(function(li,i){
    var k=li.dataset.kind,m=mapData[k],info=E&&E.INFO[k];
    $('.step-name',li).textContent=(root.dataset.lStep||'Step')+' '+(i+1)+', '+(labels[k]||'');
    var t=$('.step-title',li);t.textContent=m?m.title:(info?info.name:'');if(m)t.href=m.url;
    $('.step-price',li).textContent=m?m.price:'';
    var host=$('.step-obj',li);
    reg(host,k,li.dataset.img,function(){return host.clientHeight*.84/522},{y:24+i*50,sp:.3,x:-5});
   });
   var btn=$('[data-add-ritual]',panel),msg=$('.form-msg',panel);
   btn.onclick=function(){
    var items=panel.dataset.kinds.split(',').filter(function(k){return mapData[k]&&mapData[k].available}).map(function(k){return{id:mapData[k].id,quantity:1}});
    if(!items.length){msg.textContent='These products are not available right now.';return}
    btn.disabled=true;msg.textContent='';
    post('cart/add.js',{items:items}).then(function(){return refresh(true)}).catch(function(err){msg.textContent=err.message}).then(function(){btn.disabled=false});
   };
  });
 });
}
function tabset(scope){
 $$('[data-ritual],[data-science]',scope).forEach(function(root){
  var tabs=$$('[role=tab]',root),panels=$$('[role=tabpanel]',root);
  function pick(i,focus){
   tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===i);t.tabIndex=j===i?0:-1});
   panels.forEach(function(p,j){p.hidden=j!==i});
   if(focus)tabs[i].focus();objs.forEach(draw);
  }
  tabs.forEach(function(t,i){
   t.tabIndex=i?-1:0;t.onclick=function(){pick(i)};
   t.onkeydown=function(e){var n=tabs.length,k=e.key;
    if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();pick((i+1)%n,1)}
    else if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();pick((i+n-1)%n,1)}}
  });
 });
}
function rails(scope){
 $$('.rail-wrap',scope).forEach(function(w){
  var r=$('[data-rail]',w),p=$('[data-rail-prev]',w),n=$('[data-rail-next]',w);
  function st(){p.disabled=r.scrollLeft<4;n.disabled=r.scrollLeft+r.clientWidth>=r.scrollWidth-4}
  p.onclick=function(){r.scrollBy({left:-r.clientWidth*.8,behavior:calm?'auto':'smooth'})};
  n.onclick=function(){r.scrollBy({left:r.clientWidth*.8,behavior:calm?'auto':'smooth'})};
  r.addEventListener('scroll',st,{passive:true});st();
 });
}
function chat(){
 var c=$('[data-chat]');if(!c)return;
 var b=$('[data-chat-toggle]',c),p=$('.chat-panel',c);
 function set(on){p.hidden=!on;b.setAttribute('aria-expanded',on)}
 b.onclick=function(){set(p.hidden)};$('[data-chat-close]',c).onclick=function(){set(false);b.focus()};
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden)set(false)});
 document.addEventListener('click',function(e){if(!p.hidden&&!c.contains(e.target))set(false)});
}

function slider(scope){
 $$('[data-slider]',scope).forEach(function(root){
  if(root.dataset.ready)return;root.dataset.ready=1;
  var slides=$$('[data-slide]',root),dots=$$('[data-dot]',root),cur=0,timer=null,hold=false;
  var auto=root.dataset.auto==='true'&&!calm&&slides.length>1;
  function show(i){
   cur=(i+slides.length)%slides.length;
   slides.forEach(function(s,k){s.classList.toggle('is-active',k===cur);s.setAttribute('aria-hidden',k!==cur)});
   dots.forEach(function(d,k){d.classList.remove('on');if(k===cur){void d.offsetWidth;d.classList.add('on');d.setAttribute('aria-current','true')}else d.removeAttribute('aria-current')});
   var sec=(+slides[cur].dataset.duration||7);root.style.setProperty('--dur',sec+'s');
   clearTimeout(timer);if(auto&&!hold)timer=setTimeout(function(){show(cur+1)},sec*1000);
  }
  var pv=$('[data-prev]',root),nx=$('[data-next]',root);
  if(pv)pv.onclick=function(){show(cur-1)};if(nx)nx.onclick=function(){show(cur+1)};
  dots.forEach(function(d){d.onclick=function(){show(+d.dataset.dot)}});
  root.addEventListener('mouseenter',function(){hold=true;root.classList.add('paused');clearTimeout(timer)});
  root.addEventListener('mouseleave',function(){hold=false;root.classList.remove('paused');show(cur)});
  var x0=null;
  root.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  root.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45)show(cur+(dx<0?1:-1))});
  root.addEventListener('keydown',function(e){if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
  document.addEventListener('visibilitychange',function(){if(document.hidden)clearTimeout(timer);else show(cur)});
  show(0);
 });
}
function reels(scope){
 var vids=$$('[data-reel]',scope);if(!vids.length)return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!calm){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{threshold:.5});
 vids.forEach(function(v){io.observe(v)});
 $$('[data-sound]',scope).forEach(function(b){b.onclick=function(){
  var v=b.parentNode.querySelector('video');if(!v)return;var on=v.muted;
  $$('[data-reel]').forEach(function(o){o.muted=true});$$('[data-sound]').forEach(function(o){o.setAttribute('aria-pressed','false')});
  v.muted=!on;b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');
 }});
}

function reviews(scope){$$('[data-reviews]',scope).forEach(function(sec){
var m=$('[data-rv-modal]',sec);if(!m||m.__rv)return;m.__rv=1;
var f=$('form',m),steps=$$('.rv-step',m),nav=$('[data-nav]',m),back=$('[data-back]',m),next=$('[data-next]',m),done=$('[data-done]',m),dots=$$('.rv-prog i',m),msg=$('[data-rv-msg]',m);
var cur=1,rate=0;
function v(a){var e=$('['+a+']',m);return e?e.value.trim():''}
function ok(){if(cur===1)return rate>0;if(cur===2)return v('data-f-text').length>0;return v('data-f-first')&&/\S+@\S+\.\S+/.test(v('data-f-email'))}
function show(n){cur=n;steps.forEach(function(s){s.hidden=+s.getAttribute('data-step')!==n});nav.hidden=n===4;
back.style.visibility=n>1&&n<4?'visible':'hidden';next.hidden=n>=3;done.hidden=n!==3;
dots.forEach(function(d,i){d.classList.toggle('on',i<n)});upd()}
function upd(){var o=ok();next.disabled=!o;done.disabled=!o}
function open(){m.hidden=false;document.body.style.overflow='hidden'}
function close(){m.hidden=true;document.body.style.overflow=''}
$$('[data-rv-open]',sec).forEach(function(b){b.addEventListener('click',function(){show(1);open()})});
$$('[data-rv-close]',m).forEach(function(b){b.addEventListener('click',close)});
m.addEventListener('click',function(e){if(e.target===m)close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)close()});
$$('[data-star]',m).forEach(function(b){b.addEventListener('click',function(){rate=+b.getAttribute('data-star');
$$('[data-star]',m).forEach(function(x){var n=+x.getAttribute('data-star');x.classList.toggle('on',n<=rate);x.setAttribute('aria-checked',n===rate?'true':'false')});upd()})});
$$('input,textarea',m).forEach(function(i){i.addEventListener('input',upd)});
next.addEventListener('click',function(){if(ok())show(cur+1)});
back.addEventListener('click',function(){if(cur>1)show(cur-1)});
f.addEventListener('submit',function(e){if(!ok()){e.preventDefault();return}
var name=(v('data-f-first')+' '+v('data-f-last')).trim(),t=document.title.split('–')[0].trim();
var media=v('data-f-media');
$('[data-f-name]',m).value=name;
$('[data-f-body]',m).value='REVIEW for '+t+' ('+location.href.split('#')[0]+')\nRating: '+rate+'/5\nName: '+name+'\n'+(media?'Photo/video link: '+media+'\n':'')+'\n'+v('data-f-text');
done.disabled=true;msg.textContent='Sending...'});
if(m.hasAttribute('data-open-thanks')){show(4);open();sec.scrollIntoView()}else show(1);
})}
function setup(scope){reviews(scope);slider(scope);reels(scope);mount(scope);hero(scope);ritual(scope);tabset(scope);rails(scope)}
setup(document);chat();
window.addEventListener('resize',function(){objs.forEach(draw)});
if(!calm)requestAnimationFrame(function tick(t){
 var dt=Math.min(3,(t-lastT)/16.7||1);lastT=t;
 objs.forEach(function(o){
  if(!o.on||!o.box)return;
  o.y+=(o.hover?2.2:o.sp)*dt;o.box.turn(o.y+o.off,o.x);
 });
 requestAnimationFrame(tick);
});
document.addEventListener('shopify:section:load',function(e){$$('.reveal',e.target).forEach(function(n){n.classList.add('seen')});setup(e.target)});

/* product page */
var viewer=$('.viewer'),slides=$$('.pdp-stage .slide'),thumbs=$$('.thumbs button');
var node,mode='box',yaw=28,drag=null,idle=0;
function build(){
 if(!viewer||!E)return;
 var type=viewer.dataset.kind,p={type:type,img:viewer.dataset.img,g:E.GEO[type]};
 var s=Math.min(viewer.clientHeight*.92/540,viewer.clientWidth*.65/180);
 node=mode==='box'?E.makeBox(p,s):E.makeBottle(p,s);
 var obj=$('.viewer-obj',viewer);obj.innerHTML='';obj.appendChild(node);node.turn(yaw,-7);
}
thumbs.forEach(function(b){b.onclick=function(){
 thumbs.forEach(function(o){o.setAttribute('aria-pressed',o===b)});
 slides.forEach(function(s,i){s.classList.toggle('on',i===+b.dataset.slide)});
 $$('video[data-gallery-video]').forEach(function(v){v.pause()});
 if(b.dataset.mode){mode=b.dataset.mode;yaw=mode==='box'?28:0;build()}
}});
if(viewer&&E){
 build();
 viewer.addEventListener('pointerdown',function(e){drag=e.clientX;viewer.setPointerCapture(e.pointerId)});
 viewer.addEventListener('pointermove',function(e){if(drag===null)return;yaw+=(e.clientX-drag)*.5;drag=e.clientX;idle=Date.now();node.turn(yaw,-7)});
 viewer.addEventListener('pointerup',function(){drag=null});viewer.addEventListener('pointercancel',function(){drag=null});
 viewer.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();yaw+=e.key==='ArrowLeft'?-30:30;idle=Date.now();node.turn(yaw,-7)}});
 if(!calm)(function spin(){if(drag===null&&Date.now()-idle>2500){yaw+=.3;node.turn(yaw,-7)}requestAnimationFrame(spin)})();
 var w=viewer.clientWidth;window.addEventListener('resize',function(){if(viewer.clientWidth!==w){w=viewer.clientWidth;build()}});
}
var form=$('form.buy');
if(form){
 var qty=$('#qty'),main=$('[data-submit]',form),label=$('span',main),sticky=$('.sticky-buy'),stickyBtn=$('[data-sticky]');
 $$('[data-step]',form).forEach(function(b){b.onclick=function(){qty.value=Math.max(1,(+qty.value||1)+(+b.dataset.step))}});
 form.addEventListener('change',function(e){
  var o=e.target;if(o.type!=='radio')return;
  $$('span[data-price]').forEach(function(n){n.textContent=o.dataset.price});
  $$('s[data-compare]').forEach(function(n){n.textContent=o.dataset.compare});
  var ok=o.dataset.available==='true';main.disabled=!ok;label.textContent=ok?(main.dataset.label||'Add to cart'):(main.dataset.sold||'Sold out');
 });
 form.addEventListener('submit',function(e){
  e.preventDefault();var msg=$('.form-msg',form),f=new FormData(form);
  main.disabled=true;msg.textContent='';label.textContent='Adding';
  post('cart/add.js',{items:[{id:+f.get('id'),quantity:+f.get('quantity')||1}]}).then(function(){label.textContent='Added';return refresh(true)})
  .catch(function(err){msg.textContent=err.message;label.textContent=main.dataset.label||'Add to cart'})
  .then(function(){setTimeout(function(){main.disabled=false;if(label.textContent==='Added')label.textContent=main.dataset.label||'Add to cart'},1800)});
 });
 /* bottom bar on phones once the main button scrolls out of view */
 if(sticky&&'IntersectionObserver' in window){
  new IntersectionObserver(function(e){
   var show=!e[0].isIntersecting&&e[0].boundingClientRect.top<0;
   sticky.classList.toggle('show',show);sticky.setAttribute('aria-hidden',!show);stickyBtn.tabIndex=show?0:-1;
  }).observe(main);
  stickyBtn.onclick=function(){if(form.requestSubmit)form.requestSubmit();else main.click()};
 }
}
})();
