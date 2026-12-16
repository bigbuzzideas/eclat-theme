(function(){
var GEO={
 glycolic:{w:144,h:414,lw:306,lh:270,aw:576,ah:684},
 gel:{w:144,h:522,lw:324,lh:324,aw:576,ah:846},
 serum:{w:108,h:342,lw:270,lh:108,aw:432,ah:450},
 hydrating:{w:144,h:522,lw:324,lh:324,aw:576,ah:846},
 peptide:{w:144,h:414,lw:306,lh:270,aw:576,ah:684}};
/* Copy taken from the printed packaging */
/* Copy from the product documents */
var INFO={
 gel:{"short": "Gel to Foam", "name": "Gel-to-Foam Face Cleanser", "c": "#8e9176", "size": "200 ml", "who": "For oily and blemish-prone skin", "desc": "Clear the pores. Respect the barrier. A cooling gel that turns into a purifying micro-foam. It dissolves excess oil, decongests pores and prevents that tight feeling, for a smoother, clearer, visibly balanced complexion.", "ing": ["Salicylic acid", "Niacinamide", "Centella asiatica"], "use": "Massage a small amount onto damp skin in gentle circular motions, focusing on the T-zone and congested areas. Rinse thoroughly with lukewarm water. Use morning and evening."},
 hydrating:{"short": "Hydrating Cleanser", "name": "Hydrating Face Cleanser", "c": "#843a2b", "size": "200 ml", "who": "For normal, dry and sensitive skin", "desc": "Tough on impurities, effortless on sensitive skin. A gentle cream-to-foam cleanser that removes daily buildup while locking in hydration and strengthening your skin barrier. It cleanses without stripping, so skin feels fresh, hydrated and comfortably balanced.", "ing": ["Glycerin", "Panthenol (B5)", "Niacinamide"], "use": "Massage a small amount onto damp skin in gentle circular motions, then rinse thoroughly with lukewarm water. Use morning and night as the first step of your skincare routine."},
 serum:{"short": "Vitamin C Serum", "name": "Gluta Vitamin C Serum", "c": "#865c37", "size": "30 ml", "who": "For dark spots, uneven tone and dullness", "desc": "Glutathione and stabilized vitamin C work together to visibly fade dark spots, uneven tone and post-blemish marks, without irritation or heavy residue. A fast-absorbing daily treatment that defends skin against environmental dullness and restores a luminous, glass-skin glow. 30 ml.", "ing": ["Glutathione", "Vitamin C"], "use": "Apply 2 to 3 drops onto clean, toned skin, morning and evening. Press gently into face and neck until fully absorbed. Follow with moisturizer. Always apply broad-spectrum SPF 30+ every morning to protect results and prevent new dark spots."},
 glycolic:{"short": "Glycolic Toner", "name": "Daily Glow Glycolic Acid Toner", "c": "#ca8e77", "size": "100 ml", "who": "For all skin types except ultra-sensitive", "desc": "A toner that pairs 7% glycolic acid with cica and colloidal oatmeal to resurface dull texture without stripping your skin. It gently dissolves dead skin cells while calming irritation and locking in moisture, for a visibly smoother, brighter and more balanced complexion. Your head-to-toe skin solution: use it to fade dark spots and acne scars, clear scalp buildup, soften rough heels, and prevent ingrown hairs and razor bumps.", "ing": ["Glycolic acid 7%", "Centella asiatica (cica)", "Colloidal oatmeal"], "use": "Face and neck: Swipe across clean skin with a cotton pad, avoiding the eyes. Follow with moisturizer, and always finish with SPF in the morning. Knuckles, knees, elbows and underarms: Smooth onto clean skin once a day and let it absorb. No rinsing needed. Scalp: Apply to a dry scalp, leave for 5 to 10 minutes, then wash out with shampoo. Repeat 1 to 2 times a week."},
 peptide:{"short": "Milk Toner", "name": "Milky Peptide Toner", "c": "#777e8c", "size": "100 ml", "who": "For all skin types, even sensitive", "desc": "Deep hydration and an instant, lit-from-within glow, while visibly tightening pores for a refined, glassy texture. Refresh, calm and prep your skin in one step. This cool, silky toner glides on effortlessly and soothes irritation on contact. Peptides help skin hold on to moisture, while milk proteins form a nourishing barrier that locks in hydration, leaving your complexion soft, plump and revitalized.", "ing": ["Peptides", "Niacinamide", "Hyaluronic acid"], "use": "Step 1: Pour a small amount into your palms. Step 2: Press gently into your skin and let it sink in. Step 3: Use one layer if you are oily, or two if you are dry to combination. Then lock it in with your moisturizer."}};
var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(t,c,html){var e=document.createElement(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function crop(node,p,x,y,s){var g=p.g;node.style.backgroundImage='url("'+p.img+'")';node.style.backgroundSize=g.aw*s+'px '+g.ah*s+'px';node.style.backgroundPosition=(-x*s)+'px '+(-y*s)+'px'}

function makeBox(p,s){
 var g=p.g,W=g.w*s,H=g.h*s,box=el('span','ecl-box'),faces=[];
 box.style.width=W+'px';box.style.height=H+'px';
 /* net order: info | side | front | benefits */
 [[2,0],[3,90],[0,180],[1,-90]].forEach(function(f){
  var n=el('span','ecl-face'),sh=el('i');
  n.style.cssText='left:0;top:0;width:'+W+'px;height:'+H+'px;transform:rotateY('+f[1]+'deg) translateZ('+(W/2)+'px)';
  crop(n,p,f[0]*g.w,0,s);n.appendChild(sh);box.appendChild(n);faces.push([sh,f[1]]);
 });
 var top=el('span','ecl-face');
 top.style.cssText='left:0;top:'+((H-W)/2)+'px;width:'+W+'px;height:'+W+'px;transform:rotateX(90deg) translateZ('+(H/2)+'px)';
 crop(top,p,0,g.h,s);box.appendChild(top);
 box.turn=function(y,x){
  box.style.transform='rotateX('+(x||0)+'deg) rotateY('+y+'deg)';
  faces.forEach(function(f){f[0].style.opacity=(1-Math.max(0,Math.cos((f[1]+y-18)*Math.PI/180)))*.34});
 };
 return box;
}

function makeBottle(p,s){
 var g=p.g,N=40,C=g.lw,R=C/(2*Math.PI)*s,D=2*R,sw=C*s/N,lh=g.lh*s;
 var serum=g.lh<150,neck=(serum?92:74)*s,above=(serum?14:34)*s,below=(serum?60:22)*s,bh=above+lh+below;
 var b=el('div','ecl-bottle');b.style.width=D+'px';b.style.height=(neck+bh)+'px';
 var col=INFO[p.type].c;
 function flat(w,h,t,css){var n=el('span','ecl-flat');n.style.cssText+='width:'+w+'px;height:'+h+'px;top:'+t+'px;'+css;b.appendChild(n);return n}
 var shade='linear-gradient(90deg,rgba(40,24,8,.45),rgba(255,255,255,.35) 32%,rgba(255,255,255,0) 55%,rgba(40,24,8,.5)),';
 flat(D,bh,neck,'background:'+shade+'linear-gradient(#f8e6cd 25%,'+col+' 70%);border-radius:'+(R*.5)+'px '+(R*.5)+'px '+(R*.22)+'px '+(R*.22)+'px;transform:translateX(-50%) translateZ(-2px)');
 if(serum){
  flat(D*.42,neck*.5,0,'background:'+shade+'#f3e3c8;border-radius:'+(D*.2)+'px '+(D*.2)+'px 4px 4px');
  flat(D*.66,neck*.52,neck*.48+1,'background:'+shade+'#bf9549;border-radius:4px');
 }else{
  flat(D*.6,neck*.8,0,'background:'+shade+'#bf9549;border-radius:7px 7px 2px 2px');
  flat(D*.5,neck*.22,neck*.8,'background:'+shade+'#f3e3c8');
 }
 var strips=[],ring=el('div');ring.style.cssText='position:absolute;left:'+(R-sw/2)+'px;top:'+(neck+above)+'px;width:'+sw+'px;height:'+lh+'px;transform-style:preserve-3d';
 for(var i=0;i<N;i++){
  var n=el('span','ecl-strip'),x=i*C/N,sh=el('i');
  n.style.width=(sw+.8)+'px';n.style.height=lh+'px';
  if(x<g.lw){crop(n,p,g.w+x,g.h,s)}else{n.style.background=col}
  n.appendChild(sh);ring.appendChild(n);strips.push([n,sh,i*360/N]);
 }
 b.appendChild(ring);
 var front=g.lw*(serum?.2:.24)/C*360; /* logo panel faces forward */
 b.turn=function(y){
  strips.forEach(function(t){
   var a=t[2]+y-front;t[0].style.transform='rotateY('+a+'deg) translateZ('+R+'px)';
   t[1].style.opacity=(1-Math.max(0,Math.cos((a-12)*Math.PI/180)))*.42;
  });
 };
 return b;
}

window.Eclat3D={GEO:GEO,INFO:INFO,makeBox:makeBox,makeBottle:makeBottle};
})();
