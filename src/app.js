/* Quran Moallim client */
(function(){
"use strict";
function $(id){ return document.getElementById(id); }
function toast(msg){
  var t=$("toast"); if(!t) return;
  var d=document.createElement("div"); d.textContent=msg; t.appendChild(d);
  setTimeout(function(){ d.style.opacity="0"; setTimeout(function(){ d.remove(); },400); },4200);
}
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
// Action icons
var ICON_EDIT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
var ICON_EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var ICON_EYEOFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.86 21.86 0 0 1 5.06-6.94"/><path d="M9.9 4.24A10.54 10.54 0 0 1 12 4c7 0 11 8 11 8a21.83 21.83 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
var ICON_TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
var ICON_VIDEO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="15" height="10" rx="2"/><polygon points="23 7 17 12 23 17 23 7"/></svg>';
var ICON_ASSIGN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg>';
function iconBtn(call,icon,label,danger,cls){ return "<button type='button' class='btn line small icon-btn"+(danger?" danger":"")+(cls?" "+cls:"")+"' title='"+esc(label)+"' aria-label='"+esc(label)+"' onclick=\""+call+"\">"+icon+"</button>"; }

var FALLBACK_COURSES=[];
var FALLBACK_TEACHERS=[];
var FALLBACK_PACKAGES=[];
var FALLBACK_REVIEWS=[];
var FALLBACK_SETTINGS={
  contact:{whatsapp:"",display:"",facebook:"",youtube:"",instagram:"",tiktok:"",email:"",address:""},
  fees:{admissionFee:10,admissionWaived:true,familyDiscountPct:20,familyDiscountMinKids:3},
  trial:{days:3,confirmHours:24},
  hero:{title:"Learn Quran Online with",highlight:"Experienced Quran Teachers",sub:"1-on-1 live video classes for kids & adults. Noorani Qaida, Nazra, Hifz, Tajweed and Ijazah — with parent reports, attendance and memorization tracking.",badges:["✓ Live Online Lessons","✓ Flexible Scheduling","✓ Parent Progress Updates","✓ Student Attendance Tracking"]},
  site:{brand:"Quran Moallim",tagline:"Learn Quran Online",newsLabel:"✦ Daily Dua",logoUrl:"",logoDarkUrl:"https://res.cloudinary.com/y2or64b9/image/upload/v1796407820/quranmoallim/site/x6wuntrvqluy6ef1cmyd.png",logoLightWithTextUrl:"https://res.cloudinary.com/y2or64b9/image/upload/v1796407818/quranmoallim/site/kd7qsuhukgejiyq4vrrn.png",logoDarkWithTextUrl:"",faviconUrl:"",profileImageUrl:"",profileImageVisible:true},
  sections:{
    about:{
      eyebrow:"GET TO KNOW US",
      title:"About {site}",
      paragraphs:[
        "{site} is an online Quran academy helping children and adults build a meaningful connection with the Holy Quran. Learn one-to-one with qualified male and female teachers through live, interactive online classes from the comfort of your home.",
        "From Noorani Qaida and Quran reading to Hifz and Tajweed, our lessons are personal, structured and flexible for families around the world."
      ],
      ctaLabel:"Start Your Learning Journey"
    },
    facts:{
      eyebrow:"{site} AT A GLANCE",
      title:"Facts & Figures",
      subtitle:"Our learning community, teaching team and global reach.",
      coursesCount:0
    },
    why:{
      title:"Why Choose {site}?",
      subtitle:"A trusted platform for quality Quran education"
    },
    parents:{
      eyebrow:"FAMILY STORIES",
      title:"What Parents Say",
      subtitle:"Hear from families about their learning journey with {site}."
    },
    community:{
      eyebrow:"GROW TOGETHER",
      title:"Become Part of Our Quran Learning Community",
      subtitle:"Begin a meaningful learning journey with caring teachers, flexible online classes and support for your family.",
      ctaLabel:"Join {site} \u2192"
    },
    footer:{
      copyright:"\u00a9 {year} {site}. All rights reserved."
    }
  },
  kpis:{students:"",teachers:"",rating:"",countries:""}
};
var FALLBACK_FAQS=[
  {id:"f-1",q:"What do we need for online class?",a:"A phone/laptop, internet, and this website. No app install. Use Chrome. Allow camera + mic when joining classroom.",active:true},
  {id:"f-2",q:"How do we pay fees?",a:"Fee invoices appear inside your Parent/Student portal. Request cash payment there; staff confirms receipt and updates your account.",active:true},
  {id:"f-3",q:"Can I choose male/female teacher?",a:"You can request a male or female teacher. Assignment depends on the published teachers available for your course and schedule.",active:true},
  {id:"f-4",q:"How do parents monitor progress?",a:"The Parent portal shows Sabaq, Sabqi, Manzil, attendance and teacher notes, updated after every class.",active:true}
];
var FALLBACK_STEPS=[
  {id:"h-1",text:"Create a parent or student account and receive your Student ID.",active:true},
  {id:"h-2",text:"Open Availability, choose a package and send your preferred class times.",active:true},
  {id:"h-3",text:"Teachers mark availability; the admin confirms your teacher and timetable.",active:true},
  {id:"h-4",text:"Join scheduled classes from your portal and track attendance and Quran progress.",active:true}
];
function mergeSettings(s){
  var d=JSON.parse(JSON.stringify(FALLBACK_SETTINGS));
  if(!s||typeof s!=="object") return d;
  ["contact","fees","trial","hero","kpis"].forEach(function(k){
    if(s[k]&&typeof s[k]==="object") for(var p in s[k]) if(s[k][p]!=null && s[k][p]!=="") d[k][p]=s[k][p];
  });
  if(s.site&&typeof s.site==="object"){
    for(var sp2 in s.site) if(s.site[sp2]!=null) d.site[sp2]=s.site[sp2];
  }
  if(s.sections&&typeof s.sections==="object"){
    for(var sk in s.sections){
      if(!s.sections[sk]||typeof s.sections[sk]!=="object") continue;
      d.sections[sk]=d.sections[sk]||{};
      for(var sp in s.sections[sk]){
        var sv=s.sections[sk][sp];
        if(sv==null) continue;
        if(sv instanceof Array){ d.sections[sk][sp]=sv.slice(); }
        else if(sv!=="") d.sections[sk][sp]=sv;
      }
    }
  }
  var waDigits=String(d.contact.whatsapp||"").replace(/\D/g,"");
  // These are repository/demo placeholders, not verified academy contacts.
  if(waDigits==="923000000000"||waDigits==="923001234567"){
    d.contact.whatsapp="";
    d.contact.display="";
  }
  if(!d.contact.whatsapp) d.contact.display="";
  if(!(d.hero.badges instanceof Array)||!d.hero.badges.length) d.hero.badges=FALLBACK_SETTINGS.hero.badges.slice();
  return d;
}
var FALLBACK_NEWS=[
  {id:"n-1",title:"Rabbishrah li sadri...",detail:"'My Lord, expand for me my chest' — Ta-Ha 25. Recite before class.",active:true},
  {id:"n-2",title:"Allahumma infa'ni bima 'allamtani...",detail:"'O Allah, benefit me with what You taught me.' — Tirmidhi.",active:true}
];
var COURSES=FALLBACK_COURSES.slice(), TEACHERS=FALLBACK_TEACHERS.slice(), PACKAGES=FALLBACK_PACKAGES.slice(), REVIEWS=FALLBACK_REVIEWS.slice();
var COURSE_CATALOG_LOADED=false;
var SETTINGS=mergeSettings(null), FAQS=FALLBACK_FAQS.slice(), SLOTLIST=[], STEPS=FALLBACK_STEPS.slice(), NEWS=FALLBACK_NEWS.slice(), PAGES=[], LANDING_PAGES=[], KPIS={students:"",teachers:"",rating:"",countries:""};
var editingTeacherId="", editingCourseId="", editingPackageId="", editingReviewId="", editingFaqId="", editingSlotId="", editingStepId="", editingNewsId="", editingLegalPageSlug="";
var pkgSlotDraft=[];
var PKG_DEFAULT_SLOTS=[{weekday:0,startTime:"17:00",durationMin:30,teacherName:"",label:"Mon 17:00"},{weekday:2,startTime:"17:00",durationMin:30,teacherName:"",label:"Wed 17:00"},{weekday:4,startTime:"17:00",durationMin:30,teacherName:"",label:"Fri 17:00"}];
var authToken="", currentUser=null, currentView="home";
try{ authToken=localStorage.getItem("nq_token")||""; }catch(e){}
function authPayload(extra){
  var o={}; if(extra) for(var k in extra) o[k]=extra[k];
  if(authToken) o.token=authToken; return o;
}
function safeUrl(u){
  var raw=String(u==null?"":u).trim();
  if(!raw) return "";
  try{
    var p=new URL(raw,location.href);
    return (p.protocol==="http:"||p.protocol==="https:")?p.href:"";
  }catch(e){ return ""; }
}
function safeImageUrl(u){
  var raw=String(u||"").trim();
  if(/^data:image\//i.test(raw)) return raw;
  return safeUrl(raw);
}
function optimizedCloudinaryImageUrl(u,width,height,fit){
  var image=safeImageUrl(u);
  var match=/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/i.exec(image);
  if(!match) return image;
  var crop=fit==="limit"?"c_limit":"c_fill,g_auto";
  return match[1]+"f_webp,q_auto,w_"+width+",h_"+height+","+crop+"/"+match[2];
}
function setProfileImageUrl(url){
  var src=optimizedCloudinaryImageUrl(url,256,256)||"/assets/img/avatar.webp";
  document.querySelectorAll(".user-profile-image").forEach(function(image){
    image.src=src;
    image.onerror=function(){this.onerror=null;this.src="/assets/img/avatar.webp";};
  });
}
function readImageFile(file){
  return new Promise(function(resolve,reject){
    if(!file||!/^image\//i.test(file.type)){ reject(new Error("Please choose an image file.")); return; }
    if(file.size>5*1024*1024){ reject(new Error("Image must be 5 MB or smaller.")); return; }
    var reader=new FileReader();
    reader.onload=function(){ resolve(String(reader.result||"")); };
    reader.onerror=function(){ reject(new Error("Could not read the selected image.")); };
    reader.readAsDataURL(file);
  });
}
function siteBrand(){ return String((SETTINGS.site||{}).brand||"Quran Moallim"); }
function sectionText(text){
  var year=new Date().getFullYear();
  return String(text==null?"":text).replace(/\{site\}/g,siteBrand()).replace(/\{year\}/g,String(year));
}
function setMarkLogo(el,url){
  if(!el) return;
  if(!el.dataset.siteDefaultHtml) el.dataset.siteDefaultHtml=el.innerHTML;
  var safe=optimizedCloudinaryImageUrl(url,440,120,"limit");
  el.classList.toggle("has-site-logo",!!safe);
  if(safe){
    el.innerHTML="<img src='"+esc(safe)+"' alt='Academy logo' decoding='async' style='display:block;width:auto;height:100%;max-width:220px;object-fit:contain;border-radius:0;background:transparent'>";
  }else if(el.dataset.siteDefaultHtml){
    el.innerHTML=el.dataset.siteDefaultHtml;
  }
}
var _faviconBaseUrl="", _faviconBadgeCount=0, _faviconNotifCount=0, _faviconChatCount=0, _faviconMessageCount=0, _faviconGeneration=0;
function _faviconLoadImage(url, cb){
  try{
    var img=new Image();
    img.crossOrigin="anonymous";
    img.onload=function(){ cb(img); };
    img.onerror=function(){ cb(null); };
    img.src=url;
  }catch(e){ cb(null); }
}
function _drawFaviconBadge(baseImg, count){
  var size=64;
  var canvas=document.createElement("canvas");
  canvas.width=size; canvas.height=size;
  var ctx=canvas.getContext("2d");
  if(!ctx) return "";
  ctx.clearRect(0,0,size,size);
  if(baseImg){
    // Fit the configured image inside the square without stretching it.
    var iw=baseImg.naturalWidth||baseImg.width||size;
    var ih=baseImg.naturalHeight||baseImg.height||size;
    var scale=Math.min(size/iw, size/ih);
    var dw=Math.max(1,Math.round(iw*scale)), dh=Math.max(1,Math.round(ih*scale));
    var dx=Math.round((size-dw)/2), dy=Math.round((size-dh)/2);
    try{ ctx.drawImage(baseImg,dx,dy,dw,dh); }catch(e){ baseImg=null; }
  }
  if(!baseImg){
    // Default favicon: green rounded square with a gold crescent mark.
    ctx.fillStyle="#0b6b4f";
    roundRect(ctx,0,0,size,size,14); ctx.fill();
    ctx.fillStyle="#f4c84b";
    ctx.beginPath(); ctx.arc(size/2,size/2,20,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#0b6b4f";
    ctx.beginPath(); ctx.arc(size/2+9,size/2-4,18,0,Math.PI*2); ctx.fill();
  }
  if(count>0){
    var text=count>99?"99+":String(count);
    var badgeR=text.length>2?16:14;
    var bx=size-badgeR-2, by=badgeR+2;
    // outer ring
    ctx.beginPath(); ctx.arc(bx,by,badgeR+3,0,Math.PI*2); ctx.fillStyle="#fffdf8"; ctx.fill();
    // badge
    ctx.beginPath(); ctx.arc(bx,by,badgeR,0,Math.PI*2); ctx.fillStyle="#e53935"; ctx.fill();
    // text
    ctx.fillStyle="#fff";
    ctx.font="bold "+(text.length>2?13:16)+"px Arial,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(text, bx, by+1);
  }
  try{ return canvas.toDataURL("image/png"); }catch(e){ return ""; }
}
function roundRect(ctx,x,y,w,h,r){
  var rr=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+rr,y); ctx.arcTo(x+w,y,x+w,y+h,rr); ctx.arcTo(x+w,y+h,x,y+h,rr);
  ctx.arcTo(x,y+h,x,y,rr); ctx.arcTo(x,y,x+w,y,rr); ctx.closePath();
}
function _applyFaviconHref(href){
  var link=document.getElementById("siteFavicon");
  if(!link){
    link=document.createElement("link");
    link.id="siteFavicon";
    link.rel="icon";
    document.head.appendChild(link);
  }
  if(href) link.href=href;
  else link.removeAttribute("href");
}
function setSiteFavicon(url){
  _faviconBaseUrl=safeImageUrl(url)||"";
  refreshFaviconBadge();
}
function _syncFaviconTotal(){
  var total=(_faviconNotifCount||0)+(_faviconChatCount||0)+(_faviconMessageCount||0);
  if(total===_faviconBadgeCount) return;
  _faviconBadgeCount=total;
  refreshFaviconBadge();
}
function setFaviconBadgeCount(count){
  _faviconNotifCount=Math.max(0, parseInt(count,10)||0);
  _syncFaviconTotal();
}
function setFaviconChatCount(count){
  _faviconChatCount=Math.max(0, parseInt(count,10)||0);
  _syncFaviconTotal();
}
function setFaviconMessageCount(count){
  _faviconMessageCount=Math.max(0, parseInt(count,10)||0);
  _syncFaviconTotal();
}
function refreshFaviconBadge(){
  var generation=++_faviconGeneration;
  // No unread items: restore the configured favicon (or leave it unset as before).
  if(_faviconBadgeCount<=0){
    _applyFaviconHref(_faviconBaseUrl||"");
    return;
  }
  if(_faviconBaseUrl){
    _faviconLoadImage(_faviconBaseUrl, function(img){
      if(generation!==_faviconGeneration) return;
      var data=_drawFaviconBadge(img, _faviconBadgeCount);
      _applyFaviconHref(data||_faviconBaseUrl);
    });
  }else{
    var data=_drawFaviconBadge(null, _faviconBadgeCount);
    _applyFaviconHref(data||"");
  }
}
function setAuth(token,user){
  authToken=token||"";
  currentUser=user||null;
  try{ if(authToken) localStorage.setItem("nq_token",authToken); else localStorage.removeItem("nq_token"); }catch(e){}
  if(!authToken){ classChatUnreadCount=0; try{ setFaviconBadgeCount(0); setFaviconChatCount(0); setFaviconMessageCount(0); }catch(e){} }
  renderAuth();
  if(currentUser){
    try{ window.dispatchEvent(new CustomEvent("nq:user-ready",{detail:currentUser})); }catch(e){}
    try{ if(window.NQDashboardGuide) window.NQDashboardGuide.onUserChanged(currentUser); }catch(e){}
  }
}
function isAdmin(){ return !!(currentUser&&(currentUser.role==="admin"||currentUser.dev)); }
function isTeacher(){ return !!(currentUser&&(currentUser.role==="teacher"||currentUser.role==="admin"||currentUser.dev)); }
var SLOTS=["Mon–Thu • 4–6pm PKT","Mon–Thu • 6–8pm PKT","Mon–Fri • 7–9am PKT","Sat–Sun • 10am–12pm PKT","Sat–Sun • 7–9pm PKT","Flexible / Night (USA/UK)"];
SLOTLIST=SLOTS.map(function(s,i){return {id:"s-"+(i+1),label:s,active:true};});
var SURAHS=[
  {id:"fatiha",name:"Al-Fatiha (1)",tip:"Tajweed: clear Madd on ‘ٱلضَّآلِّينَ’ (6 counts). Ghunnah on noon-mushaddad.",verses:[
    {ar:"بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",en:"In the name of Allah, the Most Merciful, the Especially Merciful."},
    {ar:"ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ",en:"All praise is for Allah, Lord of the worlds."},
    {ar:"ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",en:"The Most Merciful, the Especially Merciful."},
    {ar:"مَٰلِكِ يَوْمِ ٱلدِّينِ",en:"Master of the Day of Judgment."},
    {ar:"إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",en:"You alone we worship, and You alone we ask for help."},
    {ar:"ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ",en:"Guide us along the Straight Path."},
    {ar:"صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ",en:"The path of those You blessed, not of those who earned anger, nor the astray."}]},
  {id:"ikhlas",name:"Al-Ikhlas (112)",tip:"Tajweed: Qalqalah on ‘أَحَدٌ’ and ‘ٱلصَّمَدُ’. Ghunnah practice.",verses:[
    {ar:"قُلْ هُوَ ٱللَّهُ أَحَدٌ",en:"Say: He is Allah, the One."},
    {ar:"ٱللَّهُ ٱلصَّمَدُ",en:"Allah, the Eternal Refuge."},
    {ar:"لَمْ يَلِدْ وَلَمْ يُولَدْ",en:"He neither begets nor is born."},
    {ar:"وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ",en:"And there is none comparable to Him."}]},
  {id:"kausar",name:"Al-Kausar (108)",tip:"Short surah — perfect first Hifz Sabaq for kids.",verses:[
    {ar:"إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ",en:"Indeed, We have granted you Al-Kausar."},
    {ar:"فَصَلِّ لِرَبِّكَ وَٱنْحَرْ",en:"So pray to your Lord and sacrifice."},
    {ar:"إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ",en:"Indeed, your enemy is the one cut off."}]},
  {id:"asr",name:"Al-Asr (103)",tip:"Practice Waqf (stopping) at end of each ayah.",verses:[
    {ar:"وَٱلْعَصْرِ",en:"By time."},
    {ar:"إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ",en:"Indeed, mankind is in loss."},
    {ar:"إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ",en:"Except those who believe, do righteous deeds, and advise each other to truth and patience."}]},
  {id:"falaq",name:"Al-Falaq (113)",tip:"Qalqalah on ‘ٱلْفَلَقِ’. Morning adhkar surah.",verses:[
    {ar:"قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ",en:"Say: I seek refuge with the Lord of daybreak."},
    {ar:"مِن شَرِّ مَا خَلَقَ",en:"From the evil of what He created."},
    {ar:"وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ",en:"And from the evil of darkness when it settles."},
    {ar:"وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ",en:"And from the evil of the blowers in knots."},
    {ar:"وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",en:"And from the evil of an envier when he envies."}]},
  {id:"nas",name:"An-Nas (114)",tip:"Ghunnah on ‘ٱلنَّاسِ’ — hold 2 counts.",verses:[
    {ar:"قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ",en:"Say: I seek refuge with the Lord of mankind."},
    {ar:"مَلِكِ ٱلنَّاسِ",en:"The King of mankind."},
    {ar:"إِلَٰهِ ٱلنَّاسِ",en:"The God of mankind."},
    {ar:"مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ",en:"From the evil of the retreating whisperer."},
    {ar:"ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ",en:"Who whispers into the chests of mankind."},
    {ar:"مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ",en:"From among jinn and mankind."}]},
  {id:"kursi",name:"Ayatul Kursi (2:255)",tip:"Best ayah for protection — after every salah.",verses:[
    {ar:"ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌۭ وَلَا نَوْمٌۭ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍۢ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",en:"Allah — none worthy of worship but He, the Ever-Living, the Sustainer... (2:255). His Kursi extends over the heavens and the earth."}]}
];

var SURA_META=[[1,"Al-Fatiha",7,"Makki"],[2,"Al-Baqarah",286,"Madani"],[3,"Aal-e-Imran",200,"Madani"],[4,"An-Nisa",176,"Madani"],[5,"Al-Maidah",120,"Madani"],[6,"Al-Anam",165,"Makki"],[7,"Al-Araf",206,"Makki"],[8,"Al-Anfal",75,"Madani"],[9,"At-Tawbah",129,"Madani"],[10,"Yunus",109,"Makki"],[11,"Hud",123,"Makki"],[12,"Yusuf",111,"Makki"],[13,"Ar-Rad",43,"Madani"],[14,"Ibrahim",52,"Makki"],[15,"Al-Hijr",99,"Makki"],[16,"An-Nahl",128,"Makki"],[17,"Al-Isra",111,"Makki"],[18,"Al-Kahf",110,"Makki"],[19,"Maryam",98,"Makki"],[20,"Ta-Ha",135,"Makki"],[21,"Al-Anbiya",112,"Makki"],[22,"Al-Hajj",78,"Madani"],[23,"Al-Muminun",118,"Makki"],[24,"An-Nur",64,"Madani"],[25,"Al-Furqan",77,"Makki"],[26,"Ash-Shuara",227,"Makki"],[27,"An-Naml",93,"Makki"],[28,"Al-Qasas",88,"Makki"],[29,"Al-Ankabut",69,"Makki"],[30,"Ar-Rum",60,"Makki"],[31,"Luqman",34,"Makki"],[32,"As-Sajdah",30,"Makki"],[33,"Al-Ahzab",73,"Madani"],[34,"Saba",54,"Makki"],[35,"Fatir",45,"Makki"],[36,"Ya-Sin",83,"Makki"],[37,"As-Saffat",182,"Makki"],[38,"Sad",88,"Makki"],[39,"Az-Zumar",75,"Makki"],[40,"Ghafir",85,"Makki"],[41,"Fussilat",54,"Makki"],[42,"Ash-Shura",53,"Makki"],[43,"Az-Zukhruf",89,"Makki"],[44,"Ad-Dukhan",59,"Makki"],[45,"Al-Jasiyah",37,"Makki"],[46,"Al-Ahqaf",35,"Makki"],[47,"Muhammad",38,"Madani"],[48,"Al-Fath",29,"Madani"],[49,"Al-Hujurat",18,"Madani"],[50,"Qaf",45,"Makki"],[51,"Az-Zariyat",60,"Makki"],[52,"At-Tur",49,"Makki"],[53,"An-Najm",62,"Makki"],[54,"Al-Qamar",55,"Makki"],[55,"Ar-Rahman",78,"Madani"],[56,"Al-Waqiah",96,"Makki"],[57,"Al-Hadid",29,"Madani"],[58,"Al-Mujadila",22,"Madani"],[59,"Al-Hashr",24,"Madani"],[60,"Al-Mumtahanah",13,"Madani"],[61,"As-Saff",14,"Madani"],[62,"Al-Jumuah",11,"Madani"],[63,"Al-Munafiqun",11,"Madani"],[64,"At-Taghabun",18,"Madani"],[65,"At-Talaq",12,"Madani"],[66,"At-Tahrim",12,"Madani"],[67,"Al-Mulk",30,"Makki"],[68,"Al-Qalam",52,"Makki"],[69,"Al-Haqqah",52,"Makki"],[70,"Al-Maarij",44,"Makki"],[71,"Nuh",28,"Makki"],[72,"Al-Jinn",28,"Makki"],[73,"Al-Muzzammil",20,"Makki"],[74,"Al-Muddaththir",56,"Makki"],[75,"Al-Qiyamah",40,"Makki"],[76,"Al-Insan",31,"Madani"],[77,"Al-Mursalat",50,"Makki"],[78,"An-Naba",40,"Makki"],[79,"An-Naziat",46,"Makki"],[80,"Abasa",42,"Makki"],[81,"At-Takwir",29,"Makki"],[82,"Al-Infitar",19,"Makki"],[83,"Al-Mutaffifin",36,"Makki"],[84,"Al-Inshiqaq",25,"Makki"],[85,"Al-Buruj",22,"Makki"],[86,"At-Tariq",17,"Makki"],[87,"Al-Ala",19,"Makki"],[88,"Al-Ghashiyah",26,"Makki"],[89,"Al-Fajr",30,"Makki"],[90,"Al-Balad",20,"Makki"],[91,"Ash-Shams",15,"Makki"],[92,"Al-Layl",21,"Makki"],[93,"Ad-Duha",11,"Makki"],[94,"Ash-Sharh",8,"Makki"],[95,"At-Tin",8,"Makki"],[96,"Al-Alaq",19,"Makki"],[97,"Al-Qadr",5,"Makki"],[98,"Al-Bayyinah",8,"Madani"],[99,"Az-Zalzalah",8,"Madani"],[100,"Al-Adiyat",11,"Makki"],[101,"Al-Qariah",11,"Makki"],[102,"At-Takathur",8,"Makki"],[103,"Al-Asr",3,"Makki"],[104,"Al-Humazah",9,"Makki"],[105,"Al-Fil",5,"Makki"],[106,"Quraysh",4,"Makki"],[107,"Al-Maun",7,"Makki"],[108,"Al-Kausar",3,"Makki"],[109,"Al-Kafirun",6,"Makki"],[110,"An-Nasr",3,"Madani"],[111,"Al-Masad",5,"Makki"],[112,"Al-Ikhlas",4,"Makki"],[113,"Al-Falaq",5,"Makki"],[114,"An-Nas",6,"Makki"]].map(function(x){return {n:x[0],name:x[1]+" ("+x[0]+")",verses:x[2],type:x[3]};});
var OFFLINE_SURAH={1:0,112:1,108:2,103:3,113:4,114:5};
var readerSurah=1, ayahIdx=0, readerVerses=null, readerLoading=false;
var surahIdx=0;
var surahCache={};
function pad3(n){ n=String(n); while(n.length<3) n="0"+n; return n; }

/* ---------- views ---------- */
function closeMobileNav(){
  var panel=$("publicMenuPanel"),button=$("publicMenuToggle");
  if(panel) panel.classList.remove("open");
  if(button){ button.setAttribute("aria-expanded","false"); button.setAttribute("aria-label","Open navigation menu"); }
}
window.toggleMobileNav=function(){
  var panel=$("publicMenuPanel"),button=$("publicMenuToggle");
  if(!panel||!button) return;
  var open=!panel.classList.contains("open");
  panel.classList.toggle("open",open);
  button.setAttribute("aria-expanded",String(open));
  button.setAttribute("aria-label",open?"Close navigation menu":"Open navigation menu");
};
document.addEventListener("keydown",function(ev){ if(ev.key==="Escape") closeMobileNav(); });
window.toggleDashSidebar=function(){
  var collapsed=document.body.classList.toggle('dash-collapsed');
  try{ localStorage.setItem('nq-dash-collapsed', collapsed?'1':'0'); }catch(e){}
};
try{ if(localStorage.getItem('nq-dash-collapsed')==='1') document.body.classList.add('dash-collapsed'); }catch(e){}
window.toggleNavGroup=function(id){ var g=document.getElementById(id); if(g) g.classList.toggle("open"); };
function closeTopMenus(except){
  try{
    if(except!=="lang"){ var l=$("langMenu"); if(l) l.classList.add("hidden"); var lb=$("langBtn"); if(lb) lb.setAttribute("aria-expanded","false"); }
    if(except!=="notif"){ var np=$("notifPanel"); if(np) np.classList.add("hidden"); var nb=$("notifBellBtn"); if(nb) nb.setAttribute("aria-expanded","false"); }
  }catch(e){}
}
window.closeTopMenus=closeTopMenus;
window.toggleLangMenu=function(ev){
  try{ if(ev&&ev.stopPropagation) ev.stopPropagation(); }catch(e){}
  var m=$("langMenu"); if(!m) return;
  var willOpen=m.classList.contains("hidden");
  closeTopMenus("lang");
  if(willOpen){ m.classList.remove("hidden"); var lb2=$("langBtn"); if(lb2) lb2.setAttribute("aria-expanded","true"); }
  else { m.classList.add("hidden"); var lb3=$("langBtn"); if(lb3) lb3.setAttribute("aria-expanded","false"); }
};
window.toggleNotifPanel=function(ev){
  try{ if(ev&&ev.stopPropagation) ev.stopPropagation(); }catch(e){}
  var p=$("notifPanel"); if(!p) return;
  var willOpen=p.classList.contains("hidden");
  closeTopMenus("notif");
  var bell=$("notifBellBtn");
  if(willOpen){ p.classList.remove("hidden"); if(bell) bell.setAttribute("aria-expanded","true"); fetchNotifs(); }
  else { p.classList.add("hidden"); if(bell) bell.setAttribute("aria-expanded","false"); }
};
window.setLangUI=function(l){ try{ closeTopMenus(); }catch(e){} setLang(l); };
document.addEventListener("click",function(ev){
  try{
    var menu=$("publicMenuPanel"),menuButton=$("publicMenuToggle");
    if(menu&&menuButton&&menu.classList.contains("open")){
      if(menuButton.contains(ev.target)) return;
      if(menu.contains(ev.target)){
        if(ev.target.closest&&ev.target.closest("a,button")) closeMobileNav();
      }else closeMobileNav();
    }
    if(ev.target&&ev.target.closest&&ev.target.closest(".lang-wrap")) return;
    if(ev.target&&ev.target.closest&&ev.target.closest(".acct-wrap")) return;
    closeTopMenus();
  }catch(e){}
});
var PORTAL_CARDS={
  parent:["cardParentKids","cardAvailability","cardSched","cardQuiz","cardHw","cardFees","cardCerts","cardComplaint","cardMaterial","cardGroup"],
  student:["cardAvailability","cardSched","cardQuiz","cardHw","cardFees","cardCerts","cardComplaint","cardMaterial"],
  teacher:["cardTeacher","cardAvailability","cardSched","cardQuiz","cardHw","cardMaterial","cardPay","cardComplaint","cardGroup"],
  admin:["cardAdminUsers","cardManage","cardStudents","cardRequests","cardAvailability","cardSched","cardFees","cardCerts","cardPay","cardComplaint","cardMaterial","cardGroup"]
};var PORTAL_ROLE={parent:"parent",student:"student",teacher:"teacher",admin:"admin"};
var PARENT_PANES={children:["cardParentKids"],addChild:[],availability:["cardAvailability"],classes:["cardSched","cardGroup"],homework:["cardHw"],quizzes:["cardQuiz"],fees:["cardFees"],certs:["cardCerts"],feedback:["cardComplaint"],materials:["cardMaterial"]};
var STUDENT_PANES={home:["cardStudentSelf"],profile:["cardStudentProfile"],profileImage:["cardStudentProfileImage"],availability:["cardAvailability"],classes:["cardSched"],homework:["cardHw"],quizzes:["cardQuiz"],fees:["cardFees"],certs:["cardCerts"],feedback:["cardComplaint"],materials:["cardMaterial"]};
var currentParentTab="children";
var addChildMode=false;
var currentStudentTab="home";
function guardPortal(name){
  try{
    var need=PORTAL_ROLE[name]; if(!need) return;
    var host=$("view-"+name); if(!host) return;
    var old=document.getElementById("portalGuard-"+name); if(old&&old.parentNode) old.parentNode.removeChild(old);
    if(!currentUser){
      if(need==="teacher"||need==="admin"){
        var d=document.createElement("div"); d.id="portalGuard-"+name; d.className="card";
        d.innerHTML="<b>"+need.charAt(0).toUpperCase()+need.slice(1)+" Dashboard</b> — <span class='muted'>login first to use these tools.</span> <button class='btn green small' onclick=\"showView('account')\">Go to login</button>";
        var main=host.querySelector(".dash-main")||host; main.insertBefore(d,main.firstChild);
      }
      return;
    }
    var r=currentUser.role;
    if(r==="admin") return;
    if(r!==need){
      var d2=document.createElement("div"); d2.id="portalGuard-"+name; d2.className="card";
      d2.style.borderColor="var(--gold)";
      d2.innerHTML="<span class='muted'>You are logged in as <b>"+esc(currentUser.name)+"</b> ("+esc(r)+").</span> <button class='btn green small' onclick=\"goPortal()\">Go to my "+esc(r)+" dashboard</button>";
      var main2=host.querySelector(".dash-main")||host; main2.insertBefore(d2,main2.firstChild);
    }
  }catch(e){}
}
var portalMoved=false;
var ADMIN_PANES={
  home:["cardTodo","cardRequests"],
  teachers:["cardTeacherMgmt"],
  users:["cardAdminUsers"],
  courses:["cardManage"],
  packages:["cardPackages"],
  reviews:["cardReviews"],
  students:["cardStudents"],
  finance:["cardFees"],
  salaries:["cardPay"],
  classes:["cardAvailability","cardSched","cardGroup"],
  certificates:["cardCerts"],
  materials:["cardMaterial"],
  feedback:["cardComplaint"],
  website:["cardSiteContact","cardSiteBrand","cardSiteHero","cardSitePolicy","cardSiteNews","cardSiteSteps","cardSiteFaq","cardSiteSlots","cardSiteProfile"],
  pages:["cardSitePageMenu","cardSitePages","cardLandingPages"]
};
var TEACHER_PANES={
  home:[],
  availability:["cardAvailability"],
  students:["cardTeacher"],
  classes:["cardSched","cardGroup"],
  homework:["cardHw"],
  quizzes:["cardQuiz"],
  materials:["cardMaterial"],
  salary:["cardPay"],
  feedback:["cardComplaint"],
  profile:["cardTeacherProfile"]
};
var currentAdminTab="home";
var currentTeacherTab="home";
function moveWebsitePageEditors(){
  var host=$("pageEditorCards");
  if(!host) return;
  ["cardSitePages","cardLandingPages"].forEach(function(id){
    var card=$(id);
    if(card&&card.parentNode!==host) host.appendChild(card);
  });
}
function applyScheduleFormRoleUI(){
  var admin=isAdmin();
  // Scheduling happens in Availability; Classes is only a review/action list.
  var form=$("schedForm"); if(form) form.classList.add("hidden");
  var req=$("scReqBtn"); if(req) req.classList.add("hidden");
  var auth=$("schedAuth");
  if(auth) auth.textContent=!currentUser?"Login to see your schedule.":(
    admin?"Classes are generated from packages and availability. Review, join as observer, or cancel a class here.":
    currentUser.role==="teacher"?"Your upcoming classes are below. Join any scheduled class during its fixed time; it starts and ends automatically.":
    currentUser.role==="student"?"Your upcoming classes are below. To get a class, send 2–3 preferred times in Availability.":
    "Your upcoming classes are below.");
}
window.switchAdminTab=function(t){
  var classroomPane=document.getElementById("classroomDashboardPane"); if(classroomPane){ var wasInClassroom=!classroomPane.classList.contains("hidden"); classroomPane.classList.add("hidden"); if(wasInClassroom){ currentView="admin"; try{ history.replaceState(null,"","/admin"); }catch(e){} } }
  if(!ADMIN_PANES[t]) t="home";
  currentAdminTab=t;
  if(t==="pages") moveWebsitePageEditors();
  var labels={home:"Home",teachers:"Teachers",users:"Users",courses:"Courses",packages:"Packages",reviews:"Reviews",students:"Students",finance:"Student Fees",salaries:"Salaries",classes:"Classes",certificates:"Results",materials:"Materials",feedback:"Feedback",website:"Site Settings",pages:"Pages"};
  var title=$("adminDashTitle"); if(title) title.textContent=labels[t]||"Home";
  Object.keys(ADMIN_PANES).forEach(function(k){ var el=$("atab-"+k); if(el) el.classList.toggle("hidden",k!==t); });
  document.querySelectorAll("[data-adtab]").forEach(function(b){
    b.classList.toggle("active",b.getAttribute("data-adtab")===t);
  });
  var ug=document.getElementById("adminUsersGroup"); if(ug){ if(["teachers","students"].indexOf(t)>-1) ug.classList.add("open"); else ug.classList.remove("open"); }
  var adminNav=$("adminDashNav"); if(adminNav) adminNav.querySelectorAll("button[data-adtab]").forEach(function(b){ var label=b.querySelector(".nav-lbl"); if(label){ b.setAttribute("aria-label",label.textContent.trim()); b.setAttribute("title",label.textContent.trim()); } });
  var avIntro=$("avIntro"), avTitle=$("cardAvailability")&&$("cardAvailability").querySelector("h3"), groupTip=$("groupClassTip");
  if(t==="classes"){ if(avIntro) avIntro.textContent="Review availability requests and class scheduling details. Use the class list below to manage scheduled sessions."; if(avTitle) avTitle.textContent="Availability Requests & Class Timetable"; }
  if(groupTip) groupTip.classList.add("hidden");
  if(t==="home"&&isAdmin()){ loadTodo(); loadRequests(); }
  if(t==="teachers"&&isAdmin()){ loadCatalog().then(function(){ renderMgr(); }); loadTeacherPending(); loadTeacherProfileChanges(); }
  if(t==="users"&&isAdmin()) loadAdminUsers();
  if(t==="courses"&&isAdmin()){ loadCatalog().then(function(){ renderMgr(); }); }
  if(t==="packages"&&isAdmin()){ loadCatalog().then(function(){ renderMgr(); }); }
  if(t==="reviews"&&isAdmin()){ loadCatalog().then(function(){ renderMgr(); }); }
  if(t==="finance"&&isAdmin()){ loadFees(); }
  if(t==="website"&&isAdmin()){ renderSiteSettingsLinks(); loadCatalog().then(function(){ renderMgr(); fillSettingsForm(); }); }
  if(t==="pages"&&isAdmin()){ loadCatalog().then(function(){ renderMgr(); renderLandingAdmin(); renderWebsitePagesMenu(); fillSettingsForm(); }); }
  if(t==="students"&&isAdmin()){ loadStudents(); }
  if(t==="classes"&&isAdmin()){ applyScheduleFormRoleUI(); loadSchedule(); loadAvailability(); }
  if(t==="certificates"&&isAdmin()){ loadAdminCerts(); }
  if(t==="feedback"&&isAdmin()) loadComplaints();
};
window.switchTeacherTab=function(t){
  var classroomPane=document.getElementById("classroomDashboardPane"); if(classroomPane){ var wasInClassroom=!classroomPane.classList.contains("hidden"); classroomPane.classList.add("hidden"); if(wasInClassroom){ currentView="teacher"; try{ history.replaceState(null,"","/teacher"); }catch(e){} } }
  if(!TEACHER_PANES[t]) t="home";
  currentTeacherTab=t;
  var labels={home:"Home",availability:"Availability",students:"My Students",classes:"Classes",homework:"Homework",quizzes:"Quizzes",salary:"Salary",inbox:"Messages",feedback:"Feedback",materials:"Materials",profile:"My Profile"};
  var title=$("teacherDashTitle"); if(title) title.textContent=labels[t]||"Home";
  var tv=$("view-teacher");
  if(tv){
    tv.querySelectorAll(".dash-pane[id^='ttab-']").forEach(function(el){
      el.classList.toggle("hidden", el.id!=="ttab-"+t);
    });
  } else {
    Object.keys(TEACHER_PANES).forEach(function(k){ var el=$("ttab-"+k); if(el) el.classList.toggle("hidden",k!==t); });
  }
  document.querySelectorAll('#view-teacher [data-ttab]').forEach(function(b){
    b.classList.toggle("active",b.getAttribute("data-ttab")===t);
    var label=b.querySelector(".nav-lbl"); if(label){ b.setAttribute("aria-label",label.textContent.trim()); b.setAttribute("title",label.textContent.trim()); }
  });
  var avIntro=$("avIntro"), avTitle=$("cardAvailability")&&$("cardAvailability").querySelector("h3"), groupTip=$("groupClassTip");
  if(t==="availability"){ if(avTitle) avTitle.textContent="Your Teaching Availability"; if(avIntro) avIntro.textContent="Review open class requests for your assigned courses and mark the times you are available to teach."; }
  if(t==="classes"){ if(avTitle) avTitle.textContent="Your Class Timetable"; if(avIntro) avIntro.textContent="Review your upcoming classes and scheduled sessions. Class assignments are managed by the admin."; }
  if(groupTip) groupTip.classList.add("hidden");
  try{
    var isT=isTeacher();
    if(!isT) return;
    if(t==="home"){ loadTeacherOverview(); }
    if(t==="students"){ renderTeacherPanel(); }
    if(t==="profile"){ loadMyProfile(); }
    if(t==="availability"){ loadAvailability(); }
    if(t==="classes"){ applyScheduleFormRoleUI(); loadSchedule(); loadAvailability(); }
    if(t==="homework"){ loadHw(); }
    if(t==="quizzes"){ loadQuizzes(); }
    if(t==="salary"){ loadPayrolls(); }
    if(t==="inbox"){ loadInbox(); }
    if(t==="feedback"){ loadComplaints(); }
    if(t==="materials"){ loadMaterials(); }
  }catch(e){}
};
window.switchParentTab=function(t,childId){
  var classroomPane=document.getElementById("classroomDashboardPane"); if(classroomPane){ var wasInClassroom=!classroomPane.classList.contains("hidden"); classroomPane.classList.add("hidden"); if(wasInClassroom){ currentView="parent"; try{ history.replaceState(null,"","/parent"); }catch(e){} } }
  if(!PARENT_PANES[t]) t="children";
  currentParentTab=t;
  if(t==="classes") window.parentScheduleStudentId=childId||"";
  if(t==="availability"&&childId) window.parentAvailabilityStudentId=String(childId);
  var groupTip=$("groupClassTip"); if(groupTip) groupTip.classList.remove("hidden");
  var avIntro=$("avIntro"), avTitle=$("cardAvailability")&&$("cardAvailability").querySelector("h3");
  if(avTitle) avTitle.textContent="Availability & Class Timetable";
  if(avIntro) avIntro.textContent="Choose your course, then pick a package or send custom availability. Each course locks for 30 days after scheduling; other courses stay editable.";
  Object.keys(PARENT_PANES).forEach(function(k){ var el=$("ptab-"+k); if(el) el.classList.toggle("hidden",k!==t); });
  document.querySelectorAll("[data-ptab]").forEach(function(b){ b.classList.toggle("active",b.getAttribute("data-ptab")===t); });
  try{
    if(!currentUser||currentUser.role!=="parent") return;
    if(t==="children") loadMyRegs();
    if(t==="availability") loadAvailability();
    if(t==="classes") loadSchedule(childId||"");
    if(t==="homework") loadHw();
    if(t==="quizzes") loadQuizzes();
    if(t==="fees") loadFees();
    if(t==="certs") loadMyCerts();
    if(t==="messages") loadInbox();
    if(t==="feedback"){
      // The shared feedback card is moved into this pane when the parent portal mounts.
      // Re-apply its parent controls here so the tab works even if auth rendering ran
      // before the card was mounted into the dashboard.
      var feedbackCard=$("cardComplaint"), feedbackButtons=$("compModalBtns"), feedbackAuth=$("compAuth");
      if(feedbackCard && currentUser.role==="parent"){
        if(feedbackAuth) feedbackAuth.textContent="Share a suggestion or complaint with the academy, or write a review about your experience.";
        if(feedbackButtons) feedbackButtons.classList.remove("hidden");
      }
      loadComplaints();
    }
    if(t==="materials") loadMaterials();
  }catch(e){ toast("Could not open this section: "+friendlyErr(e)); }
};
window.switchStudentTab=function(t){
  var classroomPane=document.getElementById("classroomDashboardPane"); if(classroomPane){ var wasInClassroom=!classroomPane.classList.contains("hidden"); classroomPane.classList.add("hidden"); if(wasInClassroom){ currentView="student"; try{ history.replaceState(null,"","/student"); }catch(e){} } }
  if(!STUDENT_PANES[t]) t="home";
  currentStudentTab=t;
  var avIntro=$("avIntro"), avTitle=$("cardAvailability")&&$("cardAvailability").querySelector("h3");
  if(avTitle) avTitle.textContent="Availability & Class Timetable";
  if(avIntro) avIntro.textContent="Choose your course, then pick a package or send custom availability. Each course locks for 30 days after scheduling; other courses stay editable.";
  var groupTip=$("groupClassTip"); if(groupTip) groupTip.classList.add("hidden");
  Object.keys(STUDENT_PANES).forEach(function(k){ var el=$("stab-"+k); if(el) el.classList.toggle("hidden",k!==t); });
  document.querySelectorAll("[data-stab]").forEach(function(b){ b.classList.toggle("active",b.getAttribute("data-stab")===t); });
  try{
    if(!currentUser||currentUser.role!=="student") return;
    if(t==="home") loadStudentSelf();
    if(t==="availability") loadAvailability();
    if(t==="classes") loadSchedule();
    if(t==="homework") loadHw();
    if(t==="quizzes") loadQuizzes();
    if(t==="fees") loadFees();
    if(t==="certs") loadMyCerts();
    if(t==="messages") loadInbox();
    if(t==="feedback") loadComplaints();
    if(t==="materials") loadMaterials();
  }catch(e){}
};
window.scrollTodo=function(id){ var el=document.getElementById(id); if(el) el.scrollIntoView(); };
function layoutPortal(name){
  if(!portalMoved){
    portalMoved=true;
    var au=$("adminUsersWrap"), sa=$("slotAdminUsers"); if(au&&sa){ sa.textContent=""; sa.appendChild(au); }
    var mw=$("manageWrap"), sm=$("slotManage"); if(mw&&sm){ sm.textContent=""; sm.appendChild(mw); }
  }
  if(name==="admin"){
    try{
      Object.keys(ADMIN_PANES).forEach(function(p){
        var pane=$("atab-"+p); if(!pane) return;
        ADMIN_PANES[p].forEach(function(id){ var el=document.getElementById(id); if(el) pane.appendChild(el); });
      });
      switchAdminTab(currentAdminTab);
    }catch(e){}
    return;
  }
  if(name==="teacher"){
    try{
      Object.keys(TEACHER_PANES).forEach(function(p){
        var pane=$("ttab-"+p); if(!pane) return;
        TEACHER_PANES[p].forEach(function(id){ var el=document.getElementById(id); if(el) pane.appendChild(el); });
      });
      switchTeacherTab(currentTeacherTab || "home");
    }catch(e){}
    return;
  }
  if(name==="parent"){
    try{
      Object.keys(PARENT_PANES).forEach(function(p){
        var pane=$("ptab-"+p); if(!pane) return;
        PARENT_PANES[p].forEach(function(id){ var el=document.getElementById(id); if(el) pane.appendChild(el); });
      });
      switchParentTab(currentParentTab);
    }catch(e){}
    return;
  }
  if(name==="student"){
    try{
      Object.keys(STUDENT_PANES).forEach(function(p){
        var pane=$("stab-"+p); if(!pane) return;
        STUDENT_PANES[p].forEach(function(id){ var el=document.getElementById(id); if(el) pane.appendChild(el); });
      });
      switchStudentTab(currentStudentTab);
    }catch(e){}
    return;
  }
  var c=$("cards_"+name); if(!c||!PORTAL_CARDS[name]) return;
  PORTAL_CARDS[name].forEach(function(id){ var el=document.getElementById(id); if(el) c.appendChild(el); });
}
function liveClassRoleFromPath(){
  var m=/^\/liveclass\/(admin|teacher|student|parent)\/?$/.exec((location.pathname||"").replace(/\/+$/,"")||"/");
  return m?m[1]:"";
}
function liveClassRoleForUser(){
  return currentUser&&["admin","teacher","student","parent"].indexOf(currentUser.role)>=0?currentUser.role:"";
}
window.showView=function(name){
  if(name!=="register"&&addChildMode) addChildMode=false;
  if(name==="register"&&!addChildMode){
    var rt=$("regTitle"),ri=$("regIntro"),rc=$("regChildCount"),rs=$("regSelf"),rk=$("regKindChoices"),rb=$("rgBtnFam");
    if(rt) rt.textContent="Register";
    if(ri) ri.textContent="Create your login in seconds. No waiting for approval — your login works instantly.";
    if(rc) rc.classList.remove("hidden");
    if(rs) rs.classList.remove("hidden");
    if(rk) rk.classList.remove("hidden");
    if(rb) rb.textContent="Create family accounts";
  }
  var classroomRequested=name==="classroom";
  var classroomUrl=liveClassRoleFromPath()?location.pathname+location.search:"/classroom";
  var portalRole=classroomRequested&&currentUser?(
    currentUser.role==="admin"?"admin":
    currentUser.role==="teacher"?"teacher":
    currentUser.role==="student"?"student":"parent"
  ):name;
  if(classroomRequested&&!currentUser){
    name="account";
    toast("Login to continue — your portal opens after login.");
  }else if(classroomRequested){
    name=portalRole;
  }
  if(name==="dashboard") name="account";
  if(!currentUser&&["parent","student","teacher","admin","classroom"].indexOf(name)>=0){
    name="account";
    toast("Login to continue — your portal opens after login.");
  }
  if(currentUser&&currentUser.role==="student"&&["parent","teacher","admin","register","tregister"].indexOf(name)>=0){
    name="student";
  }  ["home","register","tregister","classroom","parent","student","teacher","admin","account","legal"].forEach(function(v){
    var el=$("view-"+v); if(el) el.classList.toggle("hidden", v!==name);
  });
  var portalMode=["parent","student","teacher","admin"].indexOf(name)>=0;
  var publicMode=["home","register","tregister"].indexOf(name)>=0;
  var publicSite=["home","register","tregister","account","legal"].indexOf(name)>=0;
  document.body.classList.toggle("registration-mode",name==="register");
  document.body.classList.toggle("portal-mode",portalMode);
  document.body.classList.toggle("home-mode",name==="home");
  document.body.classList.toggle("public-mode",publicMode);
  document.body.classList.toggle("public-site",publicSite);
  document.querySelectorAll("#mainNav button").forEach(function(b){
    b.classList.toggle("active", b.getAttribute("data-view")===name);
  });
  var n=$("mainNav"); if(n) n.classList.remove("open");
  currentView=classroomRequested&&currentUser?"classroom":name;
  syncHomeHeaderActions();
  try{ updateTrialVisibility(); }catch(e){}
  try{
    if(classroomRequested){
      history.replaceState(null,"",currentUser?"/classroom":classroomUrl);
    }else{
      if(currentUser&&liveClassRoleFromPath()) history.replaceState(null,"","/");
      history.replaceState(null,"",name==="home"?"/":"/"+name+(name==="register"?location.search:""));
    }
  }catch(e){}
  window.scrollTo(0,0);
  if(PORTAL_CARDS[name]) layoutPortal(name);
  guardPortal(name);
  if(name==="register"){ try{ regKindUI(); }catch(e){} }
  if(classroomRequested&&currentUser){
    var modal=document.getElementById("classroomModal");
    if(!modal){
      modal=document.createElement("section");
      modal.id="classroomModal";
      modal.className="classroom-modal hidden";
      modal.setAttribute("role","dialog");
      modal.setAttribute("aria-modal","true");
      modal.setAttribute("aria-label","Live classroom");
      modal.innerHTML="<div class='classroom-modal-panel'><div class='classroom-modal-header'><div><strong>Live Classroom</strong><span>"+esc(portalRole.charAt(0).toUpperCase()+portalRole.slice(1))+" session</span></div><button class='classroom-modal-close' type='button' aria-label='Close classroom' onclick='closeClassroomModal()'>&times;</button></div><div class='classroom-modal-body' id='classroomModalBody'></div></div>";
      document.body.appendChild(modal);
    }
    var mount=document.getElementById("classroomModalBody");
    var classroom=document.getElementById("view-classroom");
    if(mount&&classroom){
      mount.appendChild(classroom);
      classroom.classList.remove("hidden");
    }
    modal.classList.remove("hidden");
    document.body.classList.add("classroom-modal-open");
    applyClassroomRoleUI();
    loadLiveRooms();
  }else{
    var modalClose=document.getElementById("classroomModal");
    if(modalClose) modalClose.classList.add("hidden");
    document.body.classList.remove("classroom-modal-open");
    var cv=document.getElementById("view-classroom");
    if(cv) cv.classList.add("hidden");
  }
  if((name==="parent"||name==="student")&&currentUser) loadAvailability();
};
window.footerGo=function(id){ showView("home"); setTimeout(function(){ try{ var el=document.getElementById(id); if(el) el.scrollIntoView({block:"start"}); }catch(e){} },120); };
window.legalGo=function(id){
  try{ closeTopMenus(); }catch(e){}
  showView("legal");
  setTimeout(function(){ try{ var el=document.getElementById(id); if(el) el.scrollIntoView({block:"start"}); }catch(e){} },120);
};
window.goPortal=function(){
  if(!currentUser){ showView("account"); return; }
  var r=currentUser.role;
  if(r==="admin") currentAdminTab="home";
  if(r==="teacher") currentTeacherTab="home";
  if(r==="student") currentStudentTab="home";
  if(r==="parent") currentParentTab="children";
  showView(r==="admin"?"admin":r==="teacher"?"teacher":r==="student"?"student":"parent");
};
function renderNav(){
  try{
    var map={};
    document.querySelectorAll("#mainNav button").forEach(function(b){ map[b.getAttribute("data-view")]=b; });
    Object.keys(map).forEach(function(k){ map[k].classList.add("hidden"); });
    var show=function(v){ if(map[v]) map[v].classList.remove("hidden"); };
    if(currentUser){
      var role=currentUser.role;
      show(role==="admin"||role==="teacher"||role==="student"||role==="parent"?role:"parent");
      show("classroom");
    }else{
      show("register");
      show("account");
      show("classroom");
    }
    try{ var mn=$("mainNav"); if(mn){ var anyVis=false; mn.querySelectorAll("button").forEach(function(b){ if(!b.classList.contains("hidden")) anyVis=true; }); mn.style.display=anyVis?"":"none"; } }catch(e3){}
    
  }catch(e){}
}
/* frontpage has no role modes; portals are chosen by login role. */

/* ---------- render static ---------- */
function activeCourses(){ return COURSES.filter(function(c){return c.active!==false;}); }
function activePackages(){ return PACKAGES.filter(function(p){return p.active!==false;}); }
function packageDuration(p){ return +(((p||{}).durationMin)||30); }
function clampMinutes(v, fallback){
  var n=parseInt(v,10);
  if(isNaN(n)) n=parseInt(fallback,10)||30;
  return Math.max(15, Math.min(180, n));
}
function avFormat12(v){
  var s=String(v||"").trim();
  if(!s) return "";
  var m=s.match(/^(\d{1,2}):(\d{2})$/);
  if(!m) return s;
  var h=parseInt(m[1],10), min=m[2], ap=h>=12?"PM":"AM";
  h=h%12; if(!h) h=12;
  return h+":"+min+ap;
}
function avActivePackageSlots(p){
  return ((p&&p.slots)||[]).filter(function(s){ return s&&s.active!==false; }).slice().sort(function(a,b){
    return (+a.order||0)-(+b.order||0) || (+a.weekday||0)-(+b.weekday||0) || String(a.startTime||a.startTs||"").localeCompare(String(b.startTime||b.startTs||""));
  });
}
function avPackageNameLabel(p){
  var slots=avActivePackageSlots(p);
  var first=slots[0]||{};
  var time=avFormat12(first.startTime||first.startTs||first.time||"");
  return (p&&p.name?p.name:"Package")+": "+packageDuration(p)+" Minutes"+(time?" at "+time:"");
}
function avPackagePriceLabel(p){ return (+((p&&p.price)||0))+"$"; }
function avPackageOptionLabel(p){ return avPackageNameLabel(p)+" "+avPackagePriceLabel(p); }
function avPackageDayNumbers(p){
  var seen={}, out=[];
  avActivePackageSlots(p).forEach(function(s){
    if(s.weekday!=null && !seen[s.weekday]){ seen[s.weekday]=1; out.push(+s.weekday); }
  });
  if(!out.length){
    var txt=String((p&&p.days)||"");
    var short=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    short.forEach(function(d,i){ if(new RegExp("\\b"+d+"\\b","i").test(txt)) out.push(i); });
  }
  return out.sort(function(a,b){ return a-b; });
}
function avDayChips(days){
  if(!days||!days.length) return "<span class='muted' style='font-size:12px'>Days confirmed by admin.</span>";
  return days.map(function(d){ return "<span class='av-day-pill'>"+esc(avWeekdayLabel(d))+"</span>"; }).join("");
}
function avPackageKey(p){ return String((p&&(p.id||p.slug||p.name))||""); }
function syncAvPackageList(){
  var p=avSelectedPackage(), chosen=p?avPackageKey(p):"";
  document.querySelectorAll("#avPackageList .av-package-item").forEach(function(btn){
    btn.classList.toggle("selected", btn.getAttribute("data-key")===chosen);
  });
}
function renderAvPackageList(course){
  var box=$("avPackageList"); if(!box) return;
  var list=packagesForCourse(course);
  if(!list.length){ box.innerHTML="<div class='muted' style='font-size:12px;padding:10px'>No packages are configured for this course yet.</div>"; syncAvPackageList(); return; }
  box.innerHTML=list.map(function(p,i){
    return "<button type='button' class='av-package-item' data-key='"+esc(avPackageKey(p))+"' onclick='chooseAvPackage("+i+")' title='Select "+esc(avPackageOptionLabel(p))+"'>"+
      "<div class='av-package-row'><span class='av-package-option'>"+esc(avPackageNameLabel(p))+"</span><span class='av-package-price'>"+esc(avPackagePriceLabel(p))+"</span></div>"+
      "<div class='av-day-chips'>"+avDayChips(avPackageDayNumbers(p))+"</div></button>";
  }).join("");
  syncAvPackageList();
}
window.chooseAvPackage=function(i){
  var course=($("avCourse")||{}).value||"", p=packagesForCourse(course)[i];
  if(!p) return;
  var sel=$("avPackage"); if(sel) sel.value=avPackageKey(p);
  syncAvPackageList();
  submitPackageRequest();
};
function packageCourseId(p){ return (p&&((p.courseId||p.course||"")+"")).trim(); }
function packagesForCourse(course){
  var c=String(course||"").trim().toLowerCase();
  var list=activePackages().filter(function(p){
    var pc=packageCourseId(p);
    if(!c) return true;
    if(!pc) return true;
    return pc.toLowerCase()===c || String(p.courseName||"").trim().toLowerCase()===c;
  });
  return list.length?list:activePackages();
}
function fillPackageSelect(sel, includeBlank, course, includeCustom){
  if(!sel) return;
  var keep=sel.value;
  sel.innerHTML="";
  if(includeBlank){ var b=document.createElement("option"); b.value=""; b.textContent=includeBlank===true?"- select package -":String(includeBlank); sel.appendChild(b); }
  packagesForCourse(course).forEach(function(p){
    var o=document.createElement("option"); o.value=p.id||p.slug||p.name;
    o.textContent=avPackageOptionLabel(p);
    o.dataset.pkg=JSON.stringify({id:p.id||p.slug||"",name:p.name||"",price:+p.price||0,durationMin:packageDuration(p),days:p.days||"",slots:p.slots||[]});
    sel.appendChild(o);
  });
  if(includeCustom){ var c=document.createElement("option"); c.value="__custom__"; c.textContent="Custom package (request teacher availability)"; sel.appendChild(c); }
  if(keep && Array.prototype.some.call(sel.options,function(o){return o.value===keep;})) sel.value=keep;
}
function selectedPackageMeta(sel){
  if(!sel) return null;
  var opt=sel.options[sel.selectedIndex]; if(!opt||!opt.dataset.pkg) return null;
  try{ return JSON.parse(opt.dataset.pkg); }catch(e){ return null; }
}
function renderPackageInfo(targetId, pkg, mode){
  var el=$(targetId); if(!el) return;
  if(mode==="custom"){
    el.innerHTML="<div class='muted' style='font-size:12px'>Custom signup package: add at least 3 preferred time options. The admin will arrange teacher availability and generate the fee voucher after assignment.</div>";
    return;
  }
  if(!pkg){ el.innerHTML=""; return; }
  var slots=(pkg.slots||[]).filter(function(s){return s&&s.active!==false;});
  var days=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  var slotHtml=slots.length?("<div style='margin-top:6px'><b style='font-size:12px'>Fixed timetable (teacher available)</b><ul class='muted' style='margin:4px 0 0 18px;font-size:12px'>"+slots.map(function(s){
    var when=((s.weekday!=null?days[s.weekday]||"": "")+" "+(s.startTime||"")).trim();
    return "<li>"+esc(s.label||when||"Slot")+" "+(when?("<span>("+esc(when)+")</span>"):"")+(s.teacherName?" - "+esc(s.teacherName):"")+"</li>";
  }).join("")+"</ul></div>"):"<div class='muted' style='font-size:12px;margin-top:6px'>No fixed timetable slots configured yet; admin will confirm schedule.</div>";
  el.innerHTML="<div style='font-size:12px;border:1px solid var(--line);border-radius:10px;padding:8px;background:#fafcfb'><b>"+esc(pkg.name)+"</b> - $"+(+pkg.price||0)+"/mo, "+(+pkg.durationMin||30)+" min. "+esc(pkg.days||"")+slotHtml+"<div class='muted' style='margin-top:6px'>Fee voucher is generated after selecting this package. Class starts after fee payment is confirmed.</div></div>";
}
function activeTeachers(){ return TEACHERS.filter(function(t){ return t.active!==false&&(t.courses instanceof Array&&t.courses.length); }); }
function courseNameById(id){ for(var i=0;i<COURSES.length;i++){ if(COURSES[i].id===id) return COURSES[i].name; } return ""; }
function teacherCourseNames(t){
  if(!(t.courses instanceof Array)||!t.courses.length) return "";
  var ns=[]; for(var i=0;i<t.courses.length;i++){ var n=courseNameById(t.courses[i]); if(n) ns.push(n); }
  return ns.join(", ");
}
async function loadCatalog(){
  try{
    var t=await rpc("listTeachers",{});
    if(t&&t.teachers instanceof Array) TEACHERS=t.teachers;
  }catch(e){}
  try{
    var c=await rpc("listCourses",{});
    if(c&&c.courses instanceof Array){ COURSES=c.courses; COURSE_CATALOG_LOADED=true; }
  }catch(e){}
  try{
    var pk=await rpc("listPackages",{});
    if(pk&&pk.packages instanceof Array) PACKAGES=pk.packages;
  }catch(e){}
  try{
    var rv=await rpc("listReviews",{});
    if(rv&&rv.reviews instanceof Array) REVIEWS=rv.reviews;
  }catch(e){}
  try{
    var lps=await rpc("listLandingPages",{});
    if(lps&&lps.landingPages instanceof Array) LANDING_PAGES=lps.landingPages;
  }catch(e){}
  try{
    var ct=await rpc("getContent",{});
    if(ct){
      if(ct.settings) SETTINGS=mergeSettings(ct.settings);
      if(ct.faqs instanceof Array) FAQS=ct.faqs;
      if(ct.slots instanceof Array) SLOTLIST=ct.slots;
      if(ct.steps instanceof Array) STEPS=ct.steps;
      if(ct.news instanceof Array) NEWS=ct.news;
      if(ct.pages instanceof Array) PAGES=ct.pages;
      if(ct.kpis){
        KPIS=ct.kpis;
        // Hide the old placeholder claims unless the admin configured real figures.
        if(KPIS.countries==="15+") KPIS.countries="";
        if(KPIS.rating==="4.9" && !(REVIEWS||[]).some(function(r){return r.active!==false;})) KPIS.rating="";
      }
    }
  }catch(e){}
  renderStatic();
  renderMgr();
  renderLandingAdmin();
  applyCourseParam();
}
/* A course page links back with ?course=<slug> so the registration form opens
   with that course already selected. Remove the param afterwards. */
function applyCourseParam(){
  try{
    var m=/(?:^|[?&])course=([^&]+)/.exec(location.search||"");
    if(!m) return;
    var key=decodeURIComponent(m[1]).toLowerCase();
    var c=COURSES.find(function(x){return String(x.slug||x.id||"").toLowerCase()===key;}) ||
          COURSES.find(function(x){return String(x.name||"").toLowerCase()===key;});
    if(!c) return;
    var s=$("rgCourse"); if(s) s.value=c.name;
    var t=$("trialCourseInput"); if(t) t.value=c.name;
    try{ history.replaceState(null,"",location.pathname); }catch(e){}
  }catch(e){}
}
function renderStatic(){
  var cg=$("courseGrid");
  if(cg&&(COURSE_CATALOG_LOADED||!cg.children.length)){ cg.innerHTML=""; activeCourses().forEach(function(c){
    var d=document.createElement("div"); d.className="card course-card";
    var coursePhoto=optimizedCloudinaryImageUrl(c.imageUrl,640,360);
    var courseImage=coursePhoto
      ?"<img class='course-photo' src='"+esc(coursePhoto)+"' width='640' height='360' alt='"+esc(c.name)+" course lesson' loading='lazy' decoding='async'>"
      :"<div class='course-photo course-photo-placeholder' aria-hidden='true'>۞</div>";
    var courseHref="/courses/"+encodeURIComponent(c.slug||c.id||"");
    var courseDetails=[c.level,c.dur,c.classDurationMin?String(c.classDurationMin)+" min/class":"",c.daysPerWeek?String(c.daysPerWeek)+" days/week":""].filter(function(value){return String(value||"").trim();});
    var courseMeta=courseDetails.map(function(value){return "<span class='course-meta-item'>"+esc(String(value))+"</span>";}).join("");
    d.innerHTML=courseImage+"<div class='course-card-body'><div class='course-meta'>"+courseMeta+"</div><h3>"+esc(c.name)+"</h3><div class='muted'>"+esc(c.desc||"")+"</div><div class='price' style='margin:8px 0'>"+(+c.fee>0?("$"+esc(String(c.fee))+" / month"):"Fee confirmed after registration")+"</div><a class='btn line small' href='"+esc(courseHref)+"'>View Course →</a></div>";
    cg.appendChild(d);
  });
    if(!cg.children.length) cg.innerHTML="<div class='muted'>No courses are published yet — book a free trial and we'll suggest where to start.</div>";
  }
  var tg=$("teacherGrid");
  if(tg){ tg.innerHTML=""; activeTeachers().forEach(function(t){
    var initials=String(t.name||"?").split(" ").map(function(w){return w[0];}).join("").slice(0,2);
    var d=document.createElement("div"); d.className="card teacher-card";
    var tc=teacherCourseNames(t);
    var portrait=optimizedCloudinaryImageUrl(t.profileImageUrl,256,256)||"/assets/img/avatar.webp";
    d.innerHTML="<div class='avatar'><img src='"+esc(portrait)+"' width='256' height='256' alt='"+esc(t.name)+"' loading='lazy' decoding='async'></div><h4 style='margin:8px 0 2px'>"+esc(t.name)+"</h4><div><span class='tag'>"+esc(t.tag||"")+"</span>"+(t.gender?" <span class='tag'>"+esc(t.gender)+"</span>":"")+"</div><div class='muted' style='font-size:12px;margin-top:6px'>"+esc(t.spec||"")+"</div>";
    tg.appendChild(d);
  }); if(!tg.children.length){ tg.innerHTML="<div class='card teacher-card'><div class='muted' style='font-size:13px'>Our teachers will appear here once assigned to courses.</div></div>"; } }
  var reviewItems=REVIEWS.filter(function(r){return r.active!==false;});
  window.parentReviewIndex=window.parentReviewIndex||0;
  function paintParentReview(){
    var slide=$("parentReviewSlide"),dots=$("parentReviewDots");
    if(!slide) return;
    if(!reviewItems.length){
      slide.innerHTML="<div class='muted'>Parent reviews will appear here once families have shared feedback.</div>";
      if(dots) dots.innerHTML="";
      return;
    }
    window.parentReviewIndex=(window.parentReviewIndex+reviewItems.length)%reviewItems.length;
    var r=reviewItems[window.parentReviewIndex],stars="";
    for(var si=0;si<(r.stars||5);si++) stars+="★";
    var initials=String(r.name||"P").trim().split(/\\s+/).slice(0,2).map(function(w){return w.charAt(0).toUpperCase();}).join("");
    slide.innerHTML="<div class='home-parent-quote-mark'>“</div><div class='home-parent-stars'>"+stars+"</div><blockquote>"+esc(r.text)+"</blockquote><div class='home-parent-author'><span class='home-parent-avatar'>"+esc(initials)+"</span><div><b>"+esc(r.name)+"</b><small>Parent feedback</small></div></div>";
    if(dots) dots.innerHTML=reviewItems.map(function(_,di){return "<button type='button' aria-label='Show review "+(di+1)+"' class='"+(di===window.parentReviewIndex?"active":"")+"' onclick='showParentReview("+di+")'></button>";}).join("");
  }
  window.showParentReview=function(i){window.parentReviewIndex=i;paintParentReview();};
  window.changeParentReview=function(step){window.parentReviewIndex+=step;paintParentReview();};
  paintParentReview();
  var pg=$("pricingGrid");
  if(pg){
    var plans=PACKAGES.filter(function(p){return p.active!==false;}).map(function(p){
      return {n:p.name,p:"$"+p.price,pop:!!p.popular,f:[p.days||"",p.classLen||"",p.subjects||"",p.reports||"",p.support||""]};
    });
    // At most one plan may carry the "Most popular" badge.
    var popularAt=plans.findIndex(function(pl){return !!pl.pop;});
    plans.forEach(function(pl,i){pl.pop=(i===popularAt);});
    if(!plans.length){
      pg.innerHTML="<div class='muted'>Package plans will appear here once they are published.</div>";
    } else {
      var rows=[["Days",0],["Class length",1],["Subjects",2],["Reports",3],["Support",4]];
      var h="<div class='plan-scroll'><table class='plan-table'><thead><tr><th></th>"+plans.map(function(pl){
        return "<th class='"+(pl.pop?"pop":"")+"'>"+esc(pl.n)+"<br><span class='plan-price'>"+esc(pl.p)+"</span><span class='muted'> /mo</span>"+(pl.pop?"<br><span class='tag'>★ Most popular</span>":"")+"</th>";
      }).join("")+"</tr></thead><tbody>";
      h+=rows.map(function(r){
        return "<tr><td>"+esc(r[0])+"</td>"+plans.map(function(pl){ return "<td class='"+(pl.pop?"pop":"")+"'>"+esc(pl.f[r[1]])+"</td>"; }).join("")+"</tr>";
      }).join("");
      h+="</tbody><tfoot><tr><td></td>"+plans.map(function(pl){ return "<td class='"+(pl.pop?"pop":"")+"'><button class='btn "+(pl.pop?"green":"line")+" small' data-plan='"+esc(pl.n)+"'>Register</button></td>"; }).join("")+"</tr></tfoot></table></div>";
      pg.innerHTML=h;
      pg.querySelectorAll("button[data-plan]").forEach(function(b){ b.onclick=function(){ showView("register"); }; });
    }
  }
  var rt=$("reviewTrack");
  if(rt){
    var revs=(REVIEWS.filter(function(r){return r.active!==false;}).length?REVIEWS.filter(function(r){return r.active!==false;}):FALLBACK_REVIEWS);
    rt.innerHTML=revs.map(function(r){
      var st=""; for(var i=0;i<(r.stars||5);i++) st+="★";
      return "<div class='card rev-card'><div style='color:var(--gold);font-weight:800'>"+esc(st)+"</div><p style='font-size:13px'>\""+esc(r.text)+"\"</p><div class='muted' style='font-size:12px'>— "+esc(r.name)+"</div></div>";
    }).join("");
    if(rt.children.length) rt.innerHTML+=rt.innerHTML;
  }
  var tc=$("trialCourseInput"), rc=$("rgCourse");
  var prevTrial=tc?tc.value:"", prevReg=rc?rc.value:"";
  [tc,rc].forEach(function(sel){
    if(!sel) return;
    sel.innerHTML="";
    var courses=activeCourses();
    if(!courses.length){
      var empty=document.createElement("option"); empty.value=""; empty.textContent="Courses are being updated"; sel.appendChild(empty);
      sel.disabled=true;
      return;
    }
    sel.disabled=false;
    courses.forEach(function(c){
      var o=document.createElement("option"); o.value=c.name;
      o.textContent=c.name+(+c.fee>0?" — $"+c.fee+"/mo":" — Fee confirmed after registration");
      sel.appendChild(o);
    });
  });
  if(tc&&prevTrial) tc.value=prevTrial;
  if(rc&&prevReg) rc.value=prevReg;
  fillPackageSelect($("avPackage"), true);
  var mc=$("mtCourse");
  if(mc){ var pm=mc.value; mc.innerHTML=""; activeCourses().forEach(function(c){ var o=document.createElement("option"); o.value=c.name; o.textContent=c.name; mc.appendChild(o); }); if(pm) mc.value=pm; }
  var ts=$("trialSlotInput");
  [ts].forEach(function(sel){ if(!sel) return; sel.innerHTML=""; activeSlots().forEach(function(s){ var o=document.createElement("option"); o.textContent=s.label; sel.appendChild(o); }); });
  var nt=$("newsTrack");
  if(nt){ var items=activeNews().map(function(n){ return esc(n.title+(n.detail?" — "+n.detail:"")); }); var half=items.join(" &nbsp;&nbsp;✦&nbsp;&nbsp; ")+" &nbsp;&nbsp;✦&nbsp;&nbsp; "; nt.innerHTML=half+half; }
  renderSite();
  buildSurahSel("");
  var ssearch=$("surahSearch");
  if(ssearch) ssearch.oninput=function(){ buildSurahSel(ssearch.value); };
  setSurah(readerSurah,0);
}

/* ---------- dynamic site content (settings/faqs/slots/steps/pages) ---------- */
function activeSlots(){ var a=SLOTLIST.filter(function(s){return s.active!==false;}); return a.length?a:SLOTS.map(function(s,i){return {id:"s-"+(i+1),label:s,active:true};}); }
function activeNews(){ var a=NEWS.filter(function(n){return n.active!==false;}); return a.length?a:FALLBACK_NEWS; }
function activeFaqs(){ var a=FAQS.filter(function(f){return f.active!==false;}); return a.length?a:FALLBACK_FAQS; }
function activeSteps(){ var a=STEPS.filter(function(s){return s.active!==false;}); return a.length?a:FALLBACK_STEPS; }
function pageBodyHTML(body){
  return String(body||"").split(/\n\s*\n/).map(function(par){
    return "<p style='font-size:14px;line-height:1.8;margin:0 0 10px'>"+esc(par).replace(/\n/g,"<br>")+"</p>";
  }).join("");
}
function renderSite(){
  var days=+SETTINGS.trial.days||3, hrs=+SETTINGS.trial.confirmHours||24;
  var ht=$("heroTitle"); if(ht) ht.textContent=SETTINGS.hero.title||"";
  var hh=$("heroHl"); if(hh) hh.textContent=SETTINGS.hero.highlight||"";
  var hs=$("heroSub"); if(hs) hs.textContent=SETTINGS.hero.sub||"";
  var hb=$("heroBadges"); if(hb) hb.innerHTML=(SETTINGS.hero.badges||[]).map(function(b){ return "<span class='badge'>"+esc(b)+"</span>"; }).join("");
  var htb=$("heroTrialBtn"); if(htb) htb.textContent="Free "+days+"-Day Trial";
  var st0=SETTINGS.site||{};
  var bn=$("brandName"); if(bn&&(st0.brand||"").trim()) bn.textContent=st0.brand;
  var bt=$("brandTagline"); if(bt) bt.textContent=st0.tagline||"";
  var nl=$("newsLabel"); if(nl&&(st0.newsLabel||"").trim()) nl.textContent=st0.newsLabel;
  var hfb=$("homeFootBrand");
  if((st0.brand||"").trim()){
    if(hfb) hfb.textContent=st0.brand;
    document.querySelectorAll(".pf-brand-name").forEach(function(el){ el.textContent=st0.brand; });
  }
  var hft=$("homeFootTag");
  if(hft) hft.textContent=st0.tagline||"Learn Quran Online";
  document.querySelectorAll(".pf-brand-tag").forEach(function(el){ el.textContent=st0.tagline||"Learn · Practice · Excel"; });
  var social=$("homeSocialIcons"), contact=SETTINGS.contact||{};
  if(social){
    var socials=[
      {key:"whatsapp",cls:"pf-wa",url:contact.whatsapp,base:"https://wa.me/"},
      {key:"facebook",cls:"pf-fb",url:contact.facebook},
      {key:"youtube",cls:"pf-yt",url:contact.youtube},
      {key:"instagram",cls:"pf-ig",url:contact.instagram},
      {key:"tiktok",cls:"pf-tt",url:contact.tiktok},
      {key:"linkedin",cls:"pf-li",url:contact.linkedin}
    ];
    socials.forEach(function(x){
      var a=social.querySelector("."+x.cls); if(!a) return;
      var url=String(x.url||"").trim();
      if(!url){
        a.style.display="none";
        return;
      }
      if(x.key==="whatsapp"&&!/^https?:/i.test(url)) url="https://wa.me/"+url.replace(/[^0-9]/g,"");
      if(!/^https?:/i.test(url)){ a.style.display="none"; return; }
      a.style.display="";
      a.setAttribute("href",url);
      a.setAttribute("target","_blank");
      a.setAttribute("rel","noopener noreferrer");
      a.removeAttribute("onclick");
    });
  }
  try{ if((st0.brand||"").trim()) document.title=st0.brand+((st0.tagline||"").trim()?" — "+st0.tagline:""); }catch(e){}
  var email=String(contact.email||"").trim();
  var emailLink=$("topContactEmail"), emailText=$("topContactEmailText");
  if(emailLink){
    if(email){
      emailLink.href="mailto:"+email;
      emailLink.classList.remove("hidden");
      if(emailText) emailText.textContent=email;
    }else{
      emailLink.classList.add("hidden");
      emailLink.removeAttribute("href");
      if(emailText) emailText.textContent="";
    }
  }
  var phoneText="", phoneDigits="";
  [contact.display, contact.whatsapp].forEach(function(v){
    if(phoneDigits) return;
    var t=String(v||"").trim(), d=t.replace(/\D/g,"");
    if(d && d!=="923000000000" && d!=="923001234567"){ phoneText=t; phoneDigits=d; }
  });
  var phoneLink=$("topContactPhone"), phoneLabel=$("topContactPhoneText");
  if(phoneLink){
    if(phoneDigits){
      phoneLink.href="tel:"+phoneDigits;
      phoneLink.classList.remove("hidden");
      if(phoneLabel) phoneLabel.textContent=phoneText;
    }else{
      phoneLink.classList.add("hidden");
      phoneLink.removeAttribute("href");
      if(phoneLabel) phoneLabel.textContent="";
    }
  }
  var sections=SETTINGS.sections||{};
  function setSection(id,value,asHtml){
    var el=$(id); if(!el) return;
    var text=sectionText(value);
    if(asHtml) el.innerHTML=esc(text).replace(/\n/g,"<br>");
    else el.textContent=text;
  }
  var about=sections.about||{}, facts=sections.facts||{}, why=sections.why||{}, parents=sections.parents||{}, community=sections.community||{}, footer=sections.footer||{};
  setSection("homeAboutEyebrow",about.eyebrow);
  setSection("home-about-title",about.title);
  var aboutBody=$("homeAboutBody");
  if(aboutBody){
    var paras=about.paragraphs instanceof Array?about.paragraphs:[];
    aboutBody.innerHTML=paras.map(function(p){ return "<p>"+esc(sectionText(p))+"</p>"; }).join("");
  }
  setSection("homeAboutCta",about.ctaLabel);
  setSection("homeFactsEyebrow",facts.eyebrow);
  setSection("home-facts-title",facts.title);
  setSection("homeFactsSubtitle",facts.subtitle);
  setSection("homeWhyTitle",why.title,true);
  setSection("homeWhySubtitle",why.subtitle);
  setSection("homeParentsEyebrow",parents.eyebrow);
  setSection("homeParentsTitle",parents.title);
  setSection("homeParentsSubtitle",parents.subtitle);
  setSection("homeCommunityEyebrow",community.eyebrow);
  setSection("homeCommunityTitle",community.title);
  setSection("homeCommunitySubtitle",community.subtitle);
  setSection("homeCommunityCta",community.ctaLabel);
  var copyEl=$("homeFootCopyright");
  if(copyEl) copyEl.textContent=sectionText(footer.copyright||"\u00a9 {year} {site}. All rights reserved.");
  var kr=$("kpiRow");
  if(kr){
    var kv=[{v:KPIS.students,l:"Students worldwide"},{v:KPIS.teachers,l:"Certified teachers"},{v:KPIS.rating?KPIS.rating+"★":"",l:"Parent rating"},{v:KPIS.countries,l:"Countries served"}].filter(function(k){return String(k.v||"").trim()!=="";});
    kr.innerHTML=kv.map(function(k){ return "<div class='card'><b>"+esc(String(k.v))+"</b><span class='muted'>"+esc(k.l)+"</span></div>"; }).join("");
  }
  var fn=$("feeNote");
  if(fn){
    var f=SETTINGS.fees, parts=[];
    if(+f.admissionFee>0) parts.push("Admission fee: $"+Math.floor(+f.admissionFee)+" one-time"+(f.admissionWaived?" (waived this month)":"")+".");
    if(+f.familyDiscountPct>0) parts.push("Family discount: "+Math.floor(+f.familyDiscountPct)+"% off for "+Math.max(2,Math.floor(+f.familyDiscountMinKids||3))+"+ kids.");
    parts.push("Female teachers available for sisters & kids.");
    fn.textContent=parts.join(" ");
  }
  var st=$("howSteps");
  if(st) st.innerHTML=activeSteps().map(function(s){ return "<li>"+esc(s.text)+"</li>"; }).join("");
  var fq=$("faqBox");
  if(fq) fq.innerHTML=activeFaqs().map(function(x,i){ return "<details"+(i===0?" open":"")+"><summary>"+esc(x.q)+"</summary><div class='muted'>"+esc(x.a)+"</div></details>"; }).join("");
  var legalHost=$("legalPagesContent");
  if(legalHost){
    var legalIds={terms:"legalTerms",privacy:"legalPrivacy",refund:"legalRefund"};
    legalHost.innerHTML=PAGES.map(function(p){
      var slug=String(p.slug||p.id||"");
      var cardId=legalIds[slug]||("legal-page-"+slug);
      var attachment=safeUrl(p.attachment_url);
      return "<article class='card' id='"+esc(cardId)+"'><h2 style='margin-top:0'>"+esc(p.title||"")+"</h2>"+pageBodyHTML(p.body)+(attachment?"<p><a href='"+esc(attachment)+"' target='_blank' rel='noopener noreferrer'>View attached document</a></p>":"")+"</article>";
    }).join("")||"<div class='card'><p class='muted'>No legal pages have been published.</p></div>";
  }
  var c=SETTINGS.contact||{};
  var digits=String(c.whatsapp||"").replace(/\D/g,"");
  if(digits==="923000000000"||digits==="923001234567") digits="";
  var logoDark=safeImageUrl(st0.logoDarkUrl||st0.logoUrl);
  var logoLight=safeImageUrl(st0.logoLightWithTextUrl||st0.logoUrl);
  setMarkLogo(document.querySelector(".brand-mark"),logoDark);
  document.querySelectorAll(".pf-mark").forEach(function(mark){ setMarkLogo(mark,logoDark); });
  document.querySelectorAll(".home-footer-brand > span").forEach(function(mark){ setMarkLogo(mark,logoLight); });
  setSiteFavicon(st0.faviconUrl);
  var waText=digits?(c.display||c.whatsapp||""):"";
  document.querySelectorAll(".pfContact").forEach(function(el){ el.textContent=waText; });
  document.querySelectorAll(".pf-wa").forEach(function(el){
    el.style.display=digits?"":"none";
    el.href=digits?"https://wa.me/"+digits:"javascript:void(0)";
    if(!digits) el.onclick=function(e){e.preventDefault();};
  });
  [[".pf-fb",c.facebook],[".pf-yt",c.youtube],[".pf-ig",c.instagram],[".pf-tt",c.tiktok],[".pf-li",c.linkedin]].forEach(function(pair){
    document.querySelectorAll(pair[0]).forEach(function(el){
      var url=String(pair[1]||"").trim();
      if(/^https?:/i.test(url)){ el.href=url; el.target="_blank"; el.rel="noopener noreferrer"; el.style.display=""; el.style.opacity="1"; el.onclick=null; }
      else{ el.style.display="none"; el.onclick=null; }
    });
  });
  var td=$("trialDesc"); if(td) td.textContent="No payment needed for trial ("+days+"-day free). We call you to confirm timing.";
  var tb2=$("trialBtn"); if(tb2) tb2.textContent="Get Free Trial";
  try{ var prn=$("prName"); if(prn&&!prn.value&&currentUser&&currentUser.name) prn.value=currentUser.name; }catch(e){}
}

/* ---------- frontpage carousels ---------- */
window.slideTrack=function(id,dir){
  var el=$(id); if(!el) return;
  try{ el.scrollBy({left:dir*Math.min(560,el.clientWidth*0.8),behavior:"smooth"}); }
  catch(e){ el.scrollLeft+=dir*280; }
};
/* ---------- trial popup (bubble stays, form hidden until clicked) ---------- */
/* The public trial form is for new visitors; signed-in families use Availability. */
function trialAllowed(){ return !currentUser; }
function updatePublicCtas(){
  var isStudent=currentUser&&currentUser.role==="student";
  var heroJoin=$("heroJoinBtn");
  if(heroJoin){
    heroJoin.textContent=isStudent?"My Classes":"Join Live Class";
    heroJoin.onclick=isStudent?function(){ showView("student"); }:function(){ showView("classroom"); };
  }
  var howReg=$("howRegBtn"); if(howReg) howReg.classList.toggle("hidden",!!currentUser);
  var howTrial=$("howTrialBtn"); if(howTrial) howTrial.classList.toggle("hidden",!!currentUser);
  var heroTrial=$("heroTrialBtn"); if(heroTrial) heroTrial.classList.toggle("hidden",!!currentUser);
}
function updateTrialVisibility(){
  var ok=trialAllowed()&&currentView!=="classroom";
  ["heroTrialBtn","howTrialBtn"].forEach(function(id){ var el=document.getElementById(id); if(el) el.hidden=!ok; });
  var tw=$("trialWidget"); if(tw) tw.classList.toggle("hidden",!ok);
  if(!ok) toggleTrialPopup(false);
  try{ updatePublicCtas(); }catch(e){}
}
window.toggleTrialPopup=function(open){
  var p=$("trialPopup"), b=$("trialBubble"); if(!p||!b) return;
  if(open){ p.classList.remove("hidden"); b.classList.add("hidden"); }
  else{ p.classList.add("hidden"); b.classList.remove("hidden"); b.classList.remove("fall"); void b.offsetWidth; b.classList.add("fall"); }
};
window.openTrialPopup=function(){ if(!trialAllowed()){ toast("Free trial is for new visitors."); return; } var tw=$("trialWidget"); if(tw) tw.classList.remove("hidden"); toggleTrialPopup(true); };
/* ---------- draggable + auto-moving carousels ---------- */
var mqRiders=[];
function mqHalf(st){ try{ return st.t.scrollWidth/2; }catch(e){ return 0; } }
function mqWrap(st){
  var half=mqHalf(st); if(!(half>0)) return;
  var l=st.m.scrollLeft;
  if(l>=half) st.m.scrollLeft=l-half;
  else if(l<=0&&(st.last||0)>10) st.m.scrollLeft=l+half;
  st.last=st.m.scrollLeft;
}
function dragScroll(el,onAct){
  var sx=0,sl=0,down=false;
  el.addEventListener("pointerdown",function(e){
    if(e.pointerType!=null&&e.pointerType!=="mouse") return;
    down=true; sx=e.clientX; sl=el.scrollLeft; el.classList.add("grabbing");
    try{ el.setPointerCapture(e.pointerId); }catch(x){}
  });
  el.addEventListener("pointermove",function(e){
    if(!down) return;
    var dx=e.clientX-sx;
    if(Math.abs(dx)>4){ el.scrollLeft=sl-dx; if(onAct) onAct(); }
  });
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){
    el.addEventListener(ev,function(){ if(down){down=false; el.classList.remove("grabbing"); if(onAct) onAct();} });
  });
}
function wheelToH(el,onAct){
  el.addEventListener("wheel",function(e){
    if(e.shiftKey) return;
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY)) return;
    var max=el.scrollWidth-el.clientWidth;
    if(max<8) return;
    var l=el.scrollLeft;
    if((e.deltaY>0&&l<max-2)||(e.deltaY<0&&l>2)){ e.preventDefault(); el.scrollLeft=l+e.deltaY; if(onAct) onAct(); }
  },{passive:false});
}
function initMarquees(){
  try{
    document.querySelectorAll(".marquee").forEach(function(m){
      var t=m.querySelector(".marquee-track"); if(!t||m.dataset.mqInit) return;
      m.dataset.mqInit="1";
      t.style.animation="none";
      var st={m:m,t:t,paused:false,lastAct:0,last:0};
      mqRiders.push(st);
      m.addEventListener("mouseenter",function(){ st.paused=true; });
      m.addEventListener("mouseleave",function(){ st.paused=false; });
      var act=function(){ st.lastAct=Date.now(); };
      dragScroll(m,act);
      wheelToH(m,act);
      m.addEventListener("touchstart",act,{passive:true});
      m.addEventListener("touchend",act,{passive:true});
      m.addEventListener("scroll",function(){ mqWrap(st); },{passive:true});
    });
    document.querySelectorAll(".hcar-track").forEach(function(el){
      if(el.dataset.mqInit) return; el.dataset.mqInit="1";
      dragScroll(el,null);
      wheelToH(el,null);
    });
    if(!window.__mqRAF){ window.__mqRAF=true; mqTick(); }
  }catch(e){}
}
function mqTick(){
  try{
    var reduce=false; try{ reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
    if(!reduce){
      var now=Date.now();
      mqRiders.forEach(function(st){
        if(st.paused) return;
        if(now-st.lastAct<3000) return;
        if(!st.m.isConnected) return;
        st.m.scrollLeft+=0.6;
      });
    }
  }catch(e){}
  requestAnimationFrame(mqTick);
}

/* ---------- quran reader (full 114 surahs, lazy-loaded) ---------- */
function surahMeta(n){ for(var i=0;i<SURA_META.length;i++) if(SURA_META[i].n===n) return SURA_META[i]; return null; }
function buildSurahSel(filter){
  var ss=$("surahSel"); if(!ss) return;
  var keep=ss.value;
  var f=String(filter||"").trim().toLowerCase();
  ss.innerHTML="";
  SURA_META.forEach(function(m){
    if(f && m.name.toLowerCase().indexOf(f)<0 && String(m.n)!==f) return;
    var o=document.createElement("option"); o.value=String(m.n); o.textContent=m.n+". "+m.name+" — "+m.verses+" ayat";
    ss.appendChild(o);
  });
  var ko=document.createElement("option"); ko.value="kursi"; ko.textContent="Ayatul Kursi (2:255) — offline"; ss.appendChild(ko);
  ss.value=keep&&Array.prototype.some.call(ss.options,function(op){return op.value===keep;})?keep:String(readerSurah);
  ss.onchange=function(){ if(ss.value==="kursi") setKursi(); else setSurah(+ss.value,0); };
}
function offlineVerses(n){
  var idx=OFFLINE_SURAH[n];
  if(idx===undefined) return null;
  return {list:SURAHS[idx].verses, tip:SURAHS[idx].tip, name:SURAHS[idx].name};
}
function setKursi(syncPosition){
  readerSurah="kursi"; ayahIdx=0;
  if(syncPosition!==false) sendSync({kind:"highlight",surah:readerSurah,ayah:ayahIdx});
  readerVerses=[SURAHS[6].verses[0]];
  renderQuran(SURAHS[6].name, SURAHS[6].tip);
  var ss=$("surahSel"); if(ss) ss.value="kursi";
  var st=$("quranStatus"); if(st) st.textContent="Offline copy • Ayatul Kursi";
}
async function setSurah(n, ayah, syncPosition){
  readerSurah=n; ayahIdx=ayah||0;
  if(syncPosition!==false) sendSync({kind:"highlight",surah:readerSurah,ayah:ayahIdx});
  var ss=$("surahSel"); if(ss) ss.value=String(n);
  var off=offlineVerses(n);
  var cached=surahCache[n];
  if(cached){ readerVerses=cached.list; renderQuran(cached.name, cached.tip, "Saved copy • "+cached.list.length+" ayat"); return; }
  if(off && !navigator.onLine){ readerVerses=off.list; renderQuran(off.name, off.tip, "Offline copy"); return; }
  if(off){ readerVerses=off.list; renderQuran(off.name, off.tip, "Offline copy — full text loads when online expands"); }
  else { readerVerses=null; renderQuran((surahMeta(n)||{}).name||("Surah "+n), "", "loading"); }
  if(!navigator.onLine && !off){ var st0=$("quranStatus"); if(st0) st0.textContent="Offline — short surahs above work without internet. Connect to load Surah "+n+"."; return; }
  readerLoading=true;
  var st=$("quranStatus"); if(st&&!off) st.textContent="Loading Surah "+n+" (Arabic + translation)...";
  try{
    var r=await fetch("https://api.alquran.cloud/v1/surah/"+n+"/editions/quran-uthmani,en.asad");
    var j=await r.json();
    var ar=j.data[0].ayahs, en=j.data[1].ayahs;
    var list=ar.map(function(a,i){ return {ar:a.text, en:(en[i]&&en[i].text)||""}; });
    var m=surahMeta(n);
    surahCache[n]={list:list, name:m.n+". "+m.name, tip:m.type+" • "+m.verses+" ayat • Juz "+((j.data[0].ayahs[0]&&j.data[0].ayahs[0].juz)||"")};
    try{ localStorage.setItem("nq_surah_"+n, JSON.stringify(list.slice(0,300))); }catch(e){}
    if(readerSurah===n){ readerVerses=list; if(ayahIdx>=list.length) ayahIdx=0; renderQuran(surahCache[n].name, defaultTip(n), "Arabic + translation • "+list.length+" ayat"); }
  }catch(e){
    try{
      var raw=null; try{ raw=localStorage.getItem("nq_surah_"+n); }catch(x){}
      if(raw && readerSurah===n){ var L=JSON.parse(raw); readerVerses=L; renderQuran("Surah "+n, "", "Saved copy (offline)"); }
      else if(off && readerSurah===n){ readerVerses=off.list; renderQuran(off.name, off.tip, "Offline copy (couldn't reach text server)"); }
      else if(st) st.textContent="Couldn't load Surah "+n+" — check internet and retry. Short surahs (Fatiha, Ikhlas, Kausar, Asr, Falaq, Nas) always work offline.";
    }catch(x){}
  }
  readerLoading=false;
}
function defaultTip(n){
  var m=surahMeta(n);
  if(!m) return "";
  if(n===1) return SURAHS[0].tip;
  if(n===112||n===113||n===114) return "Morning & evening adhkar — recite 3x after Fajr/Maghrib.";
  if(n===36) return "Heart of the Quran — popular for memorization.";
  if(n===67) return "Protection from the punishment of the grave — recite nightly.";
  if(n===18) return "Recite on Fridays — light between the two Fridays.";
  return (m.type||"")+" surah • "+m.verses+" ayat • take it 3–5 ayat per Sabaq.";
}
function renderQuran(name, tip, status){
  var box=$("quranBox"), tr=$("quranTrans"), tp=$("tajweedTip"), st=$("quranStatus"), si=$("surahInfo");
  var list=readerVerses;
  if(!box) return;
  if(!list){ if(st&&status) st.textContent=status; box.innerHTML=""; if(tr) tr.textContent=""; return; }
  if(st&&status) st.textContent=status;
  if(si){
    var m=typeof readerSurah==="number"?surahMeta(readerSurah):null;
    si.textContent=(m?("Surah "+m.n+" • "+m.verses+" ayat • "+m.type):"Ayatul Kursi")+" • ayah "+(ayahIdx+1)+"/"+list.length;
  }
  box.innerHTML="";
  var start=Math.max(0, Math.min(list.length-8, ayahIdx-3));
  var end=Math.min(list.length, start+8);
  if(list.length<=10){ start=0; end=list.length; }
  list.slice(start,end).forEach(function(v,i){
    var gi=start+i;
    var d=document.createElement("div"); d.className="ayah"+(gi===ayahIdx?" active":"");
    d.textContent=(gi+1)+". "+v.ar;
    d.onclick=function(){ selectAyah(gi,true); };
    box.appendChild(d);
  });
  var showTr=$("showTrans"); var on=!showTr||showTr.checked;
  if(tr) tr.textContent=on?((ayahIdx+1)+"/"+list.length+" — "+(list[ayahIdx].en||"")):"";
  if(tp) tp.textContent="Tajweed tip: "+(tip||defaultTip(readerSurah));
  var ss=$("surahSel"); if(ss&&typeof readerSurah==="number") ss.value=String(readerSurah);
  stopAyahAudio();
}
window.prevAyah=function(){ if(currentRole==="observer"||!readerVerses) return; selectAyah((ayahIdx-1+readerVerses.length)%readerVerses.length,true); };
window.nextAyah=function(){ if(currentRole==="observer"||!readerVerses) return; selectAyah((ayahIdx+1)%readerVerses.length,true); };
window.selectAyah=function(i,emit){
  if(!readerVerses||i<0||i>=readerVerses.length) return;
  ayahIdx=i; renderQuran();
  if(emit&&currentRole!=="observer"&&currentRoom&&socketOpen) sendSync({kind:"highlight",surah:readerSurah,ayah:ayahIdx});
  if(emit&&currentRole!=="observer"){ var ap=$("autoPlayChk"); if(!ap||ap.checked) playAyahAudio(true); }
};
window.syncAyah=function(){
  if(currentRole==="observer") return;
  sendSync({kind:"ayah",surah:readerSurah,ayah:ayahIdx});
  if(currentRoom&&socketOpen) sendSync({kind:"highlight",surah:readerSurah,ayah:ayahIdx});
  toast("Ayah synced to peer: Surah "+readerSurah+" ayah "+(ayahIdx+1));
};
window.setSurah=function(n,a){ if(currentRole==="observer") return; setSurah(n,a==null?0:a); };
function stopAyahAudio(){ try{ var a=$("ayahAudio"); if(a){ a.pause(); } var b=$("ayahAudioBtn"); if(b) b.textContent="▶ Listen"; }catch(e){} }
function reciterFolder(){ var s=$("reciterSel"); return (s&&s.value)||"Alafasy_128kbps"; }
function playSpeed(){ var s=$("speedSel"); return (s&&+s.value)||1; }
window.playAyahAudio=function(quiet){
  if(currentRole==="observer") return;
  var a=$("ayahAudio"); if(!a||!readerVerses||typeof readerSurah!=="number") { if(!quiet) toast("Audio needs a numbered surah (online)."); return; }
  var url="https://everyayah.com/data/"+reciterFolder()+"/"+pad3(readerSurah)+pad3(ayahIdx+1)+".mp3";
  var btn=$("ayahAudioBtn");
  if(!a.paused&&!a.ended&&a.src&&a.src.indexOf(pad3(readerSurah)+pad3(ayahIdx+1))>=0){ a.pause(); if(btn) btn.textContent="▶ Listen"; setVoiceStatus("Recitation paused — ayah "+(ayahIdx+1)+"."); return; }
  if(a.src!==url) a.src=url;
  a.playbackRate=playSpeed();
  a.play().then(function(){ if(btn) btn.textContent="⏸ Playing "+(ayahIdx+1)+"..."; setVoiceStatus("🔊 Reciting ayah "+(ayahIdx+1)+" ("+reciterName()+", "+playSpeed()+"x)."); }).catch(function(){ if(!quiet) toast("Audio blocked or offline — recite aloud instead."); });
  a.onended=function(){
    if(btn) btn.textContent="▶ Listen";
    var lp=$("loopAyahChk");
    if(lp&&lp.checked){ try{ a.currentTime=0; a.playbackRate=playSpeed(); a.play(); if(btn) btn.textContent="⏸ Playing "+(ayahIdx+1)+"..."; }catch(e){} return; }
    var ap=$("autoPlayChk");
    if(ap&&ap.checked&&readerVerses&&ayahIdx<readerVerses.length-1){ selectAyah(ayahIdx+1,false); playAyahAudio(true); }
  };
  a.onerror=function(){ if(!quiet) toast("Recitation audio unavailable — check internet or try another reciter."); };
};
function reciterName(){ var s=$("reciterSel"); if(!s) return "Alafasy"; return s.options[s.selectedIndex]?s.options[s.selectedIndex].text:"Alafasy"; }
function setVoiceStatus(t){ var v=$("voiceStatus"); if(v) v.textContent=t; }
window.speakTranslation=function(){
  if(currentRole==="observer") return;
  try{
    if(!("speechSynthesis" in window)){ toast("Translation voice not supported in this browser."); return; }
    if(window.speechSynthesis.speaking){ window.speechSynthesis.cancel(); setVoiceStatus("🔊 Translation voice stopped."); return; }
    var txt=($("quranTrans")&&$("quranTrans").textContent)||"";
    if(!txt.trim()){ toast("No translation loaded for this ayah."); return; }
    var u=new SpeechSynthesisUtterance(txt.replace(/^\d+\/\d+\s*[—-]\s*/,""));
    u.lang="en-US"; u.rate=0.95;
    u.onend=function(){ setVoiceStatus("🎙 Teacher voice is live through the mic (unmute to speak). Recitation voice plays the current ayah."); };
    window.speechSynthesis.speak(u);
    setVoiceStatus("🔊 Reading translation aloud — ayah "+(ayahIdx+1)+". Click again to stop.");
  }catch(e){ toast("Voice unavailable."); }
};
/* ---------- book page + pointer highlighter ---------- */
var ptrOn=false, lastPtrSend=0, peerPtrTimer=null;
window.toggleBookPage=function(){
  if(currentRole==="observer") return;
  var w=$("bookWrap"); if(!w) return;
  w.classList.toggle("bookpage");
  var on=w.classList.contains("bookpage");
  var b=$("bookPageBtn"); if(b) b.textContent=on?"📖 Book page: on":"📖 Book page: off";
  toast(on?"Book page view — like a Mushaf page.":"Normal reader view.");
};
window.togglePointer=function(){
  if(currentRole==="observer") return;
  ptrOn=!ptrOn;
  var b=$("ptrBtn"); if(b) b.textContent=ptrOn?"👆 Pointer: on":"👆 Pointer: off";
  var o=$("ownPointer"); if(o) o.classList.toggle("hidden",!ptrOn);
  toast(ptrOn?(currentRole==="teacher"?"Pointer ON — students see where you point on the book page.":"Pointer ON — move over the book page; the teacher sees it."):"Pointer off.");
};
function initBookPointer(){
  var w=$("bookWrap"); if(!w||w._ptrInit) return; w._ptrInit=true;
  if(currentRole==="teacher"&&!ptrOn){ try{ togglePointer(); }catch(e){} }
  function move(x,y){
    var o=$("ownPointer");
    if(o&&ptrOn){ o.style.left=(x*100)+"%"; o.style.top=(y*100)+"%"; o.classList.remove("hidden"); }
    var t=Date.now(); if(t-lastPtrSend<70) return; lastPtrSend=t;
    if(ptrOn&&currentRoom&&socketOpen&&currentRole!=="observer") sendSync({kind:"pointer",x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000,name:($("cName")&&$("cName").value)||currentRole});
  }
  function pos(e){
    var r=w.getBoundingClientRect();
    var cx=(e.touches&&e.touches[0]?e.touches[0].clientX:e.clientX), cy=(e.touches&&e.touches[0]?e.touches[0].clientY:e.clientY);
    return {x:Math.min(1,Math.max(0,(cx-r.left)/r.width)), y:Math.min(1,Math.max(0,(cy-r.top)/r.height))};
  }
  w.addEventListener("mousemove",function(e){ if(!ptrOn) return; var p=pos(e); move(p.x,p.y); });
  w.addEventListener("touchmove",function(e){ if(!ptrOn) return; var p=pos(e); move(p.x,p.y); e.preventDefault(); },{passive:false});
}
function showPeerPointer(d){
  var p=$("peerPointer"); if(!p) return;
  p.style.left=(Math.min(1,Math.max(0,+d.x||0))*100)+"%";
  p.style.top=(Math.min(1,Math.max(0,+d.y||0))*100)+"%";
  p.classList.remove("hidden");
  var lb=p.querySelector(".plabel"); if(lb) lb.textContent=(d.name||"teacher")+" 👆";
  if(peerPtrTimer) clearTimeout(peerPtrTimer);
  peerPtrTimer=setTimeout(function(){ var q=$("peerPointer"); if(q) q.classList.add("hidden"); },4000);
}
function flashTeacherHl(){
  try{
    var box=$("quranBox"); if(!box) return;
    var act=box.querySelector(".ayah.active"); if(!act) return;
    act.classList.remove("teacher-hl"); void act.offsetWidth; act.classList.add("teacher-hl");
    try{ act.scrollIntoView({block:"nearest",behavior:"smooth"}); }catch(e){}
  }catch(e){}
}
function applyRemoteHighlight(d){
  if(d.surah==="kursi"){ setKursi(false); }
  else if(typeof d.surah==="number"){ setSurah(d.surah, d.ayah||0, false); }
  else return;
  flashTeacherHl(); setTimeout(flashTeacherHl,1200);
  toast("👆 Pointing at ayah "+((d.ayah||0)+1));
}

/* ---------- tabs ---------- */
window.switchTeacherRecordTab=function(tab){
  var allowed=["attendance","records","parent-notes"];
  if(allowed.indexOf(tab)<0) tab="attendance";
  allowed.forEach(function(key){
    var pane=$("teacher-record-"+key);
    if(pane) pane.classList.toggle("hidden",key!==tab);
  });
  document.querySelectorAll(".teacher-record-tabs [data-record-tab]").forEach(function(btn){
    var active=btn.getAttribute("data-record-tab")===tab;
    btn.classList.toggle("active",active);
    btn.setAttribute("aria-selected",active?"true":"false");
  });
};
window.switchTab=function(t){
  ["quran","board","progress"].forEach(function(k){
    var el=$("tab-"+k); if(el) el.classList.toggle("hidden",k!==t);
  });
  document.querySelectorAll(".tabs button").forEach(function(b){
    b.classList.toggle("active",b.getAttribute("data-tab")===t);
  });
};

/* ---------- socket ---------- */
function getFactory(){
  try{
    var r=(window.root||globalThis.root||window);
    if(r&&(r.createServerSocket)) return r.createServerSocket;
  }catch(e){}
  try{ if(window.createServerSocket) return window.createServerSocket; }catch(e){}
  return null;
}
var socket=null, socketOpen=false, myId="c"+Math.random().toString(36).slice(2,10);
var reconnects=0, wantRoom=null, roomJoined=false, roomJoinReady=false, attendanceAttempted=false;

function setConn(on,txt){
  var od=$("connDot"), t=$("connTxt");
  if(od) od.classList.toggle("on",!!on);
  if(t) t.textContent=txt||(on?"live":"offline");
}
function ensureSocket(){
  var f=getFactory();
  if(!f){ setConn(false,"realtime unavailable"); return null; }
  if(socket) return socket;
  try{ socket=f(); }catch(e){ setConn(false,"realtime unavailable"); return null; }
  socket.binaryType="arraybuffer";
  socket.addEventListener("open",function(){
    socketOpen=true; reconnects=0; setConn(true,"live");
    if(wantRoom) completeRoomJoin();
  });
  socket.addEventListener("message",function(ev){ onServerMsg(ev.data); });
  socket.addEventListener("close",function(ev){
    socketOpen=false; roomJoined=false; roomJoinReady=false; setConn(false,"offline");
    var reason=""; try{ reason=ev.reason||""; }catch(e){}
    if(ev.code===4401){ toast("Please login again to join the classroom."); return; }
    if(ev.code===4403){ toast("You are not a member of this class — ask your teacher/admin for access."); return; }
    if(ev.code===4404){ toast("This class is not open right now."); return; }
    if(ev.code===4429){ toast("Server busy, retry soon. "+reason); return; }
    /* The adapter reconnects and emits `open`; our open handler rejoins the
     * stored room. Do not create a second socket here. */
  });
  socket.addEventListener("error",function(){});
  return socket;
}
async function rpc(method,obj){
  var s=ensureSocket();
  if(!s) throw new Error("Server offline. This request was not submitted; reconnect and try again.");
  if(!socketOpen){ try{ await s.opened; }catch(e){ throw new Error("Cannot reach classroom server."); } }
  var res=await s.rpc[method](JSON.stringify(obj||{}));
  var txt=typeof res==="string"?res:new TextDecoder().decode(res);
  return JSON.parse(txt);
}

/* ---------- registration + trial ---------- */
window.bookTrial=async function(){
  if(!trialAllowed()){ toast("Free trial is for new visitors."); return; }  var m=$("trialMsg"); if(m) m.innerHTML="<span class='spin'></span> Sending...";
  var name=$("trialNameInput").value.trim(), phone=$("trialPhoneInput").value.trim();
  var course=$("trialCourseInput")?$("trialCourseInput").value:"";
  if(!name||!phone){ if(m) m.textContent="Please add name + WhatsApp."; return; }
  if(!course){ if(m) m.textContent="No active courses are available right now. Please contact the academy before requesting a trial."; return; }
  try{
    var r=await rpc("bookTrial",{name:name,phone:phone,course:course,slot:$("trialSlotInput").value});
    if(m) m.innerHTML="✓ Trial request received! ID <b>"+esc(r.id)+"</b>. The academy will contact you to complete student account setup and confirm a class time.";
    toast("Trial request received: "+r.id);
  }catch(e){
    if(m) m.textContent=friendlyErr(e);
  }
};
/* ---------- classroom WebRTC ---------- */
var localStream=null, screenStream=null, peers={}, pendingIce={}, peerRecoveryTimers={},
    roomJoinAttempt=0, currentRoom="", currentRole="student", micOn=true, camOn=true;

var classChatUnreadCount=0;
window.openClassChat=function(){
  var drawer=$("classChatDrawer"),backdrop=$("classChatBackdrop"),toggle=$("classChatToggle");
  if(!drawer||!backdrop) return;
  drawer.classList.remove("hidden");
  backdrop.classList.remove("hidden");
  requestAnimationFrame(function(){drawer.classList.add("open");});
  document.body.classList.add("class-chat-open");
  if(toggle) toggle.setAttribute("aria-expanded","true");
  classChatUnreadCount=0;
  updateClassChatUnread();
  setTimeout(function(){var input=$("chatInput");if(input)input.focus();},80);
};
window.closeClassChat=function(){
  var drawer=$("classChatDrawer"),backdrop=$("classChatBackdrop"),toggle=$("classChatToggle");
  if(!drawer||!backdrop) return;
  drawer.classList.remove("open");
  document.body.classList.remove("class-chat-open");
  if(toggle) toggle.setAttribute("aria-expanded","false");
  setTimeout(function(){if(!drawer.classList.contains("open")){drawer.classList.add("hidden");backdrop.classList.add("hidden");}},230);
};
window.toggleClassChat=function(){
  var drawer=$("classChatDrawer");
  if(drawer&&!drawer.classList.contains("hidden")&&drawer.classList.contains("open")) closeClassChat();
  else openClassChat();
};
function updateClassChatUnread(){
  try{ setFaviconChatCount(classChatUnreadCount); }catch(e){}
  var badge=$("classChatUnread"),toggle=$("classChatToggle");
  if(!badge) return;
  if(classChatUnreadCount>0){
    badge.textContent=String(Math.min(99,classChatUnreadCount));
    badge.classList.remove("hidden");
    if(toggle) toggle.setAttribute("aria-label","Open class chat, "+classChatUnreadCount+" unread messages");
  }else{
    badge.classList.add("hidden");
    if(toggle) toggle.setAttribute("aria-label","Open class chat");
  }
}
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){
    var drawer=$("classChatDrawer");
    if(drawer&&!drawer.classList.contains("hidden")&&drawer.classList.contains("open")) closeClassChat();
  }
});
function addChat(who,text){
  var box=$("chatBox"); if(!box) return;
  if(box.querySelector(".muted")&&box.children.length===1) box.innerHTML="";
  var d=document.createElement("div"); d.className="chatmsg";
  d.innerHTML="<b>"+esc(who)+":</b> "+esc(text);
  box.appendChild(d); box.scrollTop=box.scrollHeight;
  var drawer=$("classChatDrawer");
  if(who!=="You"&&(!drawer||drawer.classList.contains("hidden")||!drawer.classList.contains("open"))){classChatUnreadCount++;updateClassChatUnread();}
}
window.sendChat=function(){
  var inp=$("chatInput"); var t=inp.value.trim(); if(!t) return;
  inp.value="";
  addChat("You",t);
  var s=ensureSocket();
  if(s&&socketOpen&&currentRoom){ try{ s.send(JSON.stringify({t:"chat",room:currentRoom,fromName:$("cName").value||"Guest",fromId:myId,text:t})); }catch(e){} }
};
function sendSync(data){
  if(currentRole==="observer") return;
  var s=ensureSocket();
  if(s&&socketOpen&&currentRoom){ try{ s.send(JSON.stringify({t:"sync",room:currentRoom,fromId:myId,data:data})); }catch(e){} }
}
function onServerMsg(raw){
  var m=null; try{ m=JSON.parse(typeof raw==="string"?raw:new TextDecoder().decode(raw)); }catch(e){ return; }
  if(!m||!m.kind) return;
  if(m.kind==="class_ended"){
    toast("This class has ended at its scheduled time.");
    addChat("System","Class ended automatically at the scheduled end time.");
    leaveClass();
    return;
  }
  if(m.kind==="error"&&m.error==="child_not_in_class"){
    toast(m.message||"Select your own child who is enrolled in this class.");
    try{leaveClass();}catch(e){}
    return;
  }
  if(m.kind==="roster"){
    if(m.you) myId=String(m.you).slice(0,32);
    (m.members||[]).forEach(function(p){ if(p&&p.id) peerNames[p.id]=((p.name||"Peer")+" ("+(p.role||"")+")"); });
    updatePeers(m.members||[]);
    /* Existing peers initiate when they receive the new member's presence
     * event. This also works when room members are on different workers. */
  }else if(m.kind==="presence"){
    /* Presence only drives the roster/tiles. Never write join/leave into chat:
     * a page refresh would otherwise increment the chat count on every client. */
    if(m.event==="join"){
      if(m.clientId) peerNames[m.clientId]=((m.name||"Peer")+" ("+(m.role||"")+")");
      if(m.clientId&&m.clientId!==myId&&currentRole!=="observer") createOffer(m.clientId);
      /* When a parent joins late, send the teacher’s current Mushaf position. */
      if(m.role==="observer"&&currentRole==="teacher") sendSync({kind:"highlight",surah:readerSurah,ayah:ayahIdx});
      refreshPeerCount();
    }else if(m.event==="leave"){
      if(m.clientId&&peers[m.clientId]){ try{peers[m.clientId].close();}catch(e){} delete peers[m.clientId]; }
      if(m.clientId&&peerRecoveryTimers[m.clientId]){ clearTimeout(peerRecoveryTimers[m.clientId]); delete peerRecoveryTimers[m.clientId]; }
      if(m.clientId) delete pendingIce[m.clientId];
      removeTile(m.clientId); delete peerNames[m.clientId||""];
      refreshPeerCount();
    }
  }else if(m.kind==="signal"){
    if(m.to&&m.to!==myId) return;
    if(m.from) peerNames[m.from]=((m.fromName||"Peer")+" ("+(m.role||"")+")");
    handleSignal(m.from,m.payload);
  }else if(m.kind==="chat"){
    if(m.fromId===myId) return;
    addChat(m.fromName||"Peer",m.text||"");
  }else if(m.kind==="sync"){
    if(m.fromId===myId) return;
    var d=m.data||{};
    if(d.kind==="ayah"&&(typeof d.surah==="number"||d.surah==="kursi")){ if(d.surah==="kursi"){ setKursi(false); } else { setSurah(d.surah, d.ayah||0, false); } toast("Teacher synced ayah "+((d.ayah||0)+1)); }
    if(d.kind==="highlight"&&(typeof d.surah==="number"||d.surah==="kursi")){ applyRemoteHighlight(d); }
    if(d.kind==="pointer"){ d.name=d.name||m.fromName||"teacher"; showPeerPointer(d); }
    if(d.kind==="draw"){ drawRemote(d); }
    if(d.kind==="clear"){ clearBoard(false); }
  }
}
function updatePeers(members){ refreshPeerCount(members); }
var peerNames={};
function peerTile(pid,role){
  var t=document.getElementById("tile-"+pid);
  if(t){ if(role==="teacher") t.classList.add("teacher"); return t; }
  var wrap=$("remoteTiles"); if(!wrap) return null;
  t=document.createElement("div"); t.className="video-tile"+(role==="teacher"?" teacher":""); t.id="tile-"+pid;
  t.innerHTML="<video autoplay playsinline></video><div class='nm'>Peer</div>";
  wrap.appendChild(t); return t;
}
function removeTile(pid){ if(!pid) return; var t=document.getElementById("tile-"+pid); if(t) t.remove(); }
function waitTile(id,text){
  var t=document.getElementById(id);
  if(t){ t.textContent=text; return t; }
  var wrap=$("remoteTiles"); if(!wrap) return null;
  t=document.createElement("div"); t.className="video-tile placeholder"; t.id=id; t.textContent=text;
  wrap.appendChild(t); return t;
}
function dropWaitTile(id){ var t=document.getElementById(id); if(t) t.remove(); }
function refreshPeerCount(members){
  var keys=Object.keys(peers);
  var el=$("peerStatus");
  if(el) el.textContent="Peers connected: "+keys.length+(keys.length===0?" (share the Room ID — works for 1-on-1 and groups)":" — group-ready mesh");
  if(members&&members.length){ members.forEach(function(p){ if(p&&p.id) peerNames[p.id]=((p.name||"Peer")+" ("+(p.role||"")+")"); }); }
  var pl=$("peerList");
  if(pl){ var names=keys.map(function(k){ return peerNames[k]||"Peer"; }); pl.textContent=names.length?("In class: "+names.join(", ")):""; }
  keys.forEach(function(k){ var t=document.getElementById("tile-"+k); if(t){ var nm=t.querySelector(".nm"); if(nm) nm.textContent=peerNames[k]||"Peer"; if((peerNames[k]||"").indexOf("(teacher)")>=0) t.classList.add("teacher"); } });
  var roleOf=function(n){ var m=/\((teacher|student|parent|observer)\)/.exec(n||""); return m?m[1]:""; };
  var hasTeacher=currentRole==="teacher"||keys.some(function(k){return roleOf(peerNames[k])==="teacher";});
  var nStudent=(currentRole==="student"?1:0)+keys.filter(function(k){return roleOf(peerNames[k])==="student";}).length;
  var cs=$("camStatus");
  if(cs){
    if(currentRole==="observer") cs.textContent="Observing — your camera stays off. Teacher camera: "+(hasTeacher?"ON":"waiting")+" • Student camera(s): "+nStudent;
    else cs.textContent="Teacher camera: "+(hasTeacher?"ON ✓":"waiting…")+" • Student camera(s): "+(nStudent?nStudent+" ON ✓":"waiting…");
  }
  if(currentRole==="observer"){ dropWaitTile("tile-wait-teacher"); dropWaitTile("tile-wait-student"); return; }
  if(currentRole==="teacher"){
    if(nStudent===0) waitTile("tile-wait-student","Waiting for student camera…\nShare the Room ID with your student.");
    else dropWaitTile("tile-wait-student");
    dropWaitTile("tile-wait-teacher");
  }else{
    if(!hasTeacher) waitTile("tile-wait-teacher","Waiting for teacher camera…\nYour camera is on — the teacher joins this Room ID.");
    else dropWaitTile("tile-wait-teacher");
    dropWaitTile("tile-wait-student");
  }
}
window.classDebug={onServerMsg:onServerMsg,showPeerPointer:showPeerPointer,applyRemoteHighlight:applyRemoteHighlight,refreshPeerCount:refreshPeerCount};
function doJoinSend(){
  if(roomJoined||!socket||!socketOpen||!currentRoom) return;
  try{
    socket.send(JSON.stringify({t:"join",room:currentRoom,clientId:myId,name:$("cName").value||"Guest",role:currentRole,
      studentId:(currentUser&&currentUser.role==="parent")?pendingStudentId:""}));
    roomJoined=true;
  }catch(e){}
}
function completeRoomJoin(){
  if(!socketOpen||!wantRoom) return;
  doJoinSend();
  if(roomJoinReady) return;
  roomJoinReady=true;
  /* Publish the current reading position after joining so an already-present parent sees it. */
  if(currentRole==="teacher"||currentRole==="student") sendSync({kind:"highlight",surah:readerSurah,ayah:ayahIdx});
  var room=wantRoom;
  $("roomStatus").textContent=currentRole==="observer"?
    ("Observing "+room+"."):("Live in room "+room+".");
  $("leaveBtn").disabled=false; $("joinBtn").disabled=true;
  var lb=$("leaveBtnStudent"), jb=$("joinBtnStudent");
  if(lb) lb.disabled=false;
  if(jb) jb.disabled=true;
  if(currentRole==="observer"||attendanceAttempted) return;
  attendanceAttempted=true;
  rpc("markAttendance",authPayload({
    room:room, role:currentRole, name:$("cName").value||"Guest",
    studentId:currentRole==="teacher"?"":takePendingSid()
  })).then(function(a){
    if(a&&a.matched) toast("Attendance marked: "+(a.lesson.course||"class"));
  }).catch(function(e){
    var msg=friendlyErr(e);
    toast(msg);
    if(/payment_required|402/i.test(String(e&&e.message||""))){
      try{ leaveClass(); }catch(_){}
      $("roomStatus").textContent=msg;
    }else{
      attendanceAttempted=false;
    }
  });
}
/* ---------- live rooms: observe a class ---------- */
window.loadLiveRooms=async function(){
  var box=$("liveList"); if(!box||!currentUser) return;
  box.innerHTML="<span class='spin'></span> Looking for live classes...";
  try{
    var r=await rpc("listLiveRooms",authPayload({}));
    var rooms=r.rooms||[];
    if(currentUser.role==="parent"){
      var wrap=$("parentLiveSelector"), select=$("parentLiveChild");
      if(wrap) wrap.classList.remove("hidden");
      if(box) box.classList.add("hidden");
      var regs=await myRegList(), map={};
      rooms.forEach(function(room){
        (room.students||[]).forEach(function(st){if(st.studentId)map[st.studentId]=room;});
        if(room.studentId)map[room.studentId]=room;
      });
      if(select){
        var previous=select.value; select.innerHTML="";
        (regs||[]).forEach(function(reg){
          var room=map[reg.id], option=document.createElement("option");
          option.value=reg.id;
          option.textContent=(reg.studentName||reg.id)+(room?(room.status==="live"?" — LIVE":" — STARTING SOON"):" — NO CLASS");
          select.appendChild(option);
        });
        if(previous&&Array.prototype.some.call(select.options,function(o){return o.value===previous;})) select.value=previous;
        else {var first=(regs||[]).find(function(reg){return !!map[reg.id];});if(first)select.value=first.id;}
      }
      window.parentLiveRoomMap=map; window.updateParentObserveButton();
      return;
    }
    if(!rooms.length){ box.innerHTML="<span class='muted'>No active classes right now.</span>"; return; }
    box.innerHTML=rooms.map(function(x){
      var who=(x.members||[]).map(function(m){return esc(m.name)+" ("+esc(m.role)+")";}).join(", ");
      var ago=x.since?(" • started "+Math.max(1,Math.round((Date.now()-x.since)/60000))+" min ago"):"";
      var title=x.course||"Live class";
      var sub=x.student||x.teacher||x.short;
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<b>"+esc(title)+"</b> <span class='pill paid'>"+(x.status==="live"?"LIVE":"STARTING SOON")+"</span><br><span class='muted'>"+esc(sub)+ago+"</span><br>"+
        "<div style='margin-top:6px'><button class='btn line small' onclick=\"observeRoom('"+esc(x.short)+"')\">Observe class</button></div></div>";
    }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.updateParentObserveButton=function(){
  var select=$("parentLiveChild"), btn=document.querySelector('[onclick="parentObserveSelected()"]');
  var room=select&&(window.parentLiveRoomMap||{})[select.value];
  var live=!!(room&&room.status==="live");
  if(btn) btn.disabled=!live;
  var status=$("parentLiveProgress");
  if(status) status.textContent=live?"Live class available: "+(room.course||"Class")+" with "+(room.teacher||"teacher")+".":(room?"Your child's class is starting soon. You can observe once the teacher opens the class.":"No class is scheduled to start within the next five minutes.");
};
window.parentObserveSelected=function(){
  var select=$("parentLiveChild"), room=select&&(window.parentLiveRoomMap||{})[select.value];
  if(!room||room.status!=="live"){toast("This child's class is not live yet.");return;}
  observeRoom(room.short);
};
window.observeRoom=function(roomShort,studentId){
  leaveClass();
  if(currentUser&&currentUser.role==="parent"){
    var childSelect=$("parentLiveChild");
    pendingStudentId=String(studentId||((childSelect&&childSelect.value)||""));
  }
  var cr=$("cRoom"); if(cr) cr.value=roomShort;
  var role=$("cRole"); if(role) role.value="observer";
  if($("cName")&&!$("cName").value&&currentUser) $("cName").value=currentUser.name;
  var parentLeave=$("parentLeaveBtn"); if(parentLeave&&currentUser&&currentUser.role==="parent") parentLeave.classList.remove("hidden");
  showView("classroom");
  joinClass();
};
window.observeScheduledClass=async function(roomShort,studentId){
  if(!currentUser||currentUser.role!=="parent"){toast("Only a parent can observe a child class from this action.");return;}
  if(!studentId){toast("Select the child first.");return;}
  try{
    var result=await rpc("listLiveRooms",authPayload({}));
    var live=(result.rooms||[]).some(function(room){
      var roomId=String(room.short||room.room||"").replace(/^class:/,"");
      var wanted=String(roomShort||"").replace(/^class:/,"");
      var belongs=(room.students||[]).some(function(st){return String(st.studentId||"")===String(studentId);})||String(room.studentId||"")===String(studentId);
      return belongs&&roomId===wanted&&room.status==="live";
    });
    if(!live){toast("This class is not live yet. You can observe when the teacher starts it.");return;}
    observeRoom(roomShort,studentId);
  }catch(e){toast(friendlyErr(e));}
};
function applyClassroomRoleUI(){
  var roleSel=$("cRole");
  var isStudent=currentUser&&currentUser.role==="student";
  var isParent=currentUser&&currentUser.role==="parent";
  var isTeacher=currentUser&&currentUser.role==="teacher";
  var isAdmin=currentUser&&currentUser.role==="admin";
  var isReadOnly=isStudent||isParent||isAdmin;
  var roleRow=$("classroomRoleRow");
  var joinRow=$("classroomJoinRow");
  if(roleSel){
    if(isStudent){
      roleSel.innerHTML='<option value="student">Student</option>';
      roleSel.value="student";
      roleSel.disabled=true;
    }else if(isParent||isAdmin){
      roleSel.innerHTML='<option value="observer">Observer</option>';
      roleSel.value="observer";
      roleSel.disabled=true;
    }else if(isTeacher){
      roleSel.innerHTML='<option value="teacher">Teacher</option>';
      roleSel.value="teacher";
      roleSel.disabled=true;
    }else{
      roleSel.disabled=false;
      if(roleSel.options.length<2){
        roleSel.innerHTML='<option value="student">Student</option><option value="teacher">Teacher</option><option value="parent">Parent / Guest</option><option value="observer">Observer (watch only)</option>';
      }
    }
  }
  if(roleRow) roleRow.classList.toggle("hidden",!!isReadOnly);
  if(joinRow) joinRow.classList.toggle("hidden",!isStudent);
  var nameInput=$("cName"); if(nameInput){if(currentUser){nameInput.value=currentUser.name||"";if(nameInput.parentElement)nameInput.parentElement.classList.add("hidden");}else if(nameInput.parentElement)nameInput.parentElement.classList.remove("hidden");}
  if(roleSel&&currentUser&&roleSel.parentElement) roleSel.parentElement.classList.add("hidden");
  var intro=$("classroomIntro");
  if(intro) intro.textContent=isParent?"Select your child and choose Observe live class. You can watch the teacher and student; your camera, microphone and classroom controls are disabled.":(isAdmin?"Monitor active classes as an observer. Your camera and microphone stay off.":(isStudent?"Join your scheduled class from Classes. It starts and ends at the scheduled time; late joining is allowed.":"Join your class from the scheduled Classes list."));
  var teacherQueue=$("teacherClassQueueWrap"); if(teacherQueue) teacherQueue.classList.add("hidden");
  var manualCard=$("teacherClassroomManualCard"); if(manualCard) manualCard.classList.add("hidden");

  var liveCard=$("liveRoomsCard");
  if(liveCard){ liveCard.classList.toggle("hidden",!!isStudent||!!isTeacher); liveCard.style.display=isTeacher?"none":""; }
  var liveTitle=$("liveRoomsTitle"), liveHint=$("liveRoomsHint");
  if(liveTitle) liveTitle.textContent=isParent?"Observe your child's live class":(isAdmin?"Live now — monitor classes":"Live now — observe a class");
  if(liveHint) liveHint.textContent=isParent?"Select a child to see whether their scheduled class is live. Your camera and microphone stay off.":(isAdmin?"View active classes as an observer. Your camera and microphone stay off.":"Observe your assigned live classes without joining as a participant.");
  var roomRow=$("cRoom")&&$("cRoom").parentElement&&$("cRoom").parentElement.parentElement;
  if(roomRow) roomRow.classList.toggle("hidden",!!isParent);
  var parentSelector=$("parentLiveSelector"); if(parentSelector) parentSelector.classList.toggle("hidden",!isParent);
  var liveListBox=$("liveList"); if(liveListBox) liveListBox.classList.toggle("hidden",!!isParent);
  if(isParent||isAdmin){
    var localTile=$("localVideo")&&$("localVideo").closest(".video-tile"); if(localTile) localTile.classList.add("hidden");
    var grid=$("videoGrid"); if(grid) grid.classList.add("observer-mode");
    ["quranBrowseControls","quranActionControls","quranOptionsControls","teacherReaderTools"].forEach(function(id){var el=$(id);if(el)el.classList.add("hidden");});
    var quran=$("bookWrap"); if(quran){quran.style.pointerEvents="none";quran.style.userSelect="none";}
    var boardTab=document.querySelector('[data-tab="board"]'); if(boardTab) boardTab.classList.add("hidden");
    var boardPane=$("tab-board"); if(boardPane) boardPane.classList.add("hidden");
    if(isParent&&!currentRoom&&$("roomStatus")) $("roomStatus").textContent="Select your child below to check for a live class.";
  }else{
    var localTile2=$("localVideo")&&$("localVideo").closest(".video-tile"); if(localTile2) localTile2.classList.remove("hidden");
    var grid2=$("videoGrid"); if(grid2) grid2.classList.remove("observer-mode");
    var quran2=$("bookWrap"); if(quran2){quran2.style.pointerEvents="";quran2.style.userSelect="";}
    ["quranBrowseControls","quranActionControls","quranOptionsControls"].forEach(function(id){var el=$(id);if(el)el.classList.remove("hidden");});
    var boardTab2=document.querySelector('[data-tab="board"]'); if(boardTab2) boardTab2.classList.remove("hidden");
  }
  var progTab=$("tab-progress"), progBtn=$("tabBtnProgress");
  if(progTab) progTab.classList.toggle("hidden",!!isReadOnly);
  if(progBtn) progBtn.classList.toggle("hidden",!!isReadOnly);
  ["syncAyahBtn","ptrBtn","bookPageBtn","shareScreenBtn","teacherReaderTools"].forEach(function(id){ var el=$(id); if(el) el.classList.toggle("hidden",!!isReadOnly); });
  if(isParent||isAdmin){
    var controls=document.querySelector(".controls"); if(controls) controls.classList.add("hidden");
    var chatInput=$("chatInput"); if(chatInput&&chatInput.parentElement) chatInput.parentElement.classList.add("hidden");
    var chatCard=chatInput&&chatInput.closest(".card"); if(chatCard) chatCard.classList.add("hidden");
    var boardTab=document.querySelector('[data-tab="board"]'); if(boardTab) boardTab.classList.add("hidden");
    var boardPane=$("tab-board"); if(boardPane) boardPane.classList.add("hidden");
  }
  if(isStudent){ try{ switchTab("quran"); }catch(e){} }
  if(isTeacher){ try{ switchTab("progress"); switchTeacherRecordTab("attendance"); }catch(e){} }
}
var teacherQueueRefreshTimer=null;
window.loadTeacherClassQueue=async function(){
  var box=$("teacherClassQueueList"); if(!box||!currentUser||currentUser.role!=="teacher") return;
  try{
    var result=await rpc("listLessons",authPayload({from:Date.now()-86400000,to:Date.now()+90*86400000}));
    var lessons=(result.lessons||[]).filter(function(L){
      var status=String(L.status||"").toLowerCase();
      if(["cancelled","canceled","ended","complete","completed"].indexOf(status)>=0) return false;
      if(["scheduled","live","confirmed"].indexOf(status)<0) return false;
      var teacherId=String(L.teacherId||L.assignedTeacherId||L.teacherUid||L.teacher_id||"");
      var myId=String(currentUser.id||currentUser.uid||currentUser.userId||"");
      if(teacherId&&myId&&teacherId!==myId) return false;
      var assignedName=String(L.teacherName||L.assignedTeacherName||L.teacher||"").trim().toLowerCase();
      var myName=String(currentUser.name||"").trim().toLowerCase();
      if(!teacherId&&assignedName&&myName&&assignedName!==myName) return false;
      return true;
    }).sort(function(a,b){return Number(a.startTs||0)-Number(b.startTs||0);}).slice(0,5);
    if(!lessons.length){box.innerHTML="";return;}
    var now=Date.now();
    box.innerHTML=lessons.map(function(L){
      var start=Number(L.startTs||0),status=String(L.status||"").toLowerCase();
      var state=(status==="live"||(now>=start&&now<=start+Math.max(1,Number(L.durMin||30))*60000))?"live":(now>=start-5*60000&&now<start?"soon":"upcoming");
      var roster=Array.isArray(L.students)?L.students:[]; if(!roster.length&&L.studentId)roster=[{studentId:L.studentId,name:L.studentName||L.studentId}];
      var names=roster.map(function(st){return esc(st.name||st.studentName||st.studentId||"Student");}).join(", ")||"Student";
      var sid=roster.length===1?roster[0].studentId:(L.studentId||""),room=L.room||sid||"",date=new Date(start);
      var time=date.toLocaleDateString([],{month:"short",day:"numeric"})+" · "+date.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
      return "<article class='teacher-queue-card "+state+"'><span class='teacher-queue-time'>"+esc(time)+"</span><span class='teacher-queue-course'>"+esc(L.title||L.course||"Quran Class")+"</span><span class='teacher-queue-students'>"+names+"</span>"+teacherQueuePowerButton(L,sid,room,state)+"</article>";
    }).join("");
  }catch(e){box.innerHTML="";}
};
function startTeacherQueueRefresh(){
  if(teacherQueueRefreshTimer)clearInterval(teacherQueueRefreshTimer);
  window.loadTeacherClassQueue();
  teacherQueueRefreshTimer=setInterval(function(){
    if(currentUser&&currentUser.role==="teacher"&&$("teacherClassQueueWrap")&&!$("teacherClassQueueWrap").classList.contains("hidden"))window.loadTeacherClassQueue();
    else if(teacherQueueRefreshTimer){clearInterval(teacherQueueRefreshTimer);teacherQueueRefreshTimer=null;}
  },60000);
}
window.joinClass=async function(){
  var room=$("cRoom").value.trim(), name=(currentUser&&currentUser.name)||$("cName").value.trim()||"Guest";
  if(currentRoom&&currentRoom!==room) window.leaveClass();
  if(!room){ toast("Enter a Room ID."); return; }
  var attempt=++roomJoinAttempt;
  var roleSel=$("cRole");
  if(currentUser&&roleSel){
    var roleMap={student:"student",teacher:"teacher",parent:"observer",admin:"observer"};
    roleSel.value=roleMap[currentUser.role]||"observer";
    $("cName").value=currentUser.name||"";
  }
  currentRoom=room; currentRole=currentUser?(({student:"student",teacher:"teacher",parent:"observer",admin:"observer"})[currentUser.role]||"observer"):(roleSel?roleSel.value:"student"); wantRoom=room; roomJoined=false; roomJoinReady=false; attendanceAttempted=false; if($("cName")&&!$("cName").value.trim()&&typeof currentUser!=="undefined"&&currentUser&&currentUser.name) $("cName").value=currentUser.name;
  try{ initBookPointer(); }catch(e){}
  if(currentRole==="teacher"&&!ptrOn){ try{ togglePointer(); }catch(e){} }
  peerNames={}; var __rt=$("remoteTiles"); if(__rt) __rt.innerHTML="";
  $("roomStatus").textContent="Joining "+room+" as "+name+" ("+currentRole+")...";
  ensureSocket();
  if(socket&&typeof socket.connect==="function") socket.connect(room);
  if(currentRole==="observer"){
    if(localStream){ localStream.getTracks().forEach(function(t){try{t.stop();}catch(e){}}); localStream=null; }
    if(screenStream){ screenStream.getTracks().forEach(function(t){try{t.stop();}catch(e){}}); screenStream=null; }
    $("localVideo").srcObject=null;
    $("localName").textContent=name+" (observer, camera off)";
    $("roomStatus").textContent="Observing "+room+" — camera off, no attendance marked.";
  }else
  try{
    if(localStream){ localStream.getTracks().forEach(function(t){try{t.stop();}catch(e){}}); localStream=null; }
    if(screenStream){ screenStream.getTracks().forEach(function(t){try{t.stop();}catch(e){}}); screenStream=null; }
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) throw {name:"NoCamera",message:"no camera API"};
    var mediaRequestActive=true;
    var gum=navigator.mediaDevices.getUserMedia({video:{width:{ideal:640}},audio:true}).then(function(stream){
      if(!mediaRequestActive||attempt!==roomJoinAttempt||currentRoom!==room){
        stream.getTracks().forEach(function(t){try{t.stop();}catch(e){}});
        return null;
      }
      return stream;
    });
    var cto=new Promise(function(_,rej){ setTimeout(function(){ rej({name:"TimeoutError",message:"camera timed out"}); },10000); });
    var acquired=await Promise.race([gum,cto]);
    mediaRequestActive=false;
    if(!acquired||attempt!==roomJoinAttempt||currentRoom!==room){
      if(acquired) acquired.getTracks().forEach(function(t){try{t.stop();}catch(e){}});
      return;
    }
    localStream=acquired;
    $("localVideo").srcObject=localStream;
    $("localName").textContent=name+" (you • "+currentRole+")";
    try{ var __lt=$("localVideo"); if(__lt&&__lt.parentElement) __lt.parentElement.classList.toggle("teacher",currentRole==="teacher"); }catch(e){}
    try{ refreshPeerCount(); }catch(e){}
    $("roomStatus").textContent="Camera OK ("+currentRole+"). Room: "+room+" — waiting for peer with same Room ID...";
  }catch(e){
    if(typeof mediaRequestActive!=="undefined") mediaRequestActive=false;
    if(attempt!==roomJoinAttempt||currentRoom!==room) return;
    $("roomStatus").textContent="Camera blocked: "+(e.name||e.message)+". You can still chat + use Quran reader.";
    toast("Allow camera/mic for video. Chat still works.");
  }
  if(socket){
    var wait=0;
    var iv=setInterval(function(){
      wait++;
      if(socketOpen){ clearInterval(iv); completeRoomJoin(); }
      else if(wait>60){
        clearInterval(iv);
        $("roomStatus").textContent="Cannot reach classroom server yet. Reconnection will continue automatically.";
        $("leaveBtn").disabled=false;
        var lb3=$("leaveBtnStudent"); if(lb3) lb3.disabled=false;
      }
    },200);
  }else{
    $("roomStatus").textContent="Camera preview only — the classroom server is not connected, so other participants are not shown.";
    $("leaveBtn").disabled=false;
  }
  try{ var arr=JSON.parse(localStorage.getItem("nq_rooms")||"[]"); if(arr.indexOf(room)<0){arr.push(room); localStorage.setItem("nq_rooms",JSON.stringify(arr));} }catch(e){}
};
window.leaveClass=function(){
  roomJoinAttempt++;
  wantRoom=null;
  roomJoined=false; roomJoinReady=false; attendanceAttempted=false;
  try{ if(socket&&socketOpen&&currentRoom) socket.send(JSON.stringify({t:"leave",room:currentRoom})); }catch(e){}
  try{ if(socket&&typeof socket.disconnect==="function") socket.disconnect(); }catch(e){}
  socketOpen=false; setConn(false,"offline");
  Object.keys(peers).forEach(function(k){ try{peers[k].close();}catch(e){} });
  Object.keys(peerRecoveryTimers).forEach(function(k){ clearTimeout(peerRecoveryTimers[k]); });
  peerRecoveryTimers={}; pendingIce={}; peers={};
  if(localStream){ localStream.getTracks().forEach(function(t){try{t.stop();}catch(e){}}); localStream=null; }
  if(screenStream){ screenStream.getTracks().forEach(function(t){try{t.stop();}catch(e){}}); screenStream=null; }
  $("localVideo").srcObject=null; var __rt2=$("remoteTiles"); if(__rt2) __rt2.innerHTML=""; peerNames={};
  try{ dropWaitTile("tile-wait-teacher"); dropWaitTile("tile-wait-student"); }catch(e){}
  currentRoom="";
  $("joinBtn").disabled=false; $("leaveBtn").disabled=true; var jb=$("joinBtnStudent"), lb=$("leaveBtnStudent"); if(jb) jb.disabled=false; if(lb) lb.disabled=true;
  var parentLeave=$("parentLeaveBtn"); if(parentLeave) parentLeave.classList.add("hidden");
  $("roomStatus").textContent=(currentUser&&currentUser.role==="parent")?"Not observing. Select a child with a live class.":"Left. Enter Room ID to re-join.";
  refreshPeerCount();
};
/* A browser refresh must release this tab's camera and tell the server before
 * the page is discarded. Without this, the next socket join sees the previous
 * peer slot and every refresh accumulates an idle camera. */
var classroomPageExitCleaned=false;
function cleanupClassroomForPageExit(){
  if(classroomPageExitCleaned) return;
  classroomPageExitCleaned=true;
  try{ window.leaveClass(); }catch(e){}
}
function makePeer(peerId){
  if(peers[peerId]) return peers[peerId];
  var configuredIce=window.NQ_ICE_SERVERS;
  var iceServers=(Array.isArray(configuredIce)&&configuredIce.length)
    ? configuredIce : [{urls:"stun:stun.l.google.com:19302"}];
  var pc=new RTCPeerConnection({iceServers:iceServers});
  peers[peerId]=pc;
  if(localStream){ localStream.getTracks().forEach(function(tr){ pc.addTrack(tr,localStream); }); }
  pc.onicecandidate=function(ev){
    if(ev.candidate&&socket&&socketOpen){ try{ socket.send(JSON.stringify({t:"signal",room:currentRoom,to:peerId,from:myId,payload:{type:"candidate",candidate:ev.candidate}})); }catch(e){} }
  };
  pc.ontrack=function(ev){
    var tile=peerTile(peerId,(peerNames[peerId]||"").indexOf("(teacher)")>=0?"teacher":"");
    if(tile&&ev.streams&&ev.streams[0]){ var v=tile.querySelector("video"); if(v) v.srcObject=ev.streams[0]; var nm=tile.querySelector(".nm"); if(nm) nm.textContent=peerNames[peerId]||"Peer"; }
    refreshPeerCount();
  };
  pc.onconnectionstatechange=function(){
    refreshPeerCount();
    var state=pc.connectionState;
    if(state==="connected"){
      if(peerRecoveryTimers[peerId]){ clearTimeout(peerRecoveryTimers[peerId]); delete peerRecoveryTimers[peerId]; }
    }else if(state==="failed"||state==="disconnected"){
      schedulePeerRestart(peerId,state==="failed"?500:3000);
    }
  };
  pc.oniceconnectionstatechange=function(){
    if(pc.iceConnectionState==="failed") schedulePeerRestart(peerId,500);
  };
  return pc;
}
function schedulePeerRestart(peerId,delay){
  /* Observers only receive media; they never initiate/restart an offer. */
  if(currentRole==="observer"||myId<=peerId||peerRecoveryTimers[peerId]) return;
  peerRecoveryTimers[peerId]=setTimeout(function(){
    delete peerRecoveryTimers[peerId];
    var pc=peers[peerId];
    if(!pc||!socketOpen||!currentRoom) return;
    createOffer(peerId,true);
  },delay||1000);
}
async function flushIceCandidates(peerId,pc){
  var queued=pendingIce[peerId]||[];
  delete pendingIce[peerId];
  for(var i=0;i<queued.length;i++){
    try{ await pc.addIceCandidate(queued[i]); }catch(e){ console.warn("queued ICE candidate failed",e); }
  }
}
async function createOffer(peerId,iceRestart){
  if(currentRole==="observer") return;
  try{
    var pc=makePeer(peerId);
    if(pc.signalingState&&pc.signalingState!=="stable") return;
    var off=await pc.createOffer(iceRestart?{iceRestart:true}:undefined);
    await pc.setLocalDescription(off);
    if(socket&&socketOpen) socket.send(JSON.stringify({t:"signal",room:currentRoom,to:peerId,from:myId,payload:{type:"offer",sdp:off.sdp}}));
  }catch(e){ console.warn("offer failed",e); }
}
async function handleSignal(from,payload){
  if(!payload||!from||from===myId) return;
  try{
    if(payload.type==="offer"){
      var pc=makePeer(from);
      await pc.setRemoteDescription({type:"offer",sdp:payload.sdp});
      await flushIceCandidates(from,pc);
      var ans=await pc.createAnswer();
      await pc.setLocalDescription(ans);
      if(socket&&socketOpen) socket.send(JSON.stringify({t:"signal",room:currentRoom,to:from,from:myId,payload:{type:"answer",sdp:ans.sdp}}));
    }else if(payload.type==="answer"){
      var pc2=peers[from]; if(!pc2) return;
      await pc2.setRemoteDescription({type:"answer",sdp:payload.sdp});
      await flushIceCandidates(from,pc2);
    }else if(payload.type==="candidate"&&payload.candidate){
      var pc3=peers[from];
      if(!pc3||!pc3.remoteDescription||!pc3.remoteDescription.type){
        pendingIce[from]=pendingIce[from]||[];
        if(pendingIce[from].length<100) pendingIce[from].push(payload.candidate);
      }else{
        try{ await pc3.addIceCandidate(payload.candidate); }catch(e){ console.warn("ICE candidate failed",e); }
      }
    }
  }catch(e){ console.warn("signal failed",e); }
}
window.toggleMute=function(){
  micOn=!micOn;
  if(localStream) localStream.getAudioTracks().forEach(function(t){t.enabled=micOn;});
  $("muteBtn").textContent=micOn?"Mute Mic":"Unmute Mic";
};
window.toggleCam=function(){
  if(!localStream&&currentRole!=="observer"){ toast("Re-starting camera..."); try{ joinClass(); }catch(e){} return; }
  camOn=!camOn;
  if(localStream) localStream.getVideoTracks().forEach(function(t){t.enabled=camOn;});
  $("camBtn").textContent=camOn?"Stop Camera":"Start Camera";
};
window.shareScreen=async function(){
  try{
    var s=await navigator.mediaDevices.getDisplayMedia({video:true});
    screenStream=s;
    var track=s.getVideoTracks()[0];
    Object.values(peers).forEach(function(pc){
      try{ var sender=pc.getSenders().find(function(x){return x.track&&x.track.kind==="video";}); if(sender) sender.replaceTrack(track); }catch(e){}
    });
    var lv=$("localVideo"); if(lv) lv.srcObject=s;
    track.onended=function(){
      screenStream=null;
      Object.values(peers).forEach(function(pc){
        try{ var sender=pc.getSenders().find(function(x){return x.track&&x.track.kind==="video";}); if(sender&&localStream&&localStream.getVideoTracks()[0]) sender.replaceTrack(localStream.getVideoTracks()[0]); }catch(e){}
      });
      if(localStream&&lv) lv.srcObject=localStream;
    };
    toast("Screen sharing to peer.");
  }catch(e){ toast("Screen share cancelled."); }
};

/* ---------- whiteboard ---------- */
var bctx=null, drawing=false, lastPt=null, lastSend=0;
function initBoard(){
  var c=$("whiteboard"); if(!c) return;
  bctx=c.getContext("2d"); bctx.lineWidth=3; bctx.lineCap="round"; bctx.strokeStyle="#0b6b4f";
  function pos(e){ var r=c.getBoundingClientRect(); var x=(e.touches&&e.touches[0]?e.touches[0].clientX:e.clientX)-r.left; var y=(e.touches&&e.touches[0]?e.touches[0].clientY:e.clientY)-r.top; return {x:x*(c.width/r.width),y:y*(c.height/r.height)}; }
  c.addEventListener("mousedown",function(e){drawing=true;lastPt=pos(e);});
  c.addEventListener("mousemove",function(e){
    if(!drawing) return; var p=pos(e);
    stroke(lastPt,p,$("penColor")?$("penColor").value:"#0b6b4f",true); lastPt=p;
  });
  window.addEventListener("mouseup",function(){drawing=false;});
  c.addEventListener("touchstart",function(e){drawing=true;lastPt=pos(e);e.preventDefault();},{passive:false});
  c.addEventListener("touchmove",function(e){if(!drawing)return;var p=pos(e);stroke(lastPt,p,$("penColor").value,true);lastPt=p;e.preventDefault();},{passive:false});
  c.addEventListener("touchend",function(){drawing=false;});
}
function stroke(a,b,color,emit){
  if(!bctx||!a||!b) return;
  bctx.strokeStyle=color||"#0b6b4f"; bctx.beginPath(); bctx.moveTo(a.x,a.y); bctx.lineTo(b.x,b.y); bctx.stroke();
  if(emit){
    var t=Date.now(); if(t-lastSend<40) return; lastSend=t;
    sendSync({kind:"draw",x0:Math.round(a.x),y0:Math.round(a.y),x1:Math.round(b.x),y1:Math.round(b.y),color:color});
  }
}
function drawRemote(d){
  if(!bctx) return;
  bctx.strokeStyle=d.color||"#0b6b4f"; bctx.beginPath(); bctx.moveTo(d.x0,d.y0); bctx.lineTo(d.x1,d.y1); bctx.stroke();
}
window.clearBoard=function(emit){
  if(currentRole==="observer") return;
  var c=$("whiteboard"); if(!c) return;
  bctx.clearRect(0,0,c.width,c.height);
  if(emit) sendSync({kind:"clear"});
};

/* ---------- dashboards ---------- */
window.loadMyRegs=async function(){
  var box=$("myRegs"); if(!box) return;
  if(!authToken){box.innerHTML="<span class='muted'>Please login to see your children.</span>";return;}
  box.innerHTML="<span class='spin'></span> Loading children...";
  try{
    var r=await rpc("myRegs",authPayload({})), regs=r.regs||[];
    if(!regs.length){box.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px'><h3 style='margin:0'>My Children</h3><button class='btn green' type='button' onclick='openAddChild()'>+ Add Child</button></div><span class='muted'>No children are registered on this account yet.</span>";return;}
    var lessons=[];
    try{
      var lr=await rpc("listLessons",authPayload({from:Date.now()-7*86400000,to:Date.now()+90*86400000}));
      lessons=(lr.lessons||[]).filter(function(L){
        var status=String(L.status||"").toLowerCase();
        return !lessonCancelled(L)&&["scheduled","live"].indexOf(status)>=0&&Number(L.startTs||0)>=Date.now();
      });
    }catch(scheduleErr){ lessons=null; }
    box.innerHTML="<div style='display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px'><h3 style='margin:0'>My Children</h3><button class='btn green' type='button' onclick='openAddChild()'>+ Add Child</button></div><div class='table-scroll'><table class='table'><thead><tr><th>Child name</th><th>Student ID</th><th>Course</th><th>Assigned teacher</th><th></th></tr></thead><tbody>"+
      regs.map(function(x){
        var hasScheduled=lessons===null?true:lessons.some(function(L){
          if(String(L.studentId||"")===String(x.id)) return true;
          return (L.students||[]).some(function(st){return String(st.studentId||"")===String(x.id);});
        });
        var action=hasScheduled
          ? "<button class='btn line small' onclick=\"openChildClasses('"+esc(x.id)+"')\">View classes</button>"
          : "<button class='btn green small' onclick=\"openChildAvailability('"+esc(x.id)+"')\">Choose a package</button>";
        return "<tr><td><b>"+esc(x.studentName||"—")+"</b></td><td>"+esc(x.id||"—")+"</td><td>"+esc(x.course||"—")+"</td><td>"+esc(x.teacher||"Not assigned")+"</td><td>"+action+"</td></tr>";
      }).join("")+
      "</tbody></table></div>";
  }catch(e){box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>";}
};
window.openChildClasses=function(studentId){switchParentTab("classes",String(studentId||""));};
window.openChildAvailability=function(studentId){switchParentTab("availability",String(studentId||""));};
window.loadProgress=async function(){
  var sid=$("dStudent").value.trim()||$("prStudent").value.trim();
  var box=$("progBox");
  if(!authToken){ if(box) box.textContent="Please login to view student progress."; return; }
  if(!sid){ if(box)box.textContent="Enter Student ID."; return; }
  if(box) box.innerHTML="<span class='spin'></span> Loading...";
  try{
    var r=await rpc("getProgress",{studentId:sid});
    var p=r.progress;
    if(box) box.innerHTML=p?("<b>Sabaq:</b> "+esc(p.sabaq||"—")+"<br><b>Sabqi:</b> "+esc(p.sabqi||"—")+"<br><b>Manzil:</b> "+esc(p.manzil||"—")+"<br><b>Classes:</b> "+esc(String(p.attendance||0))+"<br><b>Note:</b> "+esc(p.note||"")+quizProgressLine(p)):"<span class='muted'>No progress yet — teacher updates after first class.</span>";
  }catch(e){ if(box) box.textContent="Offline: "+e.message; }
};
window.teacherSelectLessonStudent=async function(sid){
  var id=String(sid||"").trim(), field=$("prStudent"), att=$("prAtt");
  if(field) field.value=id;
  if(att) att.value="Loading...";
  if(!id||!currentUser||currentUser.role!=="teacher") return;
  try{
    var r=await rpc("getProgress",authPayload({studentId:id})), p=r.progress||{};
    if(att) att.value=String(p.attendance||0);
    if($("prSabaq")) $("prSabaq").value=p.sabaq||"";
    if($("prSabqi")) $("prSabqi").value=p.sabqi||"";
    if($("prManzil")) $("prManzil").value=p.manzil||"";
    if($("progressNote")) $("progressNote").value=p.note||"";
  }catch(e){if(att)att.value="0";}
};
window.saveProgress=async function(){
  var m=$("progressMsg"); m.textContent="Saving...";
  if(!isTeacher()){ m.textContent="Only teachers can save progress."; return; }
  var sid=String(($("prStudent")||{}).value||"").trim();
  if(!sid){m.textContent="Open this class from your schedule to select its student.";return;}
  try{
    var payload={studentId:sid,sabaq:$("prSabaq").value,sabqi:$("prSabqi").value,
      manzil:$("prManzil").value,note:$("progressNote").value};
    await rpc("updateProgress",authPayload(payload));
    m.textContent="✓ Saved."; toast("Progress saved.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.submitClassReport=async function(){
  var msg=$("endClassMsg");
  if(!isTeacher()){if(msg)msg.textContent="Only the assigned teacher can submit the class report.";return;}
  if(!currentLessonId){if(msg)msg.textContent="Open this lesson from your scheduled Classes list first.";return;}
  var report=String(($("classProgressReport")||{}).value||"").trim();
  var homework=String(($("classHomeworkDetail")||{}).value||"").trim();
  if(!report||!homework){if(msg)msg.textContent="Both the class progress report and homework details are required.";return;}
  if(msg)msg.textContent="Saving report and assigning homework...";
  try{
    await rpc("endLesson",authPayload({id:currentLessonId,progressReport:report,homeworkDetail:homework,teacherRemarks:($("classTeacherRemarks")||{}).value||""}));
    if(msg)msg.textContent="✓ Report saved and homework assigned.";
    toast("Class report saved.");
    loadSchedule();loadHw();
  }catch(e){if(msg)msg.textContent=friendlyErr(e);}
};
window.unlockTeacher=function(){
  renderTeacherPanel();
};
function renderTeacherPanel(){
  var panel=$("teacherPanel");
  if(!isTeacher()){ if(panel) panel.classList.add("hidden"); return; }
  if(panel) panel.classList.remove("hidden");
  if(currentUser&&currentUser.role==="teacher"){ loadMyProfile(); loadSettingsTeacherProfile(); }
  refreshTeacher();
  if(isAdmin()) renderMgr();
}
var teacherLessonMap={};
function lessonCancelled(L){
  var status=String((L&&L.status)||"").toLowerCase();
  return status==="cancelled"||status==="canceled";
}
function classIsOpen(L){
  var st=Number(L&&L.startTs||0), dur=Math.max(1,Number(L&&L.durMin||30));
  var status=String((L&&L.status)||"").toLowerCase();
  if(!st || ["scheduled","confirmed","live"].indexOf(status)<0) return false;
  var now=Date.now();
  return now>=st && now<st+dur*60000;
}
function portalStartButton(L, sid, room, role){
  var open=classIsOpen(L);
  var roster=(L&&L.students instanceof Array)?L.students:[];
  if(!roster.length&&L&&L.studentId) roster=[{studentId:L.studentId,name:L.studentName||L.studentId}];
  var attrs="data-start-class='1' data-role='"+esc(role||"teacher")+"' data-start-ts='"+Number(L&&L.startTs||0)+"' "+
    "data-dur='"+Math.max(30,Number(L&&L.durMin||30))+"' "+
    "data-status='"+esc((L&&L.status)||"")+"' "+
    "data-sid='"+esc(sid||"")+"' data-room='"+esc(room||sid||"")+"' "+
    "data-lesson-id='"+esc(L&&L.id||"")+"' data-students='"+esc(JSON.stringify(roster))+"'";
  return "<button class='btn "+(open?"green":"line")+" small'"+(open?"":" disabled")+
    " title='"+esc(open?"Class is open now":"Enabled at class time")+"' "+attrs+
    " onclick=\"portalStartClass(this)\">Join class</button>";
}
function teacherQueuePowerButton(L, sid, room, state){
  var open=classIsOpen(L), roster=(L&&L.students instanceof Array)?L.students:[];
  if(!roster.length&&L&&L.studentId)roster=[{studentId:L.studentId,name:L.studentName||L.studentId}];
  var attrs="data-start-class='1' data-role='teacher' data-start-ts='"+Number(L&&L.startTs||0)+"' data-dur='"+Math.max(30,Number(L&&L.durMin||30))+"' data-status='"+esc((L&&L.status)||"")+"' data-sid='"+esc(sid||"")+"' data-room='"+esc(room||sid||"")+"' data-lesson-id='"+esc(L&&L.id||"")+"' data-students='"+esc(JSON.stringify(roster))+"'";
  var label=state==="live"?"Start class":(state==="soon"?"Starts soon":"Scheduled");
  return "<button type='button' class='teacher-queue-power "+state+"' "+(open?"":"disabled")+" title='"+esc(open?"Start this class":(state==="soon"?"Class starts in a few minutes":"Class is scheduled for later"))+"' aria-label='"+label+"' "+attrs+" onclick='portalStartClass(this)'><span class='teacher-queue-signal' aria-hidden='true'></span><span class='teacher-queue-power-label'>"+label+"</span></button>";
}
function teacherStartButton(L, sid, room){ return portalStartButton(L, sid, room, "teacher"); }
function studentStartButton(L, sid, room){ return portalStartButton(L, sid, room, "student"); }
window.portalStartClass=function(btn, forcedRole){
  if(!btn||btn.disabled) return;
  var sid=btn.getAttribute("data-sid")||"";
  var room=btn.getAttribute("data-room")||sid;
  var role=forcedRole||btn.getAttribute("data-role")||"teacher";
  currentLessonId=btn.getAttribute("data-lesson-id")||"";
  ["classProgressReport","classHomeworkDetail","classTeacherRemarks","endClassMsg"].forEach(function(id){var el=$(id);if(el)el.value!==undefined?el.value="":el.textContent="";});
  var roster=[]; try{ roster=JSON.parse(btn.getAttribute("data-students")||"[]")||[]; }catch(e){}
  var picker=$("prStudentSelect"), wrap=$("teacherStudentPickerWrap");
  if(picker){
    picker.innerHTML="";
    roster.forEach(function(st){ if(!st||!st.studentId)return; var o=document.createElement("option");o.value=st.studentId;o.textContent=(st.name||st.studentId)+" ("+st.studentId+")";picker.appendChild(o); });
    if(sid) picker.value=sid;
    if(wrap) wrap.classList.toggle("hidden",roster.length<2);
    if(picker.options.length) sid=picker.value||sid;
  }
  if($("cRoom")) $("cRoom").value=room;
  ["dStudent","stSid","prStudent"].forEach(function(id){ var el=$(id); if(el) el.value=sid; });
  if($("cRole")) $("cRole").value=role;
  if($("cName")&&currentUser&&!$("cName").value.trim()) $("cName").value=currentUser.name;
  if(role==="teacher"&&sid) teacherSelectLessonStudent(sid);
  try{ showView("classroom"); }catch(e){}
  try{ joinClass(); }catch(e){}
};
window.teacherStartClass=function(btn){ return portalStartClass(btn, "teacher"); };
window.updateStartClassButtons=function(){
  document.querySelectorAll("[data-start-class='1']").forEach(function(btn){
    var st=Number(btn.getAttribute("data-start-ts")||0);
    var dur=Math.max(1,Number(btn.getAttribute("data-dur")||30));
    var status=String(btn.getAttribute("data-status")||"").toLowerCase();
    var open=!!st && ["scheduled","confirmed","live"].indexOf(status)>=0 && Date.now()>=st && Date.now()<st+dur*60000;
    btn.disabled=!open;
    btn.classList.toggle("green",open);
    btn.classList.toggle("line",!open);
    if(btn.classList.contains("teacher-queue-power")){
      var soon=!open && st>0 && Date.now()>=st-5*60000 && Date.now()<st;
      btn.classList.toggle("upcoming",!open&&!soon);
      btn.classList.toggle("soon",soon);
      btn.classList.toggle("live",open);
      var label=btn.querySelector(".teacher-queue-power-label");
      if(label) label.textContent=open?"Start class":(soon?"Starts soon":"Scheduled");
      btn.setAttribute("aria-label",open?"Start class":(soon?"Class starts soon":"Class scheduled"));
      btn.title=open?"Start this class":(soon?"Class starts in a few minutes":"Class is scheduled for later");
    }else{
      btn.title=open?"Class is open now":"Enabled at class time";
    }
  });
};
function teacherRowActions(x){
  var L=teacherLessonMap[String(x.id)]||null;
  return "<button class='btn line small' onclick=\"teacherProgressFor('"+esc(x.id)+"')\">Progress</button> "+
    teacherStartButton(L,x.id,(L&&L.room)||x.id);
}
function teacherTeachFor(sid){ teacherStartClass({disabled:false,getAttribute:function(){return sid;}}); }
window.teacherProgressFor=function(sid){
  var input=$("prStudent"); if(input) input.value=sid;
  try{ showView('classroom'); }catch(e){}
  try{ switchTab('progress'); }catch(e){}
  loadClassroomProgress(sid);
};
window.teacherUpdateFor=window.teacherProgressFor;
async function loadClassroomProgress(sid){
  var m=$("progressMsg"); if(m) m.textContent=sid?"Loading...":"Enter a student ID first.";
  if(!sid) return;
  try{
    var r=await rpc("getProgress",{studentId:sid});
    var p=r.progress||{};
    if($("prAtt")){
      $("prAtt").value=p.attendance||0;
      $("prAtt").dataset.original=String(p.attendance||0);
    }
    if($("prSabaq")) $("prSabaq").value=p.sabaq||"";
    if($("prSabqi")) $("prSabqi").value=p.sabqi||"";
    if($("prManzil")) $("prManzil").value=p.manzil||"";
    if($("progressNote")) $("progressNote").value=p.note||"";
    if(m) m.textContent=r.progress?"Loaded — update after the class.":"No progress yet — add the first entry.";
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
}
var teacherRosterRows=[], teacherRosterTotal=0;
function renderTeacherRoster(){
  var box=$("allRegs"); if(!box) return;
  if(!teacherRosterRows.length){
    box.innerHTML="<span class='muted'>No students are currently linked to your account.</span>";
    return;
  }
  box.innerHTML="<div class='muted'>Showing "+teacherRosterRows.length+" of "+teacherRosterTotal+" linked students.</div>"+
    "<div class='table-scroll'><table class='table'><tr><th>Student</th><th>Course</th><th>Slot</th><th>Action</th></tr>"+
    teacherRosterRows.map(function(x){
      return "<tr><td><b>"+esc(x.studentName)+"</b><br><span class='muted'>"+esc(x.id)+"</span></td>"+
        "<td>"+esc(x.course)+"<br><span class='muted'>"+esc(x.teacher||"")+"</span></td>"+
        "<td>"+esc(x.slot||"")+"</td><td>"+teacherRowActions(x)+"</td></tr>";
    }).join("")+"</table></div>";
  if(teacherRosterRows.length<teacherRosterTotal){
    box.insertAdjacentHTML("beforeend","<div style='margin-top:10px;text-align:center'><button class='btn line small' onclick='loadMoreTeacherStudents()'>Load more students ("+(teacherRosterTotal-teacherRosterRows.length)+" remaining)</button></div>");
  }
  updateStartClassButtons();
}
window.loadMoreTeacherStudents=async function(){
  if(!isTeacher()||teacherRosterRows.length>=teacherRosterTotal) return;
  var box=$("allRegs"); if(box) box.insertAdjacentHTML("beforeend","<div class='muted' id='teacherMoreLoading'>Loading more students...</div>");
  try{
    var r=await rpc("listRegs",authPayload({limit:80,offset:teacherRosterRows.length}));
    teacherRosterRows=teacherRosterRows.concat(r.regs||[]);
    teacherRosterTotal=Number(r.total||teacherRosterTotal);
    var loading=$("teacherMoreLoading"); if(loading) loading.remove();
    renderTeacherRoster();
  }catch(e){
    var loading=$("teacherMoreLoading"); if(loading) loading.textContent=friendlyErr(e);
  }
};
window.refreshTeacher=async function(){
  var box=$("allRegs"); if(!box) return;
  if(!isTeacher()){ box.innerHTML="<span class='muted'>Login as teacher/admin.</span>"; return; }
  box.innerHTML="<span class='spin'></span> Loading admissions...";
  try{
    var r=await rpc("listRegs",authPayload({limit:80,offset:0}));
    teacherRosterRows=r.regs||[];
    teacherRosterTotal=Number(r.total||teacherRosterRows.length);
    // Choose the active class, or the earliest upcoming class, for each student.
    teacherLessonMap={};
    try{
      var lr=await rpc("listLessons",authPayload({
        from:Date.now()-30*60000, to:Date.now()+120*86400000}));
      var now=Date.now();
      (lr.lessons||[]).forEach(function(L){
        var status=String(L.status||"").toLowerCase();
        if(["cancelled","canceled","ended","done"].indexOf(status)>-1) return;
        var start=Number(L.startTs||0);
        var end=start+Math.max(15,Number(L.durMin||30))*60000;
        if(!start || end<now) return;
        var active=start<=now && end>=now;
        var ids=[];
        if(L.studentId) ids.push(String(L.studentId));
        (L.students||[]).forEach(function(student){
          if(student.studentId) ids.push(String(student.studentId));
        });
        ids.forEach(function(id){
          var old=teacherLessonMap[id];
          var oldStart=Number(old&&old.startTs||0);
          var oldEnd=oldStart+Math.max(15,Number(old&&old.durMin||30))*60000;
          var oldActive=!!old&&oldStart<=now&&oldEnd>=now;
          if(!old || (active&&!oldActive) ||
             (!active&&!oldActive&&start>=now&&(!oldStart||start<oldStart))){
            teacherLessonMap[id]=L;
          }
        });
      });
    }catch(e){}
    renderTeacherRoster();
  }catch(e){ box.textContent="Error: "+e.message; }
};
window.loadTeacherOverview=async function(){
  var box=$("tDashStats"); if(!box||!isTeacher()) return;
  box.innerHTML="<span class='spin'></span> Loading overview...";
  var badge=$("tTodoBadge");
  try{
    var regs=await rpc("listRegs",authPayload({limit:1,offset:0}));
    var rows=regs.regs||[];
    var studentTotal=Number(regs.total||rows.length);
    var hwN=0, hwPend=0;
    try{ var hw=await rpc("listAssignments",authPayload({})); hwN=(hw.assignments||[]).length; hwPend=(hw.assignments||[]).filter(function(a){return a.status==="submitted";}).length; }catch(e){}
    var lesN=0, lesReq=0;
    try{
      var ls=await rpc("listLessons",authPayload({from:Date.now()-7*86400000,to:Date.now()+30*86400000}));
      var activeLessons=(ls.lessons||[]).filter(function(L){ return !lessonCancelled(L); });
      lesN=activeLessons.length;
      lesReq=activeLessons.filter(function(L){return L.status==="requested";}).length;
    }catch(e){}
    var unread=0;
    try{ var nt=await rpc("listNotifications",authPayload({})); unread=nt.unread||0; }catch(e){}
    var payPend=0, payDue=0;
    try{ var pr=await rpc("listPayrolls",authPayload({})); (pr.payrolls||[]).forEach(function(p){ if(p.status!=="paid"){ payPend++; payDue+=+p.amount||0; } }); }catch(e){}
    var myT=null;
    try{ var mp=await rpc("myTeacherProfile",authPayload({})); myT=mp.teacher; }catch(e){}
    var profOk=!!(myT&&(myT.spec||myT.subjects));
    var total=hwPend+lesReq+(profOk?0:1);
    if(badge){ if(total>0){ badge.textContent=String(Math.min(99,total)); badge.classList.remove("hidden"); } else { badge.textContent=""; badge.classList.add("hidden"); } }
    box.innerHTML="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px'>"
      +"<button onclick=\"switchTeacherTab('students')\" style='text-align:left;background:#f8fafc;border:1px solid #e3e9ef;border-radius:10px;padding:12px;cursor:pointer'><div style='font-size:22px;font-weight:700;color:#18212b;line-height:1'>"+studentTotal+"</div><div style='font-size:12px;color:#647687;margin-top:4px'>Students</div></button>"
      +"<button onclick=\"switchTeacherTab('classes')\" style='text-align:left;background:#f8fafc;border:1px solid #e3e9ef;border-radius:10px;padding:12px;cursor:pointer'><div style='font-size:22px;font-weight:700;color:#18212b;line-height:1'>"+lesN+"</div><div style='font-size:12px;color:#647687;margin-top:4px'>Classes (30d)"+(lesReq?" • "+lesReq+" pending":"")+"</div></button>"
      +"<button onclick=\"switchTeacherTab('homework')\" style='text-align:left;background:#f8fafc;border:1px solid #e3e9ef;border-radius:10px;padding:12px;cursor:pointer'><div style='font-size:22px;font-weight:700;color:#18212b;line-height:1'>"+hwPend+"</div><div style='font-size:12px;color:#647687;margin-top:4px'>Homework to grade</div></button>"
      +"<button onclick=\"switchTeacherTab('salary')\" style='text-align:left;background:#f8fafc;border:1px solid #e3e9ef;border-radius:10px;padding:12px;cursor:pointer'><div style='font-size:22px;font-weight:700;color:#18212b;line-height:1'>"+(payPend?("$"+payDue):"0")+"</div><div style='font-size:12px;color:#647687;margin-top:4px'>Salary pending</div></button>"
      +"</div>"
      +"<div style='display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:#647687'>"
      +"<span>Unread: <b style='color:#243444'>"+unread+"</b></span>"
      +"<span>Profile: "+(profOk?"<span style='color:#0b6b4f;font-weight:600'>Complete</span>":"<button class='btn line small' style='padding:2px 8px;font-size:11px' onclick=\"switchTeacherTab('profile')\">Complete profile</button>")+"</span>"
      +"</div>";
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
/* ---------- manage teachers & courses (server-stored, live for all) ---------- */
function renderMgr(){
  var mt=$("mgrTeachers");
  if(mt){
    var hasCourses=function(t){ return (t.courses instanceof Array&&t.courses.length); };
    var pillFor=function(t){
      if(t.active===false) return "<span class='pill pending'>Hidden</span>";
      if(hasCourses(t)) return "<span class='pill paid'>Active</span>";
      if(t.ownerUid) return "<span class='pill pending'>Waiting list</span>";
      return "<span class='pill'>No login</span>";
    };
    var meta=function(t){ return [t.spec,t.exp,t.lang,t.gender].filter(function(x){return x&&String(x).trim();}).map(function(x){return esc(String(x));}); };
    var card=function(t){
      var tc=teacherCourseNames(t);
      var boxes=activeCourses().map(function(c){
        var on=(t.courses instanceof Array&&t.courses.indexOf(c.id)>=0)?" checked":"";
        return "<label class='mgr-check'><input type='checkbox' data-tcourse='"+t.id+"' value='"+c.id+"'"+on+"> <span>"+esc(c.name)+"</span></label>";
      }).join("")||"<span class='muted'>No courses yet.</span>";
      var m=meta(t);
      return "<div class='mgr-tcard'>"+
        "<div class='mgr-tcard-head'>"+
          "<div class='mgr-tcard-id'><div class='mgr-tcard-name'>"+esc(t.name||"Teacher")+"</div><div class='mgr-tcard-meta'>"+(m.length?m.join("<span class='mgr-dot'>•</span>"):"No profile details")+"</div></div>"+
          "<div class='mgr-tcard-status'>"+pillFor(t)+"</div>"+
        "</div>"+
        "<div class='mgr-tcard-courses "+(tc?"":"muted")+"'><span class='mgr-label'>Courses</span><span>"+(tc?esc(tc):"Not assigned")+"</span></div>"+
        "<div class='mgr-tcard-actions'>"+
          iconBtn("editTeacher('"+t.id+"')",ICON_EDIT,"Edit teacher")+" "+
          iconBtn("toggleTeacher('"+t.id+"')",(t.active===false?ICON_EYEOFF:ICON_EYE),(t.active===false?"Show teacher":"Hide teacher"))+" "+
          iconBtn("delTeacher('"+t.id+"')",ICON_TRASH,"Delete teacher",true)+" "+
          "<button class='btn line small mgr-assign-btn' onclick=\"toggleTeacherCourses('"+t.id+"')\">"+ICON_ASSIGN+"<span>Assign courses</span><span class='mgr-count'>"+((t.courses instanceof Array)?t.courses.length:0)+"</span></button>"+
        "</div>"+
        "<div id='tc_"+t.id+"' class='hidden mgr-assign-box'>"+boxes+"<div class='mgr-assign-save'><button class='btn green small' onclick=\"saveTeacherCoursesUI('"+t.id+"')\">Save courses</button></div></div>"+
      "</div>";
    };
    var staff=TEACHERS.filter(function(t){ return t.active!==false&&hasCourses(t); });
    var waiting=TEACHERS.filter(function(t){ return !(t.active!==false&&hasCourses(t)); });
    mt.innerHTML="<div class='mgr-sec'><div class='mgr-sec-head'><h4>Active staff</h4><span class='mgr-sec-count'>"+staff.length+"</span></div>"+
      (staff.map(card).join("")||"<div class='mgr-empty'>No active staff yet. Assign courses to activate a teacher.</div>")+"</div>"+
      "<div class='mgr-sec'><div class='mgr-sec-head'><h4>Waiting list</h4><span class='mgr-sec-count'>"+waiting.length+"</span></div>"+
      (waiting.map(card).join("")||"<div class='mgr-empty'>Waiting list is empty.</div>")+"</div>";
  }
  var mc=$("mgrCourses");
  if(mc){
    mc.innerHTML=COURSES.map(function(c){
      var courseImage=optimizedCloudinaryImageUrl(c.imageUrl,240,136);
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        (courseImage?"<img src='"+esc(courseImage)+"' width='240' height='136' alt='"+esc(c.name)+" course image' decoding='async' style='object-fit:cover;border-radius:7px;vertical-align:middle;margin:0 8px 6px 0'>":"")+
        "<b>"+esc(c.name)+"</b> — $"+esc(String(c.fee))+"/mo "+(c.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "<br><span class='muted'>"+esc(c.desc||"")+"</span><br>"+
        "<button class='btn line small' onclick=\"editCourseImage('"+c.id+"')\">Update image</button> "+
        iconBtn("editCourse('"+c.id+"')",ICON_EDIT,"Edit course")+" "+
        iconBtn("toggleCourse('"+c.id+"')",(c.active===false?ICON_EYEOFF:ICON_EYE),(c.active===false?"Show course":"Hide course"))+" "+
        iconBtn("delCourse('"+c.id+"')",ICON_TRASH,"Delete course",true)+"</div>";
    }).join("");
  }
  var mp=$("mgrPackages");
  if(mp){
    if(!PACKAGES.length) mp.innerHTML="<span class='muted'>No packages yet — add the first one above.</span>";
    else mp.innerHTML=PACKAGES.map(function(p){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<div style='display:flex;gap:8px;align-items:flex-start'><div style='flex:1;min-width:0'>"+
        "<b>"+esc(p.name)+"</b> — $"+esc(String(p.price))+"/mo "+(p.popular?"<span class='tag'>★ Most popular</span> ":"")+(p.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
        iconBtn("editPackage('"+p.id+"')",ICON_EDIT,"Edit package",false,"sm")+
        iconBtn("togglePackage('"+p.id+"')",(p.active===false?ICON_EYEOFF:ICON_EYE),(p.active===false?"Show package":"Hide package"),false,"sm")+
        iconBtn("delPackage('"+p.id+"')",ICON_TRASH,"Delete package",true,"sm")+"</div></div>"+
        "<div class='muted'>"+esc([p.days,p.classLen,p.subjects].filter(function(x){return x;}).join(" • "))+(p.reports?"<br>"+esc(p.reports):"")+(p.support?" • "+esc(p.support):"")+
        (p.slots&&p.slots.length?"<br><b>Times:</b> "+esc(p.slots.map(function(s){var d=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][+s.weekday||0]||"";return (d+" "+(s.startTime||"")).trim();}).join(", ")):"<br><span style='color:#b45309'>No time slots — students cannot be scheduled.</span>")+"</div></div>";
    }).join("");
  }
  var mr=$("mgrReviews");
  if(mr){
    if(!REVIEWS.length) mr.innerHTML="<span class='muted'>No reviews yet — add the first one above.</span>";
    else mr.innerHTML=REVIEWS.map(function(r){
      var st=""; for(var i=0;i<(r.stars||5);i++) st+="★";
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<div style='display:flex;gap:8px;align-items:flex-start'><div style='flex:1;min-width:0'>"+
        "<span style='color:var(--gold);font-weight:800'>"+esc(st)+"</span> <b>"+esc(r.name)+"</b> "+(r.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
        iconBtn("editReview('"+r.id+"')",ICON_EDIT,"Edit review",false,"sm")+
        iconBtn("toggleReview('"+r.id+"')",(r.active===false?ICON_EYEOFF:ICON_EYE),(r.active===false?"Show review":"Hide review"),false,"sm")+
        iconBtn("delReview('"+r.id+"')",ICON_TRASH,"Delete review",true,"sm")+"</div></div>"+
        "<div class='muted'>\""+esc(r.text)+"\"</div></div>";
    }).join("");
  }
  var mf=$("mgrFaqs");
  if(mf){
    if(!FAQS.length) mf.innerHTML="<span class='muted'>No FAQs yet — add the first one above.</span>";
    else mf.innerHTML=FAQS.map(function(f){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<div style='display:flex;gap:8px;align-items:flex-start'><div style='flex:1;min-width:0'>"+
        "<b>"+esc(f.q)+"</b> "+(f.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
        iconBtn("editFaq('"+f.id+"')",ICON_EDIT,"Edit FAQ",false,"sm")+
        iconBtn("toggleFaq('"+f.id+"')",(f.active===false?ICON_EYEOFF:ICON_EYE),(f.active===false?"Show FAQ":"Hide FAQ"),false,"sm")+
        iconBtn("delFaq('"+f.id+"')",ICON_TRASH,"Delete FAQ",true,"sm")+"</div></div>"+
        "<div class='muted'>"+esc(f.a)+"</div></div>";
    }).join("");
  }
  var ms=$("mgrSlots");
  if(ms){
    if(!SLOTLIST.length) ms.innerHTML="<span class='muted'>No slots yet — add the first one above.</span>";
    else ms.innerHTML=SLOTLIST.map(function(s){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<div style='display:flex;gap:8px;align-items:center'><div style='flex:1;min-width:0'>"+
        "<b>"+esc(s.label)+"</b> "+(s.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
        iconBtn("editSlot('"+s.id+"')",ICON_EDIT,"Edit slot",false,"sm")+
        iconBtn("toggleSlot('"+s.id+"')",(s.active===false?ICON_EYEOFF:ICON_EYE),(s.active===false?"Show slot":"Hide slot"),false,"sm")+
        iconBtn("delSlot('"+s.id+"')",ICON_TRASH,"Delete slot",true,"sm")+"</div></div></div>";
    }).join("");
  }
  var mh=$("mgrSteps");
  if(mh){
    if(!STEPS.length) mh.innerHTML="<span class='muted'>No steps yet — add the first one above.</span>";
    else mh.innerHTML=STEPS.map(function(s,i){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<div style='display:flex;gap:8px;align-items:flex-start'><div style='flex:1;min-width:0'>"+
        "<b>Step "+(i+1)+".</b> "+esc(s.text)+" "+(s.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
        iconBtn("editStep('"+s.id+"')",ICON_EDIT,"Edit step",false,"sm")+
        iconBtn("toggleStep('"+s.id+"')",(s.active===false?ICON_EYEOFF:ICON_EYE),(s.active===false?"Show step":"Hide step"),false,"sm")+
        iconBtn("delStep('"+s.id+"')",ICON_TRASH,"Delete step",true,"sm")+"</div></div></div>";
    }).join("");
  }
  var mn=$("mgrNews");
  if(mn){
    if(!NEWS.length) mn.innerHTML="<span class='muted'>No news yet — add the first one above.</span>";
    else mn.innerHTML=NEWS.map(function(n){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<div style='display:flex;gap:8px;align-items:flex-start'><div style='flex:1;min-width:0'>"+
        "<b>"+esc(n.title)+"</b> "+(n.active===false?"<span class='pill pending'>HIDDEN</span>":"")+
        "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
        iconBtn("editNews('"+n.id+"')",ICON_EDIT,"Edit news",false,"sm")+
        iconBtn("toggleNews('"+n.id+"')",(n.active===false?ICON_EYEOFF:ICON_EYE),(n.active===false?"Show news":"Hide news"),false,"sm")+
        iconBtn("delNews('"+n.id+"')",ICON_TRASH,"Delete news",true,"sm")+"</div></div>"+
        (n.detail?"<div class='muted'>"+esc(n.detail)+"</div>":"")+"</div>";
    }).join("");
  }
}
window.toggleBackupForm=function(){
  var w=$("userBackupWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening) w.scrollIntoView();
};
window.toggleTeacherForm=function(){
  var w=$("teacherFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  if(opening){ editingTeacherId=""; cancelTeacherEditSilent(); w.classList.remove("hidden"); }
  else w.classList.add("hidden");
  if(opening&&$("mtName")) $("mtName").focus();
  if(opening) w.scrollIntoView();
};
function cancelTeacherEditSilent(){
  editingTeacherId="";
  ["mtName","mtSpec","mtExp","mtLang","mtTag","mtGender"].forEach(function(id){ var el=$(id); if(el) el.value=""; });
  if($("mtSaveBtn")) $("mtSaveBtn").textContent="Add Teacher";
  var m=$("mtMsg"); if(m) m.textContent="";
}
window.editTeacher=function(id){
  var t=TEACHERS.find(function(x){return x.id===id;}); if(!t) return;
  editingTeacherId=id;
  $("mtName").value=t.name||""; $("mtSpec").value=t.spec||""; $("mtExp").value=t.exp||""; $("mtLang").value=t.lang||""; $("mtTag").value=t.tag||""; if($("mtGender")) $("mtGender").value=t.gender||"";
  $("mtSaveBtn").textContent="Save Changes";
  var w=$("teacherFormWrap"); if(w){ w.classList.remove("hidden"); w.scrollIntoView(); }
};
window.cancelTeacherEdit=function(){ cancelTeacherEditSilent(); var w=$("teacherFormWrap"); if(w) w.classList.add("hidden"); };
window.saveTeacherForm=async function(){
  var m=$("mtMsg"); m.textContent="Saving...";
  var payload=authPayload({id:editingTeacherId||undefined,name:$("mtName").value.trim(),spec:$("mtSpec").value.trim(),exp:$("mtExp").value.trim(),lang:$("mtLang").value.trim(),tag:$("mtTag").value.trim(),gender:$("mtGender")?$("mtGender").value:"",active:true});
  var keepActive=TEACHERS.find(function(x){return x.id===editingTeacherId;});
  if(keepActive&&keepActive.active===false) payload.active=false;
  if(!payload.name){ m.textContent="Name required."; return; }
  try{
    await rpc("saveTeacher",payload);
    m.textContent="✓ Saved — live for all visitors.";
    cancelTeacherEdit(); await loadCatalog(); loadTeacherPending(); toast("Teacher list updated.");
  }catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleTeacher=async function(id){
  var t=TEACHERS.find(function(x){return x.id===id;}); if(!t) return;
  try{ await rpc("saveTeacher",authPayload({id:t.id,name:t.name,spec:t.spec||"",exp:t.exp||"",lang:t.lang||"",tag:t.tag||"",gender:t.gender||"",subjects:t.subjects||"",active:!(t.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.toggleTeacherCourses=function(id){
  var w=$("tc_"+id); if(w) w.classList.toggle("hidden");
};
window.saveTeacherCoursesUI=async function(id){
  try{
    var sel=document.querySelectorAll("[data-tcourse='"+id+"']:checked");
    var ids=[]; for(var i=0;i<sel.length;i++) ids.push(sel[i].value);
    var r=await rpc("adminSetTeacherCourses",authPayload({id:id,courses:ids}));
    toast(ids.length?("Courses assigned — "+((TEACHERS.find(function(x){return x.id===id;})||{}).name||"teacher")+" is now visible on Home."):("Courses cleared — profile hidden from Home."));
    await loadCatalog(); renderMgr(); loadTodo();
  }catch(e){ toast(friendlyErr(e)); }
};
window.delTeacher=async function(id){
  if(window.confirm && !confirm("Delete this teacher? Parents will no longer see them.")) return;
  try{ await rpc("deleteTeacher",authPayload({id:id})); await loadCatalog(); toast("Teacher deleted."); }catch(e){ toast("Error: "+e.message); }
};
window.editCourse=function(id){
  var c=COURSES.find(function(x){return x.id===id;}); if(!c) return;
  editingCourseId=id;
  var w=$("courseFormWrap"); if(w) w.classList.remove("hidden");
  $("mcName").value=c.name||""; $("mcFee").value=c.fee||0; $("mcDur").value=c.dur||""; $("mcLevel").value=c.level||""; $("mcClassDuration").value=c.classDurationMin||""; $("mcDaysPerWeek").value=c.daysPerWeek||""; $("mcDesc").value=c.desc||"";
  if($("mcTagline")) $("mcTagline").value=c.tagline||""; if($("mcOverview")) $("mcOverview").value=c.overview||""; if($("mcOutcomes")) $("mcOutcomes").value=c.outcomes||""; if($("mcMetaTitle")) $("mcMetaTitle").value=c.metaTitle||""; if($("mcMetaDesc")) $("mcMetaDesc").value=c.metaDescription||"";
  var image=$("mcImage"), preview=$("mcImagePreview"), previewWrap=$("mcImagePreviewWrap");
  if(image){ image.value=""; image.dataset.imageUrl=c.imageUrl||""; image.dataset.imageData=""; }
  if(preview&&previewWrap){ if(c.imageUrl){ preview.src=optimizedCloudinaryImageUrl(c.imageUrl,320,180); previewWrap.classList.remove("hidden"); }else previewWrap.classList.add("hidden"); }
  $("mcSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
  if($("mcName")) $("mcName").focus();
};
window.editCourseImage=function(id){
  window.editCourse(id);
  var image=$("mcImage"); if(image){ image.focus(); image.click(); }
};
window.toggleCourseForm=function(){
  var w=$("courseFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelCourseEdit(); if($("mcName")) $("mcName").focus(); w.scrollIntoView(); }
};
window.cancelCourseEdit=function(){ editingCourseId=""; $("mcName").value=""; $("mcFee").value=40; $("mcDur").value=""; $("mcLevel").value=""; $("mcClassDuration").value=""; $("mcDaysPerWeek").value=""; $("mcDesc").value=""; ["mcTagline","mcOverview","mcOutcomes","mcMetaTitle","mcMetaDesc"].forEach(function(id){ if($(id)) $(id).value=""; }); var image=$("mcImage"), previewWrap=$("mcImagePreviewWrap"); if(image){image.value="";image.dataset.imageUrl="";image.dataset.imageData="";} if(previewWrap) previewWrap.classList.add("hidden"); $("mcSaveBtn").textContent="Add Course"; var m=$("mcMsg"); if(m) m.textContent=""; };
window.previewCourseImage=async function(input){
  var file=input&&input.files&&input.files[0]; if(!file) return;
  var m=$("mcMsg");
  try{
    var data=await readImageFile(file);
    input.dataset.imageData=data;
    var preview=$("mcImagePreview"), previewWrap=$("mcImagePreviewWrap");
    if(preview&&previewWrap){preview.src=data;previewWrap.classList.remove("hidden");}
    if(m) m.textContent="Image ready. Save the course to upload it.";
  }catch(e){ input.value=""; input.dataset.imageData=""; if(m) m.textContent=friendlyErr(e); }
};
window.saveCourseForm=async function(){
  var m=$("mcMsg"); m.textContent="Saving...";
  var cur=COURSES.find(function(x){return x.id===editingCourseId;});
  var image=$("mcImage"), imageUrl=(image&&image.dataset.imageUrl)||"";
  if(image&&image.dataset.imageData){
    m.textContent="Uploading course image...";
    try{
      var uploaded=await rpc("uploadImage",authPayload({image:image.dataset.imageData,folder:"quranmoallim/courses"}));
      if(!uploaded||!uploaded.url) throw new Error("The server did not return an image URL.");
      imageUrl=uploaded.url;
    }catch(e){ m.textContent="Image upload failed: "+friendlyErr(e); return; }
  }
  var classDurationRaw=$("mcClassDuration").value.trim(), daysPerWeekRaw=$("mcDaysPerWeek").value.trim();
  var classDurationMin=classDurationRaw?Number(classDurationRaw):null, daysPerWeek=daysPerWeekRaw?Number(daysPerWeekRaw):null;
  if(classDurationMin!==null&&(!Number.isInteger(classDurationMin)||classDurationMin<1)){m.textContent="Class duration must be a positive number of minutes.";return;}
  if(daysPerWeek!==null&&(!Number.isInteger(daysPerWeek)||daysPerWeek<1||daysPerWeek>7)){m.textContent="Days per week must be a number from 1 to 7.";return;}
  var payload=authPayload({id:editingCourseId||undefined,name:$("mcName").value.trim(),fee:+$("mcFee").value||0,dur:$("mcDur").value.trim(),level:$("mcLevel").value.trim(),classDurationMin:classDurationMin,daysPerWeek:daysPerWeek,desc:$("mcDesc").value.trim(),tagline:($("mcTagline")||{}).value||"",overview:($("mcOverview")||{}).value||"",outcomes:($("mcOutcomes")||{}).value||"",metaTitle:($("mcMetaTitle")||{}).value||"",metaDescription:($("mcMetaDesc")||{}).value||"",imageUrl:imageUrl,active:cur?cur.active!==false:true});
  if(!payload.name){ m.textContent="Name required."; return; }
  try{ await rpc("saveCourse",payload); m.textContent="✓ Saved — live for all visitors."; cancelCourseEdit(); await loadCatalog(); toast("Courses updated."); }
  catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleCourse=async function(id){
  var c=COURSES.find(function(x){return x.id===id;}); if(!c) return;
  try{ await rpc("saveCourse",authPayload({id:c.id,name:c.name,fee:c.fee,dur:c.dur,level:c.level,desc:c.desc,tagline:c.tagline||"",overview:c.overview||"",outcomes:c.outcomes||"",metaTitle:c.metaTitle||"",metaDescription:c.metaDescription||"",active:!(c.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delCourse=async function(id){
  if(window.confirm && !confirm("Delete this course? It disappears from Home + Registration.")) return;
  try{ await rpc("deleteCourse",authPayload({id:id})); await loadCatalog(); toast("Course deleted."); }catch(e){ toast("Error: "+e.message); }
};
function pkgSlotDraftCopy(slot){
  slot=slot||{};
  return {weekday:+slot.weekday||0,startTime:slot.startTime||"",durationMin:+slot.durationMin||0,teacherName:slot.teacherName||"",label:slot.label||"",active:slot.active!==false};
}
window.addPackageSlotRow=function(slot){
  pkgSlotDraft.push(pkgSlotDraftCopy(slot||{weekday:0,startTime:"17:00",durationMin:+($("pkDur")&&$("pkDur").value)||30,teacherName:"",label:""}));
  renderPackageSlotRows();
};
window.removePackageSlotRow=function(i){
  pkgSlotDraft.splice(i,1);
  renderPackageSlotRows();
};
window.pkgSlotFieldChanged=function(i,field,val){
  if(!pkgSlotDraft[i]) return;
  if(field==="weekday"||field==="durationMin") pkgSlotDraft[i][field]=parseInt(val,10)||0;
  else pkgSlotDraft[i][field]=val;
};
function renderPackageSlotRows(){
  var box=$("pkSlots"); if(!box) return;
  var days=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  if(!pkgSlotDraft.length){
    box.innerHTML="<div class='muted' style='font-size:12px;padding:6px 0'>No fixed time slots yet. Add at least one so students can be scheduled.</div>";
    return;
  }
  box.innerHTML=pkgSlotDraft.map(function(s,i){
    var opts=days.map(function(d,idx){
      return "<option value='"+idx+"'"+(idx===(+s.weekday||0)?" selected":"")+">"+d+"</option>";
    }).join("");
    return "<div style='display:flex;gap:6px;flex-wrap:wrap;align-items:flex-end;margin:6px 0;padding:6px;border:1px solid var(--line);border-radius:8px'>"+
      "<div><label class='f' style='font-size:11px'>Day</label><select onchange=\"pkgSlotFieldChanged("+i+",'weekday',this.value)\">"+opts+"</select></div>"+
      "<div><label class='f' style='font-size:11px'>Start</label><input type='time' value='"+esc(s.startTime||"")+"' onchange=\"pkgSlotFieldChanged("+i+",'startTime',this.value)\"></div>"+
      "<div><label class='f' style='font-size:11px'>Minutes</label><input type='number' min='0' max='180' value='"+(+s.durationMin||0)+"' onchange=\"pkgSlotFieldChanged("+i+",'durationMin',this.value)\" style='width:80px'></div>"+
      "<div style='flex:1;min-width:120px'><label class='f' style='font-size:11px'>Teacher (optional)</label><input value='"+esc(s.teacherName||"")+"' placeholder='e.g. Qari Ahmed' oninput=\"pkgSlotFieldChanged("+i+",'teacherName',this.value)\"></div>"+
      "<div><label class='f' style='font-size:11px'>Label (optional)</label><input value='"+esc(s.label||"")+"' placeholder='e.g. Evening' oninput=\"pkgSlotFieldChanged("+i+",'label',this.value)\" style='width:110px'></div>"+
      "<button type='button' class='btn line small' onclick='removePackageSlotRow("+i+")'>Remove</button>"+
    "</div>";
  }).join("");
}
function pkgSlotsPayload(){
  return pkgSlotDraft.map(function(s,i){
    return {label:s.label||"",startTime:s.startTime||"",weekday:+s.weekday||0,durationMin:+s.durationMin||0,teacherName:s.teacherName||"",active:s.active!==false,order:i};
  });
}
window.editPackage=function(id){
  var p=PACKAGES.find(function(x){return x.id===id;}); if(!p) return;
  editingPackageId=id;
  var w=$("pkgFormWrap"); if(w) w.classList.remove("hidden");
  $("pkName").value=p.name||""; $("pkPrice").value=p.price||0; $("pkDays").value=p.days||""; $("pkLen").value=p.classLen||""; if($("pkDur")) $("pkDur").value=packageDuration(p); $("pkSubj").value=p.subjects||""; $("pkRep").value=p.reports||""; $("pkSup").value=p.support||""; if($("pkPop")) $("pkPop").checked=!!p.popular;
  pkgSlotDraft=(p.slots&&p.slots.length?p.slots:PKG_DEFAULT_SLOTS).map(pkgSlotDraftCopy);
  renderPackageSlotRows();
  $("pkSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
  if($("pkName")) $("pkName").focus();
};
window.togglePackageForm=function(){
  var w=$("pkgFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelPackageEdit(); if($("pkName")) $("pkName").focus(); w.scrollIntoView(); }
};
window.cancelPackageEdit=function(){ editingPackageId=""; $("pkName").value=""; $("pkPrice").value=45; $("pkDays").value=""; $("pkLen").value=""; if($("pkDur")) $("pkDur").value=30; $("pkSubj").value=""; $("pkRep").value=""; $("pkSup").value=""; if($("pkPop")) $("pkPop").checked=false; pkgSlotDraft=PKG_DEFAULT_SLOTS.map(pkgSlotDraftCopy); renderPackageSlotRows(); $("pkSaveBtn").textContent="Add Package"; var m=$("pkMsg"); if(m) m.textContent=""; };
window.savePackageForm=async function(){
  var m=$("pkMsg"); m.textContent="Saving...";
  var cur=PACKAGES.find(function(x){return x.id===editingPackageId;});
  var payload=authPayload({id:editingPackageId||undefined,name:$("pkName").value.trim(),price:+$("pkPrice").value||0,days:$("pkDays").value.trim(),classLen:$("pkLen").value.trim(),durationMin:Math.max(15,Math.min(180,+$("pkDur").value||30)),subjects:$("pkSubj").value.trim(),reports:$("pkRep").value.trim(),support:$("pkSup").value.trim(),popular:!!($("pkPop")&&$("pkPop").checked),active:cur?cur.active!==false:true,slots:pkgSlotsPayload()});
  if(!payload.name){ m.textContent="Name required."; return; }
  try{ await rpc("savePackage",payload); m.textContent="✓ Saved — fee plans updated on Home."; cancelPackageEdit(); await loadCatalog(); toast("Packages updated."); }
  catch(e){ m.textContent="Error: "+friendlyErr(e); }
};
window.togglePackage=async function(id){
  var p=PACKAGES.find(function(x){return x.id===id;}); if(!p) return;
  try{ await rpc("savePackage",authPayload({id:p.id,name:p.name,price:p.price,days:p.days,classLen:p.classLen,durationMin:packageDuration(p),subjects:p.subjects,reports:p.reports,support:p.support,popular:!!p.popular,active:!(p.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delPackage=async function(id){
  if(window.confirm && !confirm("Delete this package? It disappears from the Home fee plans.")) return;
  try{ await rpc("deletePackage",authPayload({id:id})); await loadCatalog(); toast("Package deleted."); }catch(e){ toast("Error: "+e.message); }
};
window.editReview=function(id){
  var r=REVIEWS.find(function(x){return x.id===id;}); if(!r) return;
  editingReviewId=id;
  var w=$("rvFormWrap"); if(w) w.classList.remove("hidden");
  $("rvName").value=r.name||""; $("rvText").value=r.text||""; if($("rvStars")) $("rvStars").value=String(r.stars||5);
  $("rvSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
  if($("rvName")) $("rvName").focus();
};
window.toggleReviewForm=function(){
  var w=$("rvFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelReviewEdit(); if($("rvName")) $("rvName").focus(); w.scrollIntoView(); }
};
window.cancelReviewEdit=function(){ editingReviewId=""; $("rvName").value=""; $("rvText").value=""; if($("rvStars")) $("rvStars").value="5"; $("rvSaveBtn").textContent="Add Review"; var m=$("rvMsg"); if(m) m.textContent=""; };
window.saveReviewForm=async function(){
  var m=$("rvMsg"); m.textContent="Saving...";
  var cur=REVIEWS.find(function(x){return x.id===editingReviewId;});
  var payload=authPayload({id:editingReviewId||undefined,name:$("rvName").value.trim(),text:$("rvText").value.trim(),stars:+$("rvStars").value||5,active:cur?cur.active!==false:true});
  if(!payload.name||!payload.text){ m.textContent="Name + review text required."; return; }
  try{ await rpc("saveReview",payload); m.textContent="✓ Saved — Home reviews updated."; cancelReviewEdit(); await loadCatalog(); toast("Reviews updated."); }
  catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleReview=async function(id){
  var r=REVIEWS.find(function(x){return x.id===id;}); if(!r) return;
  try{ await rpc("saveReview",authPayload({id:r.id,name:r.name,text:r.text,stars:r.stars||5,active:!(r.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delReview=async function(id){
  if(window.confirm && !confirm("Delete this review? It disappears from Home.")) return;
  try{ await rpc("deleteReview",authPayload({id:id})); await loadCatalog(); toast("Review deleted."); }catch(e){ toast("Error: "+e.message); }
};
/* public review form on Home — pending until admin publishes */
window.submitReviewUI=async function(){
  var m=$("reviewMsg"), nameField=$("prName"), textField=$("prText"), starsField=$("prStars");
  if(!fbAllowed()){ if(m) m.textContent="Please log in with a parent or student account."; return; }
  if(!nameField||!textField||!starsField){ if(m) m.textContent="The review form is incomplete. Please refresh and try again."; return; }
  var name=nameField.value.trim(), reviewText=textField.value.trim(), stars=+starsField.value||5;
  if(name.length<2){ if(m) m.textContent="Please add your name."; return; }
  if(reviewText.length<10){ if(m) m.textContent="Please write a little more (min 10 characters)."; return; }
  if(m) m.textContent="Submitting...";
  try{
    await rpc("submitReview",authPayload({name:name,text:reviewText,stars:stars}));
    textField.value="";
    if(m) m.textContent="✓ Jazakum Allahu Khairan! Your review will appear after admin approval.";
    toast("Review submitted for approval.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
/* ---------- review + feedback modal (parents & students only) ---------- */
function fbAllowed(){ return !!(currentUser&&(currentUser.role==="parent"||currentUser.role==="student")); }
window.fbTab=function(t){
  var r=$("fbPaneReview"), f=$("fbPaneFeedback");
  if(r) r.classList.toggle("hidden",t!=="review");
  if(f) f.classList.toggle("hidden",t!=="feedback");
  var br=$("fbTabReview"), bf=$("fbTabFeedback");
  if(br) br.classList.toggle("active",t==="review");
  if(bf) bf.classList.toggle("active",t==="feedback");
};
window.openFbModal=function(tab){
  var ov=$("fbModal"); if(!ov){ toast("The review form could not be loaded. Please refresh the page."); return; }
  // The modal is authored inside the Home view. Move it to body so it remains
  // visible when a parent opens it from the separately-mounted dashboard.
  if(ov.parentNode!==document.body) document.body.appendChild(ov);
  var login=$("fbPaneLogin"), deny=$("fbPaneDeny"), tabs=$("fbTabs");
  var ok=fbAllowed();
  if(login) login.classList.toggle("hidden",!!currentUser);
  if(deny) deny.classList.toggle("hidden",!(currentUser&&!ok));
  if(tabs) tabs.classList.toggle("hidden",!ok);
  if(ok){
    var selected=tab==="feedback"?"feedback":"review";
    fbTab(selected);
    try{
      var pn=$("prName"); if(pn&&!pn.value&&currentUser&&currentUser.name) pn.value=currentUser.name;
      var msg=$(selected==="review"?"reviewMsg":"fbMsg"); if(msg) msg.textContent="";
      var field=$(selected==="review"?"prText":"fbText"); if(field) setTimeout(function(){field.focus();},0);
    }catch(e){}
  }else{
    var r=$("fbPaneReview"); if(r) r.classList.add("hidden");
    var f=$("fbPaneFeedback"); if(f) f.classList.add("hidden");
  }
  ov.classList.remove("hidden");
};
window.closeFbModal=function(){ var ov=$("fbModal"); if(ov) ov.classList.add("hidden"); };
window.fileFeedbackUI=async function(){
  var m=$("fbMsg"), field=$("fbText"), kind=$("fbKind");
  if(!fbAllowed()){ if(m) m.textContent="Please log in with a parent or student account."; return; }
  if(!field||!kind){ if(m) m.textContent="The feedback form is incomplete. Please refresh and try again."; return; }
  var t=field.value.trim();
  if(!t){ if(m) m.textContent="Write your message first."; return; }
  if(m) m.textContent="Sending...";
  try{
    await rpc("fileComplaint",authPayload({kind:kind.value,againstUid:"",text:t}));
    field.value="";
    if(m) m.textContent="✓ Sent. Admin will review and reply in your portal under Feedback.";
    if(typeof loadComplaints==="function") loadComplaints();
    toast("Feedback sent to admin.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
/* ----- website content: faqs ----- */
window.editFaq=function(id){
  var f=FAQS.find(function(x){return x.id===id;}); if(!f) return;
  editingFaqId=id;
  var w=$("fqFormWrap"); if(w) w.classList.remove("hidden");
  $("fqQ").value=f.q||""; $("fqA").value=f.a||"";
  $("fqSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
};
window.toggleFaqForm=function(){
  var w=$("fqFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelFaqEdit(); w.scrollIntoView(); }
};
window.cancelFaqEdit=function(){ editingFaqId=""; $("fqQ").value=""; $("fqA").value=""; $("fqSaveBtn").textContent="Add FAQ"; var m=$("fqMsg"); if(m) m.textContent=""; };
window.saveFaqForm=async function(){
  var m=$("fqMsg"); m.textContent="Saving...";
  var cur=FAQS.find(function(x){return x.id===editingFaqId;});
  var payload=authPayload({id:editingFaqId||undefined,q:$("fqQ").value.trim(),a:$("fqA").value.trim(),active:cur?cur.active!==false:true});
  if(!payload.q||!payload.a){ m.textContent="Question + answer required."; return; }
  try{ await rpc("saveFaq",payload); m.textContent="✓ Saved — FAQs updated on Home."; cancelFaqEdit(); await loadCatalog(); toast("FAQs updated."); }
  catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleFaq=async function(id){
  var f=FAQS.find(function(x){return x.id===id;}); if(!f) return;
  try{ await rpc("saveFaq",authPayload({id:f.id,q:f.q,a:f.a,active:!(f.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delFaq=async function(id){
  if(window.confirm && !confirm("Delete this FAQ? It disappears from Home.")) return;
  try{ await rpc("deleteFaq",authPayload({id:id})); await loadCatalog(); toast("FAQ deleted."); }catch(e){ toast("Error: "+e.message); }
};
/* ----- website content: slots ----- */
window.editSlot=function(id){
  var s=SLOTLIST.find(function(x){return x.id===id;}); if(!s) return;
  editingSlotId=id;
  var w=$("slFormWrap"); if(w) w.classList.remove("hidden");
  $("slLabel").value=s.label||"";
  $("slSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
};
window.toggleSlotForm=function(){
  var w=$("slFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelSlotEdit(); w.scrollIntoView(); }
};
window.cancelSlotEdit=function(){ editingSlotId=""; $("slLabel").value=""; $("slSaveBtn").textContent="Add Slot"; var m=$("slMsg"); if(m) m.textContent=""; };
window.saveSlotForm=async function(){
  var m=$("slMsg"); m.textContent="Saving...";
  var cur=SLOTLIST.find(function(x){return x.id===editingSlotId;});
  var payload=authPayload({id:editingSlotId||undefined,label:$("slLabel").value.trim(),active:cur?cur.active!==false:true});
  if(!payload.label){ m.textContent="Slot label required."; return; }
  try{ await rpc("saveSlot",payload); m.textContent="✓ Saved — time slots updated everywhere."; cancelSlotEdit(); await loadCatalog(); toast("Slots updated."); }
  catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleSlot=async function(id){
  var s=SLOTLIST.find(function(x){return x.id===id;}); if(!s) return;
  try{ await rpc("saveSlot",authPayload({id:s.id,label:s.label,active:!(s.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delSlot=async function(id){
  if(window.confirm && !confirm("Delete this time slot?")) return;
  try{ await rpc("deleteSlot",authPayload({id:id})); await loadCatalog(); toast("Slot deleted."); }catch(e){ toast("Error: "+e.message); }
};
/* ----- website content: how-it-works steps ----- */
window.editStep=function(id){
  var s=STEPS.find(function(x){return x.id===id;}); if(!s) return;
  editingStepId=id;
  var w=$("hsFormWrap"); if(w) w.classList.remove("hidden");
  $("hsText").value=s.text||"";
  $("hsSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
};
window.toggleStepForm=function(){
  var w=$("hsFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelStepEdit(); w.scrollIntoView(); }
};
window.cancelStepEdit=function(){ editingStepId=""; $("hsText").value=""; $("hsSaveBtn").textContent="Add Step"; var m=$("hsMsg"); if(m) m.textContent=""; };
window.saveStepForm=async function(){
  var m=$("hsMsg"); m.textContent="Saving...";
  var cur=STEPS.find(function(x){return x.id===editingStepId;});
  var payload=authPayload({id:editingStepId||undefined,text:$("hsText").value.trim(),active:cur?cur.active!==false:true});
  if(!payload.text){ m.textContent="Step text required."; return; }
  try{ await rpc("saveStep",payload); m.textContent="✓ Saved — How it works updated on Home."; cancelStepEdit(); await loadCatalog(); toast("Steps updated."); }
  catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleStep=async function(id){
  var s=STEPS.find(function(x){return x.id===id;}); if(!s) return;
  try{ await rpc("saveStep",authPayload({id:s.id,text:s.text,active:!(s.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delStep=async function(id){
  if(window.confirm && !confirm("Delete this step?")) return;
  try{ await rpc("deleteStep",authPayload({id:id})); await loadCatalog(); toast("Step deleted."); }catch(e){ toast("Error: "+e.message); }
};
/* ----- website content: news ticker ----- */
window.editNews=function(id){
  var n=NEWS.find(function(x){return x.id===id;}); if(!n) return;
  editingNewsId=id;
  var w=$("nwFormWrap"); if(w) w.classList.remove("hidden");
  $("nwTitle").value=n.title||""; $("nwDetail").value=n.detail||"";
  $("nwSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
};
window.toggleNewsForm=function(){
  var w=$("nwFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelNewsEdit(); w.scrollIntoView(); }
};
window.cancelNewsEdit=function(){ editingNewsId=""; $("nwTitle").value=""; $("nwDetail").value=""; $("nwSaveBtn").textContent="Add News"; var m=$("nwMsg"); if(m) m.textContent=""; };
window.saveNewsForm=async function(){
  var m=$("nwMsg"); m.textContent="Saving...";
  var cur=NEWS.find(function(x){return x.id===editingNewsId;});
  var payload=authPayload({id:editingNewsId||undefined,title:$("nwTitle").value.trim(),detail:$("nwDetail").value.trim(),active:cur?cur.active!==false:true});
  if(!payload.title){ m.textContent="Headline required."; return; }
  try{ await rpc("saveNews",payload); m.textContent="✓ Saved — news ticker updated on Home."; cancelNewsEdit(); await loadCatalog(); toast("News updated."); }
  catch(e){ m.textContent="Error: "+e.message; }
};
window.toggleNews=async function(id){
  var n=NEWS.find(function(x){return x.id===id;}); if(!n) return;
  try{ await rpc("saveNews",authPayload({id:n.id,title:n.title,detail:n.detail,active:!(n.active!==false)})); await loadCatalog(); }catch(e){ toast("Error: "+e.message); }
};
window.delNews=async function(id){
  if(window.confirm && !confirm("Delete this news item? It disappears from the ticker.")) return;
  try{ await rpc("deleteNews",authPayload({id:id})); await loadCatalog(); toast("News deleted."); }catch(e){ toast("Error: "+e.message); }
};
/* ----- website content: settings + legal pages ----- */
/* ----- website settings: modal-based homepage sections ----- */
var SITE_SETTING_EDITORS={
  identity:{
    title:"Site name & logos",
    short:"Site name, tagline, logos and favicon.",
    hint:"The site name updates the header, portal, footer and homepage headings. Logos display without a badge or background; transparent PNG/SVG files work best.",
    source:"site",
    fields:[
      {key:"brand",label:"Site name *",type:"text",max:60,required:true},
      {key:"tagline",label:"Tagline",type:"text",max:120},
      {key:"logoDarkUrl",label:"Dark logo (for light backgrounds)",type:"logo"},
      {key:"logoLightWithTextUrl",label:"Light logo (for dark backgrounds)",type:"logo"},
      {key:"faviconUrl",label:"Favicon",type:"logo"},
      {key:"newsLabel",label:"News ticker label",type:"text",max:40},
    ]
  },
  about:{
    title:"About section",
    short:"Heading, paragraphs and button label.",
    hint:"The \u201cGet to know us\u201d block on the homepage. Put one paragraph per line. Use {site} to insert the site name.",
    source:"section",
    fields:[
      {key:"eyebrow",label:"Eyebrow text",type:"text",max:80},
      {key:"title",label:"Heading",type:"text",max:120},
      {key:"paragraphs",label:"Paragraphs (one per line)",type:"textarea",rows:6,max:4000},
      {key:"ctaLabel",label:"Button label",type:"text",max:80}
    ]
  },
  facts:{
    title:"Facts & Figures section",
    short:"Eyebrow, heading and subtitle above the stats.",
    hint:"The \u201cAt a glance\u201d heading above the KPI cards. Use {site} to insert the site name.",
    source:"section",
    fields:[
      {key:"eyebrow",label:"Eyebrow text",type:"text",max:80},
      {key:"title",label:"Heading",type:"text",max:120},
      {key:"subtitle",label:"Subtitle",type:"text",max:300}
    ]
  },
  why:{
    title:"Why Choose section",
    short:"Heading and subtitle for the benefits row.",
    hint:"The benefits section heading. Use {site} to insert the site name. A new line becomes a line break.",
    source:"section",
    fields:[
      {key:"title",label:"Heading",type:"textarea",rows:2,max:120},
      {key:"subtitle",label:"Subtitle",type:"text",max:300}
    ]
  },
  parents:{
    title:"What Parents Say section",
    short:"Eyebrow, heading and subtitle for testimonials.",
    hint:"The testimonial section heading. Use {site} to insert the site name.",
    source:"section",
    fields:[
      {key:"eyebrow",label:"Eyebrow text",type:"text",max:80},
      {key:"title",label:"Heading",type:"text",max:120},
      {key:"subtitle",label:"Subtitle",type:"text",max:300}
    ]
  },
  community:{
    title:"Community / Join section",
    short:"Heading, subtitle and join button label.",
    hint:"The \u201cGrow together\u201d call-to-action block. Use {site} to insert the site name.",
    source:"section",
    fields:[
      {key:"eyebrow",label:"Eyebrow text",type:"text",max:80},
      {key:"title",label:"Heading",type:"text",max:160},
      {key:"subtitle",label:"Subtitle",type:"text",max:400},
      {key:"ctaLabel",label:"Button label",type:"text",max:80}
    ]
  },
  footer:{
    title:"Footer copyright",
    short:"Copyright line with dynamic year/site name.",
    hint:"The copyright line at the bottom of the homepage. Use {year} and {site} placeholders.",
    source:"section",
    fields:[
      {key:"copyright",label:"Copyright text",type:"text",max:120}
    ]
  }
};
function siteSettingsLinksHTML(){
  var order=["identity","about","facts","why","parents","community","footer"];
  return order.map(function(key){
    var ed=SITE_SETTING_EDITORS[key];
    return "<a href='javascript:void(0)' class='site-settings-link' onclick=\"openSiteSettingsModal('"+key+"')\"><span><b>"+esc(ed.title)+"</b><small>"+esc(ed.short||"")+"</small></span><span class='site-settings-link-action'>Edit &rarr;</span></a>";
  }).join("");
}
window.renderSiteSettingsLinks=function(){
  var html=siteSettingsLinksHTML();
  document.querySelectorAll("[data-site-settings-links]").forEach(function(el){ el.innerHTML=html; });
};
function siteFieldHTML(field,value){
  var id="siteEdit_"+field.key;
  var v=value==null?"":value;
  if(field.type==="textarea"){
    var text=v instanceof Array?v.join("\n"):v;
    return "<div style='margin-bottom:10px'><label class='f' for='"+id+"'>"+esc(field.label)+"</label><textarea id='"+id+"' rows='"+(field.rows||4)+"' maxlength='"+(field.max||2000)+"'>"+esc(text)+"</textarea></div>";
  }
  if(field.type==="logo"){
    var safe=optimizedCloudinaryImageUrl(v,440,120,"limit");
    return "<div style='margin-bottom:10px'><label class='f' for='"+id+"'>"+esc(field.label)+"</label>"
      +"<input id='"+id+"' type='text' value='"+esc(v)+"' placeholder='Paste an image URL or choose a file'>"
      +"<div style='display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap'><input type='file' accept='image/*' onchange=\"pickSiteLogo('"+field.key+"',this)\"><span class='muted' style='font-size:11px'>PNG/JPG/SVG/WebP</span></div>"
      +(safe?"<div style='margin-top:6px'><img class='site-settings-logo-preview' src='"+esc(safe)+"' alt='Logo preview'></div>":"")
      +"</div>";
  }
  return "<div style='margin-bottom:10px'><label class='f' for='"+id+"'>"+esc(field.label)+"</label><input id='"+id+"' type='text' value='"+esc(v)+"' maxlength='"+(field.max||120)+"'></div>";
}
function setLogoField(key,data){
  var field=$("siteEdit_"+key); if(!field) return;
  field.value=data;
  var wrap=field.parentNode;
  if(!wrap) return;
  var pv=wrap.querySelector(".site-settings-logo-preview");
  if(!pv){ pv=document.createElement("img"); pv.className="site-settings-logo-preview"; pv.alt="Logo preview"; wrap.appendChild(pv); }
  pv.src=data;
}
window.pickSiteLogo=function(key,input){
  var file=input&&input.files&&input.files[0]; if(!file) return;
  if(!/^image\//.test(file.type)){ toast("Please choose an image file."); return; }
  var reader=new FileReader();
  reader.onload=function(){
    if(file.type==="image/svg+xml"){ setLogoField(key,reader.result); toast("Logo ready. Save changes to apply."); return; }
    var img=new Image();
    img.onload=function(){
      var max=512, w=img.width||max, h=img.height||max;
      if(w>max||h>max){ var s=Math.min(max/w,max/h); w=Math.round(w*s); h=Math.round(h*s); }
      var canvas=document.createElement("canvas"); canvas.width=w; canvas.height=h;
      var ctx=canvas.getContext("2d"); ctx.drawImage(img,0,0,w,h);
      var type=file.type==="image/jpeg"?"image/jpeg":"image/png";
      setLogoField(key,canvas.toDataURL(type,0.9));
      toast("Logo ready. Save changes to apply.");
    };
    img.onerror=function(){ setLogoField(key,reader.result); toast("Logo ready. Save changes to apply."); };
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
};
window.openSiteSettingsModal=function(key){
  var ed=SITE_SETTING_EDITORS[key]; if(!ed) return;
  var ov=$("siteSettingsModal"); if(!ov) return;
  var source=ed.source==="site"?(SETTINGS.site||{}):((SETTINGS.sections||{})[key]||{});
  var title=$("siteSettingsModalTitle"); if(title) title.textContent=ed.title;
  var hint=$("siteSettingsModalHint"); if(hint) hint.textContent=ed.hint||"";
  var body=$("siteSettingsModalBody");
  if(body) body.innerHTML=ed.fields.map(function(field){ return siteFieldHTML(field,source[field.key]); }).join("");
  var msg=$("siteSettingsModalMsg"); if(msg) msg.textContent="";
  ov.dataset.editorKey=key;
  ov.classList.remove("hidden");
  var first=body&&body.querySelector("input,textarea,select"); if(first) setTimeout(function(){try{first.focus();}catch(e){}},0);
};
window.closeSiteSettingsModal=function(){
  var ov=$("siteSettingsModal"); if(ov) ov.classList.add("hidden");
};
window.updateProfileImage=async function(){
  var m=$("profileMsg")||$("profileSettingsMsg"), rpc="profileImage";
  var url=$("profileImageUrl")?.$("profileImageUrl").value||"";
  if(m) m.textContent="Updating...";
  try{
    var r=await rpc("profileImage",{image:url});
    if(!r||!r.url){ if(m) m.textContent="Image upload failed."; return; }
    SETTINGS.profileImageUrl=r.url;
    SETTINGS.profileImageVisible=true;
    $("profileImageUrl").value=r.url;
    $("profileSettingsMsg").textContent="Profile image updated.";
    $("profileImageVisible").checked=true;
    toast("Profile image updated.");
    closeSiteSettingsModal();
  }catch(e){
    if(m) m.textContent="Error: "+(e.message||"Unknown error");
  }
};

window.saveSiteSettingsModal=async function(){
  var ov=$("siteSettingsModal"); if(!ov) return;
  var key=ov.dataset.editorKey;
  var ed=SITE_SETTING_EDITORS[key]; if(!ed){ closeSiteSettingsModal(); return; }
  var msg=$("siteSettingsModalMsg"), btn=$("siteSettingsModalSave");
  function get(field){
    var el=$("siteEdit_"+field.key); if(!el) return "";
    if(field.type==="textarea"&&field.key==="paragraphs"){
      return el.value.split(/\n/).map(function(s){return s.trim();}).filter(Boolean);
    }
    return el.value.trim();
  }
  var payload={};
  if(ed.source==="site"){
    var site={};
    for(var fi=0; fi<ed.fields.length; fi++){
      var field=ed.fields[fi], value=get(field);
      if(field.type==="logo" && /^data:image\//i.test(value)){
        if(msg) msg.textContent="Uploading logo...";
        try{
          var uploaded=await rpc("uploadImage",authPayload({image:value}));
          if(!uploaded||!uploaded.url) throw new Error("The server did not return an image URL.");
          value=uploaded.url;
        }catch(e){
          if(msg) msg.textContent="Image upload failed: "+friendlyErr(e);
          return;
        }
      }
      site[field.key]=value;
    }
    if(!site.brand){ if(msg) msg.textContent="Site name is required."; return; }
    payload.site=site;
  }else{
    var section={};
    ed.fields.forEach(function(field){ section[field.key]=get(field); });
    payload.sections={};
    payload.sections[key]=section;
  }
  if(msg) msg.textContent="Saving...";
  if(btn) btn.disabled=true;
  try{
    var r=await rpc("saveSettings",authPayload(payload));
    if(r&&r.settings) SETTINGS=mergeSettings(r.settings);
    renderStatic();
    if(typeof renderMgr==="function") renderMgr();
    if(typeof fillSettingsForm==="function") fillSettingsForm();
    closeSiteSettingsModal();
    toast("Site settings saved.");
  }catch(e){
    if(msg) msg.textContent=friendlyErr(e);
  }finally{
    if(btn) btn.disabled=false;
  }
};
window.fillSettingsForm=function(){
  var c=SETTINGS.contact||{}, f=SETTINGS.fees||{}, t=SETTINGS.trial||{}, h=SETTINGS.hero||{}, k=SETTINGS.kpis||{}, st=SETTINGS.site||{};
  function set(id,v){ var el=$(id); if(el) el.value=v; }
  set("wsWa",c.whatsapp||""); set("wsWaDisplay",c.display||""); set("wsFb",c.facebook||""); set("wsYt",c.youtube||""); set("wsIg",c.instagram||""); set("wsTt",c.tiktok||""); set("wsEmail",c.email||""); set("wsAddress",c.address||"");
  set("wsBrand",st.brand||""); set("wsTagline",st.tagline||""); set("wsNewsLabel",st.newsLabel||"");
  set("wsLogoUrl",st.logoUrl||""); set("wsLogoDarkUrl",st.logoDarkUrl||""); set("wsLogoLightWithTextUrl",st.logoLightWithTextUrl||""); set("wsLogoDarkWithTextUrl",st.logoDarkWithTextUrl||""); set("wsFaviconUrl",st.faviconUrl||""); set("wsProfileImageUrl",st.profileImageUrl||""); set("wsProfileImageVisible",st.profileImageVisible||"true");
  set("wsHeroTitle",h.title||""); set("wsHeroHl",h.highlight||""); set("wsHeroSub",h.sub||"");
  var bg=$("wsBadges"); if(bg) bg.value=(h.badges||[]).join("\n");
  set("wsKpiS",k.students||""); set("wsKpiT",k.teachers||""); set("wsKpiR",k.rating||""); set("wsKpiC",k.countries||"");
  set("wsAdmFee",f.admissionFee!=null?f.admissionFee:10);
  var aw=$("wsAdmWaived"); if(aw) aw.checked=!!f.admissionWaived;
  set("wsDiscPct",f.familyDiscountPct!=null?f.familyDiscountPct:20); set("wsDiscKids",f.familyDiscountMinKids!=null?f.familyDiscountMinKids:3);
  set("wsTrialDays",t.days||3); set("wsTrialHours",t.confirmHours||24);
  fillPageForm();
};
window.fillPageForm=function(){
  var p=PAGES.find(function(x){return String(x.slug||x.id||"")===editingLegalPageSlug;});
  var title=$("pgEditorTitle"), save=$("pgSaveBtn"), slug=$("pgSlug");
  if(title) title.textContent=p?"Edit Legal Page":"Add Legal Page";
  if(save) save.textContent=p?"Save legal page":"Add legal page";
  if(slug){ slug.value=p?String(p.slug||p.id||""):""; slug.readOnly=!!p; }
  if($("pgTitle")) $("pgTitle").value=p?(p.title||""):"";
  if($("pgBody")) $("pgBody").value=p?(p.body||""):"";
  var m=$("pgMsg"); if(m) m.textContent=p?(p.custom?"Edited by admin — live on the Legal page.":"Default legal page — saving changes will update it."):"Create a new public legal page.";
};
window.saveContactUI=async function(){
  var m=$("wsMsg");
  var contact={
    whatsapp:$("wsWa").value.trim(),
    display:$("wsWaDisplay").value.trim(),
    facebook:$("wsFb").value.trim(),
    youtube:$("wsYt").value.trim(),
    instagram:$("wsIg").value.trim(),
    tiktok:$("wsTt").value.trim(),
    email:$("wsEmail").value.trim(),
    address:$("wsAddress").value.trim()
  };
  if(!contact.whatsapp){ if(m) m.textContent="WhatsApp number is required."; return; }
  if(contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)){
    if(m) m.textContent="Enter a valid contact email."; return;
  }
  if(m) m.textContent="Saving...";
  try{
    var r=await rpc("saveSettings",authPayload({contact:contact}));
    SETTINGS=mergeSettings(r.settings);
    renderStatic();
    if(typeof renderMgr==="function") renderMgr();
    fillSettingsForm();
    if(m) m.textContent="Saved - contact details updated.";
    toast("Contact details saved.");
  }catch(e){
    if(m) m.textContent=friendlyErr(e);
  }
};
window.saveSettingsUI=async function(){
  var m=$("wsMsg")||$("wsMsgBrand"), m2=$("wsMsgBrand");
  if(m) m.textContent="Saving..."; if(m2&&m2!==m) m2.textContent="Saving...";
  var badges=$("wsBadges").value.split("\n").map(function(s){return s.trim();}).filter(function(s){return s;});
  var site={brand:$("wsBrand").value.trim(),tagline:$("wsTagline").value.trim(),newsLabel:$("wsNewsLabel").value.trim(),logoUrl:$("wsLogoUrl").value.trim(),logoDarkUrl:$("wsLogoDarkUrl").value.trim(),logoLightWithTextUrl:$("wsLogoLightWithTextUrl").value.trim(),logoDarkWithTextUrl:$("wsLogoDarkWithTextUrl").value.trim(),faviconUrl:$("wsFaviconUrl").value.trim(),profileImageUrl:$("wsProfileImageUrl").value.trim(),profileImageVisible:$("wsProfileImageVisible").value.trim()};
  if(!site.brand){ if(m) m.textContent="Site name required."; if(m2&&m2!==m) m2.textContent="Site name required."; return; }
  var payload=authPayload({
    contact:{whatsapp:$("wsWa").value.trim(),display:$("wsWaDisplay").value.trim(),facebook:$("wsFb").value.trim(),youtube:$("wsYt").value.trim(),instagram:$("wsIg").value.trim(),tiktok:$("wsTt").value.trim(),email:$("wsEmail").value.trim(),address:$("wsAddress").value.trim()},
    site:site,
    fees:{admissionFee:+$("wsAdmFee").value||0,admissionWaived:!!($("wsAdmWaived")&&$("wsAdmWaived").checked),familyDiscountPct:+$("wsDiscPct").value||0,familyDiscountMinKids:+$("wsDiscKids").value||3},
    trial:{days:+$("wsTrialDays").value||3,confirmHours:+$("wsTrialHours").value||24},
    hero:{title:$("wsHeroTitle").value.trim(),highlight:$("wsHeroHl").value.trim(),sub:$("wsHeroSub").value.trim(),badges:badges},
    kpis:{students:$("wsKpiS").value.trim(),teachers:$("wsKpiT").value.trim(),rating:$("wsKpiR").value.trim(),countries:$("wsKpiC").value.trim()}
  });
  try{ var r=await rpc("saveSettings",payload); SETTINGS=mergeSettings(r.settings); var ok="✓ Saved — website updated for all visitors."; if(m) m.textContent=ok; if(m2&&m2!==m) m2.textContent=ok; await loadCatalog(); fillSettingsForm(); toast("Website settings saved."); }
  catch(e){ if(m) m.textContent="Error: "+e.message; if(m2&&m2!==m) m2.textContent="Error: "+e.message; }
};
window.savePageUI=async function(){
  var m=$("pgMsg"); if(m) m.textContent="Saving...";
  var title=($("pgTitle")&&$("pgTitle").value||"").trim();
  var slug=($("pgSlug")&&$("pgSlug").value||"").trim().toLowerCase();
  if(!title){ if(m) m.textContent="Enter a page title."; return; }
  if(!slug) slug=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)){ if(m) m.textContent="Enter a URL slug using lowercase letters, numbers and hyphens."; return; }
  if(!editingLegalPageSlug&&PAGES.some(function(page){return String(page.slug||page.id||"")===slug;})){ if(m) m.textContent="A legal page with this URL slug already exists."; return; }
  try{
    await rpc("savePage",authPayload({id:editingLegalPageSlug||undefined,slug:slug,title:title,body:$("pgBody").value}));
    await loadCatalog();
    renderWebsitePagesMenu();
    editingLegalPageSlug=slug;
    fillPageForm();
    if(m) m.textContent="✓ Saved — Legal page is live.";
    toast("Legal page saved.");
  }
  catch(e){ if(m) m.textContent="Error: "+e.message; }
};

/* ---------- SEO landing pages ---------- */
function landingPageKey(p){ return String((p&&(p.id||p.slug))||""); }
function renderWebsitePagesMenu(){
  function renderGroup(id,items,type){
    var host=$(id); if(!host) return;
    host.innerHTML=items.map(function(page){
      var key=type==="landing"?landingPageKey(page):String(page.id||page.slug||"");
      var title=String(page.title||key);
      var status=type==="landing"?(page.active===false?"Draft":"Published"):"";
      return "<button type='button' class='site-page-item' data-page-kind='"+type+"' data-page-id='"+esc(key)+"'><span><b>"+esc(title)+"</b><small>"+esc(type==="landing"?"/"+key:"Legal page")+"</small></span>"+(status?"<span class='site-page-status'>"+status+"</span>":"")+"</button>";
    }).join("")||"<p class='muted'>No pages yet.</p>";
    host.querySelectorAll("[data-page-kind]").forEach(function(button){
      button.addEventListener("click",function(){
        openWebsitePageEditor(button.getAttribute("data-page-kind"),button.getAttribute("data-page-id"));
      });
    });
  }
  renderGroup("mgrLegalPages",PAGES,"legal");
  renderGroup("mgrLandingPages",LANDING_PAGES,"landing");
}
window.openWebsitePageEditor=function(kind,id){
  var menu=$("cardSitePageMenu"), legal=$("cardSitePages"), landing=$("cardLandingPages");
  if(menu) menu.classList.add("hidden");
  if(kind==="legal"){
    if(landing) landing.classList.add("hidden");
    if(legal) legal.classList.remove("hidden");
    editingLegalPageSlug=PAGES.some(function(page){return String(page.slug||page.id||"")===String(id||"");})?String(id||""):"";
    fillPageForm();
    return;
  }
  editingLegalPageSlug="";
  if(legal) legal.classList.add("hidden");
  if(landing) landing.classList.remove("hidden");
  var select=$("lpSelect");
  if(select) select.value=id||"";
  fillLandingForm();
};
window.showWebsitePagesMenu=function(){
  var menu=$("cardSitePageMenu"), legal=$("cardSitePages"), landing=$("cardLandingPages");
  if(menu) menu.classList.remove("hidden");
  if(legal) legal.classList.add("hidden");
  if(landing) landing.classList.add("hidden");
  renderWebsitePagesMenu();
};
/* Rich-text editor for landing-page bodies. The hidden textarea (#lpBody) is
   the value the rest of the admin already reads, so the editor only mirrors
   its HTML in and out. */
function rteIsBlank(html){
  return !String(html||"")
    .replace(/<[^>]*>/g,"")
    .replace(/&nbsp;/gi," ")
    .replace(/\s+/g,"")
    .length;
}
function rteNormalise(html){ return rteIsBlank(html)?"":String(html).trim(); }
function rtePlainToHtml(text){
  return String(text||"").replace(/\r\n?/g,"\n").split(/\n{2,}/).map(function(block){
    return "<p>"+block.split("\n").map(esc).join("<br>")+"</p>";
  }).join("");
}
function rteWrap(id){ return document.querySelector('.rte[data-rte-for="'+id+'"]'); }
function rteEditor(id){ var w=rteWrap(id); return w?w.querySelector(".rte-editor"):null; }
function rteSet(id,value){
  value=rteNormalise(value);
  var target=$(id); if(target) target.value=value;
  var editor=rteEditor(id); if(editor) editor.innerHTML=value;
}
function rteSync(id){
  var target=$(id); if(!target) return "";
  var editor=rteEditor(id);
  if(editor) target.value=rteNormalise(editor.innerHTML);
  return target.value;
}
function initRteEditors(){
  try{ document.execCommand("defaultParagraphSeparator",false,"p"); }catch(e){}
  document.querySelectorAll(".rte[data-rte-for]").forEach(function(wrap){
    if(wrap.dataset.rteReady==="1") return;
    var id=wrap.getAttribute("data-rte-for");
    var target=$(id), editor=wrap.querySelector(".rte-editor");
    if(!target||!editor) return;
    wrap.dataset.rteReady="1";
    editor.innerHTML=rteNormalise(target.value||"");
    wrap.querySelectorAll(".rte-btn").forEach(function(btn){
      btn.addEventListener("mousedown",function(ev){
        ev.preventDefault();
        editor.focus();
        var block=btn.getAttribute("data-block");
        var cmd=btn.getAttribute("data-cmd");
        try{
          if(block){ document.execCommand("formatBlock",false,"<"+block+">"); }
          else if(cmd==="createLink"){
            var href=window.prompt?window.prompt("Link address (https://...), or leave empty to remove:","https://"):"";
            if(href===null) return;
            href=href.trim();
            if(href) document.execCommand("createLink",false,href);
            else document.execCommand("unlink",false,null);
          }else if(cmd){ document.execCommand(cmd,false,null); }
        }catch(e){}
        rteSync(id);
      });
    });
    editor.addEventListener("input",function(){ rteSync(id); });
    editor.addEventListener("blur",function(){ rteSync(id); });
    editor.addEventListener("paste",function(ev){
      if(!ev.clipboardData) return;
      var text=ev.clipboardData.getData("text/plain");
      if(!text) return;
      ev.preventDefault();
      try{ document.execCommand("insertHTML",false,rtePlainToHtml(text)); }catch(e){}
      rteSync(id);
    });
  });
}

function renderLandingAdmin(selectedId){
  var sel=$("lpSelect"); if(!sel) return;
  var current=selectedId===undefined?sel.value:selectedId;
  sel.innerHTML="<option value=''></option>"+LANDING_PAGES.map(function(p){
    return "<option value='"+esc(landingPageKey(p))+"'>"+esc(p.title||landingPageKey(p))+"</option>";
  }).join("");
  if(current && LANDING_PAGES.some(function(p){return landingPageKey(p)===current;})) sel.value=current;
  else if(current==="") sel.value="";
  else if(LANDING_PAGES.length) sel.value=landingPageKey(LANDING_PAGES[0]);
  fillLandingForm();
  renderWebsitePagesMenu();
}
window.fillLandingForm=function(){
  var sel=$("lpSelect"); if(!sel) return;
  var id=sel.value;
  var p=LANDING_PAGES.find(function(x){return landingPageKey(x)===id;});
  if($("lpTitle")) $("lpTitle").value=p?(p.title||""):"";
  if($("lpSlug")) $("lpSlug").value=p?landingPageKey(p):"";
  var editorTitle=$("lpEditorTitle"); if(editorTitle) editorTitle.textContent=p?"Edit Landing Page":"Add Landing Page";
  if($("lpTagline")) $("lpTagline").value=p?(p.tagline||""):"";
  var imageInput=$("lpImageFile"), imagePreview=$("lpImagePreview"), imagePreviewWrap=$("lpImagePreviewWrap");
  var imageUrl=p?(p.imageUrl||""):"";
  if(imageInput){ imageInput.value=""; imageInput.dataset.imageUrl=imageUrl; imageInput.dataset.imageData=""; }
  if(imagePreview&&imagePreviewWrap){
    var previewUrl=optimizedCloudinaryImageUrl(imageUrl,320,220);
    if(previewUrl){ imagePreview.src=previewUrl; imagePreviewWrap.classList.remove("hidden"); }
    else{ imagePreview.removeAttribute("src"); imagePreviewWrap.classList.add("hidden"); }
  }
  var clearImageBtn=$("lpImageClearBtn");
  if(clearImageBtn) clearImageBtn.classList.toggle("hidden",!imageUrl);
  var imageMsg=$("lpImageMsg"); if(imageMsg) imageMsg.textContent="";
  rteSet("lpBody", p?(p.body||""):"");
  if($("lpCustomCss")) $("lpCustomCss").value=p?(p.customCss||""):"";
  if($("lpMetaTitle")) $("lpMetaTitle").value=p?(p.metaTitle||""):"";
  if($("lpMetaDesc")) $("lpMetaDesc").value=p?(p.metaDescription||""):"";
  if($("lpKeywords")) $("lpKeywords").value=p?(p.keywords||""):"";
  if($("lpActive")) $("lpActive").checked=p?p.active!==false:true;
  var view=$("lpViewLink"); if(view){ view.href=p?("/"+encodeURIComponent(landingPageKey(p))+"/"):"#"; view.classList.toggle("hidden",!p); }
  var m=$("lpMsg");
  if(m) m.textContent=p?(!rteIsBlank(p.body)?"Live and indexable.":"Empty - page is live but noindex until you add body text."):"";
};
window.previewLandingImage=async function(input){
  var file=input&&input.files&&input.files[0]; if(!file) return;
  var msg=$("lpImageMsg");
  if(msg) msg.textContent="Preparing image...";
  try{
    var data=await readImageFile(file);
    input.dataset.imageData=data;
    var preview=$("lpImagePreview"), previewWrap=$("lpImagePreviewWrap");
    if(preview&&previewWrap){ preview.src=data; previewWrap.classList.remove("hidden"); }
    var clearImageBtn=$("lpImageClearBtn"); if(clearImageBtn) clearImageBtn.classList.remove("hidden");
    if(msg) msg.textContent="Image ready. Save the page to upload it to Cloudinary.";
  }catch(e){
    input.value="";
    input.dataset.imageData="";
    if(msg) msg.textContent=friendlyErr(e);
  }
};
window.clearLandingImage=function(){
  var input=$("lpImageFile"), preview=$("lpImagePreview"), previewWrap=$("lpImagePreviewWrap");
  if(input){ input.value=""; input.dataset.imageUrl=""; input.dataset.imageData=""; }
  if(preview) preview.removeAttribute("src");
  if(previewWrap) previewWrap.classList.add("hidden");
  var clearImageBtn=$("lpImageClearBtn"); if(clearImageBtn) clearImageBtn.classList.add("hidden");
  var msg=$("lpImageMsg"); if(msg) msg.textContent="Featured image removed. Save the page to apply this change.";
};
window.saveLandingUI=async function(){
  var sel=$("lpSelect"); if(!sel) return;
  var m=$("lpMsg"), saveBtn=$("lpSaveBtn");
  if(saveBtn&&saveBtn.disabled) return;
  var title=$("lpTitle").value.trim();
  if(!title){ if(m) m.textContent="Page title is required."; $("lpTitle").focus(); return; }
  rteSync("lpBody");
  var imageInput=$("lpImageFile");
  var imageData=(imageInput&&imageInput.dataset.imageData)||"";
  var uploadPending=!!imageData;
  var payload=authPayload({
    id:sel.value,
    slug:$("lpSlug").value.trim(),
    title:title,
    tagline:$("lpTagline").value.trim(),
    body:$("lpBody").value,
    customCss:$("lpCustomCss")?$("lpCustomCss").value:"",
    imageUrl:(imageInput&&imageInput.dataset.imageUrl)||"",
    metaTitle:$("lpMetaTitle").value.trim(),
    metaDescription:$("lpMetaDesc").value.trim(),
    keywords:$("lpKeywords")?$("lpKeywords").value.trim():"",
    active:$("lpActive").checked
  });
  if(saveBtn) saveBtn.disabled=true;
  try{
    if(imageData){
      if(m) m.textContent="Uploading featured image to Cloudinary...";
      var uploaded=await rpc("uploadImage",authPayload({
        image:imageData,
        folder:"quranmoallim/landing-pages"
      }));
      if(!uploaded||!/^https:\/\//i.test(uploaded.url||"")){
        throw new Error("The server did not return a secure image URL.");
      }
      uploadPending=false;
      payload.imageUrl=uploaded.url;
      if(sel.value===payload.id&&imageInput.dataset.imageData===imageData){
        imageInput.dataset.imageUrl=uploaded.url;
        imageInput.dataset.imageData="";
      }
    }
    if(m) m.textContent="Saving...";
    var saved=await rpc("saveLandingPage",payload);
    var savedId=saved&&saved.landingPage&&(saved.landingPage.id||saved.landingPage.slug)||payload.slug;
    var lp=await rpc("listLandingPages",{});
    if(lp&&lp.landingPages instanceof Array) LANDING_PAGES=lp.landingPages;
    renderLandingAdmin(savedId||undefined);
    var fresh=$("lpMsg"); if(fresh) fresh.textContent="✓ Saved — page content is live.";
    toast("Landing page saved.");
  }catch(e){
    if(m) m.textContent=uploadPending?"Image upload failed: "+friendlyErr(e):"Error: "+friendlyErr(e);
  }finally{
    if(saveBtn) saveBtn.disabled=false;
  }
};

/* ---------- accounts ---------- */
function friendlyErr(e){
  var msg = e && e.message ? String(e.message) : String(e || "Unknown error");
  msg = msg.replace(/^Error:\s*/i, "").trim();
  if (!msg) msg = "Unknown error";
  if (/email_not_registered/i.test(msg)) return "Email is not registered. Please check the spelling or create an account.";
  if (/student_id_not_found/i.test(msg)) return "Student ID not found. Check the ID or log in with your email instead.";
  if (/wrong_password/i.test(msg)) return "Password is wrong. Please try again or use “Forgot password”.";
  if (/bad_login/i.test(msg)) return "Email/password is incorrect. Please try again.";
  if (/pending_approval/i.test(msg)) return "Your teacher account is waiting for admin approval.";
  if (/disabled/i.test(msg)) return "This account is disabled. Please contact the academy.";
  if (/payment_required|402/i.test(msg)) return "Fee payment required before joining class. Please pay your fee voucher first.";
  if (/teacher_course_mismatch|course_mismatch/i.test(msg)) return "This teacher is not assigned to the selected course. Choose an eligible teacher or leave the teacher field blank for automatic assignment.";
  if (/email_required/i.test(msg)) return "Enter an existing parent/student email or provide a new login email.";
  if (/password_required/i.test(msg)) return "A new login needs a temporary password. Existing parent or student accounts can be reused without changing their password.";
  if (/weak_password/i.test(msg)) return "Choose a temporary password with at least 6 characters.";
  if (/bad_account_role/i.test(msg)) return "That email belongs to a staff account. Use a parent or student login email instead.";
  if (/email_taken/i.test(msg)) return "That email is already in use. Sign in with the existing account or choose a different email.";
  if (/bad_email/i.test(msg)) return "Enter a valid email address, such as name@example.com.";
  if (/child_name_required/i.test(msg)) return "Enter a name for every child before creating the family account.";
  if (/too_many_children/i.test(msg)) return "A family account can include up to 6 children. Remove an extra child and try again.";
  if (/weak_child_password/i.test(msg)) return "Each child password must contain at least 6 characters.";
  if (/child_email_required/i.test(msg)) return "Enter a unique email address for each child. The child will use it to sign in and reset their password.";
  if (/student_required/i.test(msg)) return "Create or select the student's admission before approving this trial booking.";
  if (/student_course_mismatch/i.test(msg)) return "The selected Student ID is enrolled in a different course. Choose the matching admission or create one for this course.";
  if (/bad_student/i.test(msg)) return "Student ID not found. Check the ID or create the student's admission first.";
  if (/already_decided/i.test(msg)) return "This trial request has already been approved or rejected. Refresh the requests list.";
  if (/custom_weekly_slot_required/i.test(msg)) return "Custom availability needs at least one valid weekly day/time option.";
  if (/custom_slots_required/i.test(msg)) return "Custom signup needs at least 3 preferred time options.";
  if (/bad_time/i.test(msg)) return "Choose a class time at least 30 minutes from now and within the next 400 days.";
  if (/teacher_busy/i.test(msg)) return "That teacher already has a class around this time. Choose another slot.";
  if (/lesson_not_confirmable/i.test(msg)) return "This class request is no longer available for confirmation. Refresh the timetable.";
  if (/class_not_ended/i.test(msg)) return "You can save the class report once the lesson has started.";
  if (/progress_report_required/i.test(msg)) return "Enter the class progress report before saving.";
  if (/homework_required/i.test(msg)) return "Enter the homework assigned to the student before saving.";
  if (/not_open/i.test(msg)) return "This group class is no longer open for joining or leaving.";
  if (/group_full/i.test(msg)) return "This group class has reached its seat limit.";
  if (/student_selection_required/i.test(msg)) return "Choose which child is attending this group class so the correct attendance is recorded.";
  if (/student_not_in_lesson/i.test(msg)) return "The selected child is not enrolled in this class. Refresh the schedule and choose an enrolled child.";
  if (/bad_attendance/i.test(msg)) return "Enter a valid whole-number attendance count.";
  if (/package_required/i.test(msg)) return "Please select a package or create a custom package.";
  if (/failed to fetch|networkerror/i.test(msg)) return "Network error. Please check your connection and try again.";
  if (/unauthorized|auth_required|token/i.test(msg)) return "Please log in again.";
  return msg;
}
window.switchAuthTab=function(t){
  ["login","signup","forgot"].forEach(function(k){
    var el=$("atab-"+k); if(el) el.classList.toggle("hidden",k!==t);
  });
  document.querySelectorAll("[data-atab]").forEach(function(b){
    b.classList.toggle("active",b.getAttribute("data-atab")===t);
  });
};
window.showAccount=function(){ showView("account"); };
function syncHomeHeaderActions(){
  // One header for every page: the action group only changes with auth state.
  // Logged in  -> My Dashboard + Logout.
  // Logged out -> Login + Register.
  // The notification bell and classroom shortcut stay portal-only so the
  // public header stays clean and matches the server-rendered public pages.
  var loggedIn=!!currentUser, publicSite=document.body.classList.contains("public-site");
  var actions=$("homeHeaderActions"), welcome=$("accountWelcome"), bell=$("notifBellBtn");
  var classroom=$("openClassroomHeaderBtn");
  if(actions) actions.classList.toggle("hidden",!loggedIn);
  if(welcome) welcome.classList.add("hidden");
  if(bell) bell.classList.toggle("hidden",!loggedIn||publicSite);
  if(classroom) classroom.classList.toggle("hidden",!loggedIn||publicSite);
}
function renderAuth(){
  var out=$("authLoggedOut"), inn=$("authLoggedIn"), who=$("authWho"), adm=$("adminUsersWrap");
  ensureDashboardProfileImageControls();
  var accountTitle=$("accountCard")&&$("accountCard").querySelector("h3");
  if(accountTitle) accountTitle.textContent=currentUser?"Your account":"Login to your account";
  var siteSettings=$("siteSettingsWrap"); if(siteSettings) siteSettings.classList.toggle("hidden",!!currentUser);
  renderNav();
  try{ updateTrialVisibility(); }catch(e){}
  try{
    var aw=$("accountWelcome"), nb=$("notifBellBtn"), cd=$("chatDock"), ta=$("topAuth");
    if(aw){ aw.innerHTML=currentUser?("<span>Welcome</span><b>"+esc(currentUser.name)+"</b>"):""; aw.classList.toggle("hidden",!currentUser); }
    /* Unauthenticated: header bar keeps Login + Register (replaces the old Start Free Trial). Authenticated: notifications + account. */
    if(ta){ ta.classList.toggle("hidden",!!currentUser); }
    if(nb) nb.classList.toggle("hidden",!currentUser);
    syncHomeHeaderActions();
    if(cd) cd.classList.toggle("hidden",!currentUser);
    document.body.classList.toggle("chat-ready",!!currentUser);
    if(!currentUser) minimizeChatDock();
  }catch(e2){}
  if(currentUser){
    var sp0=$("setupPanel"); if(sp0) sp0.classList.add("hidden");
    if(out) out.classList.add("hidden"); if(inn) inn.classList.remove("hidden");
    if(who) who.innerHTML="Logged in as <b>"+esc(currentUser.name)+"</b> <span class='pill "+(currentUser.role==="admin"?"paid":"pending")+"'>"+esc(String(currentUser.role||"parent").toUpperCase())+"</span><br><span class='muted'>"+esc(currentUser.email)+"</span>";
    setProfileImageUrl(currentUser.profileImageUrl||currentUser.defaultAvatar);
  try{ document.body.classList.toggle("portal-mode", !!(currentUser && ["parent","student","teacher","admin","classroom"].indexOf(currentView)>=0)); }catch(e){}
    try{ var pn=$("aProfName"), pp=$("aProfPhone"), pe=$("aProfEmail"); if(pn) pn.value=currentUser?currentUser.name||"":""; if(pp) pp.value=currentUser?currentUser.phone||"":""; if(pe) pe.value=currentUser?currentUser.email||"":""; }catch(e2){}
    try{ var stw=$("settingsTeacherWrap"); if(stw) stw.classList.toggle("hidden",!(currentUser&&currentUser.role==="teacher")); if(stw&&currentUser&&currentUser.role==="teacher") loadSettingsTeacherProfile(); }catch(e2){}
  
    if(currentUser) fetchNotifs();
    if(adm) adm.classList.toggle("hidden",!isAdmin());
    if(isAdmin()) loadAdminUsers();
    var studentProfileName=$("studentProfileName"), studentProfileEmail=$("studentProfileEmail");
    if(studentProfileName) studentProfileName.textContent=currentUser.name||"";
    if(studentProfileEmail) studentProfileEmail.textContent=currentUser.email||"";
  }else{
    if(out) out.classList.remove("hidden"); if(inn) inn.classList.add("hidden");
    if(adm) adm.classList.add("hidden");
    var top=$("acctTop"); if(top) top.textContent="Login";
    try{ closeTopMenus(); }catch(e){}
    ["aLoginEmail","aLoginPw","aFgEmail","aFgCode","aFgPw","aChOld","aChNew"].forEach(function(id){ var el=$(id); if(el) el.value=""; });
    ["aLoginMsg","aFgMsg","aChMsg"].forEach(function(id){ var el=$(id); if(el) el.textContent=""; });

    try{ var pg1=$("acctPageNotifs"); if(pg1) pg1.innerHTML="<span class='muted'>Login to see notifications.</span>"; }catch(e2){}
  }
  function ensureDashboardProfileImageControls(){
    if(!currentUser) return;
    document.querySelectorAll(".portal-wrap .dash-main").forEach(function(main){
        if(main.closest("#view-student")) return;
        if(main.querySelector(".dashboard-profile-image")) return;
      var widget=document.createElement("div");
      widget.className="profile-image-editor dashboard-profile-image";
      widget.innerHTML="<img class='user-profile-image' src='/assets/img/avatar.webp' width='128' height='128' alt='Profile picture'>"+
        "<div><b>Profile picture</b><p class='muted' style='font-size:12px;margin:4px 0'>Update the picture shown on your account.</p>"+
        "<label class='f'>Change picture</label>"+
        "<input class='user-profile-image-input' type='file' accept='image/*' aria-label='Choose a new profile picture' onchange='updateProfileImage(this)'>"+
        "<span class='profile-image-status muted' role='status'></span></div>";
      main.insertBefore(widget,main.firstChild);
    });
  }
  renderTeacherPanel();
  if(currentUser&&$("myRegs")) loadMyRegs();
  var hasAuth=!!currentUser, teach=isTeacher(), admin=isAdmin();
  var familyRole=!!(currentUser&&(currentUser.role==="parent"||currentUser.role==="student"));
  // Homework is assigned by teachers (or managed by admins), never by parents/students.
  // Course-result publishing is also restricted to teachers/admins; parents only view issued results.
  ["schedForm","hwForm","certForm"].forEach(function(id){
    var el=$(id); if(!el) return;
    var show=(id==="schedForm")?false:((id==="hwForm"||id==="certForm")&&(teach||admin));
    el.classList.toggle("hidden",!show);
  });
  if($("schedStudentMsg")) $("schedStudentMsg").classList.toggle("hidden",!(currentUser&&currentUser.role==="student"));
  if(currentUser&&currentUser.role==="student"){
    ["heroTrialBtn","howTrialBtn","trialWidget","trialPopup","trialBubble","liveRoomsCard"].forEach(function(id){ var el=$(id); if(el) el.classList.add("hidden"); });
  }
  if($("certAddBtn")) $("certAddBtn").classList.toggle("hidden",!(teach||admin));

  if($("teacherNewQuizBtn")) $("teacherNewQuizBtn").classList.toggle("hidden",!teach);
  // availability form is simplified (day+time, no date) for custom; legacy parent opts removed
  try{ scTypeUI(); }catch(e){}
  applyScheduleFormRoleUI();
  var schedCard=$("cardSched"); if(schedCard){ var schedHead=schedCard.querySelector("h3"); if(schedHead) schedHead.textContent=admin?"Classes":"Class Schedule"; }
  var qCard=$("cardQuiz"), qHead=qCard?qCard.querySelector("h3"):null;
  if(qHead){
    qHead.classList.toggle("hidden",!!teach);
    if(!teach) qHead.textContent=(currentUser&&currentUser.role==="student")?"Take Your Quizzes":"Quizzes";
  }
  var qAuth=$("quizAuth");
  if(qAuth){
    qAuth.classList.toggle("hidden",!!teach);
    if(!teach) qAuth.textContent=hasAuth?(currentUser&&currentUser.role==="student"?"Solve pending quizzes below. Your results appear under Solved Quizzes.":"Take your quizzes below."):"Login to see quizzes.";
  }
  if($("hwAuth")) $("hwAuth").textContent=hasAuth?(teach?"Assign homework, review submitted work, grade it.":admin?"Review homework and teacher feedback.":currentUser.role==="parent"?"View each child's homework status and teacher remarks.":"Your homework is below. Submit completed work here."):"Login to see homework.";
  if($("certAuth")) $("certAuth").textContent=admin?"Manage finalized course results and issue certificates here. Verify any code from Home.":hasAuth?(teach?"Submit a completed course result and issue its certificate. Verify any code on Home.":currentUser.role==="parent"?"View your children's finalized course results and open issued certificates to print or save as PDF. Parents cannot publish results.":"Your finalized course results appear here. Open an issued certificate to print or save it as PDF."):"Login to see course results.";  if($("feeAuth")) $("feeAuth").textContent=admin?"Review fee invoices and record manual payments here. Use New Fee here to charge a group.":hasAuth?"Your fee invoices and receipts are below.":"Login to see fee invoices.";
  if($("adminNewFeeBtn")) $("adminNewFeeBtn").classList.toggle("hidden",!admin);
  var authText=$("inboxAuthText");
  if(authText) authText.textContent=hasAuth?"Message your linked teachers, students, parents, or admin.":"Log in to message your academy contacts.";
  if($("inboxAuth")) $("inboxAuth").classList.toggle("hidden",!!hasAuth);
  if($("inboxBox")) $("inboxBox").classList.toggle("hidden",!hasAuth);
  if(!hasAuth){
    inboxOther="";
    var msgBox=$("msgBox");
    if(msgBox) msgBox.innerHTML="<div class='inbox-empty'><b>Messages unavailable</b><span class='muted'>Log in to view and send messages.</span></div>";
    var threadList=$("threadList"); if(threadList) threadList.innerHTML="";
    setInboxStatus("");
    setThreadHead(null);
  }
  if($("compAuth")) $("compAuth").textContent=!hasAuth?"Login to send feedback.":(isAdmin()?"Messages from families — reply or resolve below.":"Send feedback — the academy office reads everything and replies below.");
  if($("compForm")) $("compForm").classList.toggle("hidden",!(hasAuth&&currentUser&&currentUser.role==="teacher"));
  if($("compModalBtns")) $("compModalBtns").classList.toggle("hidden",!(currentUser&&(currentUser.role==="parent"||currentUser.role==="student")));
  if($("matAuth")) $("matAuth").textContent=hasAuth?((teach||admin)?"Publish Qaida pages, revision sheets and download links for students.":"Your study materials are below."):"Login to see Qaida pages, revision sheets and links.";
  if($("matForm")) $("matForm").classList.add("hidden");
  if($("matToggleBtn")) $("matToggleBtn").classList.toggle("hidden",!(teach||admin));
  if($("payAuth")) $("payAuth").textContent=hasAuth?(admin?"Add monthly salaries; mark paid when transferred.":"Your salary records are below."):"Login to see salary records.";
  if($("payForm")) $("payForm").classList.toggle("hidden",!admin);
  if(hasAuth){
    loadSchedule(); loadQuizzes(); loadHw(); loadMyCerts(); loadInbox(); loadComplaints(); loadMaterials(); loadStudentSelf();
    // Teachers never see student fee data.
    if(!(currentUser&&currentUser.role==="teacher")) loadFees();
    if(isTeacher()) loadPayrolls();
    if(currentUser&&currentUser.role==="teacher") loadTeacherOverview();
    if(isAdmin()){ loadRequests(); loadTodo(); loadTeacherPending(); loadTeacherProfileChanges(); loadStudents(); }
    fetchNotifs(); refreshHeaderClassroomStatus();
  }
  try{ applyClassroomRoleUI(); }catch(e){}
  applyLang();}
window.openAddChild=function(){
  if(!currentUser||currentUser.role!=="parent"){toast("Please log in with your parent account.");return;}
  showView("parent");
  switchParentTab("addChild");
  var form=$("parentAddChildForm"); if(form) form.reset();
  var msg=$("parentAddChildMsg"); if(msg) msg.textContent="";
  var course=$("parentAddChildCourse");
  if(course){ course.innerHTML=""; activeCourses().forEach(function(c){var o=document.createElement("option");o.value=c.name;o.textContent=c.name;course.appendChild(o);}); if(!course.options.length){var o=document.createElement("option");o.value="Noorani Qaida";o.textContent="Noorani Qaida";course.appendChild(o);} }
};
window.submitParentAddChild=async function(){
  if(!currentUser||currentUser.role!=="parent"){toast("Please log in with your parent account.");return;}
  var name=$("pacName").value.trim(),email=$("pacEmail").value.trim(),password=$("pacPassword").value,course=$("parentAddChildCourse").value;
  var msg=$("parentAddChildMsg");
  if(!name||!email||!course||!password){if(msg)msg.textContent="Please complete all required fields.";return;}
  if(password.length<6){if(msg)msg.textContent="Student password must be at least 6 characters.";return;}
  if(msg)msg.innerHTML='<span class="spin"></span> Adding child...';
  var btn=$("pacSubmit");if(btn)btn.disabled=true;
  try{
    var r=await rpc("addChild",authPayload({name:name,email:email,age:$("pacAge").value.trim(),gender:$("pacGender").value,course:course,password:password}));
    if(msg)msg.textContent="Child added successfully. Student ID: "+(r.student&&r.student.id||"");
    var form=$("parentAddChildForm"); if(form)form.reset();
    toast("Child added successfully.");
    switchParentTab("children");
    await loadMyRegs();
  }catch(e){if(msg)msg.textContent=friendlyErr(e);}
  finally{if(btn)btn.disabled=false;}
};
window.doSignup=async function(){
  showView("register");
};
function regKind(){ var el=document.querySelector('input[name="rgKind"]:checked'); return el?el.value:"self"; }
window.regKindUI=function(){
  var kind=regKind();
  var s=$("regSelf"), f=$("regFamily"); if(!s||!f) return;
  if(addChildMode){s.classList.add("hidden");f.classList.remove("hidden");return;}
  s.classList.toggle("hidden",kind!=="self"); f.classList.toggle("hidden",kind!=="family");
  if(kind==="family"){
    var attached=currentUser&&currentUser.role==="parent";
    var pf=$("regParentFields"), an=$("regAttachNote");
    if(pf) pf.classList.toggle("hidden",!!attached);
    if(an){ an.classList.toggle("hidden",!attached); if(attached) an.textContent="Adding to your parent account ("+(currentUser.email||currentUser.name)+") — your login stays the same."; }
    regKidsUI();
  }
  var d=$("rgDone"); if(d) d.classList.add("hidden");
};
window.regKidsUI=function(){
  var box=$("regKids"), nin=$("rgKidN"); if(!box||!nin) return;
  var n=Math.max(1,Math.min(6,parseInt(nin.value,10)||1)); nin.value=n;
  var old=[];
  box.querySelectorAll(".kid").forEach(function(k){
    old.push({name:k.querySelector(".rkn").value,email:k.querySelector(".rke").value,age:k.querySelector(".rka").value,gender:k.querySelector(".rkg").value,course:k.querySelector(".rkc").value,password:k.querySelector(".rkp").value});
  });
  box.innerHTML="";
  var courses=activeCourses().map(function(c){return c.name;});
  if(!courses.length) courses=["Noorani Qaida"];
  for(var i=0;i<n;i++){
    (function(idx){
      var o=old[idx]||{};
      var d=document.createElement("div");
      d.className="kid"; d.style.cssText="border:1px solid var(--line);border-radius:10px;padding:10px;margin:8px 0";
      d.innerHTML="<b>Child "+(idx+1)+"</b>"+
        "<div class='row2' style='margin-top:6px'><div><label class='f'>Child's full name *</label><input class='rkn' placeholder='e.g. Fatima Ahmed'></div><div><label class='f'>Child email (individual login) *</label><input class='rke' type='email' placeholder='student@example.com' autocomplete='off'></div></div>"+
        "<div class='row2'><div><label class='f'>Age</label><input class='rka' placeholder='e.g. 8'></div><div><label class='f'>Gender</label><select class='rkg'><option value=''>Select</option><option>Male</option><option>Female</option></select></div></div>"+
        "<div><label class='f'>Child password (min 6 chars) *</label><input class='rkp' type='password' placeholder='Set a private student password' autocomplete='new-password'></div>"+
        "<div><label class='f'>Course *</label><select class='rkc'></select></div>"+
        "<p class='muted' style='font-size:12px;margin:6px 0 0'>Package and timetable are chosen in Availability after registration.</p>";
      box.appendChild(d);
      var csel=d.querySelector(".rkc");
      courses.forEach(function(c){ var op=document.createElement("option"); op.value=c; op.textContent=c; csel.appendChild(op); });
      if(o.course) csel.value=o.course;
      d.querySelector(".rkn").value=o.name||""; d.querySelector(".rke").value=o.email||""; d.querySelector(".rka").value=o.age||""; d.querySelector(".rkg").value=o.gender||"";
      d.querySelector(".rkp").value=o.password||"";
    })(i);
  }
  try{ applyLang(); }catch(e){}
};
function regKidData(){
  var kids=[];
  document.querySelectorAll("#regKids .kid").forEach(function(k){
    kids.push({name:k.querySelector(".rkn").value.trim(),email:k.querySelector(".rke").value.trim(),age:k.querySelector(".rka").value.trim(),gender:k.querySelector(".rkg").value,course:k.querySelector(".rkc").value,password:k.querySelector(".rkp").value});
  });
  return kids;
}
window.familySignupUI=async function(){
  var kind=regKind();
  var done=$("rgDone");
  function fail(msgId,msg){ var m=$(msgId); if(m) m.textContent=msg; toast(msg); }
  function showSummary(html){ if(!done) return; done.classList.remove("hidden"); done.innerHTML=html+"<div style='margin-top:10px'><button class='btn green' onclick=\"document.getElementById('rgDone').classList.add('hidden');goPortal()\">Continue to my portal</button></div>"; done.scrollIntoView({block:"nearest"}); }
  if(kind==="self"){
    var m=$("rgMsg");
    var name=$("rgName").value.trim(), email=$("rgEmail").value.trim(), pw=$("rgPw").value;
    var course=$("rgCourse")?$("rgCourse").value:"";
    if(!name||!email||!pw||!course){ fail("rgMsg","Please add name, email, password and course."); return; }
    if(m) m.innerHTML="<span class='spin'></span> Creating your account...";
    try{
      var payload={kind:"self",name:name,email:email,phone:$("rgPhone").value.trim(),password:pw,course:course,age:$("rgAge").value.trim(),gender:$("rgGender").value};
      var r=await rpc("familySignup",payload);
      setAuth(r.token,r.user); if(m) m.textContent="";
      var st=r.students[0];
      showSummary("✓ <b>Welcome, "+esc(r.user.name)+"!</b> Your student account is ready.<br><span class='muted'>Student ID: <b>"+esc(st.id)+"</b> · "+esc(st.course)+"</span><br><span class='muted'>Open Availability to choose a package and send your preferred times.</span>");
      toast("Account created - Assalamu alaikum!");
    }catch(e){ fail("rgMsg",friendlyErr(e)); }
    return;
  }
  var kids=regKidData();
  if(!kids.length){ fail("rgFamMsg","Add at least one child."); return; }
  for(var i=0;i<kids.length;i++){
    if(!kids[i].name||!kids[i].course||!kids[i].email){ fail("rgFamMsg","Child "+(i+1)+": name, individual email and course required."); return; }
    if(!kids[i].password||kids[i].password.length<6){ fail("rgFamMsg","Child "+(i+1)+": password needs at least 6 characters."); return; }
  }
  var fm=$("rgFamMsg");
  try{
    if(!(currentUser&&currentUser.role==="parent")){
      var pname=$("rgPName").value.trim(), pemail=$("rgPEmail").value.trim(), ppw=$("rgPPw").value;
      if(!pname||!pemail||!ppw){ fail("rgFamMsg","Please add parent name + email + password."); return; }
      if(fm) fm.innerHTML="<span class='spin'></span> Creating parent account...";
      var pr=await rpc("familySignup",{kind:"family",name:pname,email:pemail,phone:$("rgPPhone").value.trim(),password:ppw,kids:kids});
      setAuth(pr.token,pr.user);
      var made=pr.students||[];
      showSummary("✓ <b>Family accounts ready!</b> You are logged in as parent ("+esc(currentUser.email||currentUser.name)+").<br>"+
        made.map(function(s){ return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'><b>"+esc(s.name)+"</b> <span class='muted'>"+esc(s.course)+"</span><br><span class='muted'>Student ID: <b>"+esc(s.id)+"</b>. Choose a package in Availability.</span></div>"; }).join(""));
      toast(made.length+" child account(s) created.");
      return;
    }
    var made=[], errs=[];
    for(var k=0;k<kids.length;k++){
      if(fm) fm.innerHTML="<span class='spin'></span> Creating child "+(k+1)+" of "+kids.length+"...";
      try{
        var childPayload={name:kids[k].name,email:kids[k].email,age:kids[k].age,gender:kids[k].gender,course:kids[k].course,password:kids[k].password};
        var cr=await rpc("addChild",authPayload(childPayload));
        made.push(cr.student);
      }catch(e){ errs.push(kids[k].name+": "+friendlyErr(e)); }
    }
    if(fm) fm.textContent="";
    if(!made.length){ fail("rgFamMsg",errs[0]||"Could not create children."); return; }
    if(addChildMode){
      addChildMode=false;
      var added=made[0];
      showView("parent");
      switchParentTab("children");
      if(typeof window.loadMyRegs==="function") await window.loadMyRegs();
      toast("Child added: "+(added.name||kids[0].name)+" · Student ID: "+(added.id||"created"));
      return;
    }
    showSummary("✓ <b>Family accounts ready!</b> You are logged in as parent ("+esc(currentUser.email||currentUser.name)+").<br>"+
      made.map(function(s){ return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'><b>"+esc(s.name)+"</b> <span class='muted'>"+esc(s.course)+"</span><br><span class='muted'>Student ID: <b>"+esc(s.id)+"</b>. Choose a package in Availability.</span></div>"; }).join("")+
      (errs.length?"<span class='muted'>Not created: "+esc(errs.join("; "))+"</span>":""));
    toast(made.length+" child account(s) created.");
  }catch(e){ fail("rgFamMsg",friendlyErr(e)); }
};
window.doLogin=async function(){
  var m=$("aLoginMsg"); m.textContent="Logging in...";
  try{
    var r=await rpc("login",{email:$("aLoginEmail").value.trim(),password:$("aLoginPw").value});
    setAuth(r.token,r.user); m.textContent=""; toast("Assalamu alaikum, "+r.user.name+"!");
    if(liveClassRoleFromPath()||(location.pathname||"").replace(/\/+$/,"").toLowerCase()==="/classroom") window.routeHash();
    else goPortal();
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.doLogout=async function(){
  try{ if(currentRoom) leaveClass(); }catch(e){}
  try{ await rpc("logout",authPayload({})); }catch(e){}
  setAuth(""); toast("Logged out."); showView("home");
};
window.doChangePassword=async function(){
  var m=$("aChMsg"); m.textContent="Saving...";
  try{
    var r=await rpc("changePassword",authPayload({oldPassword:$("aChOld").value,newPassword:$("aChNew").value}));
    setAuth(r.token,currentUser); m.textContent="✓ Password changed.";
    $("aChOld").value=""; $("aChNew").value="";
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.doUpdateProfile=async function(){
  var m=$("aProfMsg");
  if(currentUser&&currentUser.role==="teacher"){ submitTeacherProfileChange(m); return; }
  if(m) m.textContent="Saving...";
  try{
    var r=await rpc("updateProfile",authPayload({name:$("aProfName").value.trim(),phone:$("aProfPhone").value.trim()}));
    currentUser=r.user; renderAuth();
    if(m) m.textContent="✓ Profile saved.";
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
window.updateProfileImage=async function(input){
  var file=input&&input.files&&input.files[0]; if(!file) return;
  var editor=input.closest(".profile-image-editor");
  var status=editor&&editor.querySelector(".profile-image-status");
  var msg=$("aProfMsg");
  function setStatus(text){ if(status) status.textContent=text; if(msg) msg.textContent=text; }
  setStatus("Preparing image...");
  try{
    var image=await readImageFile(file);
    setStatus("Uploading profile picture...");
    var result=await rpc("updateProfileImage",authPayload({image:image}));
    if(!result||!result.url) throw new Error("The server did not return an image URL.");
    currentUser.profileImageUrl=result.url;
    setProfileImageUrl(result.url);
    setStatus("Profile picture updated.");
  }catch(e){
    setStatus("Image upload failed: "+friendlyErr(e));
    input.value="";
  }
};
window.doRequestReset=async function(){
  var m=$("aFgMsg"); m.textContent="Sending...";
  try{
    await rpc("requestReset",{email:$("aFgEmail").value.trim()});
    m.textContent="If that email has an account, a reset code is on its way. Check your inbox and spam folder — the code expires in 15 minutes.";
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.doConfirmReset=async function(){
  var m=$("aFgMsg"); m.textContent="Verifying...";
  try{
    var r=await rpc("confirmReset",{email:$("aFgEmail").value.trim(),code:$("aFgCode").value.trim(),newPassword:$("aFgPw").value});
    setAuth(r.token,r.user); m.textContent=""; toast("Password reset — logged in.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
/* ---------- teacher application (admin approves and creates the login) ---------- */
window.applyTeacherUI=async function(){
  var m=$("trMsg"); if(m) m.textContent="Submitting application...";
  var name=$("trName")?$("trName").value.trim():"";
  var email=$("trEmail")?$("trEmail").value.trim():"";
  var phone=$("trPhone")?$("trPhone").value.trim():"";
  var course=$("trCourse")?$("trCourse").value.trim():"";
  if(!name||!email||!phone){ if(m) m.textContent="Please add your name, email and WhatsApp number."; return; }
  try{
    var r=await rpc("applyTeacher",{name:name,email:email,phone:phone,course:course});
    if(m) m.textContent="✓ Application "+esc(r.id||"")+" received. The admin will review it and send your login details.";
    ["trName","trEmail","trPhone","trCourse"].forEach(function(id){ var el=$(id); if(el) el.value=""; });
    toast("Teacher application submitted.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
/* ---------- admin: account requests ---------- */
window.loadRequests=async function(){
  var box=$("reqList"), tb=$("trialList");
  if(!isAdmin()) return;
  if(box) box.innerHTML="<span class='muted' style='font-size:13px'>Loading…</span>";
  try{
    var r=await rpc("listRequests",authPayload({}));
    var open=(r.requests||[]).filter(function(x){return x.status==="open";});
    var mm=$("rqAdminMsg"); if(mm) mm.textContent=open.length?open.length+" open":"";
    if(box){
      if(!open.length){ box.innerHTML="<span class='muted' style='font-size:13px'>No pending requests.</span>"; }
      else box.innerHTML=open.map(function(x){
        return "<div style='padding:10px 0;border-bottom:1px solid #eef2f5;font-size:13px'>"+
          "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b style='color:#243444'>"+esc(x.name)+"</b><span class='muted' style='font-size:12px'>"+esc(x.role||"student")+"</span></div>"+
          "<div class='muted' style='font-size:12px;margin-top:2px'>"+esc(x.phone)+(x.email?" · "+esc(x.email):"")+(x.course?" · "+esc(x.course):"")+"</div>"+
          (x.note?"<div style='font-size:12px;margin-top:4px;color:#516170'>"+esc(x.note)+"</div>":"")+
          "<div style='display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;align-items:center'><input placeholder='Email' id='rqe_"+x.id+"' value='"+esc(x.email||"")+"' style='max-width:160px;padding:6px 8px;font-size:12px'><select id='rqr_"+x.id+"' style='max-width:104px;padding:6px 8px;font-size:12px'>"+["student","parent","teacher","admin"].map(function(rr){ return "<option value='"+rr+"'"+(rr===(x.role||"student")?" selected":"")+">"+rr.charAt(0).toUpperCase()+rr.slice(1)+"</option>"; }).join("")+"</select><input placeholder='Temp password' id='rqp_"+x.id+"' style='max-width:124px;padding:6px 8px;font-size:12px'><button class='btn green small' style='padding:5px 10px;font-size:12px' onclick=\"decideRequestUI('"+x.id+"',true)\">Approve</button><button class='btn line small' style='padding:5px 10px;font-size:12px' onclick=\"decideRequestUI('"+x.id+"',false)\">Reject</button></div>"+
          "</div>";
      }).join("");
    }
  }catch(e){ if(box) box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
  try{
    var b=await rpc("listBookings",authPayload({}));
    var openB=(b.bookings||[]).filter(function(x){return (x.status||"open")==="open";});
    if(tb) tb.innerHTML=openB.length?openB.map(function(t){
      return "<div style='padding:8px 0;border-bottom:1px solid #eef2f5;font-size:12px'><div style='font-weight:600;color:#243444'>"+esc(t.name)+"</div><div class='muted'>"+esc(t.course||"")+" · "+esc(t.slot||"")+"</div><div style='display:flex;gap:6px;margin-top:6px;flex-wrap:wrap'><input id='tbs_"+t.id+"' placeholder='Student ID' style='min-width:130px;max-width:170px;padding:5px 7px;font-size:12px'><button class='btn line small' style='padding:4px 8px;font-size:11px' data-trial-id='"+esc(t.id)+"' data-trial-name='"+esc(t.name)+"' data-trial-phone='"+esc(t.phone||"")+"' data-trial-course='"+esc(t.course||"")+"' onclick='prefillTrialStudent(this)'>Create student</button><input type='datetime-local' id='tbt_"+t.id+"' value='"+trialDefaultWhen()+"' style='max-width:170px;padding:5px 7px;font-size:12px'><select id='tbd_"+t.id+"' style='max-width:72px;padding:5px 7px;font-size:12px'><option value='30'>30m</option><option value='45'>45m</option><option value='60'>60m</option></select><button class='btn green small' style='padding:4px 8px;font-size:11px' onclick=\"decideBookingUI('"+t.id+"',true)\">Approve</button><button class='btn line small' style='padding:4px 8px;font-size:11px' onclick=\"decideBookingUI('"+t.id+"',false)\">Reject</button></div></div>";
    }).join(""):"<span class='muted' style='font-size:13px'>No trial bookings.</span>";
  }catch(e){ if(tb) tb.innerHTML=""; }
};
function pad2(n){ n=String(n); return n.length<2?"0"+n:n; }
function localDateTimeMs(value){
  // Parse datetime-local as the viewer's local wall-clock time.
  // Avoid new Date("YYYY-MM-DDTHH:MM") which is inconsistently parsed across browsers.
  var m=String(value||"").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if(!m) return NaN;
  return new Date(+m[1], +m[2]-1, +m[3], +m[4], +m[5], +(m[6]||0), 0).getTime();
}
function trialDefaultWhen(){
  var d=new Date(Date.now()+86400000); d.setHours(16,0,0,0);
  return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes());
}
window.trialPendingBookingId="";
window.prefillTrialStudent=function(button){
  if(!button) return;
  window.trialPendingBookingId=button.getAttribute("data-trial-id")||"";
  var name=button.getAttribute("data-trial-name")||"";
  var phone=button.getAttribute("data-trial-phone")||"";
  var course=button.getAttribute("data-trial-course")||"";
  switchAdminTab("students");
  var wrap=$("studentFormWrap"); if(wrap) wrap.classList.remove("hidden");
  cancelStudentEdit();
  if($("nsName")) $("nsName").value=name;
  if($("nsPhone")) $("nsPhone").value=phone;
  if($("nsEmail")) $("nsEmail").value="";
  if($("nsPassword")) $("nsPassword").value="";
  if($("nsCourse")) $("nsCourse").value=course;
  var msg=$("nsMsg");
  if(msg) msg.textContent="Enter a parent or student login email. If it is a new account, set a temporary password; an existing parent email will be linked automatically.";
  if(wrap) wrap.scrollIntoView({behavior:"smooth",block:"start"});
  if($("nsName")) $("nsName").focus();
};
window.decideBookingUI=async function(id,approve){
  try{
    var payload={id:id,approve:approve};
    if(approve){
      var sid=$("tbs_"+id);
      if(!sid||!sid.value.trim()){
        toast("Create the student's admission first, then enter their Student ID.");
        if(sid) sid.focus();
        return;
      }
      payload.studentId=sid.value.trim();
      var w=$("tbt_"+id);
      if(!w||!w.value){ toast("Pick date & time for the trial class first."); if(w) w.focus(); return; }
      payload.startTs=localDateTimeMs(w.value);
      if(!isFinite(payload.startTs)){ toast("Pick a valid date & time for the trial class."); if(w) w.focus(); return; }
      var d=$("tbd_"+id); if(d) payload.durMin=+d.value||30;
      var m=$("tbm_"+id); if(m&&m.value.trim()) payload.teacher=m.value.trim();
    } else if(window.confirm && !confirm("Reject this trial request?")) return;
    var r=await rpc("decideBooking",authPayload(payload));
    toast(approve?("Trial arranged"+((r.booking&&r.booking.lessonTeacher)?(" with "+r.booking.lessonTeacher):" — no teacher free, assign one from Classes")+"."):"Trial request rejected.");
    loadRequests(); loadTodo(); loadSchedule();
  }catch(e){ toast(friendlyErr(e)); }
};
window.decideRequestUI=async function(id,approve){
  var em=$("rqe_"+id), ro=$("rqr_"+id), pw=$("rqp_"+id);
  try{
    await rpc("decideRequest",authPayload({id:id,approve:approve,role:ro?ro.value:"student",email:em?em.value:"",password:pw?pw.value:""}));
    toast(approve?((ro&&ro.value==="teacher")?"Teacher login created — now assign courses in the Teachers tab so they can receive classes.":"Login created — share email + password."):"Request rejected.");
    loadRequests(); loadTeacherPending(); loadTodo(); if(approve){ loadAdminUsers(); loadCatalog(); }
  }catch(e){ toast(friendlyErr(e)); }
};
/* ---------- admin to-do frontpage ---------- */
window.loadTodo=async function(){
  var box=$("todoSummary"), msg=$("todoMsg"), badge=$("todoBadge");
  if(!isAdmin()||!box) return;
  if(msg) msg.textContent="";
  var t={req:0,trials:0,teachers:0,profiles:0,feeN:0,feeDue:0,payN:0,payDue:0,comp:0,lessons:0};
  var dash=null;
  try{
    var d=await rpc("adminDashboard",authPayload({}));
    dash=d;
    t.req=+d.openRequests||0;
    t.trials=+d.openTrials||0;
    t.teachers=+d.pendingTeachers||0;
    t.profiles=+d.profilesNeedCourses||0;
    t.feeN=+d.unpaidInvoices||0;
    t.feeDue=+d.unpaidInvoiceAmount||0;
    t.payN=+d.pendingPayroll||0;
    t.payDue=+d.pendingPayrollAmount||0;
    t.comp=+d.openComplaints||0;
    t.lessons=+d.requestedLessons||0;
  }catch(e){
    /* Older deployments can still render the dashboard using bounded lists. */
    try{ var r=await rpc("listRequests",authPayload({})); t.req=(r.requests||[]).filter(function(x){return x.status==="open";}).length; }catch(e1){}
    try{ var b=await rpc("listBookings",authPayload({})); t.trials=(b.bookings||[]).filter(function(x){return !x.status||x.status==="open";}).length; }catch(e2){}
    try{ var u=await rpc("adminListUsers",authPayload({})); t.teachers=(u.users||[]).filter(function(x){return x.role==="teacher"&&x.active===false;}).length; }catch(e3){}
    try{ var lt=await rpc("listTeachers",{}); t.profiles=(lt.teachers||[]).filter(function(x){return x.ownerUid&&!(x.courses instanceof Array&&x.courses.length)&&x.active!==false;}).length; }catch(e4){}
    try{ var iv=await rpc("listInvoices",authPayload({})); (iv.invoices||[]).forEach(function(v){if(v.status!=="paid"){t.feeN++;t.feeDue+=+v.amount||0;}}); }catch(e5){}
    try{ var pr=await rpc("listPayrolls",authPayload({})); (pr.payrolls||[]).forEach(function(p){if(p.status!=="paid"){t.payN++;t.payDue+=+p.amount||0;}}); }catch(e6){}
    try{ var cc=await rpc("listComplaints",authPayload({})); t.comp=(cc.complaints||[]).filter(function(x){return x.status!=="resolved";}).length; }catch(e7){}
    try{ var ll=await rpc("listLessons",authPayload({from:Date.now()-86400000,to:Date.now()+90*86400000})); t.lessons=(ll.lessons||[]).filter(function(x){return x.status==="requested";}).length; }catch(e8){}
  }
  var kpiBox=$("adminKpiSummary");
  if(kpiBox){
    if(dash){
      var metrics=[
        ["Students",dash.students],["Active teachers",dash.activeTeachers],
        ["Classes · next 30 days",dash.upcomingLessons30d],
        ["Unpaid fees","$"+(dash.unpaidInvoiceAmount||0)],
        ["Fees collected","$"+(dash.paidInvoiceAmount||0)],
        ["Pending salaries","$"+(dash.pendingPayrollAmount||0)],
        ["Salaries paid","$"+(dash.paidPayrollAmount||0)],
        ["Certificates",dash.certificatesIssued]
      ];
      kpiBox.innerHTML="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px'>"+
        metrics.map(function(m){return "<div style='border:1px solid #e5eaf0;border-radius:10px;padding:10px;background:#fff'><div style='font-size:20px;font-weight:700;color:#173c30'>"+esc(String(m[1]===undefined?0:m[1]))+"</div><div class='muted' style='font-size:11px;margin-top:3px'>"+esc(m[0])+"</div></div>";}).join("")+
        "</div>";
    }else kpiBox.innerHTML="";
  }
  var rows=[];
  if(t.req) rows.push({t:"Account requests",d:t.req+" waiting for review",act:"scrollTodo('cardRequests')",b:"Review"});
  if(t.trials) rows.push({t:"Trial bookings",d:t.trials+" waiting — approve + arrange class",act:"scrollTodo('cardRequests')",b:"View"});
  if(t.teachers) rows.push({t:"Teacher approvals",d:t.teachers+" waiting",act:"switchAdminTab('teachers')",b:"Review"});
  if(t.profiles) rows.push({t:"Teacher profiles need courses",d:t.profiles+" registered — assign courses to publish on Home",act:"switchAdminTab('teachers')",b:"Assign"});
  if(t.lessons) rows.push({t:"Class requests",d:t.lessons+" to confirm",act:"switchAdminTab('classes')",b:"Open"});
  if(t.feeN) rows.push({t:"Unpaid student fees",d:"$"+t.feeDue+" across "+t.feeN+" invoice(s)",act:"switchAdminTab('finance')",b:"Open"});
  if(t.payN) rows.push({t:"Unpaid teacher salaries",d:"$"+t.payDue+" across "+t.payN+" record(s)",act:"switchAdminTab('salaries')",b:"Open"});
  if(t.comp) rows.push({t:"Complaints & feedback",d:t.comp+" open",act:"switchAdminTab('feedback')",b:"Read"});
  box.innerHTML=rows.length?rows.map(function(x){
    return "<div style='display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #eef2f5;font-size:13px'><div style='flex:1;min-width:0'><div style='font-weight:600;color:#243444'>"+esc(x.t)+"</div><div class='muted' style='font-size:12px'>"+esc(x.d)+"</div></div><button class='btn line small' style='padding:4px 10px;font-size:12px' onclick=\""+x.act+"\">"+esc(x.b)+"</button></div>";
  }).join(""):"<div class='muted' style='font-size:13px;padding:4px 0'>All clear — nothing needs action.</div>";
  var total=t.req+t.trials+t.teachers+t.profiles+t.feeN+t.payN+t.comp+t.lessons;
  if(badge){ if(total>0){ badge.textContent=String(Math.min(99,total)); badge.classList.remove("hidden"); } else { badge.textContent=""; badge.classList.add("hidden"); } }
  if(msg) msg.textContent="";
};
/* ---------- teachers tab: pending logins + teacher self-profile ---------- */
window.loadTeacherPending=async function(){
  var box=$("teacherPending"); if(!box||!isAdmin()) return;
  try{
    var r=await rpc("adminListUsers",authPayload({}));
    var pend=r.users.filter(function(u){return u.role==="teacher"&&u.active===false;});
    if(!pend.length){ box.innerHTML="<div class='muted'>No logins waiting for approval.</div>"; return; }
    box.innerHTML="<div class='muted' style='margin:6px 0'>"+pend.length+" login(s) waiting — activate first, then assign the teacher role in Users below.</div>"+pend.map(function(u){
      return "<div style='display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px;flex-wrap:wrap'><b style='flex:1;min-width:160px'>"+esc(u.name)+"<br><span class='muted' style='font-weight:400'>"+esc(u.email)+(u.phone?" • "+esc(u.phone):"")+"</span></b><button class='btn line small' onclick=\"adminActivate('"+u.id+"')\">Activate login</button><button class='btn green small' onclick=\"adminApprove('"+u.id+"')\">Approve as teacher</button></div>";
    }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.adminActivate=async function(id){
  try{ await rpc("adminSetUser",authPayload({id:id,active:true})); toast("Login activated — now assign the role in Users below."); loadAdminUsers(); loadTeacherPending(); loadTodo(); }
  catch(e){ toast(friendlyErr(e)); }
};
/* ---------- teacher profile: full identity + approval-gated edits ---------- */
function teacherProfilePayload(){
  var get=function(id){ var el=$(id); return el?String(el.value||"").trim():""; };
  var payload={
    name:get("mpName"), phone:get("mpPhone"), spec:get("mpSpec"),
    exp:get("mpExp"), edu:get("mpEdu"), lang:get("mpLang"), tag:get("mpTag"),
    gender:get("mpGender"), subjects:get("mpSubjects")
  };
  if(!payload.name) payload.name=get("aProfName");
  if(!payload.phone) payload.phone=get("aProfPhone");
  ["spec","exp","edu","lang","tag","gender","subjects"].forEach(function(f){
    if(!payload[f]) payload[f]=get("sp"+f.charAt(0).toUpperCase()+f.slice(1));
  });
  return payload;
}
function teacherPendingNote(pending){
  if(!pending) return "";
  return " • <span class='pill pending'>CHANGES PENDING</span> — requested: "+esc(pending.name||"—")+(pending.phone?" • "+esc(pending.phone):"");
}
function fillTeacherProfileInputs(values){
  ["mp","sp"].forEach(function(prefix){
    var map={Name:"name",Phone:"phone",Spec:"spec",Exp:"exp",Edu:"edu",Lang:"lang",Tag:"tag",Gender:"gender",Subjects:"subjects"};
    Object.keys(map).forEach(function(suffix){
      var el=$(prefix+suffix); if(el) el.value=values[map[suffix]]||"";
    });
  });
  if($("aProfName")) $("aProfName").value=values.name||"";
  if($("aProfPhone")) $("aProfPhone").value=values.phone||"";
}
async function submitTeacherProfileChange(msgEl){
  var m=msgEl||$("mpMsg");
  var payload=teacherProfilePayload();
  if(!payload.name){ if(m) m.textContent="Please add your full name."; return; }
  if(!payload.phone||payload.phone.length<5){ if(m) m.textContent="Please add a valid WhatsApp number."; return; }
  if(m) m.textContent="Sending for approval...";
  _skipTeacherLoad=true;
  try{
    await rpc("requestTeacherProfileChange",authPayload(payload));
    _skipTeacherLoad=false;
    await loadMyProfile();
    await loadSettingsTeacherProfile();
    if(m) m.textContent="✓ Sent to the admin for approval — your live profile is unchanged until approved.";
    toast("Profile changes sent for approval.");
  }catch(e){
    _skipTeacherLoad=false;
    if(m) m.textContent=friendlyErr(e);
  }
}
window.loadTeacherProfileChanges=async function(){
  var box=$("teacherProfileChanges");
  if(!box||!isAdmin()) return;
  try{
    var r=await rpc("listTeacherProfileChanges",authPayload({}));
    var list=r.changes||[];
    if(!list.length){ box.innerHTML="<div class='muted'>No teacher profile changes waiting for approval.</div>"; return; }
    box.innerHTML="<div class='muted' style='margin:6px 0'>Profile changes awaiting approval.</div>"+list.map(function(c){
      var details=[c.spec?"Specialty: "+c.spec:"",c.exp?"Experience: "+c.exp:"",c.edu?"Education: "+c.edu:"",c.lang?"Languages: "+c.lang:"",c.subjects?"Subjects: "+c.subjects:""].filter(Boolean).join(" • ");
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px;flex-wrap:wrap'><b style='flex:1;min-width:160px'>"+esc(c.name)+"<br><span class='muted' style='font-weight:400'>WhatsApp: "+esc(c.phone||"—")+(details?"<br>"+esc(details):"")+"</span></b><button class='btn green small' onclick=\"decideTeacherProfileChangeUI('"+esc(c.id)+"','"+esc(c.teacherId)+"',true)\">Approve</button> <button class='btn line small' onclick=\"decideTeacherProfileChangeUI('"+esc(c.id)+"','"+esc(c.teacherId)+"',false)\">Reject</button></div>";
    }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.decideTeacherProfileChangeUI=async function(id,teacherId,approve){
  try{
    await rpc("decideTeacherProfileChange",authPayload({id:id,teacherId:teacherId,approve:approve}));
    toast(approve?"Profile changes approved.":"Profile changes rejected.");
    loadTeacherProfileChanges(); loadCatalog(); loadTodo();
  }catch(e){ toast(friendlyErr(e)); }
};
window.loadMyProfile=async function(){
  if(typeof _skipTeacherLoad!=="undefined"&&_skipTeacherLoad) return;
  var m=$("mpMsg");
  if(m) m.textContent="Loading...";
  try{
    var r=await rpc("myTeacherProfile",authPayload({}));
    var t=r.teacher;
    fillTeacherProfileInputs({
      name:r.fullName||(t?t.name:""), phone:r.phone||"",
      spec:t?t.spec:"", exp:t?t.exp:"", edu:t?t.edu:"", lang:t?t.lang:"",
      tag:t?t.tag:"", gender:t?t.gender:"", subjects:t?t.subjects:""
    });
    var st=$("tpProfStatus");
    if(st) st.innerHTML=t?("Public listing: <b>"+esc(t.name)+"</b>"+(t.courses&&t.courses.length?" • <span class='pill paid'>ACTIVE STAFF</span> — visible on Home":" • <span class='pill pending'>WAITING LIST</span> — admin assigns courses to activate you"))+teacherPendingNote(r.pendingProfile):teacherPendingNote(r.pendingProfile);
    if(m) m.textContent=r.pendingProfile?"You have changes waiting for admin approval.":(t?"":"No public profile yet — sending changes creates one.");
    var sm=$("spMsg"); if(sm) sm.textContent=r.pendingProfile?"You have changes waiting for admin approval.":(t?"":"No public profile yet — sending changes creates one.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
window.saveMyProfileUI=function(){ submitTeacherProfileChange($("mpMsg")); };
var _skipTeacherLoad=false;
window.loadSettingsTeacherProfile=async function(){
  if(_skipTeacherLoad) return;
  if(!currentUser||currentUser.role!=="teacher") return;
  try{
    var r=await rpc("myTeacherProfile",authPayload({}));
    var t=r.teacher;
    fillTeacherProfileInputs({
      name:r.fullName||(t?t.name:""), phone:r.phone||"",
      spec:t?t.spec:"", exp:t?t.exp:"", edu:t?t.edu:"", lang:t?t.lang:"",
      tag:t?t.tag:"", gender:t?t.gender:"", subjects:t?t.subjects:""
    });
    var sm=$("spMsg");
    if(sm&&r.pendingProfile) sm.textContent="You have changes waiting for admin approval.";
  }catch(e){}
};
window.saveSettingsTeacherProfileUI=function(){ submitTeacherProfileChange($("spMsg")); };
window.saveTeacherFullProfileUI=function(){ submitTeacherProfileChange($("spFullMsg")); };
window.togglePwForm=function(){
  var w=$("pwFormWrap"), link=$("pwToggleLink");
  if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(link) link.textContent=opening?"Change password ‹":"Change password ›";
  if(opening&&$("aChOld")) $("aChOld").focus();
};
window.openChangePassword=function(){
  showView("account");
  setTimeout(function(){
    var w=$("pwFormWrap"), link=$("pwToggleLink");
    if(w&&w.classList.contains("hidden")){ w.classList.remove("hidden"); if(link) link.textContent="Change password ‹"; }
    try{ var el=$("pwFormWrap"); if(el) el.scrollIntoView({behavior:"smooth",block:"start"}); }catch(e){}
    try{ if($("aChOld")) $("aChOld").focus(); }catch(e2){}
  },150);
};
window.loadAdminUsers=async function(opts){
  opts=opts||{};
  var box=$("adminUsers"); if(!box||!isAdmin()) return;
  if(opts.background&&nqRefreshBlocked(["adminUsers"])) return;
  box.innerHTML="<span class='spin'></span> Loading users...";
  try{
    var r=await rpc("adminListUsers",authPayload({}));
    var m=$("aAdminMsg"); if(m) m.textContent=r.total+" accounts";
    var byId={}; r.users.forEach(function(u){ byId[u.id]=u.name; });
    box.innerHTML="<div class='table-scroll'><table class='table'><tr><th>Name / Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>"+r.users.map(function(u){
      return "<tr><td><b>"+esc(u.name)+"</b>"+(u.parentUid?" <span class='pill pending'>SUB of "+esc(byId[u.parentUid]||"parent")+"</span>":"")+"<br><span class='muted'>"+(esc(u.email)||("login: Student ID "+esc(u.studentId||"—")))+"</span></td>"+
      "<td><select data-urole='"+u.id+"'><option value='parent'"+(u.role==="parent"?" selected":"")+">parent</option><option value='student'"+(u.role==="student"?" selected":"")+">student</option><option value='teacher'"+(u.role==="teacher"?" selected":"")+">teacher</option><option value='admin'"+(u.role==="admin"?" selected":"")+">admin</option></select></td>"+
      "<td>"+(u.active===false?"<span class='pill pending'>PENDING/DISABLED</span>":"<span class='pill paid'>ACTIVE</span>")+"</td>"+
      "<td><button class='btn line small' onclick=\"adminSaveUser('"+u.id+"')\">Save</button> "+
      (u.active===false?(u.role==="teacher"?"<button class='btn green small' onclick=\"adminApprove('"+u.id+"')\">Approve teacher</button> ":"<button class='btn green small' onclick=\"adminActivate('"+u.id+"')\">Activate</button> "):"")+
      "<button class='btn line small' onclick=\"adminPwReset('"+u.id+"')\">Reset pw</button></td></tr>";
    }).join("")+"</table></div>";
    nqSnapshot(["adminUsers"]);
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.adminSaveUser=async function(id){
  var sel=document.querySelector("[data-urole='"+id+"']");
  var role=sel?sel.value:"parent";
  try{ await rpc("adminSetUser",authPayload({id:id,role:role})); toast("Role saved."); loadAdminUsers(); loadTeacherPending(); loadTodo(); await loadCatalog(); }
  catch(e){ toast(friendlyErr(e)); }
};
window.adminApprove=async function(id){
  try{ await rpc("adminApproveTeacher",authPayload({id:id})); toast("Teacher approved + profile created."); loadAdminUsers(); loadTeacherPending(); loadTodo(); await loadCatalog(); }
  catch(e){ toast(friendlyErr(e)); }
};
window.adminPwReset=async function(id){
  if(!window.prompt){ toast("Password reset needs a browser prompt — open in Chrome."); return; }
  var np=prompt("New temporary password for this user (min 6 chars):");
  if(!np) return;
  try{ await rpc("adminResetPassword",authPayload({id:id,newPassword:np})); toast("Password reset. Share it with the user securely."); }
  catch(e){ toast(friendlyErr(e)); }
};
function usersFileName(){ var d=new Date(); function p(n){ return (n<10?"0":"")+n; } return "noor-users-"+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+".json"; }
function downloadJson(obj,name){
  var blob=new Blob([JSON.stringify(obj)],{type:"application/json"});
  var a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ try{ URL.revokeObjectURL(a.href); }catch(e){} a.remove(); },2000);
}
window.exportUsersFile=async function(){
  var m=$("aAdminMsg");
  try{
    var r=await rpc("exportUsers",authPayload({}));
    downloadJson({app:"noor-e-quran-users",version:1,exportedAt:new Date().toISOString(),users:r.users},usersFileName());
    if(m) m.textContent="Exported "+r.users.length+" of "+r.total+" accounts"+(r.truncated?" (truncated)":"")+".";
    toast("Users file downloaded — keep it to restore after a refresh.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); else toast(friendlyErr(e)); }
};
async function importUsersData(arr,pw){
  // One user per RPC: each password hash costs ~1500 SHA-256 rounds, and the
  // server allows only ~50ms per call — batching users in one call times out.
  var created=0, skipped=0, errs=[];
  for(var i=0;i<arr.length;i++){
    var pm=$("impMsg");
    if(pm&&arr.length>1) pm.innerHTML="<span class='spin'></span> Restoring "+(i+1)+"/"+arr.length+"...";
    try{
      var r=await rpc("importUsers",authPayload({users:[arr[i]],password:pw}));
      created+=r.created; skipped+=r.skipped;
      if(r.errors&&r.errors.length) errs=errs.concat(r.errors);
    }catch(e){ errs.push({email:(arr[i]&&arr[i].email)||"",error:String((e&&e.message)||e)}); }
  }
  return {ok:true,created:created,skipped:skipped,errors:errs.slice(0,20)};
}
window.importUsersFile=async function(){
  var f=$("impFile")&&$("impFile").files[0];
  var pw=$("impPw")?$("impPw").value:"";
  var m=$("impMsg");
  if(!f){ if(m) m.textContent="Choose a users file first."; return; }
  if(!pw||pw.length<6){ if(m) m.textContent="Set a temp password (min 6 chars) — it applies to all restored logins."; return; }
  if(m) m.innerHTML="<span class='spin'></span> Restoring...";
  try{
    var obj=JSON.parse(await f.text());
    var arr=obj.users||obj;
    if(!(arr instanceof Array)) throw new Error("bad_file");
    var r=await importUsersData(arr,pw);
    if(m) m.textContent="Restored "+r.created+", skipped "+r.skipped+" (already exist).";
    if($("impPw")) $("impPw").value="";
    loadAdminUsers(); loadCatalog();
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
window.loadSeedUsers=async function(){
  var pw=$("impPw")?$("impPw").value:"";
  var m=$("impMsg");
  if(!pw||pw.length<6){ if(m) m.textContent="Set a temp password first (min 6 chars) — it applies to all restored logins."; return; }
  if(m) m.innerHTML="<span class='spin'></span> Loading seed file...";
  try{
    var res=await fetch("src/seed-users.json");
    if(!res.ok) throw new Error("no_seed_file");
    var obj=await res.json();
    var r=await importUsersData(obj.users||[],pw);
    if(m) m.textContent="Seed file: restored "+r.created+", skipped "+r.skipped+".";
    loadAdminUsers(); loadCatalog();
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
async function restoreSession(){
  if(!authToken) { renderAuth(); return; }
  try{
    var r=await rpc("me",{token:authToken});
    if(r&&r.user&&r.user.role) currentUser=r.user;
    else throw new Error("invalid_user");
  }catch(e){ authToken=""; currentUser=null; try{localStorage.removeItem("nq_token");}catch(x){} }
  renderAuth();
  if(currentUser){
    try{ window.dispatchEvent(new CustomEvent("nq:user-ready",{detail:currentUser})); }catch(e){}
  }
}

/* ---------- language (EN/UR) ---------- */
var LANG="en"; try{ LANG=localStorage.getItem("nq_lang")||"en"; }catch(e){}
var UR={
"Home":"ہوم","Register & Pay":"رجسٹریشن و ادائیگی","Live Classroom":"لائیو کلاس روم","Dashboard":"ڈیش بورڈ",
"Login":"لاگ اِن","Logout":"لاگ آؤٹ","Notifications":"اطلاعات","Mark all read":"سب پڑھی ہوئی قرار دیں",
"Learn Quran Online with":"آن لائن قرآن سیکھیں","Certified Qaris & Ustadhas":"مستند قاری اور استانیوں کے ساتھ",
"Free 3-Day Trial":"مفت 3 روزہ ٹرائل","Join Live Class":"لائیو کلاس میں شامل ہوں",
"Courses":"کورسز","How it works":"طریقہ کار","Free Trial Class":"مفت ٹرائل کلاس",
"Our Teachers":"ہمارے اساتذہ","Monthly Fee Plans":"ماہانہ فیس پلان","FAQs":"اکثر پوچھے گئے سوالات",
"Verify Certificate":"سند کی تصدیق","Verify":"تصدیق کریں","✦ Daily Dua":"✦ روزانہ دعا",
"Parent Registration & Payment":"والدین کی رجسٹریشن و ادائیگی","Payment (test checkout)":"ادائیگی (ٹیسٹ)",
"Pay & Register":"ادائیگی و رجسٹر کریں","Live Video Classroom":"لائیو ویڈیو کلاس روم",
"Join Class":"کلاس میں شامل ہوں","Leave":"چھوڑیں","Class Chat":"کلاس چیٹ","Class checklist":"کلاس چیک لسٹ",
"Mushaf Reader":"مصحف ریڈر","Whiteboard":"وائٹ بورڈ","Lesson / Progress":"سبق / پیش رفت",
"Account — login, roles, password reset":"اکاؤنٹ — لاگ اِن، کردار، پاس ورڈ ری سیٹ",
"Teacher Panel":"اساتذہ پینل","Parent Panel — My Children":"والدین پینل — میرے بچے",
"Class Schedule":"کلاس شیڈول","Quizzes":"کوئز","Homework":"ہوم ورک","Certificates":"اسناد",
"Send":"بھیجیں","Load quizzes":"کوئز لوڈ کریں","Save quiz":"کوئز محفوظ کریں",
"Fees & Dues":"فیس و واجبات","Create invoice":"انوائس بنائیں","Pay cash — notify admin":"نقد ادائیگی — منتظم کو مطلع کریں","Listen":"سنیں",
"Messages — Parent ↔ Teacher":"پیغامات — والدین و اساتذہ","Group Classes":"گروپ کلاسز",
"Parent":"والدین","Student":"طالب علم","Teacher":"استاد","Admin":"ایڈمن","Account":"اکاؤنٹ","Classroom":"کلاس روم","Register":"رجسٹریشن","Send request":"درخواست بھیجیں","Login to your account":"اپنے اکاؤنٹ میں لاگ اِن کریں","What Families Say":"خاندان کیا کہتے ہیں",
"Parent Portal":"والدین پورٹل","Student Portal":"طالب علم پورٹل","Teacher Portal":"استاد پورٹل","Admin Portal":"ایڈمن پورٹل",
"Feedback & Complaints":"آراء و شکایات","Teaching Materials":"تدریسی مواد","Teacher Salaries":"اساتذہ کی تنخواہیں",
"Change password":"پاس ورڈ تبدیل کریں","Create account":"اکاؤنٹ بنائیں",
"Edit profile":"پروفائل میں ترمیم کریں","Full name":"پورا نام","Save profile":"پروفائل محفوظ کریں",
"Schedule class":"کلاس شیڈول کریں","Request class":"کلاس کی درخواست",
"Issue certificate":"سند جاری کریں","Assign homework":"ہوم ورک دیں",
"Refresh admissions":"داخلے ریفریش کریں","Open Classroom":"کلاس روم کھولیں",
"Start Registration":"رجسٹریشن شروع کریں","Get Free Trial":"مفت ٹرائل حاصل کریں",
"Teacher Registration":"اساتذہ کی رجسٹریشن","Join as a Teacher":"استاد کے طور پر شامل ہوں",
"★ Join as a Teacher":"★ استاد کے طور پر شامل ہوں",
"Explore":"مزید دیکھیں","Policies":"پالیسیاں","Follow Us":"ہمیں فالو کریں",
"Terms & Conditions":"شرائط و ضوابط","Privacy Policy":"پرائیویسی پالیسی","Fee & Refund Policy":"فیس و ریفنڈ پالیسی",
"Apply to Join as a Teacher":"استاد کے طور پر شامل ہونے کے لیے درخواست","Submit application":"درخواست جمع کروائیں","Already have a login?":"پہلے سے لاگ اِن موجود ہے؟",
"Login here":"یہاں لاگ اِن کریں","What they can teach (subjects)":"وہ کیا پڑھا سکتے ہیں (مضامین)",
"Assign courses":"کورسز تفویض کریں",
"Packages":"پیکجز",
  "Reviews":"آراء",
  "Website":"ویب سائٹ",
"Sign up":"سائن اپ","Forgot password":"پاس ورڈ بھول گئے","Mute Mic":"مائیک بند کریں","Stop Camera":"کیمرہ بند کریں",
"Share Screen":"اسکرین شیئر کریں","Prev":"پچھلی","Next":"اگلی","Check":"چیک کریں","Load":"لوڈ کریں",
"Free Trial":"مفت ٹرائل","No payment needed for trial. We call you to confirm timing.":"ٹرائل کے لیے ادائیگی نہیں۔ ہم وقت کی تصدیق کے لیے کال کریں گے۔",
"Parent / Student name":"والد / طالب علم کا نام","Preferred time":"پسندیدہ وقت","WhatsApp":"واٹس ایپ",
"Who is this registration for?":"یہ رجسٹریشن کس کے لیے ہے؟","Myself — I'm the student":"خود — میں طالب علم ہوں","My children — I'm the parent":"میرے بچے — میں والد/والدہ ہوں",
"Create my student account":"میرا طالب علم اکاؤنٹ بنائیں","Create family accounts":"فیملی اکاؤنٹس بنائیں","Continue to my portal":"میرے پورٹل پر جائیں",
"How many children?":"کتنے بچے؟","Child password (min 4 chars)":"بچے کا پاس ورڈ (کم از کم 4 حروف)",
"Adding to your parent account — your login stays the same.":"آپ کے والدین اکاؤنٹ میں شامل کیا جا رہا ہے — آپ کا لاگ اِن وہی رہے گا۔",
"Each child gets their own sub-account + Student ID, and logs in with Student ID + this password.":"ہر بچے کو اپنا ذیلی اکاؤنٹ اور طالب علم آئی ڈی ملے گی، اور وہ طالب علم آئی ڈی + اس پاس ورڈ سے لاگ اِن کرے گا۔",
"No waiting for approval — your login works instantly.":"منظوری کا انتظار نہیں — آپ کا لاگ اِن فوری کام کرے گا۔",
"My children & monthly course fees":"میرے بچے اور ماہانہ کورس فیس",
"Our teachers will appear here once assigned to courses.":"اساتذہ کورسز سے منسلک ہونے کے بعد یہاں نظر آئیں گے۔",
"Email or Student ID":"ای میل یا طالب علم آئی ڈی",
"Class type":"کلاس کی قسم","Student (individual class)":"طالب علم (انفرادی کلاس)",
"Teacher (empty = auto-reserve)":"استاد (خالی = خودکار)",
"Room ID (auto if empty — shared with class)":"روم آئی ڈی (خالی = خودکار — کلاس کے ساتھ مشترک)",
"Same Room ID joins teacher + all students.":"ایک ہی روم آئی ڈی استاد اور تمام طلبہ کو جوڑتی ہے۔",
"Book individual class":"انفرادی کلاس بک کریں","Schedule group class":"گروپ کلاس شیڈول کریں",
"Book seat":"سیٹ بک کریں","Leave group":"گروپ چھوڑیں","Join class":"کلاس میں شامل ہوں","Observe / Join":"مشاہدہ / شامل",
"Seat booked.":"سیٹ بک ہو گئی۔","Left the group.":"گروپ چھوڑ دیا۔",
"Pick date & time.":"تاریخ و وقت منتخب کریں۔","Select a student first.":"پہلے طالب علم منتخب کریں۔",
"Students book seats in the open groups below.":"طلبہ نیچے کھلے گروپوں میں سیٹیں بک کریں۔",
"Teacher reserved, class started automatically — join now.":"استاد مختص، کلاس خودکار شروع — ابھی شامل ہوں۔"
};
var UR_REV=null;
window.toggleLang=function(){ setLang(LANG==="en"?"ur":"en"); };
function langLabel(l){ return l==="ur"?"UR":"EN"; }
function setLang(l){
  LANG=l; try{localStorage.setItem("nq_lang",l);}catch(e){}
  try{document.documentElement.dir=(l==="ur"?"rtl":"ltr");}catch(e){}
  var b=$("langLabel"); if(b) b.textContent=langLabel(l); var lb=$("langBtn"); if(lb) lb.setAttribute("title",l==="ur"?"Language: Urdu":"Language: English");
  applyLang();
}
function applyLang(){
  if(!UR_REV){ UR_REV={}; for(var k in UR) UR_REV[UR[k]]=k; }
  var map=(LANG==="ur")?UR:UR_REV;
  var skip=function(el){
    if(!el||!el.closest) return true;
    if(el.closest("script")||el.closest("style")||el.closest("select")||el.closest("#chatBox")||el.closest(".quran-ar")||el.closest("#whiteboard")) return true;
    if(el.closest("#langBtn")||el.closest("#accountName")||el.closest("#acctDot")) return true;
    return false;
  };
  var walker=document.createTreeWalker(document.querySelector(".wrap")||document.body,NodeFilter.SHOW_TEXT);
  var nodes=[];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  ["topbar","trialWidget","home-footer"].forEach(function(cls){
    var root=document.querySelector("."+cls)||document.getElementById(cls);
    if(!root) return;
    var w2=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(w2.nextNode()) nodes.push(w2.currentNode);
  });
  for(var i=0;i<nodes.length;i++){
    var n=nodes[i]; if(skip(n.parentElement)) continue;
    var v=n.nodeValue; if(!v||!v.trim()) continue;
    var key=v.trim();
    if(map[key]&&n.nodeValue===v) n.nodeValue=v.replace(key,map[key]);
  }
}

/* ---------- notifications ----------
   Only important account, class, progress, payment and support events appear here.
   Dashboard action queues remain in their dedicated dashboard sections. */
var notifTimer=null, notifShowAll=false, notifAll=[];
var IMPORTANT_NOTIFICATION_KINDS=["approval","admission","lesson","progress","complaint","fee","lesson_paid","certificate"];
function nqAgo(ts){
  var sec=Math.max(0,Math.floor((Date.now()-(+ts||0))/1000));
  if(sec<60) return "now";
  if(sec<3600) return Math.floor(sec/60)+"m";
  if(sec<86400) return Math.floor(sec/3600)+"h";
  if(sec<172800) return "yesterday";
  return Math.floor(sec/86400)+"d";
}
window.toggleNotifShowAll=function(){
  notifShowAll=!notifShowAll;
  renderNotifList();
};
function renderNotifList(){
  var box=$("notifList"), more=$("notifMoreBtn"), count=$("notifPanelCount");
  if(!box) return;
  var all=(notifAll||[]).filter(function(n){return IMPORTANT_NOTIFICATION_KINDS.indexOf(String(n.kind||""))>=0;});
  var unread=all.filter(function(n){ return !n.read; });
  var src=notifShowAll?all:unread;
  var limit=notifShowAll?30:6;
  var shown=src.slice(0,limit);
  if(!shown.length){
    box.innerHTML="<div class='hn-empty muted'>"+(notifShowAll?"No important notifications yet.":"You're all caught up.")+"</div>";
  }else{
    box.innerHTML=shown.map(function(n){
      var kind=String(n.kind||"notice"), id=String(n.id||"").replace(/[^A-Za-z0-9_-]/g,"");
      return "<button type='button' class='hn-item"+(!n.read?" unread":"")+"' onclick=\"handleNotifClick('"+id+"')\" aria-label='Open "+esc(kind)+": "+esc(n.text||"")+"'>"+
        "<span class='hn-item-head'><span class='hn-kind'>"+esc(kind.replace(/_/g," "))+"</span><span class='hn-time'>"+nqAgo(n.ts)+"</span></span>"+
        "<span class='hn-text'>"+esc(n.text||"")+"</span>"+
      "</button>";
    }).join("")+((src.length>limit)?"<div class='hn-empty muted'>Showing "+limit+" of "+src.length+".</div>":"");
  }
  if(more){
    more.classList.toggle("hidden",!all.length);
    more.textContent=notifShowAll?"Show unread":"View all ("+all.length+")";
  }
  if(count) count.textContent=unread.length+" new";
}
window.markAllRead=async function(){
  if(!authToken) return;
  try{ await rpc("markNotifRead",authPayload({id:"all"})); notifShowAll=false; fetchNotifs(); }
  catch(e){ toast(friendlyErr(e)); }
};
window.fetchNotifs=fetchNotifs;
async function fetchNotifs(){
  var badge=$("bellBadge");
  if(!authToken){
    if(badge) badge.classList.add("hidden");
    notifAll=[]; renderNotifList();
    try{ setFaviconBadgeCount(0); }catch(e){}
    return;
  }
  try{
    var r=await rpc("listNotifications",authPayload({}));
    notifAll=r.notifications||[];
    // Teachers never see student-fee notices (including legacy records with amounts).
    var unread=+r.unread||0;
    if(currentUser&&currentUser.role==="teacher"){
      var feeKinds={fee:1,fee_wait:1,fee_voucher:1,lesson_paid:1,access_restored:1,access_terminated:1};
      notifAll=notifAll.filter(function(n){ return !feeKinds[String(n.kind||"")]; });
      unread=notifAll.filter(function(n){ return !n.read; }).length;
    }
    if(badge){
      if(unread>0){ badge.textContent=String(Math.min(99,unread)); badge.classList.remove("hidden"); }
      else badge.classList.add("hidden");
    }
    try{ setFaviconBadgeCount(unread); }catch(e){}
    renderNotifList();
  }catch(e){}
}
window.markOneRead=async function(id){
  try{ await rpc("markNotifRead",authPayload({id:id})); fetchNotifs(); }catch(e){}
};
window.handleNotifClick=function(id){
  var item=(notifAll||[]).find(function(n){return String(n.id)===String(id);});
  if(!item)return;
  var kind=String(item.kind||""), role=currentUser&&currentUser.role, dest={};
  if(kind==="approval"||kind==="admission") dest={view:role==="admin"?"admin":role==="teacher"?"teacher":role==="student"?"student":"parent",tab:"home"};
  else if(kind==="lesson") dest={view:role==="admin"?"admin":role==="teacher"?"teacher":role==="student"?"student":"parent",tab:"classes"};
  else if(kind==="progress") dest={view:role==="parent"?"parent":role==="student"?"student":role==="teacher"?"teacher":"admin",tab:role==="parent"?"children":role==="student"?"home":role==="teacher"?"students":"students"};
  else if(kind==="fee"||kind==="lesson_paid"){
    // Teachers never see student fee amounts; a paid notice only confirms access is active.
    if(role==="teacher") dest={view:"teacher",tab:"home"};
    else dest={view:role==="admin"?"admin":role==="student"?"student":"parent",tab:role==="admin"?"finance":"fees"};
  }
  else if(kind==="complaint") dest={view:role==="admin"?"admin":role==="teacher"?"teacher":role==="student"?"student":"parent",tab:"feedback"};
  else if(kind==="certificate") dest={view:role==="admin"?"admin":role==="student"?"student":"parent",tab:role==="admin"?"certificates":"certs"};
  closeTopMenus();
  if(dest.view){
    showView(dest.view);
    if(role==="admin") switchAdminTab(dest.tab);
    else if(role==="teacher") switchTeacherTab(dest.tab);
    else if(role==="student") switchStudentTab(dest.tab);
    else if(role==="parent") switchParentTab(dest.tab);
  }
  markOneRead(id);
};
/* Background refresh must never overwrite work in progress. */
function nqFormState(el){
  var out={}, controls=el.querySelectorAll("input,select,textarea"), i, c, k;
  for(i=0;i<controls.length;i++){
    c=controls[i];
    k=c.getAttribute("data-nq-key")||c.id||c.name||c.getAttribute("data-urole")||("nq-"+i);
    out[k]=(c.type==="checkbox"||c.type==="radio")?!!c.checked:c.value;
  }
  return out;
}
function nqSnapshot(ids){
  (ids||[]).forEach(function(id){
    var el=$(id); if(el) el.setAttribute("data-nq-snapshot",JSON.stringify(nqFormState(el)));
  });
}
function nqIsDirty(id){
  var el=$(id); if(!el) return false;
  var ae=document.activeElement;
  if(ae&&el.contains&&el.contains(ae)&&ae.matches&&ae.matches("input,select,textarea")) return true;
  var snap=el.getAttribute("data-nq-snapshot");
  if(snap===null){ el.setAttribute("data-nq-snapshot",JSON.stringify(nqFormState(el))); return false; }
  return snap!==JSON.stringify(nqFormState(el));
}
function nqRefreshBlocked(ids){
  for(var i=0;i<(ids||[]).length;i++){ if(nqIsDirty(ids[i])) return true; }
  return false;
}
window.nqClearRefreshGuard=function(ids){ nqSnapshot(ids); };
/* Keep background database traffic low: only badge/status checks run on a
   timer, and only while the tab is visible. Schedules and portal cards refresh
   when the user opens/updates them. */
function startNotifPoll(){
  if(notifTimer) return;
  notifTimer=setInterval(function(){ if(authToken&&!document.hidden){ fetchNotifs(); refreshHeaderClassroomStatus(); if(currentUser) refreshThreads(true); } },60000);
  setInterval(function(){ if(!document.hidden) updateStartClassButtons(); },30000);
  refreshHeaderClassroomStatus();
}
window.closeClassroomModal=function(){
  try{if(currentRoom) leaveClass();}catch(e){}
  try{history.replaceState(null,"","/");}catch(e){}
  document.body.classList.remove("classroom-modal-open");
  goPortal();
};
window.openClassroomHeader=function(){
  if(!currentUser){showView("account");return;}
  closeTopMenus();
  var role=liveClassRoleForUser();
  if(!role){toast("This account cannot open the classroom.");return;}
  try{history.pushState(null,"","/classroom");}catch(e){}
  showView("classroom");
};
window.refreshHeaderClassroomStatus=async function(){
  var btn=$("openClassroomHeaderBtn");
  if(!btn||!currentUser||!authToken)return;
  try{
    var r=await rpc("listLiveRooms",authPayload({}));
    var rooms=r.rooms||[];
    var live=rooms.some(function(x){return x.status==="live";});
    var ready=!live&&rooms.some(function(x){return x.status==="scheduled";});
    var state=live?"live":(ready?"ready":"none");
    var label=live?"Class is live — open classroom":(ready?"Class starting soon — get ready":"No class right now");
    btn.setAttribute("data-status",state);
    btn.setAttribute("aria-label","Open classroom: "+label);
    btn.title=label;
  }catch(e){
    btn.setAttribute("data-status","none");
    btn.title="Classroom status unavailable";
  }
};

/* ---------- schedule ---------- */
var teacherOptionsPromise=null;
function fetchTeacherNames(){
  if(!teacherOptionsPromise){
    teacherOptionsPromise=(async function(){
      try{
        var r=await rpc("listTeachers",{});
        return (r.teachers||[]).filter(function(t){ return t.active!==false&&!!t.ownerUid; })
          .map(function(t){ return t.name; }).filter(Boolean);
      }catch(e){ return []; }
    })();
  }
  return teacherOptionsPromise;
}
async function fillTeacherOptions(extra){
  var names=(await fetchTeacherNames()).slice();
  (extra||[]).forEach(function(n){ if(n&&names.indexOf(n)<0) names.push(n); });
  var placeholders={nsTeacher:"— not assigned —",scTeacher:"— assigned teacher / auto —",scTeacherG:"— auto-reserve by course —"};
  Object.keys(placeholders).forEach(function(id){
    var sel=$(id); if(!sel) return;
    var keep=sel.value; sel.innerHTML="";
    var o0=document.createElement("option"); o0.value=""; o0.textContent=placeholders[id]; sel.appendChild(o0);
    names.forEach(function(n){ var o=document.createElement("option"); o.value=n; o.textContent=n; sel.appendChild(o); });
    sel.value=keep||"";
  });
}
/* ---------- availability → teacher interest → private assignment ---------- */
function avNum(id){ var s=String(id||""); var p=s.split("-"); return p[p.length-1]; }
function avSelectedPackage(){
  var sel=$("avPackage"), id=sel?sel.value:"";
  if(!id) return null;
  for(var i=0;i<PACKAGES.length;i++){
    var p=PACKAGES[i];
    if(p.id===id||p.slug===id||String(p.name||"").toLowerCase()===String(id||"").toLowerCase()) return p;
  }
  return null;
}
function avWeekdayLabel(d){ var names=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]; var n=parseInt(d,10); return isNaN(n)||n<0||n>6?"":names[n]; }
function avFinalized(x){
  var lessonStatus=String((x&&x.lessonStatus)||"").toLowerCase();
  return !!(x && x.lessonId && x.assignedTeacher && x.status!=="cancelled" &&
    ["cancelled","canceled","ended"].indexOf(lessonStatus)<0);
}
function avClosed(x){
  if(!x) return true;
  var status=String(x.status||"").toLowerCase();
  var lessonStatus=String(x.lessonStatus||"").toLowerCase();
  return status==="cancelled"||status==="canceled"||status==="expired"||
    !!x.terminated||["cancelled","canceled","ended"].indexOf(lessonStatus)>-1||
    avFinalized(x);
}
function avCustomPrice(x){
  var snap=x&&x.packageSnapshot;
  return +((snap&&snap.price)||((+x.durationMin>=60)?80:50));
}
function avPriceSuffix(x){
  // Teachers must not see what a student paid or owes, including package snapshots.
  if(currentUser&&currentUser.role==="teacher") return "";
  return x&&x.packageMode==="custom"?(" • $"+avCustomPrice(x)):"";
}
function avClassTable(x, opts){
  opts=opts||{};
  var slots=(x.slots||[]).slice().sort(function(a,b){ return (+a.rank||0)-(+b.rank||0); });
  if(avFinalized(x) && (x.timetable||[]).length) slots=x.timetable.slice();
  if(!slots.length) return "<div class='muted' style='font-size:12px'>No timetable slots yet.</div>";
  var teacher=x.assignedTeacher || (opts.showTeacher===false?"":"TBD");
  var student=x.studentName ? (x.studentName + (x.studentId?" ("+x.studentId+")":"")) : (x.studentId||"—");
  var rows=slots.map(function(s){
    var day=s.weekdayLabel || avWeekdayLabel(s.weekday) || (s.startTs?["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(+s.startTs).getDay()]:"—");
    var time=s.startTime || (s.startTs?new Date(+s.startTs).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):"—");
    return "<tr><td>"+esc(day)+"</td><td>"+esc(time)+"</td><td>"+esc(String(s.durationMin||x.durationMin||30))+" min</td><td>"+esc(s.teacher||teacher||"TBD")+"</td><td>"+esc(student)+"</td></tr>";
  }).join("");
  return "<div class='table-scroll' style='margin-top:8px'><table class='table'><thead><tr><th>Day</th><th>Time</th><th>Duration</th><th>Teacher</th><th>Students</th></tr></thead><tbody>"+rows+"</tbody></table></div>";
}
/* Timetable lock: each course has its own 30-day (or package) lock window. */
function avRegCourse(r){
  return (r && (r.course || (r.packageSnapshot && r.packageSnapshot.courseName))) || "";
}
function avLockInfo(regs, course, studentId){
  var now=Date.now(), wanted=String(course||"").trim().toLowerCase(), sid=String(studentId||"").trim(), best=null;
  (regs||[]).forEach(function(r){
    // A timetable lock belongs to one child, not every sibling enrolled
    // in the same course under the family account.
    if(sid && String(r&&r.id||"").trim()!==sid) return;
    var name=avRegCourse(r);
    if(wanted && String(name||"").trim().toLowerCase()!==wanted) return;
    var until=Number(r&&r.lockUntilTs||0);
    if(until>now && (!best || until>best.until)){
      best={until:until, days:Number(r.lockDays||30)||30, reg:r, course:name};
    }
  });
  return best;
}
function avWhenLabel(ts){
  if(!ts) return "—";
  try{ return new Date(+ts).toLocaleString([], {year:"numeric",month:"short",day:"2-digit",hour:"2-digit",minute:"2-digit"}); }
  catch(e){ return String(ts); }
}
function avUpcomingTableHtml(lessons){
  if(!lessons || !lessons.length){
    return "<div class='muted' style='font-size:12px'>No classes are scheduled in this window yet.</div>";
  }
  var rows=lessons.map(function(L){
    var names=((L.students||[]).map(function(s){ return s.name||s.studentId||""; }).filter(Boolean)).join(", ")||L.studentId||"—";
    return "<tr><td>"+esc(avWhenLabel(L.startTs))+"</td><td>"+esc(L.course||"—")+"</td><td>"+esc(String(+L.durMin||30))+" min</td><td>"+esc(L.teacher||"TBD")+"</td><td>"+esc(names)+"</td></tr>";
  }).join("");
  return "<div class='table-scroll'><table class='table'><thead><tr><th>When</th><th>Course</th><th>Duration</th><th>Teacher</th><th>Students</th></tr></thead><tbody>"+rows+"</tbody></table></div>";
}
function renderAvUpcoming(lock){
  var banner=$("avLockBanner");
  if(!banner) return;
  if(!lock){ banner.classList.add("hidden"); return; }
  var isStaff=currentUser&&(currentUser.role==="teacher"||currentUser.role==="admin");
  var course=(lock.reg&&lock.reg.course)||lock.course||"your course";
  banner.innerHTML=isStaff
    ? "Timetable for <b>"+esc((lock.reg&&lock.reg.studentName)||(lock.reg&&lock.reg.studentId)||"this student")+"</b> in <b>"+esc(course)+"</b> is locked until <b>"+esc(avWhenLabel(lock.until))+"</b> ("+esc(String(lock.days))+" days). Teach the published slots; times cannot be changed until the lock ends."
    : "Your <b>"+esc(course)+"</b> timetable is locked until <b>"+esc(avWhenLabel(lock.until))+"</b> ("+esc(String(lock.days))+" days). Times cannot be changed during this period. After it ends you may continue with the same slots or choose new ones.";
  banner.classList.remove("hidden");
}
async function renderRequestUpcoming(items){
  var boxes=document.querySelectorAll(".av-request-upcoming");
  if(!boxes.length) return;
  var now=Date.now(), until=now+30*86400000;
  var lessons=[];
  try{
    var r=await rpc("listLessons",authPayload({from:now-3600000,to:until}));
    lessons=(r.lessons||[]).filter(function(L){ return Number(L.startTs||0)<=until && !lessonCancelled(L); });
  }catch(e){}
  boxes.forEach(function(box){
    var course=String(box.getAttribute("data-course")||"").trim().toLowerCase();
    var sid=String(box.getAttribute("data-student")||"");
    var mine=lessons.filter(function(L){
      if(course && String(L.course||"").trim().toLowerCase()!==course) return false;
      if(sid && L.studentId!==sid && !(L.students||[]).some(function(s){ return s.studentId===sid; })) return false;
      return Number(L.startTs||0)>=now-3600000;
    }).sort(function(a,b){ return Number(a.startTs||0)-Number(b.startTs||0); });
    box.innerHTML="<div class='muted' style='font-size:12px;margin-bottom:4px'>Upcoming classes for this course</div>"+avUpcomingTableHtml(mine);
  });
}
window.avPrefUI=function(){};
window.avModeUI=function(){
  // All packages and the custom option are always visible; only the custom
  // day/time fields expand after a duration is selected.
  avCustomDurationUI();
};
window.avPackageUI=function(){
  syncAvPackageList();
  avModeUI();
};
window.avCourseUI=function(){
  var courseSel=$("avCourse"), course=courseSel?courseSel.value:"";
  var label=$("avCourseLabelText");
  if(label){
    var opt=courseSel&&courseSel.options[courseSel.selectedIndex];
    label.textContent=(opt&&opt.textContent)||course||"—";
  }
  fillPackageSelect($("avPackage"), true, course);
  renderAvPackageList(course);
  avPackageUI();
};
window.avCourseChanged=async function(){
  avCourseUI();
  await loadAvailability();
};
function avCourseNames(regs){
  var names=[], seen={};
  (regs||[]).forEach(function(r){
    var n=r.course || (r.packageSnapshot && r.packageSnapshot.courseName) || "";
    if(n && !seen[n]){ seen[n]=1; names.push(n); }
  });
  if(!names.length) activeCourses().forEach(function(c){ names.push(c.name); });
  return names;
}
function avRegForCourse(regs, course){
  var wanted=String(course||"").trim().toLowerCase();
  for(var i=0;i<(regs||[]).length;i++){
    var r=regs[i], snap=r.packageSnapshot||{};
    var n=String(r.course||snap.courseName||"").trim().toLowerCase();
    if(n && n===wanted) return r;
  }
  return null;
}
function fillAvForms(regs){
  var sel=$("avStudent"); if(!sel) return;
  var isStudent=currentUser&&currentUser.role==="student";
  var wrap=$("avStudentWrap"); if(wrap) wrap.classList.toggle("hidden",isStudent);
  var hint=$("avCourseHint"); if(hint) hint.classList.toggle("hidden",!isStudent);
  var row=null, keep=(currentUser&&currentUser.role==="parent"&&window.parentAvailabilityStudentId)||sel.value;
  if(currentUser&&currentUser.role==="parent"&&window.parentAvailabilityStudentId) window.parentAvailabilityStudentId="";
  if(isStudent){
    // Students are authenticated users: no student picker, just their course.
    sel.innerHTML="<option value=''>— my admission —</option>";
    (regs||[]).forEach(function(r){
      var o=document.createElement("option"); o.value=r.id;
      o.textContent=r.studentName+" ("+r.id+")"; sel.appendChild(o);
    });
  } else {
    sel.innerHTML="<option value=''>— select student —</option>";
    (regs||[]).forEach(function(r){
      var o=document.createElement("option"); o.value=r.id;
      o.textContent=r.studentName+" ("+r.id+")"; sel.appendChild(o);
    });
    sel.value=keep||((regs&&regs.length)?regs[0].id:"");
    for(var i=0;i<(regs||[]).length;i++){ if(regs[i].id===sel.value){ row=regs[i]; break; } }
  }
  var cs=$("avCourse");
  if(cs){
    var keepC=cs.value;
    var names=isStudent?avCourseNames(regs):activeCourses().map(function(c){ return c.name; });
    cs.innerHTML="";
    names.forEach(function(n){ var o=document.createElement("option"); o.value=n; o.textContent=n; cs.appendChild(o); });
    if(isStudent){
      if(keepC && names.indexOf(keepC)>=0) cs.value=keepC;
      else if(names.length) cs.value=names[0];
      row=avRegForCourse(regs, cs.value);
      if(row) sel.value=row.id;
    } else {
      if(row&&row.course) cs.value=row.course; else if(keepC) cs.value=keepC;
    }
  }
  fillPackageSelect($("avPackage"), true, cs?cs.value:"");
  if(row&&row.package&&$("avPackage")) $("avPackage").value=row.package;
  if(isStudent){
    if($("avPref")) $("avPref").value="any";
    if($("avNamed")) $("avNamed").value="";
  }
  renderAvPackageList(cs?cs.value:"");
  avPackageUI();
  try{ avCustomDaysUI(); }catch(e){}
}function avSlotRow(x,s){
  var editable=x.canEditSchedule!==false&&!x.terminated;
  var can=editable&&x.status==="open"&&s.teacherAvailable;
  var timeLabel=s.recurring ? ((s.weekdayLabel||"")+" "+(s.startTime||"")).trim() : new Date(+s.startTs).toLocaleString();
  var lbl=s.label || ("timeslot"+String(s.rank||""));
  return "<div style='margin:4px 0'>• "+esc(lbl)+" — "+esc(timeLabel)+" ("+(+s.durationMin||30)+" min) "+
    (can?"<span class='pill paid'>teacher available</span> <button class='btn green small' onclick=\"confirmAvailabilitySlot('"+esc(x.id)+"','"+esc(s.id)+"')\">Confirm this time</button>":"<span class='muted'>waiting for teacher interest</span>")+
    "</div>";
}
function avFamilyCard(x){
  var cancelled=x.status==="cancelled";
  var finalized=avFinalized(x);
  var status=x.status==="scheduled"?"paid":(x.status==="awaiting_student_slot"||x.status==="awaiting_student_approval"?"pending":"pending");
  var editable=x.canEditSchedule!==false&&!x.terminated;
  var teacher=x.assignedTeacher?("<br><b>Teacher:</b> "+esc(x.assignedTeacher)):(x.status==="scheduled"?"":"<br><span class='muted'>Teacher is assigned privately by admin.</span>");
  var slots=(x.slots||[]);
  var slotHtml="";
  if(cancelled){
    slotHtml="<div class='muted' style='font-size:12px;margin-bottom:4px'>This request was cancelled. Temporary scheduling timeslots have been removed.</div>";
  } else if(finalized||!editable){
    // Once a teacher and class exist, only the published timetable remains.
    slotHtml="<div class='muted' style='font-size:12px;margin-bottom:4px'>The timetable is fixed. Upcoming classes are shown below.</div>"+
      "<div class='av-request-upcoming' data-course=\""+esc(x.course||"")+"\" data-student=\""+esc(x.studentId||"")+"\"><span class='spin'></span> Loading timetable...</div>";
  } else if(x.status==="awaiting_student_slot"){
    var mySlots=slots.filter(function(s){ return !!s.forAssignedTeacher; });
    if(!mySlots.length) mySlots=slots.filter(function(s){ return (s.interests||[]).some(function(i){ return i.teacherUid===x.assignedTeacherUid || i.teacher===x.assignedTeacher; }); });
    slotHtml="<div class='muted' style='font-size:12px;margin-bottom:4px'>Admin selected a teacher with multiple available slots. Please choose one slot to generate your fee voucher.</div>"+
      mySlots.map(function(s){
        var timeLabel=s.recurring ? ((s.weekdayLabel||"")+" "+(s.startTime||"")).trim() : new Date(+s.startTs).toLocaleString();
        var lbl=s.label || ("timeslot"+String(s.rank||""));
        return "<div style='margin:4px 0'>• "+esc(lbl)+" — "+esc(timeLabel)+" ("+(+s.durationMin||30)+" min) "+
          "<button class='btn green small' onclick=\"confirmAvailabilitySlot('"+esc(x.id)+"','"+esc(s.id)+"')\">Choose this slot</button></div>";
      }).join("");
  } else if(x.status==="awaiting_student_approval"){
    slotHtml="<div class='muted' style='font-size:12px;margin-bottom:4px'>Admin proposed a teacher. Please approve or reject.</div>"+
      "<div style='margin:4px 0'><button class='btn green small' onclick=\"confirmAvailabilityTeacher('"+esc(x.id)+"',true)\">Approve teacher</button> "+
      "<button class='btn line small' onclick=\"confirmAvailabilityTeacher('"+esc(x.id)+"',false)\">Reject teacher</button></div>";
  } else {
    slotHtml=slots.length ? slots.map(function(s){return avSlotRow(x,s);}).join("") : "<div class='muted' style='font-size:12px'>Custom availability submitted. Admin is reviewing teacher availability.</div>";
  }
  var showTable=(editable||finalized)&&!cancelled;
  var canCancelRequest=editable&&!cancelled&&!finalized&&
    (x.status==="open"||x.status==="ready"||x.status==="awaiting_student_slot"||x.status==="awaiting_student_approval");
  return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
    "<b>"+esc(x.course)+"</b> <span class='pill "+status+"'>"+esc(String(x.status||"").replace(/_/g," ").toUpperCase())+"</span> <span class='muted'>"+esc(x.studentId)+" • "+(+x.durationMin||30)+" min"+avPriceSuffix(x)+"</span>"+teacher+
    (x.note?"<br><span class='muted'>Note: "+esc(x.note)+"</span>":"")+
    (showTable?avClassTable(x,{})+"<div style='margin-top:6px'>"+slotHtml+"</div>":"<div style='margin-top:6px'>"+slotHtml+"</div>")+
    (finalized?"<span class='muted'>Class: "+esc(x.lessonId)+" — see Upcoming in Classes.</span>":"")+
    (canCancelRequest?"<button class='btn line small' onclick=\"cancelAvailabilityRequest('"+esc(x.id)+"')\">Cancel request</button>":"")+
    "</div>";
}
function avTeacherCard(x){
  if(x.status==="cancelled"){
    return "<div style='border:1px solid var(--line);border-radius:12px;padding:12px;margin:8px 0;font-size:13px;background:#fff'>"+
      "<div style='display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap'><b>"+esc(x.studentName)+"</b><span class='pill pending'>CANCELLED</span></div>"+
      "<div class='muted' style='margin-top:4px'>"+esc(x.studentId)+" • "+esc(x.course)+" — availability cancelled; no action needed.</div></div>";
  }
  if(avFinalized(x)){
    return "<div style='border:1px solid #dbe7d8;border-radius:12px;padding:12px;margin:8px 0;font-size:13px;background:#fbfefb'>"+
      "<div style='display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap'><b>"+esc(x.studentName)+"</b><span class='pill paid'>SCHEDULED</span></div>"+
      "<div class='muted' style='margin-top:2px'>"+esc(x.studentId)+" • "+esc(x.course)+" • "+(+x.durationMin||30)+" min</div>"+
      (x.note?"<div class='muted' style='margin-top:4px'>Note: "+esc(x.note)+"</div>":"")+
      avClassTable(x,{})+
      "<div class='muted' style='margin-top:8px'>Class assigned to you. Temporary availability timeslots have been removed; teach the published timetable.</div></div>";
  }
  var slotsArr=x.slots||[];
  var slots=slotsArr.map(function(s){
    var checked=s.myInterest?" checked":"";
    var timeLabel=s.recurring ? ((s.weekdayLabel||"")+" "+(s.startTime||"")).trim() : new Date(+s.startTs).toLocaleString();
    var lbl=s.label || ("timeslot"+String(s.rank||""));
    return "<label style='display:flex;gap:8px;align-items:flex-start;margin:6px 0;padding:8px;border:1px solid var(--line);border-radius:8px;cursor:pointer;background:"+(s.myInterest?"#f0fdf4":"#fff")+"'>"+
      "<input type='checkbox' class='av-ti-"+esc(avNum(x.id))+"' value='"+esc(s.id)+"'"+checked+" style='width:18px;height:18px;margin-top:2px;flex:0 0 18px'>"+
      "<span><b>"+esc(lbl)+"</b><br><span class='muted'>"+esc(timeLabel)+" ("+(+s.durationMin||30)+" min)</span></span></label>";
  }).join("");
  if(!slots) slots="<div class='muted'>No concrete slots available yet.</div>";
  var selectedCount=slotsArr.filter(function(s){return !!s.myInterest;}).length;
  return "<div style='border:1px solid #dbe7d8;border-radius:12px;padding:12px;margin:8px 0;font-size:13px;background:#fbfefb'>"+
    "<div style='display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap'><b>"+esc(x.studentName)+"</b><span class='pill "+(selectedCount?"paid":"pending")+"'>"+(selectedCount?selectedCount+" slot(s) selected":"Action needed")+"</span></div>"+
    "<div class='muted' style='margin-top:2px'>"+esc(x.studentId)+" • "+esc(x.course)+" • "+(+x.durationMin||30)+" min"+avPriceSuffix(x)+"</div>"+
    (x.note?"<div class='muted' style='margin-top:4px'>Note: "+esc(x.note)+"</div>":"")+
    avClassTable(x,{})+
    "<div style='margin-top:8px;padding:10px;border-radius:10px;background:#fff;border:1px solid var(--line)'><b>Student availability - select timeslot(s) you can teach</b><div class='muted' style='font-size:12px;margin-top:2px'>Check one or more timeslots, then save. Admin will see your selected slots.</div><div style='margin-top:6px'>"+slots+"</div></div>"+
    "<div style='margin-top:8px'><button class='btn green small' onclick=\"saveAvailabilityInterest('"+esc(x.id)+"')\">Save selected timeslot(s)</button></div></div>";
}
function avTeacherOptionsHtml(slot, allNames){
  var interested=((slot&&slot.interests)||[]).map(function(i){ return i.teacher; }).filter(Boolean);
  var seen={};
  var html="<option value=''>— least busy / auto —</option>";
  if(interested.length){
    html+="<optgroup label='Interested teachers'>";
    interested.forEach(function(n){ if(seen[n]) return; seen[n]=1; html+="<option value='"+esc(n)+"'>"+esc(n)+"</option>"; });
    html+="</optgroup>";
    html+="<optgroup label='Other published teachers (override)'>";
    (allNames||[]).forEach(function(n){ if(seen[n]) return; seen[n]=1; html+="<option value='"+esc(n)+"'>"+esc(n)+"</option>"; });
    html+="</optgroup>";
  } else {
    (allNames||[]).forEach(function(n){ if(seen[n]) return; seen[n]=1; html+="<option value='"+esc(n)+"'>"+esc(n)+"</option>"; });
  }
  return html;
}
window.avSlotTeacherUI=function(reqId, slotSelId, teacherSelId){
  var slotSel=$(slotSelId), teacherSel=$(teacherSelId);
  if(!slotSel||!teacherSel) return;
  var map={};
  try{ map=JSON.parse(slotSel.getAttribute("data-interest-map")||"{}"); }catch(e){}
  var all=[];
  try{ all=JSON.parse(slotSel.getAttribute("data-all-teachers")||"[]"); }catch(e){}
  var sid=slotSel.value;
  var slot=map[sid]||{interests:[]};
  teacherSel.innerHTML=avTeacherOptionsHtml(slot, all);
};
function avTeacherPickOptionsHtml(x){
  var opts=x.teacherOptions||[];
  if(!opts.length) return "<option value=''>— no published teachers —</option>";
  var html="<option value=''>— select teacher —</option>";
  opts.forEach(function(t){
    html+="<option value='"+esc(t.id||t.name)+"'>"+esc(t.label||t.name)+"</option>";
  });
  return html;
}
function avAdminCard(x){
  var cr=avNum(x.id);
  var cancelled=x.status==="cancelled";
  var finalized=avFinalized(x);
  var head="<b>"+esc(x.studentName)+"</b> <span class='muted'>"+esc(x.studentId)+" • "+esc(x.course)+" • "+(+x.durationMin||30)+" min • "+esc(String(x.status||"").replace(/_/g," "))+avPriceSuffix(x)+"</span>"+
    (x.note?"<br><span class='muted'>Note: "+esc(x.note)+"</span>":"");
  if(cancelled){
    return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+head+
      "<div class='muted' style='margin-top:6px'>This class was cancelled. Temporary scheduling timeslots have been removed.</div></div>";
  }
  if(finalized){
    return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+head+
      avClassTable(x,{})+
      "<div class='muted' style='margin-top:6px'>Class "+esc(x.lessonId)+" is scheduled with "+esc(x.assignedTeacher)+". Temporary scheduling timeslots have been removed.</div>"+
      "<div style='margin-top:6px'><button class='btn line small' onclick=\"cancelLessonUI('"+esc(x.lessonId)+"')\">Cancel class</button></div></div>";
  }
  var slotSelId="avSlot_"+cr, teacherSelId="avTeacher_"+cr;
  var slots=(x.slots||[]).map(function(s){
    var interested=(s.interests||[]).map(function(i){return esc(i.teacher);}).join(", ");
    var timeLabel=s.recurring ? ((s.weekdayLabel||"")+" "+(s.startTime||"")).trim() : new Date(+s.startTs).toLocaleString();
    var lbl=s.label || ("timeslot"+String(s.rank||""));
    return "<div style='margin:4px 0'>• <b>"+esc(lbl)+"</b> "+esc(timeLabel)+" ("+(+s.durationMin||30)+" min) "+
      (interested?"<span class='pill paid'>Interested: "+interested+"</span>":"<span class='muted'>no interest yet</span>")+"</div>";
  }).join("");
  var slotOpts=(x.slots||[]).map(function(s){
    var sel=String(s.id)===String(x.selectedSlotId||"")?" selected":"";
    var timeLabel=s.recurring ? ((s.weekdayLabel||"")+" "+(s.startTime||"")).trim() : new Date(+s.startTs).toLocaleString();
    var lbl=s.label || ("timeslot"+String(s.rank||""));
    return "<option value='"+esc(s.id)+"'"+sel+">"+esc(lbl)+" - "+esc(timeLabel)+"</option>";
  }).join("");
  var teacherOpts=avTeacherPickOptionsHtml(x);
  var actionLabel=(x.status==="awaiting_student_slot"||x.status==="awaiting_student_approval")?"Reassign teacher":"Assign teacher";
  return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+head+
    avClassTable(x,{})+
    "<div style='margin-top:6px'>"+slots+(slots?"":"<span class='muted'>No concrete time slots yet.</span>")+"</div>"+
    "<div class='row2' style='margin-top:6px'><div><label class='f'>Slot (optional direct assign)</label><select id='"+slotSelId+"'><option value=''>— auto by teacher choice —</option>"+slotOpts+"</select></div><div><label class='f'>Teacher</label><select id='"+teacherSelId+"'>"+teacherOpts+"</select><div class='muted' style='font-size:11px;margin-top:4px'>Any published teacher can be selected.</div></div></div>"+
    "<div style='margin-top:6px'><button class='btn green small' onclick=\"assignAvailabilityRequest('"+esc(x.id)+"','"+teacherSelId+"','"+slotSelId+"')\">"+actionLabel+"</button> <button class='btn line small' onclick=\"cancelAvailabilityRequest('"+esc(x.id)+"')\">Cancel request</button></div>"+
    "</div>";
}
window.loadAvailability=async function(opts){
  opts=opts||{};
  if(!currentUser) return;
  var box=$("avFamilyList"); if(!box) return;
  var fam=$("avFamily"), famTop=$("avFamilyTop"), teach=$("avTeacher"), admin=$("avAdmin");
  var staff=currentUser.role==="admin"||currentUser.role==="teacher";
  var guards=staff?(currentUser.role==="teacher"?["teacherPanel","avFamilyList"]:["adminUsers","avFamilyList"]):["avFamily","avFamilyList"];
  if(opts.background&&nqRefreshBlocked(guards)) return;
  box.innerHTML="<span class='spin'></span> Loading availability...";
  try{
    var regs=[];
    if(currentUser.role!=="teacher") regs=await myRegList();
    if(!staff&&!(opts.background&&nqRefreshBlocked(guards))) fillAvForms(regs);
    // Only the selected course is locked. Other enrolled courses stay editable.
    var course=($("avCourse")||{}).value||"";
    var selectedStudent=($("avStudent")||{}).value||"";
    var lock=staff?null:avLockInfo(regs, course, selectedStudent);
    if(fam) fam.classList.toggle("hidden",staff||!!lock);
    if(famTop) famTop.classList.toggle("hidden",staff);
    if(teach) teach.classList.toggle("hidden",currentUser.role!=="teacher");
    if(admin) admin.classList.toggle("hidden",currentUser.role!=="admin");
    var r=await rpc("listClassRequests",authPayload({}));
    var items=r.requests||[];
    var html;
    // Availability is for actionable requests only. Cancelled, ended and
    // already-assigned classes live in Classes/notifications, not here.
    var open=items.filter(function(x){ return !avClosed(x); });
    if(currentUser.role==="teacher"){
      html=open.length?open.map(avTeacherCard).join(""):"<span class='muted'>No pending availability requests. Scheduled classes are in Classes.</span>";
    } else if(currentUser.role==="admin"){
      html=open.length?open.map(function(x){return avAdminCard(x);}).join(""):"<span class='muted'>No pending availability requests. Scheduled classes are in Classes.</span>";
    } else {
      html=open.length?open.map(avFamilyCard).join(""):"<span class='muted'>No pending availability requests. Scheduled classes are in Classes.</span>";
    }
    box.innerHTML=html;
    await renderAvUpcoming(lock);
    await renderRequestUpcoming(items);
    nqSnapshot(guards);
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.submitPackageRequest=async function(){
  var m=$("avMsg"); if(!m) return;
  var isStudent=currentUser&&currentUser.role==="student";
  var pkg=($("avPackage")||{}).value||"";
  if(!pkg){ m.textContent="Select a package first."; return; }
  m.textContent="Submitting package...";
  try{
    var r=await rpc("createClassRequest",authPayload({
      studentId:isStudent?undefined:(($("avStudent")||{}).value||undefined),
      course:($("avCourse")||{}).value||undefined,
      package:pkg,
      preference:"any",
      preferredTeacher:"",
      note:($("avNote")||{}).value.trim(),
      slots:[]
    }));
    var inv=r&&r.invoice;
    m.textContent=inv ? ("✓ Package selected. Fee voucher "+(inv.ref||inv.id||"")+" generated. Pay fee to start class.") : "✓ Package request submitted.";
    toast(inv?"Package selected — fee voucher generated.":"Package request submitted.");
    loadAvailability(); loadFees(); loadStudentSelf();
  }catch(e){ m.textContent=friendlyErr(e); }
};
function avCustomDurationValue(){
  var el=document.querySelector('input[name="avCustomDuration"]:checked');
  return el?parseInt(el.value,10):0;
}
window.avCustomDaysUI=function(){
  var n=document.querySelectorAll("#avCustomDays input[type='checkbox']:checked").length;
  var el=$("avCustomDayCount"); if(el) el.textContent=n+" day"+(n===1?"":"s")+" / week selected";
};
window.avCustomDurationUI=function(){
  avCustomDaysUI();
  var dur=avCustomDurationValue(), fields=$("avCustomFields"), btn=$("avSubmitBtn");
  if(fields) fields.classList.toggle("hidden",!dur);
  if(btn){
    btn.disabled=!dur;
    btn.textContent=dur?("Send custom availability ("+(dur>=60?80:50)+"$)"):"Select a custom duration";
  }
};
window.submitAvailabilityRequest=async function(){
  var m=$("avMsg"); if(!m) return;
  var isStudent=currentUser&&currentUser.role==="student";
  var dur=avCustomDurationValue();
  if(!dur){ m.textContent="Select a 30 or 60 minute custom package first."; return; }
  var days=[];
  document.querySelectorAll("#avCustomDays input[type='checkbox']:checked").forEach(function(n){ days.push(parseInt(n.value,10)); });
  var times=[];
  [1,2,3].forEach(function(i){ var t=(($("avCustomTime"+i)||{}).value||"").trim(); if(t) times.push(t); });
  dur=clampMinutes(dur,30);
  if(!days.length){ m.textContent="Select at least one day of the week."; return; }
  if(!times.length){ m.textContent="Select at least one time slot."; return; }
  // Days and times are independent: each time repeats on every selected day.
  // Never send days x times as separate slots.
  var slots=times.map(function(t){
    return {weekdays:days.slice(), weekday:days[0], startTime:t, durationMin:dur};
  });
  m.textContent="Sending custom availability...";
  try{
    await rpc("createClassRequest",authPayload({
      studentId:isStudent?undefined:(($("avStudent")||{}).value||undefined),
      course:($("avCourse")||{}).value||undefined,
      package:"custom",
      preference:"any", preferredTeacher:"", note:($("avNote")||{}).value.trim(),
      slots:slots
    }));
    var price=dur>=60?80:50;
    m.textContent="✓ Custom availability sent ("+price+"$, "+slots.length+" preferred time"+(slots.length===1?"":"s")+" on "+days.length+" day"+(days.length===1?"":"s")+"). Teachers will mark availability; admin will assign and voucher will be generated.";
    document.querySelectorAll("#avCustomDays input[type='checkbox']").forEach(function(n){ n.checked=false; });
    [1,2,3].forEach(function(i){ var el=$("avCustomTime"+i); if(el && i>1) el.value=""; });
    var note=$("avNote"); if(note) note.value="";
    document.querySelectorAll('input[name="avCustomDuration"]').forEach(function(n){ n.checked=false; });
    avCustomDurationUI();
    toast("Custom availability sent.");
    loadAvailability();
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.saveAvailabilityInterest=async function(id){
  try{
    var nodes=document.querySelectorAll(".av-ti-"+avNum(id));
    var slotIds=[];
    nodes.forEach(function(n){ if(n.checked) slotIds.push(n.value); });
    if(!slotIds.length){ toast("Select at least one timeslot."); return; }
    await rpc("expressInterest",authPayload({id:id,slotIds:slotIds}));
    toast("Availability saved. Admin can see your selected timeslot(s).");
    loadAvailability();
  }catch(e){ toast(friendlyErr(e)); }
};
window.confirmAvailabilitySlot=async function(id,sid){
  try{
    var r=await rpc("confirmRequestSlot",authPayload({id:id,slotId:sid}));
    var st=r&&r.request&&r.request.status;
    toast(st==="scheduled"?"Slot confirmed — teacher assigned and voucher generated.":"Time confirmed — admin will assign your teacher.");
    loadAvailability(); loadSchedule(); loadFees(); loadStudentSelf();
  }catch(e){ toast(friendlyErr(e)); }
};
window.confirmAvailabilityTeacher=async function(id,approve){
  try{
    var r=await rpc("confirmRequestTeacher",authPayload({id:id,approve:!!approve}));
    var st=r&&r.request&&r.request.status;
    if(approve) toast(st==="scheduled"?"Teacher approved — voucher generated.":"Teacher approved.");
    else toast("Teacher rejected. Admin can assign another teacher.");
    loadAvailability(); loadSchedule(); loadFees(); loadStudentSelf();
  }catch(e){ toast(friendlyErr(e)); }
};
window.assignAvailabilityRequest=async function(id,teacherSelId,slotSelId){
  try{
    var teacher=$(teacherSelId)?$(teacherSelId).value:"";
    var slot=$(slotSelId)?$(slotSelId).value:"";
    await rpc("assignClassRequest",authPayload({id:id,teacher:teacher||undefined,slotId:slot||undefined}));
    toast("Teacher assigned — class is now Upcoming for both sides.");
    loadAvailability(); loadSchedule();
  }catch(e){ toast(friendlyErr(e)); }
};
window.cancelAvailabilityRequest=async function(id){
  if(window.confirm&&!confirm("Cancel this availability request?")) return;
  try{
    await rpc("cancelClassRequest",authPayload({id:id}));
    toast("Request cancelled.");
    loadAvailability(); loadSchedule(); loadFees();
    if(typeof loadStudentSelf==="function") loadStudentSelf();
    if(typeof fetchNotifs==="function") fetchNotifs();
  }catch(e){ toast(friendlyErr(e)); }
};
function fillSchedForms(regs){
  var sc=$("scStudent"), hw=$("hwStudent"), cf=$("cfStudent");
  var keep={};
  [sc,hw,cf].forEach(function(sel){ if(sel) keep[sel.id]=sel.value; });
  [sc,hw,cf].forEach(function(sel){ if(sel) sel.innerHTML="<option value=''>— select —</option>"; });
  (regs||[]).forEach(function(r){
    [sc,hw,cf].forEach(function(sel){
      if(!sel) return;
      var o=document.createElement("option"); o.value=r.id; o.textContent=r.studentName+" ("+r.id+")"; sel.appendChild(o);
    });
  });
  [sc,hw,cf].forEach(function(sel){ if(sel&&keep[sel.id]) sel.value=keep[sel.id]; });
  var cc=$("scCourse"), fc=$("cfCourse");
  [cc,fc].forEach(function(sel){
    if(!sel) return;
    var prev=sel.value, courses=activeCourses();
    sel.innerHTML="";
    if(!courses.length){
      var empty=document.createElement("option");
      empty.value=""; empty.textContent="No active courses configured";
      sel.appendChild(empty); sel.disabled=true;
      return;
    }
    sel.disabled=false;
    courses.forEach(function(c){
      var o=document.createElement("option"); o.value=c.name; o.textContent=c.name;
      sel.appendChild(o);
    });
    if(prev) sel.value=prev;
  });
}
window.scTypeUI=function(){
  var t=($("scType")||{}).value||"individual";
  var ind=t!=="group";
  if($("scIndRow")) $("scIndRow").classList.toggle("hidden",!ind);
  if($("scGrpRow")) $("scGrpRow").classList.toggle("hidden",ind);
  if($("scIndHint")) $("scIndHint").classList.toggle("hidden",!ind);
  if($("scGrpHint")) $("scGrpHint").classList.toggle("hidden",ind);
  var staff=isTeacher();
  var parentCanReq=!!(currentUser&&currentUser.role==="parent");
  if($("scCreateBtn")) $("scCreateBtn").textContent=staff?(ind?"Schedule class":"Schedule group class"):(ind?"Book individual class":"Schedule class");
  if($("scReqBtn")) $("scReqBtn").classList.toggle("hidden",!staff&&!(ind&&parentCanReq));
};
window.createLesson=async function(){
  var m=$("scMsg"); m.textContent="Saving...";
  var when=$("scWhen").value;
  if(!when){ m.textContent="Pick date & time."; return; }
  var type=(($("scType")||{}).value)||"individual";
  var staff=isTeacher();
  if(!staff&&type!=="individual"){ m.textContent="Students cannot schedule or join group classes here."; return; }
  if(!staff){
    if(!(currentUser&&currentUser.role==="parent")){ m.textContent="Students send availability instead of scheduling a class."; return; }
    requestLessonUI(); return;
  }  try{
    var teacherPick=(type==="group"?($("scTeacherG")||{}).value:($("scTeacher")||{}).value)||"";
    teacherPick=(teacherPick||"").trim()||undefined;
    var seatsEl=$("scSeats"), titleEl=$("scTitle");
    var startTs=localDateTimeMs(when);
    if(!isFinite(startTs)){ if(m) m.textContent="Pick a valid date & time."; return; }
    var r=await rpc("scheduleLesson",authPayload({type:type,teacher:teacherPick,studentId:type==="individual"?$("scStudent").value:"",course:$("scCourse").value,title:type==="group"?(titleEl?titleEl.value.trim():""):"",seats:type==="group"?(seatsEl?+seatsEl.value:5):2,startTs:startTs,durMin:+$("scDur").value||30,room:$("scRoom").value.trim()}));
    m.textContent="✓ Scheduled. Room: "+r.lesson.room;
    loadSchedule(); toast(type==="group"?"Group class scheduled.":"Class scheduled.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.requestLessonUI=async function(){
  var m=$("scMsg"); m.textContent="Sending request...";
  if(currentUser&&currentUser.role==="student"){ m.textContent="Students send availability instead of scheduling a class."; return; }
  var when=$("scWhen").value;
  if(!when){ m.textContent="Pick date & time."; return; }
  if(!($("scStudent")&&$("scStudent").value)&&!(await myRegList()).length){ m.textContent="Select a student first."; return; }  try{
    var startTs=localDateTimeMs(when);
    if(!isFinite(startTs)){ if(m) m.textContent="Pick a valid date & time."; return; }
    var r=await rpc("requestLesson",authPayload({studentId:$("scStudent").value,course:$("scCourse").value,startTs:startTs,durMin:+$("scDur").value||30}));
    var L=r.lesson;
    m.textContent=L.teacher?("✓ Booked: "+L.course+" with "+L.teacher+" at "+fmtWhen(L.startTs)+". Room: "+L.room):"✓ Request sent ("+L.id+"). No teacher free for that slot — staff will assign one.";
    loadSchedule(); toast(L.teacher?"Individual class booked.":"Request sent — staff will assign a teacher.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.loadSchedule=async function(selectedChildId){
  var box=$("schedList"); if(!box) return;
  if(!currentUser){ box.innerHTML=""; return; }
  box.innerHTML="<span class='spin'></span> Loading schedule...";
  try{
    var r=await rpc("listLessons",authPayload({from:Date.now()-7*86400000,to:Date.now()+90*86400000}));
    var myRegs=await myRegList();
    var lessons=(r.lessons||[]).filter(function(L){ return !lessonCancelled(L); });
    var childFilter=String(selectedChildId||((currentUser.role==="parent"&&window.parentScheduleStudentId)||""));
    var formRegs=(currentUser.role==="parent"&&childFilter)?myRegs.filter(function(g){return String(g.id)===childFilter;}):myRegs;
    var myIds={}; formRegs.forEach(function(g){ myIds[g.id]=1; });
    if(currentUser.role==="parent"&&childFilter) lessons=lessons.filter(function(L){
      return String(L.studentId||"")===childFilter||(L.students||[]).some(function(st){return String(st.studentId||"")===childFilter;});
    });
    if(currentUser.role==="teacher"&&!formRegs.length){
      var seenStudents={}; formRegs=[];
      lessons.forEach(function(L){
        var roster=(L.students instanceof Array)?L.students:[];
        if(!roster.length&&L.studentId) roster=[{studentId:L.studentId,name:L.studentName||L.studentId}];
        roster.forEach(function(st){
          var sid=String(st.studentId||""); if(!sid||seenStudents[sid]) return;
          seenStudents[sid]=1;
          formRegs.push({id:sid,studentName:st.name||st.studentName||sid});
        });
      });
    }
    fillSchedForms(formRegs);
    fillTeacherOptions();
    if(!lessons.length){ box.innerHTML="<span class='muted'>No classes scheduled.</span>"; return; }
    lessons.sort(function(a,b){return a.startTs-b.startTs;});
    var rows=lessons.map(function(L){
      var dt=new Date(L.startTs);
      var day=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][dt.getDay()] || "";
      var time=dt.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      var dateStr=dt.toLocaleDateString();
      var staff=isTeacher();
      var seats=+L.seats||2;
      var isGroup=L.type==="group"||seats>2||!!L.title;
      var roster=(L.students instanceof Array)?L.students:[];
      var enrolled=roster.some(function(x){ return myIds[x.studentId]; });
      var liveNow=!!L.live||L.status==="live";
      var joinFrom=(+L.startTs||0)-30*60000;
      var joinTo=(+L.startTs||0)+((+L.durMin||30)+30)*60000;
      var joinable=!!L.teacher&&["scheduled","live"].indexOf(String(L.status||""))>=0&&Date.now()>=joinFrom&&Date.now()<=joinTo;
      var statusPill=liveNow?"<span class='pill paid'>🔴 LIVE</span>":("<span class='pill "+(L.status==="cancelled"||L.status==="ended"?"pending":"paid")+"'>"+esc((L.status||"").toUpperCase())+"</span>");
      var seatsLeft=seats-roster.length;
      var students=roster.map(function(x){ return esc(x.name||x.studentId); }).join(", ") || esc(L.studentId||"—");
      var isParent=currentUser.role==="parent";
      var isStudent=currentUser.role==="student";
      var canCancel=staff && ["scheduled","requested"].indexOf(String(L.status||""))>-1 && (+L.startTs||0)>Date.now()+10*60000;
      var cancelLabel=currentUser&&currentUser.role==="admin"?"Cancel class":"Cancel lesson";
      var ownGroupCodes=roster.filter(function(x){return !!myIds[x.studentId];})
        .map(function(x){return x.studentId;}).filter(Boolean);
      var rowSid=roster.length===1?roster[0].studentId:
        (L.studentId||(ownGroupCodes.length===1?ownGroupCodes[0]:""));
      var canJoinNow=joinable&&(!isGroup||enrolled||(!isParent&&!isStudent));
      var joinControl="";
      if(canJoinNow){
        if(isGroup&&isParent&&ownGroupCodes.length>1){
          var groupSelectId="groupJoin_"+String(L.id).replace(/[^a-zA-Z0-9_-]/g,"");
          joinControl="<select id='"+groupSelectId+"' style='max-width:130px;margin-right:4px'>"+
            ownGroupCodes.map(function(code){return "<option value='"+esc(code)+"'>"+esc(code)+"</option>";}).join("")+
            "</select><button class='btn green small' onclick=\"joinGroupClass('"+esc(L.room)+"','"+groupSelectId+"')\">Join</button> ";
        }else{
          joinControl="<button class='btn green small' onclick=\"joinRoom('"+esc(L.room)+"','"+esc(rowSid)+"')\">Join</button> ";
        }
      }
      var teacherRole=currentUser&&currentUser.role==="teacher";
      var parentObserveControl="";
      if(isParent){
        var observeSid=childFilter||rowSid||L.studentId||"";
        var observeSelectId="";
        if(isGroup&&ownGroupCodes.length>1&&!childFilter){
          observeSelectId="observeChild_"+String(L.id).replace(/[^a-zA-Z0-9_-]/g,"");
          parentObserveControl="<select id='"+observeSelectId+"' style='max-width:130px;margin-right:4px'>"+
            ownGroupCodes.map(function(code){return "<option value='"+esc(code)+"'>"+esc(code)+"</option>";}).join("")+
            "</select>";
          observeSid="";
        }
        var observeCall=observeSid?"observeScheduledClass('"+esc(L.room)+"','"+esc(observeSid)+"')":"observeScheduledClass('"+esc(L.room)+"',document.getElementById('"+observeSelectId+"').value)";
        parentObserveControl+="<button class='btn green small' "+(liveNow?"":"disabled title='Available when class is live' ")+"onclick=\""+observeCall+"\">Observe Class</button> ";
      }
      var actions=(teacherRole?teacherStartButton(L,rowSid,L.room||rowSid):
        (isStudent?(canJoinNow?studentStartButton(L,rowSid,L.room||rowSid):"<span class='muted'>Not enrolled</span>"):
        (isParent?parentObserveControl:joinControl)+
        (!isParent&&!joinable?"<span class='muted' style='font-size:11px'>"+(L.teacher?"Opens "+esc(new Date(joinFrom).toLocaleString()):"Teacher TBD")+"</span> ":"")+
        (isGroup&&L.status==="scheduled"&&!enrolled&&seatsLeft>0&&isParent?"<button class='btn line small' onclick=\"enrollGroupUI('"+L.id+"')\">Book seat</button> ":"")+
        (isGroup&&enrolled&&L.status==="scheduled"&&isParent?"<button class='btn line small' onclick=\"leaveGroupUI('"+L.id+"')\">Leave group</button> ":"")+
        (canCancel?"<button class='btn line small' onclick=\"cancelLessonUI('"+L.id+"')\">"+cancelLabel+"</button> ":"")+
        (staff&&L.status==="requested"?"<button class='btn line small' onclick=\"confirmLessonUI('"+L.id+"')\">Confirm</button>":"")));
      return "<tr>"+
        "<td><b>"+esc(L.title||L.course||"Class")+"</b><div class='muted' style='font-size:11px'>"+esc(L.course||"")+(isGroup?" • Group":" • Individual")+"</div></td>"+
        "<td>"+esc(day)+"<div class='muted' style='font-size:11px'>"+esc(dateStr)+"</div></td>"+
        "<td>"+esc(time)+"</td>"+
        "<td>"+esc(String(L.durMin||30))+" min</td>"+
        "<td>"+esc(L.teacher||"TBD")+"</td>"+
        "<td>"+students+(isGroup?"<div class='muted' style='font-size:11px'>"+roster.length+"/"+seats+" seats</div>":"")+"</td>"+
        "<td>"+statusPill+"<div class='muted' style='font-size:11px'>Room "+esc(L.room||"")+"</div></td>"+
        "<td style='min-width:140px'>"+actions+"</td>"+
      "</tr>";
    }).join("");
    box.innerHTML="<div class='table-scroll'><table class='table'><thead><tr><th>Class</th><th>Day</th><th>Time</th><th>Duration</th><th>Teacher</th><th>Students</th><th>Status</th><th>Action</th></tr></thead><tbody>"+rows+"</tbody></table></div>";
    updateStartClassButtons();
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
  applyLang();
};
window.enrollGroupUI=async function(id){
  if(currentUser&&currentUser.role==="student"){ toast("Students cannot book group classes."); return; }
  try{    var sel=$("scStudent");
    var sid=sel&&sel.value?sel.value:"";
    var regs=await myRegList();
    if(!sid&&regs.length===1) sid=regs[0].id;
    if(!sid&&regs.length>1){ toast("Pick which student (Student dropdown above), then Book seat."); if(sel) sel.focus(); return; }
    await rpc("joinGroup",authPayload({groupId:id,studentId:sid}));
    loadSchedule(); toast("Seat booked.");
  }catch(e){ toast(friendlyErr(e)); }
};
window.leaveGroupUI=async function(id){
  if(currentUser&&currentUser.role==="student"){ toast("Students cannot change group enrollment."); return; }
  try{    var regs=await myRegList();
    var L=null;
    try{ var rl=await rpc("listLessons",authPayload({from:Date.now()-7*86400000,to:Date.now()+90*86400000})); for(var i=0;i<rl.lessons.length;i++){ if(rl.lessons[i].id===id) L=rl.lessons[i]; } }catch(e){}
    var sid="";
    if(L&&L.students){ var myIds={}; regs.forEach(function(g){ myIds[g.id]=1; }); for(var k=0;k<L.students.length;k++){ if(myIds[L.students[k].studentId]){ sid=L.students[k].studentId; break; } } }
    if(!sid){ toast("Not enrolled."); return; }
    await rpc("leaveGroup",authPayload({groupId:id,studentId:sid}));
    loadSchedule(); toast("Left the group.");
  }catch(e){ toast(friendlyErr(e)); }
};
async function myRegList(){
  try{
    if(currentUser&&(currentUser.role==="parent"||currentUser.role==="student")){
      var r=await rpc("myRegs",authPayload({}));
      return r.regs;
    }
    if(isTeacher()){
      var r2=await rpc("listRegs",authPayload({limit:80}));
      return r2.regs;
    }
  }catch(e){}
  return [];
}
var pendingStudentId="", currentLessonId="";
function takePendingSid(){ var s=(typeof pendingStudentId==="string"&&pendingStudentId)||(($("dStudent")&&$("dStudent").value.trim())||($("stSid")&&$("stSid").value.trim())||""); pendingStudentId=""; return s; }
window.joinRoom=function(room,studentId,roleHint){
  var clean=String(room).replace(/^class:/,"");
  pendingStudentId=studentId||"";
  var roleEl=$("cRole");
  var hint=roleHint||"";
  if(!hint&&typeof currentUser!=="undefined"&&currentUser){
    if(currentUser.role==="teacher") hint="teacher";
    else if(currentUser.role==="student"||currentUser.role==="parent") hint="student";
    else if(currentUser.role==="admin") hint="observer";
  }
  if(hint&&roleEl) roleEl.value=hint;
  if($("cName")&&!$("cName").value.trim()&&typeof currentUser!=="undefined"&&currentUser&&currentUser.name) $("cName").value=currentUser.name;
  $("cRoom").value=clean; showView("classroom"); joinClass();
};
window.joinGroupClass=function(room,selectId){
  var selector=$(selectId);
  var studentId=selector?selector.value:"";
  if(!studentId){ toast("Select the child who will attend this group class."); return; }
  joinRoom(room,studentId);
};
window.confirmLessonUI=async function(id){
  try{ await rpc("confirmLesson",authPayload({id:id})); loadSchedule(); toast("Confirmed."); }catch(e){ toast(friendlyErr(e)); }
};
window.cancelLessonUI=async function(id){
  if(window.confirm && !confirm("Cancel this class?")) return;
  try{
    var r=await rpc("cancelLesson",authPayload({id:id}));
    toast(r&&r.series?"Class timetable cancelled.":"Class cancelled.");
    loadSchedule(); loadAvailability(); loadFees();
    if(typeof loadStudentSelf==="function") loadStudentSelf();
    if(typeof fetchNotifs==="function") fetchNotifs();
  }catch(e){ toast(friendlyErr(e)); }
};

/* ---------- quizzes ---------- */
function quizCourseNames(){
  var names=[], seen={};
  function add(v){ v=String(v||"").trim(); if(v&&!seen[v]){ seen[v]=1; names.push(v); } }
  activeCourses().forEach(function(c){ add(c&&c.name); });
  (typeof lastStudentRegs!=="undefined"&&lastStudentRegs||[]).forEach(function(x){ add(x&&x.course); });
  (quizCatalog||[]).forEach(function(q){ add(q&&q.course); });
  return names;
}
function fillNewQuizCourses(){
  var sel=$("nqzCourse"); if(!sel) return;
  var prev=sel.value;
  var names=quizCourseNames();
  sel.innerHTML="<option value=\"\">— select course —</option>"+names.map(function(n){
    return "<option value=\""+esc(n)+"\">"+esc(n)+"</option>";
  }).join("");
  if(prev) sel.value=prev;
}
function renumberNewQuizRows(){
  var box=$("nqzQs"); if(!box) return;
  box.querySelectorAll(".nqz-qrow").forEach(function(d,i){
    var label=d.querySelector(".nqz-qnum"); if(label) label.textContent=String(i+1);
    d.querySelectorAll("input[type=radio]").forEach(function(r,j){ r.name="nqzAns_"+i; r.value=String(j); });
  });
}
window.addNewQuizQ=function(){
  var box=$("nqzQs"); if(!box) return;
  if(box.querySelectorAll(".nqz-qrow").length>=20){ toast("Maximum 20 questions per quiz."); return; }
  var d=document.createElement("div");
  d.className="nqz-qrow";
  d.style.cssText="border:1px dashed var(--line);border-radius:10px;padding:10px;margin:8px 0";
  d.innerHTML="<div style='display:flex;align-items:center;gap:8px;margin-bottom:6px'>"+
      "<b>Question <span class='nqz-qnum'></span></b>"+
      "<button type='button' class='trial-x' style='margin-left:auto' onclick='removeNewQuizQ(this)' aria-label='Remove question'>✕</button></div>"+
    "<input class='nqz-q' placeholder='e.g. What is the makhraj of ق?'>"+
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px'>"+
      ["A","B","C","D"].map(function(letter,j){
        return "<label style='display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:8px;padding:6px;font-weight:400'>"+
          "<input type='radio' name='nqzAns_tmp' value='"+j+"' "+(j===0?"checked":"")+" style='width:auto' title='Mark as correct'>"+
          "<b>"+letter+"</b><input class='nqz-c' placeholder='Option "+letter+"' style='border:0;padding:2px 0'></label>";
      }).join("")+
    "</div><div class='muted' style='font-size:11px;margin-top:5px'>Tick the radio beside the correct answer.</div>";
  box.appendChild(d);
  renumberNewQuizRows();
};
window.removeNewQuizQ=function(btn){
  var row=btn&&btn.closest?btn.closest(".nqz-qrow"):null;
  if(row&&row.parentNode) row.parentNode.removeChild(row);
  renumberNewQuizRows();
};
window.openNewQuizModal=function(){
  if(!isTeacher()){ toast("Only teachers can create quizzes."); return; }
  var ov=$("newQuizModal"); if(!ov) return;
  if($("nqzTitle")) $("nqzTitle").value="";
  if($("nqzMsg")) $("nqzMsg").textContent="";
  if($("nqzQs")) $("nqzQs").innerHTML="";
  fillNewQuizCourses();
  addNewQuizQ();
  ov.classList.remove("hidden");
};
window.closeNewQuizModal=function(){
  var ov=$("newQuizModal"); if(ov) ov.classList.add("hidden");
};
window.submitNewQuiz=async function(){
  var msg=$("nqzMsg");
  var title=(($("nqzTitle")&&$("nqzTitle").value)||"").trim();
  if(!title){ if(msg) msg.textContent="Enter a quiz title."; return; }
  var course=(($("nqzCourse")&&$("nqzCourse").value)||"").trim();
  if(!course){ if(msg) msg.textContent="Select the course this quiz belongs to."; return; }
  var questions=[];
  var rows=document.querySelectorAll("#nqzQs .nqz-qrow");
  for(var i=0;i<rows.length;i++){
    var row=rows[i];
    var qtext=(row.querySelector(".nqz-q").value||"").trim();
    if(!qtext){ if(msg) msg.textContent="Question "+(i+1)+" needs text."; return; }
    var raw=[], correct=-1;
    row.querySelectorAll(".nqz-c").forEach(function(input,j){
      raw.push((input.value||"").trim());
      if(row.querySelector("input[type=radio]:checked")&&+row.querySelector("input[type=radio]:checked").value===j) correct=j;
    });
    var choices=[], answer=-1;
    raw.forEach(function(c,j){ if(c){ if(j===correct) answer=choices.length; choices.push(c); } });
    if(choices.length<2){ if(msg) msg.textContent="Question "+(i+1)+" needs at least two options."; return; }
    if(answer<0){ if(msg) msg.textContent="Mark a correct option with the radio for question "+(i+1)+"."; return; }
    questions.push({q:qtext,choices:choices,answer:answer});
  }
  if(!questions.length){ if(msg) msg.textContent="Add at least one question."; return; }
  if(msg) msg.textContent="Saving...";
  try{
    await rpc("saveQuiz",authPayload({
      title:title, course:course,
      questions:questions, active:false
    }));
    closeNewQuizModal();
    toast("Quiz saved as a draft — use Send to course when ready.");
    loadQuizzes();
  }catch(e){ if(msg) msg.textContent=friendlyErr(e); }
};
var quizModalQuiz=null, quizCatalog=[], quizModalStudentCode="";
function quizAttemptMap(attempts){
  var map={};
  (attempts||[]).forEach(function(a){
    var id=String(a&&a.quizId||"");
    if(!id) return;
    var old=map[id];
    if(!old||Number(a.ts||0)>Number(old.ts||0)) map[id]=a;
  });
  return map;
}
function quizGroupHtml(title, body){
  return "<div style='margin-top:10px'><div style='font-size:12px;font-weight:700;color:#243444;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px'>"+esc(title)+"</div>"+body+"</div>";
}
function quizProgressLine(p){
  if(!p||!p.quizTitle) return "";
  return "<br><b>Latest quiz:</b> "+esc(p.quizTitle)+" — "+esc(String(+p.quizScore||0))+"/"+esc(String(+p.quizTotal||0))+
    (p.quizAt?" ("+esc(fmtWhen(p.quizAt))+")":"");
}
window.loadQuizzes=async function(){
  var box=$("quizList"); if(!box) return;
  if(!currentUser){ box.innerHTML="<span class='muted'>Login first.</span>"; return; }
  box.innerHTML="<span class='spin'></span> Loading...";
  try{
    var r=await rpc("listQuizzes",authPayload({}));
    var quizzes=r.quizzes||[];
    quizCatalog=quizzes;
    if(!quizzes.length){ box.innerHTML="<span class='muted'>No quizzes yet.</span>"; return; }

    if(currentUser.role==="student"){
      var attempts=[];
      try{ var ar=await rpc("myAttempts",authPayload({})); attempts=ar.attempts||[]; }catch(e){}
      var done=quizAttemptMap(attempts);
      var solved=[], pending=[];
      quizzes.forEach(function(q){
        var a=done[String(q.id)];
        if(a) solved.push({q:q,a:a}); else pending.push(q);
      });
      var solvedHtml=solved.length?solved.map(function(x){
        var q=x.q, a=x.a;
        var quizDate=q.sentTs||q.createdTs||a.ts;
        return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px;margin:6px 0;background:#fbfefb'>"+
          "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b style='flex:1'>"+esc(q.title)+"</b><span class='pill paid'>Solved</span></div>"+
          "<div style='display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px'>"+
            "<span>Course: <b>"+esc(q.course||"—")+"</b></span>"+
            "<span>Total marks: <b>"+esc(String(+a.total||q.questions.length||0))+"</b></span>"+
            "<span>Obtained marks: <b>"+esc(String(+a.score||0))+"</b></span>"+
            "<span>Date of quiz: <b>"+esc(quizDate?fmtWhen(quizDate):"—")+"</b></span>"+
          "</div>"+
          "<div class='muted' style='font-size:11px;margin-top:4px'>Attempted: "+esc(a.ts?fmtWhen(a.ts):"—")+"</div>"+
        "</div>";
      }).join(""):"<span class='muted'>No solved quizzes yet.</span>";
      var pendingHtml=pending.length?pending.map(function(q){
        return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px;margin:6px 0'>"+
          "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b style='flex:1'>"+esc(q.title)+"</b><span class='tag'>"+esc(q.course||"")+"</span></div>"+
          "<div class='muted' style='font-size:12px;margin-top:4px'>"+q.questions.length+" questions · "+(q.sentTs?esc(fmtWhen(q.sentTs)):"—")+"</div>"+
          "<div style='margin-top:8px'><button class='btn green small' onclick=\"openQuizModal('"+esc(q.id)+"')\">Start quiz</button></div>"+
        "</div>";
      }).join(""):"<span class='muted'>No pending quizzes — you are all caught up.</span>";
      box.innerHTML=quizGroupHtml("Solved Quizzes",solvedHtml)+quizGroupHtml("Pending",pendingHtml);
      return;
    }

    var attempts=[];
    try{ var ar=await rpc("myAttempts",authPayload({})); attempts=ar.attempts||[]; }catch(e){}
    var byQuiz={};
    quizzes.forEach(function(q){ byQuiz[String(q.id)]=q; });
    function quizCard(q, draft){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px;margin:6px 0'>"+
        "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b style='flex:1'>"+esc(q.title)+"</b>"+
          "<span class='tag'>"+esc(q.course||"General")+"</span>"+
          (draft?"<span class='tag' style='background:#fff4d6'>Draft</span>":"<span class='pill paid'>Sent</span>")+
        "</div>"+
        "<div class='muted' style='font-size:12px;margin-top:5px'>"+q.questions.length+" question"+(q.questions.length===1?"":"s")+
          " · "+(draft?"created ":(q.sentTs?"sent ":q.createdTs?"created ":"— "))+
          esc(fmtWhen(draft?q.createdTs:(q.sentTs||q.createdTs)))+
        "</div>"+
        (draft?"<div style='margin-top:8px'><button class='btn green small' onclick=\"sendQuizUI('"+esc(q.id)+"')\">Send to course</button></div>":"")+
      "</div>";
    }
    var draftQs=quizzes.filter(function(q){ return !q.sentTs; });
    var sentQs=quizzes.filter(function(q){ return !!q.sentTs; });
    var publishedHtml=sentQs.length?sentQs.map(function(q){ return quizCard(q,false); }).join(""):
      "<span class='muted'>No quizzes sent yet.</span>";

    if(currentUser.role==="parent"){
      var parentResults=attempts.length?attempts.map(function(a){
        var score=+a.score||0, total=+a.total||0;
        return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px;margin:7px 0'>"+
          "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b style='flex:1'>"+esc(a.quizTitle||"Quiz")+"</b><span class='pill paid'>Marked</span></div>"+
          "<div style='margin-top:5px'><b>"+esc(a.studentName||"Child")+"</b></div>"+
          "<div class='muted' style='font-size:12px'>"+esc(a.course||"")+" · Marks obtained / total marks: <b>"+score+"/"+total+"</b>"+
          (a.ts?" · "+esc(fmtWhen(a.ts)):"")+"</div>"+
          (a.remarks?"<div style='margin-top:5px'><b>Teacher remarks:</b> "+esc(a.remarks)+"</div>":"")+"</div>";
      }).join(""):"<span class='muted'>No marked quizzes or results yet.</span>";
      box.innerHTML=quizGroupHtml("Children's Marked Quizzes & Results",parentResults);
      return;
    }

    var gradedHtml=attempts.length?attempts.map(function(a){
      var q=byQuiz[String(a.quizId)]||{};
      var quizDate=a.quizTs||q.createdTs||a.ts;
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px;margin:6px 0;background:#fbfefb'>"+
        "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b style='flex:1'>"+esc(a.quizTitle||q.title||"Quiz")+"</b><span class='pill paid'>Graded</span></div>"+
        "<div style='display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:12px'>"+
          "<span>Course: <b>"+esc(a.course||q.course||"—")+"</b></span>"+
          "<span>Student: <b>"+esc(a.studentName||"—")+"</b> <span class='muted'>"+esc(a.studentId||"")+"</span></span>"+
          "<span>Total marks: <b>"+esc(String(+a.total||0))+"</b></span>"+
          "<span>Obtained marks: <b>"+esc(String(+a.score||0))+"</b></span>"+
          "<span>Date of quiz: <b>"+esc(quizDate?fmtWhen(quizDate):"—")+"</b></span>"+
        "</div>"+
        "<div class='muted' style='font-size:11px;margin-top:4px'>Submitted: "+esc(a.ts?fmtWhen(a.ts):"—")+"</div>"+
        (a.remarks?"<div style='margin-top:5px'><b>Teacher remarks:</b> "+esc(a.remarks)+"</div>":"")+
        ((currentUser.role==="teacher"||currentUser.role==="admin")?"<div style='display:flex;gap:6px;margin-top:7px'><input id='quizRemark_"+a.id+"' placeholder='Teacher remarks (optional)' value='"+esc(a.remarks||"")+"' style='flex:1'><button class='btn line small' onclick=\"remarkAttemptUI('"+a.id+"')\">Save remarks</button></div>":"")+
      "</div>";
    }).join(""):"<span class='muted'>No graded quizzes yet. Student submissions appear here automatically.</span>";
    var draftHtml=draftQs.length?draftQs.map(function(q){ return quizCard(q,true); }).join(""):
      "<span class='muted'>No draft quizzes — create one with New Quiz.</span>";
    box.innerHTML=quizGroupHtml("Graded Quizzes",gradedHtml)+quizGroupHtml("Published Quizzes",publishedHtml)+
      quizGroupHtml("Draft Quizzes (not visible to students)",draftHtml);
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
  applyLang();
};
window.remarkAttemptUI=async function(id){
  var el=$("quizRemark_"+id);
  try{await rpc("remarkAttempt",authPayload({id:id,remarks:el?el.value:""}));toast("Quiz remarks saved.");loadQuizzes();}
  catch(e){toast(friendlyErr(e));}
};
window.sendQuizUI=async function(qid){
  if(!confirm("Send this quiz to all students enrolled in its course?")) return;
  try{
    var r=await rpc("sendQuiz",authPayload({quizId:qid}));
    toast("Quiz sent — "+(+r.notified||0)+" student(s) notified.");
    loadQuizzes();
  }catch(e){ toast(friendlyErr(e)); }
};
window.openQuizModal=async function(qid){
  var q=null;
  for(var i=0;i<quizCatalog.length;i++){ if(String(quizCatalog[i].id)===String(qid)){ q=quizCatalog[i]; break; } }
  if(!q){ toast("Quiz not found — reload quizzes."); return; }
  quizModalQuiz=q;
  quizModalStudentCode="";
  var title=$("quizModalTitle"); if(title) title.textContent=q.title||"Quiz";
  var body=$("quizModalBody"); if(!body) return;
  var studentPicker="";
  if(currentUser&&currentUser.role==="parent"){
    try{
      var regs=await myRegList();
      var eligible=(regs||[]).filter(function(reg){
        return !q.course||String(reg.course||"").trim().toLowerCase()===String(q.course).trim().toLowerCase();
      });
      if(!eligible.length){ toast("No child is enrolled in this quiz course."); return; }
      quizModalStudentCode=eligible[0].id;
      if(eligible.length>1){
        studentPicker="<label style='display:block;margin:8px 0;font-weight:600'>Choose child"+
          "<select id='quizChildSelect' style='display:block;width:100%;margin-top:5px'>"+
          eligible.map(function(reg){return "<option value='"+esc(reg.id)+"'>"+esc(reg.studentName||reg.id)+"</option>";}).join("")+
          "</select></label>";
      }else{
        studentPicker="<div class='muted' style='font-size:12px;margin-bottom:8px'>For: "+esc(eligible[0].studentName||eligible[0].id)+"</div>";
      }
    }catch(e){ toast(friendlyErr(e)); return; }
  }
  body.innerHTML="<div class='muted' style='font-size:12px;margin-bottom:8px'>"+esc(q.course||"General")+" · "+q.questions.length+" questions</div>"+
    studentPicker+
    q.questions.map(function(item,i){
      return "<div style='margin:8px 0;padding:8px;border:1px solid var(--line);border-radius:10px'>"+
        "<div style='font-weight:600'>"+(i+1)+". "+esc(item.q)+"</div>"+
        (item.choices||[]).map(function(c,ci){
          return "<label style='display:block;font-weight:400;margin-top:4px'><input type='radio' name='qzOpt_"+i+"' value='"+ci+"' style='width:auto'> "+esc(c)+"</label>";
        }).join("")+
      "</div>";
    }).join("");
  var msg=$("quizModalMsg"); if(msg) msg.textContent="";
  var ov=$("quizModal"); if(ov) ov.classList.remove("hidden");
};
window.closeQuizModal=function(){
  var ov=$("quizModal"); if(ov) ov.classList.add("hidden");
  quizModalQuiz=null;
  quizModalStudentCode="";
};
window.submitQuizModal=async function(){
  var q=quizModalQuiz; if(!q) return;
  var ans=[];
  for(var i=0;i<q.questions.length;i++){
    var sel=document.querySelector("input[name='qzOpt_"+i+"']:checked");
    if(!sel){ var m0=$("quizModalMsg"); if(m0) m0.textContent="Answer every question before submitting."; return; }
    ans.push(+sel.value);
  }
  var msg=$("quizModalMsg"); if(msg) msg.textContent="Submitting...";
  try{
    var payload={quizId:q.id,answers:ans};
    if(currentUser&&currentUser.role==="parent"){
      var picker=$("quizChildSelect");
      var chosen=picker?picker.value:quizModalStudentCode;
      if(!chosen){ if(msg) msg.textContent="Choose which child is taking this quiz."; return; }
      payload.studentId=chosen;
    }
    var r=await rpc("submitQuiz",authPayload(payload));
    toast("Quiz submitted: "+r.score+"/"+r.total);
    closeQuizModal();
    loadQuizzes();
    if(typeof loadStudentSelf==="function") loadStudentSelf();
  }catch(e){ if(msg) msg.textContent=friendlyErr(e); }
};
/* ---------- homework ---------- */
window.createAssignment=async function(){
  var m=$("hwMsg"); m.textContent="Assigning...";
  try{
    await rpc("saveAssignment",authPayload({studentId:$("hwStudent").value,title:$("hwTitle").value.trim(),desc:$("hwDesc").value.trim()}));
    m.textContent="✓ Assigned."; $("hwTitle").value=""; $("hwDesc").value=""; loadHw(); toast("Homework assigned.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.loadHw=async function(){
  var box=$("hwList"); if(!box) return;
  if(!currentUser){ box.innerHTML=""; return; }
  box.innerHTML="<span class='spin'></span> Loading...";
  try{
    var r=await rpc("listAssignments",authPayload({}));
    if(!r.assignments.length){ box.innerHTML="<span class='muted'>No homework.</span>"; return; }
    box.innerHTML=r.assignments.map(function(a){
      var canGrade=isTeacher();
      var canSubmit=currentUser.role==="student";
      var done=a.status==="submitted"||a.status==="graded";
      if(currentUser.role==="parent"){
        return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px;margin:7px 0;font-size:13px'>"+
          "<b>"+esc(a.studentName||"Child")+"</b> · <b>"+esc(a.title||"Homework")+"</b><br>"+
          "<div style='margin-top:4px'>"+esc(a.desc||"—")+"</div>"+
          "<div style='margin-top:6px'><b>Status:</b> <span class='pill "+(done?"paid":"pending")+"'>"+(done?"Done":"Not done")+"</span></div>"+
          (a.feedback?"<div style='margin-top:5px'><b>Teacher remarks:</b> "+esc(a.feedback)+"</div>":"")+
          "</div>";
      }
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<b>"+esc(a.title)+"</b> <span class='pill "+(a.status==="graded"?"paid":"pending")+"'>"+esc(a.status.toUpperCase())+"</span>"+(a.grade?" <b>Grade: "+esc(a.grade)+"</b>":"")+"<br>"+
        "<span class='muted'>"+esc(a.desc||"")+"</span><br>"+
        (a.work?"<div style='background:#f6fbf8;border-radius:8px;padding:6px;margin:4px 0'><b>Student work:</b> "+esc(a.work)+"</div>":"")+
        (a.feedback?"<div><b>Feedback:</b> "+esc(a.feedback)+"</div>":"")+
        (canSubmit&&a.status!=="submitted"&&a.status!=="graded"?"<div style='display:flex;gap:6px;margin-top:6px'><input placeholder='Write completed work...' id='hwk_"+a.id+"'><button class='btn green small' onclick=\"submitHwUI('"+a.id+"')\">Submit</button></div>":"")+
        (canGrade?"<div style='display:flex;gap:6px;margin-top:6px;flex-wrap:wrap'><input placeholder='Grade (A/B/C)' id='grd_"+a.id+"' style='max-width:130px' value='"+esc(a.grade||"")+"'><input placeholder='Feedback' id='fdb_"+a.id+"' value='"+esc(a.feedback||"")+"'><button class='btn line small' onclick=\"gradeHwUI('"+a.id+"')\">Grade</button></div>":"")+
        "</div>";
    }).join("");  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
  applyLang();
};
window.submitHwUI=async function(id){
  var el=$("hwk_"+id);
  try{ await rpc("submitAssignment",authPayload({id:id,work:el?el.value:""})); loadHw(); toast("Homework submitted."); }
  catch(e){ toast(friendlyErr(e)); }
};
window.gradeHwUI=async function(id){
  try{ await rpc("gradeAssignment",authPayload({id:id,grade:$("grd_"+id).value,feedback:$("fdb_"+id).value})); loadHw(); toast("Graded."); }
  catch(e){ toast(friendlyErr(e)); }
};

/* ---------- fees ---------- */
function courseFeeByName(n){ if(!n) return null; for(var i=0;i<COURSES.length;i++){ if(COURSES[i].name===n) return COURSES[i].fee; } return null; }
function invoiceLine(v,teach){
  // Defense in depth: teachers never receive student fee amounts or voucher refs.
  if(currentUser&&currentUser.role==="teacher"&&!(currentUser.role==="admin"||currentUser.is_staff)) return "";
  var over=v.status!=="paid"&&v.dueTs<Date.now();
  var pending=v.status==="pending_cash";
  var label=v.status==="paid"?"PAID":(pending?"CASH REQUESTED":v.status.toUpperCase());
  var payControl=v.status==="paid"
    ?("<span class='muted'>Paid "+(v.paidAt?new Date(v.paidAt).toLocaleDateString():"")+" - class can be joined.</span> ")
    :(pending
      ?"<span class='muted'>Cash requested - awaiting staff confirmation. Class remains locked until confirmed.</span>"
      :"<button class='btn green small' onclick=\"requestCashUI('"+v.id+"')\">Pay cash - notify admin</button> <span class='muted'>Pay fee to start/join class.</span>");
  var pkgLine=(v.packageName||v.package)?("<br><span class='muted'>Package: "+esc(v.packageName||v.package)+"</span>"):"";
  return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
    "<b>"+esc(v.title)+"</b> <span class='pill "+(v.status==="paid"?"paid":"pending")+"'>"+esc(label)+"</span>"+(over?" <span class='pill pending'>OVERDUE</span>":"")+"<br>"+
    "<span class='muted'>Voucher "+esc(v.id)+" · $"+v.amount+" · due "+new Date(v.dueTs).toLocaleDateString()+(v.method?" · via "+esc(v.method):"")+"</span>"+pkgLine+"<br>"+
    payControl+
    (teach&&v.status!=="paid"?" <button class='btn line small' onclick=\"markPaidUI('"+v.id+"')\">Confirm cash received</button> ":"")+
    (isAdmin()?iconBtn("delInvoiceUI('"+v.id+"')",ICON_TRASH,"Delete invoice",true):"")+
    "</div>";
}
var feeModalRegs=[], feeModalSelected={};
function feeModalRows(){
  var q=(($("nfStudentSearch")&&$("nfStudentSearch").value)||"").trim().toLowerCase();
  var aud=($("nfAudience")&&$("nfAudience").value)||"all";
  var course=(($("nfCourse")&&$("nfCourse").value)||"").toLowerCase();
  var status=($("nfStatus")&&$("nfStatus").value)||"any";
  return (feeModalRegs||[]).filter(function(x){
    if(q&&((x.studentName||"")+" "+(x.id||"")+" "+(x.course||"")).toLowerCase().indexOf(q)<0) return false;
    if(status==="active"&&x.accessStatus!=="active") return false;
    if(status==="terminated"&&x.accessStatus!=="terminated") return false;
    if(aud==="course"&&String(x.course||"").toLowerCase()!==course) return false;
    if(aud==="unpaid"&&x.paid!==false) return false;
    if(aud==="terminated"&&x.accessStatus!=="terminated") return false;
    return true;
  });
}
function updateFeePreview(){
  var el=$("nfPreview"); if(!el) return;
  var aud=($("nfAudience")&&$("nfAudience").value)||"all";
  var rows=feeModalRows();
  if(aud==="students"){
    var picked=Object.keys(feeModalSelected).filter(function(k){ return !!feeModalSelected[k]; });
    el.textContent=picked.length+" selected · "+rows.length+" shown";
  } else {
    el.textContent=rows.length+" student"+(rows.length===1?"":"s")+" match these filters";
  }
}
window.renderFeeModalStudents=function(){
  var list=$("nfStudentList"); if(!list) return;
  var aud=($("nfAudience")&&$("nfAudience").value)||"all";
  if(aud!=="students"){ list.innerHTML="<div class='muted'>Choose “Selected students” above to tick exact students.</div>"; updateFeePreview(); return; }
  var rows=feeModalRows();
  if(!rows.length){ list.innerHTML="<div class='muted'>No students match.</div>"; updateFeePreview(); return; }
  list.innerHTML=rows.map(function(x){
    var checked=!!feeModalSelected[x.id];
    return "<label style='display:flex;gap:8px;align-items:center;padding:5px 2px;font-weight:400'>"+
      "<input type='checkbox' style='width:auto' "+(checked?"checked":"")+" onchange=\"toggleFeeStudent('"+esc(x.id)+"',this.checked)\">"+
      "<span><b>"+esc(x.studentName||"—")+"</b> <span class='muted'>"+esc(x.id)+" · "+esc(x.course||"—")+"</span></span></label>";
  }).join("");
  updateFeePreview();
};
window.toggleFeeStudent=function(sid,checked){
  feeModalSelected[sid]=!!checked;
  updateFeePreview();
};
window.selectAllFeeStudents=function(){
  feeModalRows().forEach(function(x){ feeModalSelected[x.id]=true; });
  renderFeeModalStudents();
};
window.syncFeeAudienceUI=function(){
  var aud=($("nfAudience")&&$("nfAudience").value)||"all";
  var cw=$("nfCourseWrap"), sw=$("nfStudentWrap");
  if(cw) cw.classList.toggle("hidden",aud!=="course");
  if(sw) sw.classList.toggle("hidden",aud!=="students");
  renderFeeModalStudents();
};
function fillFeeCourseOptions(){
  var cs=$("nfCourse"); if(!cs) return;
  var prev=cs.value, names=[], seen={};
  activeCourses().forEach(function(c){ if(c&&c.name&&!seen[c.name]){ seen[c.name]=1; names.push(c.name); } });
  feeModalRegs.forEach(function(x){ if(x&&x.course&&!seen[x.course]){ seen[x.course]=1; names.push(x.course); } });
  cs.innerHTML="<option value=''>— select course —</option>"+names.map(function(n){ return "<option value='"+esc(n)+"'>"+esc(n)+"</option>"; }).join("");
  if(prev) cs.value=prev;
}
window.openFeeModal=async function(){
  if(!isAdmin()){ toast("Admin only."); return; }
  var ov=$("feeModal"); if(!ov) return;
  feeModalSelected={};
  if($("nfTitle")) $("nfTitle").value="";
  if($("nfAmount")) $("nfAmount").value="20";
  if($("nfNote")) $("nfNote").value="";
  if($("nfDue")) $("nfDue").value=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
  if($("nfAudience")) $("nfAudience").value="all";
  if($("nfStatus")) $("nfStatus").value="any";
  if($("nfStudentSearch")) $("nfStudentSearch").value="";
  fillFeeCourseOptions();
  syncFeeAudienceUI();
  ov.classList.remove("hidden");
  var msg=$("nfMsg"); if(msg) msg.textContent="Loading students...";
  try{
    var r=await rpc("listRegs",authPayload({limit:80}));
    feeModalRegs=r.regs||[];
    fillFeeCourseOptions();
    renderFeeModalStudents();
    if(msg) msg.textContent="";
  }catch(e){
    feeModalRegs=[];
    renderFeeModalStudents();
    if(msg) msg.textContent=friendlyErr(e);
  }
};
window.closeFeeModal=function(){
  var ov=$("feeModal"); if(ov) ov.classList.add("hidden");
};
window.submitFeeModal=async function(){
  var msg=$("nfMsg");
  var title=(($("nfTitle")&&$("nfTitle").value)||"").trim();
  if(!title){ if(msg) msg.textContent="Enter a fee title."; return; }
  var amount=+$("nfAmount").value||0;
  if(amount<1){ if(msg) msg.textContent="Enter an amount greater than 0."; return; }
  var dueV=($("nfDue")&&$("nfDue").value)||"";
  var payload={
    title:title, amount:amount,
    dueTs:dueV?new Date(dueV+"T12:00:00").getTime():Date.now()+7*86400000,
    audience:($("nfAudience")&&$("nfAudience").value)||"all",
    status:($("nfStatus")&&$("nfStatus").value)||"any",
    note:(($("nfNote")&&$("nfNote").value)||"").trim()
  };
  if(payload.audience==="course"){
    payload.course=($("nfCourse")&&$("nfCourse").value)||"";
    if(!payload.course){ if(msg) msg.textContent="Select a course."; return; }
  }
  if(payload.audience==="students"){
    payload.studentIds=Object.keys(feeModalSelected).filter(function(k){ return !!feeModalSelected[k]; });
    if(!payload.studentIds.length){ if(msg) msg.textContent="Tick at least one student."; return; }
  }
  if(msg) msg.textContent="Creating...";
  try{
    var r=await rpc("bulkInvoices",authPayload(payload));
    toast("Created "+r.created+" fee"+(r.created===1?"":"s")+".");
    closeFeeModal();
    loadFees();
  }catch(e){ if(msg) msg.textContent=friendlyErr(e); }
};
window.loadFees=async function(){
  var box=$("feeList"), tot=$("feeTotal");
  if(!box||!currentUser) return;
  box.innerHTML="<span class='spin'></span> Loading fees...";
  try{
    var regs=await myRegList();
    var r=await rpc("listInvoices",authPayload({}));
    var teach=isTeacher();
    if(isAdmin()){
      var regMap={}, allRegs=[], offset=0;
      for(var page=0;page<10;page++){
        var pageRegs=await rpc("listRegs",authPayload({limit:80,offset:offset}));
        var batch=pageRegs.regs||[];
        allRegs=allRegs.concat(batch);
        if(batch.length<80) break;
        offset+=batch.length;
      }
      allRegs.forEach(function(g){ regMap[String(g.id||g.studentId||"")]=g; });
      var adminRows=[];
      (r.invoices||[]).forEach(function(v){
        var sid=String(v.studentId||"");
        var g=regMap[sid]||{};
        var paid=v.status==="paid";
        var dueDate=v.dueTs?new Date(v.dueTs).toLocaleDateString():"—";
        var paidDate=paid&&v.paidAt?new Date(v.paidAt).toLocaleDateString():"—";
        var packageName=v.packageName||v.package||g.packageName||g.package||"—";
        var actions=(!paid?"<button class='btn green small' onclick='markPaidUI(&quot;"+esc(v.id)+"&quot;)'>Confirm cash received</button> ":"")+
          "<button class='btn line small' onclick='delInvoiceUI(&quot;"+esc(v.id)+"&quot;)'>Delete</button>";
        adminRows.push("<tr>"+
          "<td data-label='Student'><b>"+esc(g.studentName||"—")+"</b><small>"+esc(sid||"—")+"</small></td>"+
          "<td data-label='Course & package'>"+esc(g.course||"—")+"<small>"+esc(packageName)+"</small></td>"+
          "<td data-label='Total fee'><b>$"+esc(String(v.amount||0))+"</b></td>"+
          "<td data-label='Paid fee'><b>"+(paid?"$"+esc(String(v.amount||0)):"$0")+"</b><small>"+(paid?"Paid":"Unpaid")+"</small></td>"+
          "<td data-label='Due date'>"+dueDate+(v.status!=="paid"&&v.dueTs&&v.dueTs<Date.now()?"<small class='fee-overdue'>Overdue</small>":"")+"</td>"+
          "<td data-label='Payment date'>"+paidDate+(v.method?"<small>"+esc(v.method)+"</small>":"")+"</td>"+
          "<td data-label='Actions' class='admin-fee-actions'>"+actions+"</td></tr>");
      });
      allRegs.forEach(function(g){
        var sid=String(g.id||g.studentId||"");
        if(!(r.invoices||[]).some(function(v){return String(v.studentId||"")===sid;})){
          adminRows.push("<tr><td data-label='Student'><b>"+esc(g.studentName||"—")+"</b><small>"+esc(sid)+"</small></td>"+
            "<td data-label='Course & package'>"+esc(g.course||"—")+"<small>"+esc(g.packageName||g.package||"—")+"</small></td>"+
            "<td data-label='Total fee'>—</td><td data-label='Paid fee'>—</td><td data-label='Due date'>—</td><td data-label='Payment date'>—</td><td data-label='Actions'><span class='muted'>No invoice</span></td></tr>");
        }
      });
      if(tot){
        var unpaidTotal=(r.invoices||[]).filter(function(v){return v.status!=="paid";}).reduce(function(s,v){return s+(+v.amount||0);},0);
        var paidTotal=(r.invoices||[]).filter(function(v){return v.status==="paid";}).reduce(function(s,v){return s+(+v.amount||0);},0);
        tot.innerHTML="Collected: <b style='color:var(--green)'>$"+paidTotal+"</b> · Outstanding: <b style='color:#a00'>$"+unpaidTotal+"</b>";
      }
      box.innerHTML="<div class='admin-fee-table-wrap'><table class='admin-fee-table'><thead><tr><th>Student name / ID</th><th>Course / package</th><th>Total fee</th><th>Paid fee</th><th>Due date</th><th>Payment date</th><th>Actions</th></tr></thead><tbody>"+(adminRows.join("")||"<tr><td colspan='7'>No student fee records yet.</td></tr>")+"</tbody></table></div>";
      return;
    }
    if(currentUser.role==="parent"&&regs.length){
      var dueP=r.invoices.filter(function(v){return v.status!=="paid";}).reduce(function(s,v){return s+(Number(v.amount)||0);},0);
      var paidP=r.invoices.filter(function(v){return v.status==="paid";}).reduce(function(s,v){return s+(Number(v.amount)||0);},0);
      if(tot) tot.innerHTML="Unpaid: <b style='color:#a00'>$"+dueP+"</b> • Paid: <b style='color:var(--green)'>$"+paidP+"</b> • "+r.invoices.length+" invoices";
      var byId={}; r.invoices.forEach(function(v){ (byId[v.studentId]=byId[v.studentId]||[]).push(v); });
      var rows=[];
      regs.forEach(function(g){
        var list=byId[g.id]||[];
        if(!list.length){
          var fee=courseFeeByName(g.course);
          rows.push("<tr><td data-label='Child'><b>"+esc(g.studentName)+"</b><small>"+esc(g.id)+"</small></td><td data-label='Course'>"+esc(g.course||"—")+(fee!=null?"<small>$"+esc(String(fee))+"/month</small>":"")+"</td><td data-label='Invoice' colspan='4'><span class='muted'>No invoice yet.</span></td><td data-label='Action'>—</td></tr>");
          return;
        }
        list.forEach(function(v){
          var over=v.status!=="paid"&&v.dueTs<Date.now();
          var pending=v.status==="pending_cash";
          var label=v.status==="paid"?"PAID":(pending?"CASH REQUESTED":String(v.status||"UNPAID").toUpperCase());
          var statusClass=v.status==="paid"?"paid":"pending";
          var dueDate=v.dueTs?new Date(v.dueTs).toLocaleDateString():"—";
          var payment=v.status==="paid"
            ?"Paid "+(v.paidAt?new Date(v.paidAt).toLocaleDateString():"")
            :(pending?"Cash requested — awaiting confirmation":"Payment not received");
          var action=v.status==="paid"
            ?"<span class='muted'>Class can be joined</span>"
            :(pending?"<span class='muted'>Awaiting staff confirmation</span>":"<button class='btn green small' onclick=\"requestCashUI('"+esc(v.id)+"')\">Pay cash</button>");
          rows.push("<tr><td data-label='Child'><b>"+esc(g.studentName)+"</b><small>"+esc(g.id)+"</small></td><td data-label='Course'>"+esc(g.course||"—")+"</td><td data-label='Invoice'><b>"+esc(v.title||"Course fee")+"</b><small>Voucher "+esc(v.id)+(v.packageName||v.package?" · "+esc(v.packageName||v.package):"")+"</small></td><td data-label='Amount'><b>$"+esc(String(v.amount))+"</b></td><td data-label='Due date'>"+dueDate+(over?"<small class='fee-overdue'>Overdue</small>":"")+"</td><td data-label='Status'><span class='pill "+statusClass+"'>"+esc(label)+"</span><small>"+esc(payment)+(v.method?" · via "+esc(v.method):"")+"</small></td><td data-label='Action'>"+action+"</td></tr>");
        });
      });
      r.invoices.filter(function(v){return !regs.some(function(g){return g.id===v.studentId;});}).forEach(function(v){
        rows.push("<tr><td data-label='Child'>—</td><td data-label='Course'>—</td><td data-label='Invoice'><b>"+esc(v.title||"Course fee")+"</b><small>Voucher "+esc(v.id)+"</small></td><td data-label='Amount'>$"+esc(String(v.amount))+"</td><td data-label='Due date'>"+(v.dueTs?new Date(v.dueTs).toLocaleDateString():"—")+"</td><td data-label='Status'><span class='pill "+(v.status==="paid"?"paid":"pending")+"'>"+esc(String(v.status||"").toUpperCase())+"</span></td><td data-label='Action'>—</td></tr>");
      });
      box.innerHTML="<div class='fee-table-wrap'><table class='fee-table'><thead><tr><th>Child</th><th>Course</th><th>Invoice</th><th>Amount</th><th>Due date</th><th>Status / payment</th><th>Action</th></tr></thead><tbody>"+(rows.join("")||"<tr><td colspan='7'>No fee records yet.</td></tr>")+"</tbody></table></div>";
      return;
    }
    if(!r.invoices.length){ box.innerHTML="<span class='muted'>No invoices yet.</span>"; if(tot) tot.textContent=""; return; }
    var due=r.invoices.filter(function(v){return v.status!=="paid";}).reduce(function(s,v){return s+v.amount;},0);
    var paid=r.invoices.filter(function(v){return v.status==="paid";}).reduce(function(s,v){return s+v.amount;},0);
    if(tot) tot.innerHTML="Unpaid: <b style='color:#a00'>$"+due+"</b> • Paid: <b style='color:var(--green)'>$"+paid+"</b> • "+r.invoices.length+" invoices";
    box.innerHTML=r.invoices.map(function(v){ return invoiceLine(v,teach); }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.requestCashUI=async function(id){
  try{ await rpc("requestCashInvoice",authPayload({id:id})); loadFees(); toast("Cash payment requested — staff will confirm receipt."); }
  catch(e){ toast(friendlyErr(e)); }
};
window.markPaidUI=async function(id){
  try{ await rpc("payInvoice",authPayload({id:id,method:"cash"})); loadFees(); toast("Cash payment confirmed. Receipt saved."); }
  catch(e){ toast(friendlyErr(e)); }
};
window.delInvoiceUI=async function(id){
  if(window.confirm && !confirm("Delete this invoice?")) return;
  try{ await rpc("deleteInvoice",authPayload({id:id})); loadFees(); }catch(e){ toast(friendlyErr(e)); }
};

/* ---------- inbox (parent <-> teacher) ---------- */
var inboxOther="";
var inboxContacts=[];
var inboxThreads=[];
var inboxMsgCache={};

function setInboxStatus(text, isError){
  var el=$("inboxMsg");
  if(!el) return;
  el.textContent=text||"";
  el.classList.toggle("error",!!isError);
}
function inboxRoleLabel(role){
  var r=String(role||"contact").trim();
  return r?r.charAt(0).toUpperCase()+r.slice(1):"Contact";
}
function inboxContactById(uid){
  var id=String(uid||"");
  for(var i=0;i<inboxContacts.length;i++){ if(String(inboxContacts[i].id)===id) return inboxContacts[i]; }
  return null;
}
function inboxThreadById(uid){
  var id=String(uid||"");
  for(var i=0;i<inboxThreads.length;i++){ if(String(inboxThreads[i].withUid||inboxThreads[i].id)===id) return inboxThreads[i]; }
  return null;
}
function setThreadHead(info){
  var name=$("msgThreadName"), meta=$("msgThreadMeta"), role=$("msgThreadRole");
  var contact=info||inboxContactById(inboxOther)||inboxThreadById(inboxOther);
  if(name) name.textContent=contact?(contact.name||contact.withName||"Conversation"):"Select a conversation";
  if(meta) meta.textContent=contact?("Private messages with "+(contact.name||contact.withName||"this contact")+"."):(inboxContacts.length?"Choose a contact to start messaging.":"No contacts are linked to this account yet.");
  if(role){
    var r=contact&&(contact.role||contact.withRole);
    role.textContent=r?inboxRoleLabel(r):"";
    role.classList.toggle("hidden",!r);
  }
}
function inboxEmptyHtml(title, text){
  return "<div class='inbox-empty'><b>"+esc(title)+"</b><span class='muted'>"+esc(text)+"</span></div>";
}
function renderInboxThreads(){
  var box=$("threadList");
  if(!box) return;
  if(!inboxThreads.length){
    box.innerHTML="";
    return;
  }
  box.innerHTML=inboxThreads.map(function(t){
    var id=String(t.withUid||t.id||"");
    var active=id&&id===String(inboxOther||"");
    var unread=+t.unread||0;
    var preview=String(t.lastText||"No messages yet").replace(/\s+/g," ").trim();
    return "<button type='button' class='inbox-thread"+(active?" active":"")+"' onclick=\"openThread('"+esc(id)+"')\" aria-pressed='"+(active?"true":"false")+"'>"
      +"<div class='inbox-thread-top'><span class='inbox-thread-name'>"+esc(t.withName||"User")+"</span>"+(unread?"<span class='inbox-thread-unread'>"+esc(String(Math.min(99,unread)))+"</span>":"")+"</div>"
      +"<div class='inbox-thread-meta'>"+esc(inboxRoleLabel(t.withRole||"contact"))+"</div>"
      +"<span class='inbox-thread-preview'>"+esc(preview.slice(0,52))+"</span>"
      +"</button>";
  }).join("");
}
function renderInboxMessages(items){
  var box=$("msgBox");
  if(!box) return;
  var list=Array.isArray(items)?items:[];
  if(!list.length){
    var contact=inboxContactById(inboxOther)||inboxThreadById(inboxOther);
    box.innerHTML=inboxEmptyHtml("No messages yet", contact?("Say Assalamu alaikum to "+(contact.name||contact.withName||"this contact")+"."):"Select a contact to start a conversation.");
    box.setAttribute("data-last","");
    return;
  }
  box.innerHTML=list.map(function(m){
    var mine=String(m.from||"")==String((currentUser&&currentUser.id)||"");
    var who=mine?"You":(m.fromName||((inboxContactById(inboxOther)||{}).name)||"Contact");
    var ts=m.ts?fmtWhen(m.ts):"";
    return "<div class='msg-row "+(mine?"mine":"theirs")+"'>"
      +"<div class='msg-bubble'>"
      +"<span class='msg-author'>"+esc(who)+"</span>"
      +"<div class='msg-text'>"+esc(m.text||"")+"</div>"
      +(ts?"<span class='msg-time'>"+esc(ts)+"</span>":"")
      +"</div></div>";
  }).join("");
  box.scrollTop=box.scrollHeight;
  var last=list[list.length-1];
  box.setAttribute("data-last",String((last&&(last.id||last.ts))||""));
}
function syncInboxContactSelect(){
  var sel=$("inContact");
  if(!sel) return;
  var pv=String(sel.value||inboxOther||"");
  sel.innerHTML="";
  if(!inboxContacts.length){
    var empty=document.createElement("option");
    empty.value="";
    empty.textContent="No contacts available";
    sel.appendChild(empty);
    sel.disabled=true;
    inboxOther="";
    return;
  }
  sel.disabled=false;
  var placeholder=document.createElement("option");
  placeholder.value="";
  placeholder.textContent="Select a contact...";
  sel.appendChild(placeholder);
  inboxContacts.forEach(function(u){
    var o=document.createElement("option");
    o.value=String(u.id||"");
    o.textContent=(u.name||"Contact")+" ("+inboxRoleLabel(u.role)+")";
    sel.appendChild(o);
  });
  var hasPv=pv&&inboxContacts.some(function(u){ return String(u.id)===pv; });
  var next=hasPv?pv:(inboxOther&&inboxContacts.some(function(u){ return String(u.id)===String(inboxOther); })?String(inboxOther):String(inboxContacts[0].id||""));
  sel.value=next;
  inboxOther=String(sel.value||next||"");
}
function minimizeChatDock(){
  var drawer=$("chatDrawer"), fab=$("chatFab");
  if(drawer) drawer.classList.add("hidden");
  if(fab) fab.setAttribute("aria-expanded","false");
  document.body.classList.remove("chat-open");
}
function openChatDock(){
  var dock=$("chatDock"), drawer=$("chatDrawer"), fab=$("chatFab");
  if(!dock||!currentUser) return;
  dock.classList.remove("hidden");
  if(drawer) drawer.classList.remove("hidden");
  if(fab) fab.setAttribute("aria-expanded","true");
  document.body.classList.add("chat-open");
  loadInbox();
}
window.openChatDock=openChatDock;
window.minimizeChatDock=minimizeChatDock;
window.toggleChatDock=function(){
  var drawer=$("chatDrawer");
  if(drawer&&!drawer.classList.contains("hidden")){ minimizeChatDock(); return; }
  openChatDock();
};
window.loadInbox=async function(){
  if(!currentUser) return;
  setInboxStatus("");
  try{
    var c=await rpc("listContacts",authPayload({}));
    inboxContacts=Array.isArray(c.contacts)?c.contacts:[];
    syncInboxContactSelect();
    await refreshThreads();
    if(inboxOther){
      await openThread(inboxOther,true);
    }else{
      setThreadHead(null);
      renderInboxMessages([]);
      var box=$("msgBox");
      if(box) box.innerHTML=inboxContacts.length?inboxEmptyHtml("Select a conversation","Choose a contact to view messages."):inboxEmptyHtml("No contacts available","Your messages will appear here when an admin links your account with a teacher, student, or parent.");
    }
  }catch(e){ setInboxStatus(friendlyErr(e), true); }
};
async function refreshThreads(badgeOnly){
  if(!currentUser) return 0;
  try{
    var th=await rpc("listThreads",authPayload({}));
    inboxThreads=Array.isArray(th.threads)?th.threads:[];
    var total=0;
    inboxThreads.forEach(function(t){ total+=+t.unread||0; });
    try{ setFaviconMessageCount(total); }catch(e){}
    var badge=$("inboxUnread"), fabBadge=$("chatFabBadge");
    [badge,fabBadge].forEach(function(b){
      if(!b) return;
      if(total>0){ b.textContent=String(Math.min(99,total)); b.classList.remove("hidden"); }
      else b.classList.add("hidden");
    });
    if(!badgeOnly){
      renderInboxThreads();
      setThreadHead(null);
    }
    return total;
  }catch(e){ return 0; }
}
window.openThread=async function(uid,quiet){
  inboxOther=String(uid||"");
  var sel=$("inContact"); if(sel) sel.value=inboxOther;
  setThreadHead(null);
  renderInboxThreads();
  var box=$("msgBox");
  if(!inboxOther){
    if(box) box.innerHTML=inboxEmptyHtml("Select a conversation","Choose a contact to view messages.");
    return;
  }
  var cached=inboxMsgCache[inboxOther];
  if(cached&&cached.length) renderInboxMessages(cached);
  else if(!quiet&&box) box.innerHTML="<div class='inbox-empty'><span class='spin'></span><span class='muted' style='display:block;margin-top:8px'>Loading messages...</span></div>";
  try{
    var r=await rpc("listMessages",authPayload({withUid:inboxOther}));
    var list=Array.isArray(r.messages)?r.messages:[];
    inboxMsgCache[inboxOther]=list;
    renderInboxMessages(list);
    if(!quiet) setInboxStatus("");
    refreshThreads();
  }catch(e){
    if(!quiet) setInboxStatus(friendlyErr(e), true);
  }
};
window.sendMsgUI=async function(){
  var inp=$("msgInput"); if(!inp) return;
  var t=inp.value.trim();
  var sel=$("inContact");
  var to=String(inboxOther||(sel?sel.value:"")||"");
  if(!to){ setInboxStatus("Pick a contact before sending a message.", true); if(sel) sel.focus(); return; }
  if(!t) return;
  var btn=$("msgSendBtn");
  inp.value="";
  if(btn) btn.disabled=true;
  setInboxStatus("Sending...");
  try{
    await rpc("sendMessage",authPayload({to:to,text:t}));
    await openThread(to,true);
    setInboxStatus("");
    inp.focus();
  }catch(e){
    inp.value=t;
    setInboxStatus(friendlyErr(e), true);
  }finally{
    if(btn) btn.disabled=false;
  }
};
async function pollInbox(){
  if(!authToken||!currentUser) return;
  if(!$("inboxBox")||$("inboxBox").classList.contains("hidden")) return;
  try{
    var th=await rpc("listThreads",authPayload({}));
    var threads=Array.isArray(th.threads)?th.threads:[];
    inboxThreads=threads;
    var total=0; threads.forEach(function(t){ total+=+t.unread||0; });
    var badge=$("inboxUnread"), fabBadge=$("chatFabBadge");
    [badge,fabBadge].forEach(function(b){ if(!b) return; if(total>0){ b.textContent=String(Math.min(99,total)); b.classList.remove("hidden"); } else b.classList.add("hidden"); });
    renderInboxThreads();
    if(inboxOther){
      var r=await rpc("listMessages",authPayload({withUid:inboxOther}));
      var list=Array.isArray(r.messages)?r.messages:[];
      var last=list[list.length-1];
      var lastId=last?String(last.id||last.ts||""):"";
      var box=$("msgBox");
      if(box&&box.getAttribute("data-last")!==lastId){
        inboxMsgCache[inboxOther]=list;
        renderInboxMessages(list);
      }
    }
  }catch(e){}
}

/* ---------- complaints & feedback ---------- */
window.fileComplaintUI=async function(){
  var m=$("cpMsg"); m.textContent="Sending...";
  var t=$("cpText").value.trim();
  if(!t){ m.textContent="Write your message first."; return; }
  try{
    await rpc("fileComplaint",authPayload({kind:$("cpKind").value,againstUid:$("cpAgainst").value,text:t}));
    m.textContent="✓ Sent. Admin will review and reply here.";
    $("cpText").value=""; loadComplaints(); toast("Sent to admin.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.fileComplaintUI=async function(){
  var m=$("cpMsg"), field=$("cpText"), kind=$("cpKind");
  if(!currentUser||currentUser.role!=="teacher"){ if(m) m.textContent="Please log in with your teacher account."; return; }
  if(!field||!kind){ if(m) m.textContent="The complaint form is unavailable. Please refresh."; return; }
  var t=field.value.trim();
  if(!t){ if(m) m.textContent="Write your message first."; return; }
  if(m) m.textContent="Sending...";
  try{
    await rpc("fileComplaint",authPayload({kind:kind.value,againstUid:$("cpAgainst")?$("cpAgainst").value:"",text:t}));
    if(m) m.textContent="✓ Sent. Admin will review and reply here.";
    field.value="";
    await loadComplaints();
    toast("Sent to admin.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};
window.loadComplaints=async function(){
  var box=$("compList"); if(!box||!currentUser) return;
  box.innerHTML="<span class='spin'></span> Loading...";
  try{
    var me=currentUser, admin=isAdmin()||!!currentUser.is_staff||currentUser.role==="staff";
    var r=await rpc("listComplaints",authPayload({}));
    var rows=r.complaints||[];
    if($("cpAgainst")&&currentUser.role==="teacher"){
      try{
        var ct=await rpc("listContacts",authPayload({}));
        var sel=$("cpAgainst"), pv=sel.value;
        sel.innerHTML="<option value=''>General (to admin)</option>";
        (ct.contacts||[]).forEach(function(u){
          if(u.role==="teacher"||u.role==="admin"){
            var o=document.createElement("option"); o.value=u.id; o.textContent=u.name; sel.appendChild(o);
          }
        });
        if(pv) sel.value=pv;
      }catch(contactError){ /* The complaint list remains usable if contacts fail to load. */ }
    }
    if(!rows.length){ box.innerHTML="<span class='muted'>No feedback or complaints yet.</span>"; return; }
    box.innerHTML=rows.map(function(c){
      var canReply=admin||(me.role==="teacher"&&c.againstUid===me.id);
      var cid=String(c.id||"").replace(/^CP-/i,"").replace(/[^0-9]/g,"");
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<b>"+esc(c.kind==="feedback"?"Feedback":"Complaint")+"</b> <span class='pill "+(c.status==="resolved"?"paid":"pending")+"'>"+esc(String(c.status||"open").toUpperCase())+"</span><br>"+
        "<span class='muted'>From "+esc(c.fromName)+(c.againstName?" • about "+esc(c.againstName):"")+" • "+(c.ts?new Date(c.ts).toLocaleString():"")+"</span><br>"+
        "<div style='margin:4px 0;white-space:pre-wrap'>"+esc(c.text)+"</div>"+
        (c.reply?"<div style='background:#f6fbf8;border-radius:8px;padding:6px;white-space:pre-wrap'><b>Reply:</b> "+esc(c.reply)+"</div>":"")+
        (canReply?"<div style='display:flex;gap:6px;margin-top:6px;flex-wrap:wrap'><input placeholder='Write reply...' id='rpl_"+cid+"' value='"+esc(c.reply||"")+"' style='flex:1;min-width:180px'><button type='button' class='btn line small' onclick=\"respondComplaintUI('"+cid+"',false)\">Reply</button>"+(admin?"<button type='button' class='btn green small' onclick=\"respondComplaintUI('"+cid+"',true)\">Resolve</button>":"")+"</div>":"")+
        "</div>";
    }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.respondComplaintUI=async function(id,resolve){
  var el=$("rpl_"+id), reply=el?el.value.trim():"";
  if(!resolve&&!reply){ toast("Write a reply before sending."); if(el) el.focus(); return; }
  var buttons=el&&el.parentElement?el.parentElement.querySelectorAll("button"):[];
  Array.prototype.forEach.call(buttons,function(b){b.disabled=true;});
  try{
    var result=await rpc("respondComplaint",authPayload({id:id,reply:reply,resolve:!!resolve}));
    if(result&&result.ok===false) throw new Error(result.error||"Could not update this issue.");
    await loadComplaints();
    toast(resolve?"Issue resolved.":"Reply sent.");
  }catch(e){
    Array.prototype.forEach.call(buttons,function(b){b.disabled=false;});
    toast(friendlyErr(e));
  }
};

/* ---------- teaching materials ---------- */
window.toggleMaterialForm=function(){
  var f=$("matForm"), btn=$("matToggleBtn");
  if(!f) return;
  var opening=f.classList.contains("hidden");
  f.classList.toggle("hidden",!opening);
  if(btn) btn.textContent=opening?"- Close form":"+ Add Material";
  if(opening&&$("mtTitle2")) $("mtTitle2").focus();
};
window.saveMaterialUI=async function(){
  var m=$("mtMsg2"); m.textContent="Publishing...";
  var title=$("mtTitle2").value.trim();
  if(!title){ m.textContent="Title required."; return; }
  try{
    await rpc("saveMaterial",authPayload({title:title,course:$("mtCourse").value,kind:$("mtKind").value,body:$("mtBody").value,url:$("mtUrl").value.trim()}));
    m.textContent="✓ Published."; $("mtTitle2").value=""; $("mtBody").value=""; $("mtUrl").value="";
    toggleMaterialForm();
    loadMaterials(); toast("Material published.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.loadMaterials=async function(){
  var box=$("matList"); if(!box||!currentUser) return;
  box.innerHTML="<span class='spin'></span> Loading...";
  try{
    var r=await rpc("listMaterials",authPayload({}));
    if(!r.materials.length){ box.innerHTML="<span class='muted'>No materials yet."+((isTeacher()||isAdmin())?" Click '+ Add Material' above to publish notes or download links.":" Your teachers will publish study materials here.")+"</span>"; return; }
    box.innerHTML=r.materials.map(function(mt){
      var href=(mt.kind!=="text")?safeUrl(mt.url):"";
      var link=href?("<div style='margin-top:6px'><a class='btn line small' href='"+esc(href)+"' target='_blank' rel='noopener noreferrer'>📥 Download / Open "+esc(mt.kind)+"</a></div>"):"";
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0;font-size:13px;background:#fff'>"+
        "<div style='display:flex;justify-content:space-between;align-items:flex-start;gap:8px'><div><b>"+esc(mt.title)+"</b> <span class='tag'>"+esc(mt.kind)+"</span> "+(mt.course?"<span class='tag'>"+esc(mt.course)+"</span>":"")+"</div>"+
        ((isAdmin()||isTeacher())?iconBtn("delMaterialUI('"+mt.id+"')",ICON_TRASH,"Delete material",true):"")+"</div>"+
        (mt.body?"<div style='white-space:pre-wrap;margin-top:6px;color:var(--ink-soft);line-height:1.5'>"+esc(mt.body)+"</div>":"")+link+
        "<div class='muted' style='font-size:11px;margin-top:6px'>Published by "+esc(mt.by||"Academy")+"</div>"+
        "</div>";
    }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.delMaterialUI=async function(id){
  if(window.confirm && !confirm("Delete this material?")) return;
  try{ await rpc("deleteMaterial",authPayload({id:id})); loadMaterials(); toast("Material deleted."); }catch(e){ toast(friendlyErr(e)); }
};

/* ---------- payroll ---------- */
window.savePayrollUI=async function(){
  var m=$("payrollMsg"); m.textContent="Saving...";
  try{
    await rpc("savePayroll",authPayload({teacherUid:$("prTeacher").value,amount:+$("prAmount").value||0,period:$("prPeriod").value.trim()||"Monthly",note:$("payrollNote").value.trim()}));
    m.textContent="✓ Added."; loadPayrolls(); toast("Salary added.");
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.loadPayrolls=async function(){
  var box=$("payList"), tot=$("payTotal");
  if(!box||!currentUser) return;
  try{
    if(isAdmin()){
      var ct=await rpc("listContacts",authPayload({}));
      var sel=$("prTeacher");
      if(sel){ var pv=sel.value; sel.innerHTML=""; ct.contacts.forEach(function(u){ if(u.role==="teacher"){ var o=document.createElement("option"); o.value=u.id; o.textContent=u.name; sel.appendChild(o); } }); if(pv) sel.value=pv; }
    }
    var r=await rpc("listPayrolls",authPayload({}));
    if(!r.payrolls.length){ box.innerHTML="<span class='muted'>No salary records yet."+(isAdmin()?" Add the first one above.":" Admin adds your salary here each month.")+"</span>"; if(tot) tot.textContent=""; return; }
    var pend=r.payrolls.filter(function(p){return p.status!=="paid";}).reduce(function(s,p){return s+p.amount;},0);
    var paid=r.payrolls.filter(function(p){return p.status==="paid";}).reduce(function(s,p){return s+p.amount;},0);
    if(tot) tot.innerHTML="Pending: <b style='color:#a00'>$"+pend+"</b> • Paid: <b style='color:var(--green)'>$"+paid+"</b>";
    var admin=isAdmin();
    box.innerHTML=r.payrolls.map(function(p){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<b>$"+p.amount+"</b> — "+esc(p.teacherName)+" <span class='pill "+(p.status==="paid"?"paid":"pending")+"'>"+esc(p.status.toUpperCase())+"</span><br>"+
        "<span class='muted'>"+esc(p.period)+(p.note?" • "+esc(p.note):"")+(p.paidAt?" • paid "+new Date(p.paidAt).toLocaleDateString():"")+"</span><br>"+
        (admin&&p.status!=="paid"?"<button class='btn green small' onclick=\"payPayrollUI('"+p.id+"')\">Mark paid</button> ":"")+
        (admin?iconBtn("delPayrollUI('"+p.id+"')",ICON_TRASH,"Delete salary record",true):"")+
        "</div>";
    }).join("");
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.payPayrollUI=async function(id){
  try{ await rpc("payPayroll",authPayload({id:id})); loadPayrolls(); toast("Salary marked paid."); }
  catch(e){ toast(friendlyErr(e)); }
};
window.delPayrollUI=async function(id){
  if(window.confirm && !confirm("Delete this salary record?")) return;
  try{ await rpc("deletePayroll",authPayload({id:id})); loadPayrolls(); }catch(e){ toast(friendlyErr(e)); }
};

/* ---------- admin observe ---------- */
var lastStudentRegs=[], editingStudentId="", lastStudentTotal=0;
window.loadStudents=async function(){
  var box=$("studentList"); if(!box||!isAdmin()) return;
  var sc=$("nsCourse");
  if(sc){
    var pv=sc.value, courses=activeCourses();
    sc.innerHTML="<option value=''>"+(courses.length?"— select —":"No active courses configured")+"</option>";
    courses.forEach(function(c){ var o=document.createElement("option"); o.value=c.name; o.textContent=c.name; sc.appendChild(o); });
    sc.disabled=!courses.length;
    if(pv) sc.value=pv;
  }
  box.innerHTML="<span class='spin'></span> Loading students...";
  try{
    var r=await rpc("listRegs",authPayload({limit:80,offset:0}));
    lastStudentRegs=r.regs||[];
    lastStudentTotal=Number(r.total||lastStudentRegs.length);
    renderStudentRows();
    fillTeacherOptions(lastStudentRegs.map(function(x){ return x.teacher; }));
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.renderStudentRows=function(){
  var box=$("studentList"); if(!box) return;
  var q=(($("studentSearch")&&$("studentSearch").value)||"").trim().toLowerCase();
  var rows=lastStudentRegs.filter(function(x){
    if(!q) return true;
    return ((x.studentName||"")+" "+(x.id||"")+" "+(x.course||"")+" "+(x.teacher||"")+" "+(x.parentName||"")+" "+(x.phone||"")).toLowerCase().indexOf(q)>=0;
  });
  var cc=$("studentCount"); if(cc) cc.textContent="("+lastStudentRegs.length+" of "+lastStudentTotal+" loaded)";
  if(!rows.length){
    box.innerHTML="<span class='muted'>No students found in the loaded records.</span>";
    if(lastStudentRegs.length<lastStudentTotal) box.insertAdjacentHTML("beforeend","<div style='margin-top:10px'><button class='btn line small' onclick='loadMoreStudents()'>Load more students</button></div>");
    return;
  }
  box.innerHTML=rows.map(function(x){
    return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
      "<div style='display:flex;gap:8px;align-items:flex-start'><div style='flex:1;min-width:0'>"+
      "<b>"+esc(x.studentName||"—")+"</b> <span class='muted'>"+esc(x.id||"")+"</span>"+
      "</div><div style='display:flex;gap:5px;flex-shrink:0'>"+
      iconBtn("viewStudent('"+esc(x.id)+"')",ICON_EYE,"View details",false,"sm")+
      iconBtn("editStudent('"+esc(x.id)+"')",ICON_EDIT,"Edit student",false,"sm")+
      iconBtn("teachStudent('"+esc(x.id)+"')",ICON_VIDEO,"Join class",false,"sm")+
      iconBtn("delStudent('"+esc(x.id)+"')",ICON_TRASH,"Delete student",true,"sm")+"</div></div>"+
      "<div class='muted'>"+esc(x.course||"—")+(x.teacher?" • "+esc(x.teacher):" • <span class='pill pending'>teacher TBD</span>")+(x.slot?" • "+esc(x.slot):"")+"</div>"+
      "<div style='margin-top:6px'><button class='btn line small' onclick=\"schedStudent('"+esc(x.id)+"')\">Schedule class</button></div></div>";
  }).join("");
  if(lastStudentRegs.length<lastStudentTotal){
    box.insertAdjacentHTML("beforeend","<div style='margin-top:10px;text-align:center'><button class='btn line small' onclick='loadMoreStudents()'>Load more students ("+(lastStudentTotal-lastStudentRegs.length)+" remaining)</button></div>");
  }
};
window.loadMoreStudents=async function(){
  if(!isAdmin()||lastStudentRegs.length>=lastStudentTotal) return;
  var box=$("studentList"); if(box) box.insertAdjacentHTML("beforeend","<div class='muted' id='studentMoreLoading'>Loading more students...</div>");
  try{
    var r=await rpc("listRegs",authPayload({limit:80,offset:lastStudentRegs.length}));
    lastStudentRegs=lastStudentRegs.concat(r.regs||[]);
    lastStudentTotal=Number(r.total||lastStudentTotal);
    var loading=$("studentMoreLoading"); if(loading) loading.remove();
    fillTeacherOptions(lastStudentRegs.map(function(x){return x.teacher;}));
    renderStudentRows();
  }catch(e){
    var loading=$("studentMoreLoading"); if(loading) loading.textContent=friendlyErr(e);
  }
};
window.schedStudent=function(id){
  var row=null;
  for(var i=0;i<lastStudentRegs.length;i++){ if(lastStudentRegs[i].id===id){ row=lastStudentRegs[i]; break; } }
  showView("admin");
  switchAdminTab("classes");
  setTimeout(function(){
    if($("scStudent")) $("scStudent").value=id;
    if(row&&$("scCourse")&&row.course) $("scCourse").value=row.course;
    if($("scWhen")) $("scWhen").focus();
    if($("cardSched")) $("cardSched").scrollIntoView();
  },60);
};
window.toggleStudentForm=function(){
  var w=$("studentFormWrap"); if(!w) return;
  var opening=w.classList.contains("hidden");
  w.classList.toggle("hidden",!opening);
  if(opening){ cancelStudentEdit(); if($("nsName")) $("nsName").focus(); w.scrollIntoView(); }
};
window.cancelStudentEdit=function(){ editingStudentId=""; ["nsName","nsParent","nsPhone","nsEmail","nsPassword","nsTeacher","nsSlot","nsAge"].forEach(function(id){ var el=$(id); if(el) el.value=""; }); if($("nsCourse")) $("nsCourse").value=""; if($("nsGender")) $("nsGender").value=""; $("nsSaveBtn").textContent="Add Student"; var m=$("nsMsg"); if(m) m.textContent=""; };
window.editStudent=function(id){
  var x=null; for(var i=0;i<lastStudentRegs.length;i++){ if(lastStudentRegs[i].id===id){ x=lastStudentRegs[i]; break; } }
  if(!x) return;
  editingStudentId=id;
  var w=$("studentFormWrap"); if(w) w.classList.remove("hidden");
  $("nsName").value=x.studentName||""; $("nsParent").value=x.parentName||""; $("nsPhone").value=x.phone||"";
  if($("nsEmail")) $("nsEmail").value=x.email||"";
  if($("nsPassword")) $("nsPassword").value="";
  if($("nsCourse")) $("nsCourse").value=x.course||"";
  $("nsTeacher").value=x.teacher||""; $("nsSlot").value=x.slot||""; $("nsAge").value=x.age||"";
  if($("nsGender")) $("nsGender").value=x.gender||"";
  $("nsSaveBtn").textContent="Save Changes";
  if(w) w.scrollIntoView();
  if($("nsName")) $("nsName").focus();
};
window.saveStudentForm=async function(){
  var m=$("nsMsg"); m.textContent="Saving...";
  var payload=authPayload({id:editingStudentId||undefined,studentName:$("nsName").value.trim(),parentName:$("nsParent").value.trim(),phone:$("nsPhone").value.trim(),email:$("nsEmail")?$("nsEmail").value.trim():"",password:$("nsPassword")?$("nsPassword").value:"",course:$("nsCourse").value,teacher:$("nsTeacher").value.trim(),slot:$("nsSlot").value.trim(),age:$("nsAge").value.trim(),gender:$("nsGender")?$("nsGender").value:""});
  if(!payload.studentName||!payload.course){ m.textContent=activeCourses().length?"Student name + course required.":"No active courses are configured. Add a course in Admin → Courses first."; return; }
  if(!editingStudentId&&!payload.email){ m.textContent="Enter a parent or student login email so this student can sign in."; return; }
  try{
    var r=await rpc("saveReg",payload);
    cancelStudentEdit();
    try{ await loadStudents(); }catch(refreshError){}
    if(window.trialPendingBookingId){
      var bookingId=window.trialPendingBookingId;
      switchAdminTab("home");
      try{
        await loadRequests();
        var studentField=$("tbs_"+bookingId);
        if(studentField){
          studentField.value=r.id;
          toast(r.existing?"Existing admission linked to the trial request.":"Login-ready admission created. Share any new temporary password privately.");
        }else{
          toast("Admission saved. Copy Student ID "+r.id+" into the trial request.");
        }
      }catch(refreshError){
        toast("Admission saved. Student ID: "+r.id+". Enter it manually in the trial request.");
      }
      window.trialPendingBookingId="";
    }else{
      m.textContent="✓ Saved — Student ID "+r.id;
      toast("Student saved.");
    }
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.delStudent=async function(id){
  if(window.confirm && !confirm("Delete this student admission? Progress linked to this ID is removed too.")) return;
  try{ await rpc("deleteReg",authPayload({id:id})); closeStudentDetail(); await loadStudents(); toast("Student deleted."); }catch(e){ toast(friendlyErr(e)); }
};
window.teachStudent=function(id){
  if($("cRoom")) $("cRoom").value=id;
  if($("cName")&&!$("cName").value.trim()&&currentUser) $("cName").value=currentUser.name;
  showView("classroom"); toast("Room set to "+id+" — pick your role and Join.");
};
window.closeStudentDetail=function(){ var d=$("studentDetail"); if(d){ d.classList.add("hidden"); d.innerHTML=""; } };
window.viewStudent=async function(sid){
  var d=$("studentDetail"); if(!d) return;
  d.classList.remove("hidden");
  d.innerHTML="<span class='spin'></span> Gathering..."; d.scrollIntoView();
  try{
    var x=null; for(var i=0;i<lastStudentRegs.length;i++){ if(lastStudentRegs[i].id===sid){ x=lastStudentRegs[i]; break; } }
    var pro=await rpc("getProgress",{studentId:sid});
    var att={attempts:[]}, inv={invoices:[]}, les={lessons:[]};
    var teacherViewer=!!(currentUser&&currentUser.role==="teacher");
    try{ att=await rpc("myAttempts",authPayload({studentId:sid})); }catch(e){}
    // Teachers must not see student fee/invoice data at all.
    if(!teacherViewer){ try{ inv=await rpc("listInvoices",authPayload({})); }catch(e){} }
    try{ les=await rpc("listLessons",authPayload({from:Date.now()-90*86400000,to:Date.now()+90*86400000})); }catch(e){}
    var p=pro.progress||{};
    var myInv=(inv.invoices||[]).filter(function(v){return v.studentId===sid;});
    var due=myInv.filter(function(v){return v.status!=="paid";}).length;
    var myLes=(les.lessons||[]).filter(function(L){
      if(lessonCancelled(L)) return false;
      return L.studentId===sid||((L.students instanceof Array)&&L.students.some(function(s){ return s.studentId===sid; }));
    });
    var attN=myLes.filter(function(L){
      if(L.attended&&Object.prototype.hasOwnProperty.call(L.attended,sid)) return !!L.attended[sid];
      /* Legacy individual lessons had only one shared sIn timestamp. */
      return L.studentId===sid&&!!L.sIn;
    }).length;
    var atts=att.attempts||[];
    d.innerHTML="<div style='display:flex;gap:8px;align-items:center'><b style='flex:1'>"+esc((x&&x.studentName)||sid)+"</b> <span class='muted'>"+esc(sid)+"</span><button class='btn line small' onclick=\"closeStudentDetail()\">Close</button></div>"+
      "<div style='font-size:13px;margin:6px 0'><b>Progress:</b> Sabaq "+esc(p.sabaq||"—")+" • Sabqi "+esc(p.sabqi||"—")+" • Manzil "+esc(p.manzil||"—")+(p.note?" • note: "+esc(p.note):"")+"<br>"+
      "<b>Attendance:</b> "+attN+"/"+myLes.length+" recent classes joined<br>"+
      "<b>Quizzes:</b> "+atts.length+(atts.length?" (latest: "+atts[atts.length-1].score+"/"+atts[atts.length-1].total+")":"")+"<br>"+
      (teacherViewer?"":"<b>Fees:</b> "+myInv.length+" invoices, "+due+" unpaid</div>")+
      (teacherViewer?"</div>":"")+
      "<h4 style='margin:8px 0 4px'>Update progress</h4>"+
      "<div class='row2'><div><label class='f'>Sabaq</label><input id='sdSabaq' value='"+esc(p.sabaq||"")+"'></div><div><label class='f'>Sabqi</label><input id='sdSabqi' value='"+esc(p.sabqi||"")+"'></div></div>"+
      "<div class='row2'><div><label class='f'>Manzil</label><input id='sdManzil' value='"+esc(p.manzil||"")+"'></div><div><label class='f'>Attendance (total)</label><input id='sdAtt' type='number' value='"+esc(String(p.attendance||0))+"'></div></div>"+
      "<label class='f'>Teacher note</label><input id='sdNote' value='"+esc(p.note||"")+"'>"+
      "<div style='display:flex;gap:8px;margin-top:8px;align-items:center'><button class='btn green small' onclick=\"saveStudentProgress('"+esc(sid)+"')\">Save progress</button><span id='sdMsg' class='muted'></span></div>";
    if($("sdAtt")) $("sdAtt").dataset.original=String(p.attendance||0);
  }catch(e){ d.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span> <button class='btn line small' onclick=\"closeStudentDetail()\">Close</button>"; }
};
window.saveStudentProgress=async function(sid){
  var m=$("sdMsg"); if(m) m.textContent="Saving...";
  try{
    var payload={studentId:sid,sabaq:$("sdSabaq").value,sabqi:$("sdSabqi").value,
      manzil:$("sdManzil").value,note:$("sdNote").value};
    var attendanceInput=$("sdAtt");
    if(attendanceInput&&attendanceInput.dataset.original!==undefined&&
       String(attendanceInput.value)!==attendanceInput.dataset.original){
      payload.attendance=+attendanceInput.value||0;
    }
    await rpc("updateProgress",authPayload(payload));
    if(attendanceInput) attendanceInput.dataset.original=String(attendanceInput.value);
    if(m) m.textContent="✓ Saved.";
    toast("Progress saved.");
  }catch(e){ if(m) m.textContent=friendlyErr(e); }
};

/* ---------- student home dashboard ---------- */
function stStatusMeta(status){
  var s=String(status||"").toLowerCase();
  if(s==="paid") return {label:"Paid",cls:"st-ok"};
  if(s==="pending_cash") return {label:"Cash requested",cls:"st-warn"};
  if(s==="unpaid") return {label:"Unpaid",cls:"st-bad"};
  if(s==="scheduled"||s==="live"||s==="ready"||s==="confirmed") return {label:s==="live"?"Live":s.charAt(0).toUpperCase()+s.slice(1),cls:"st-ok"};
  if(s==="open"||s==="pending"||s==="requested") return {label:s.charAt(0).toUpperCase()+s.slice(1),cls:"st-warn"};
  if(s==="cancelled"||s==="canceled"||s==="ended") return {label:s.charAt(0).toUpperCase()+s.slice(1),cls:"st-muted"};
  return {label:status||"—",cls:"st-muted"};
}
function fmtWhen(ts){
  if(!ts) return "—";
  try{
    var d=new Date(+ts); if(isNaN(d.getTime())) return "—";
    return d.toLocaleString([], {weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
  }catch(e){ return "—"; }
}
function fmtMoney(n){ var v=Number(n||0); return "$"+(isFinite(v)?(Math.round(v*100)/100).toString():"0"); }
window.loadStudentSelf=async function(){
  var box=$("stSelf"); if(!box) return;
  if(!currentUser||currentUser.role!=="student"){ box.innerHTML="<span class='muted'>Login with your student account to see your dashboard.</span>"; return; }
  box.innerHTML="<div class='card'><span class='spin'></span> Loading your dashboard...</div>";
  try{
    var results=await Promise.allSettled([
      rpc("myRegs",authPayload({})),
      rpc("listLessons",authPayload({from:Date.now()-7*86400000,to:Date.now()+90*86400000})),
      rpc("listInvoices",authPayload({})),
      rpc("listClassRequests",authPayload({})),
      rpc("myCerts",authPayload({}))
    ]);
    var regsRes=results[0].status==="fulfilled"?results[0].value:{};
    var lesRes=results[1].status==="fulfilled"?results[1].value:{};
    var invRes=results[2].status==="fulfilled"?results[2].value:{};
    var reqRes=results[3].status==="fulfilled"?results[3].value:{};
    var certRes=results[4].status==="fulfilled"?results[4].value:{};
    var regs=(regsRes&&regsRes.regs)||[];
    if(!regs.length){
      box.innerHTML="<div class='st-empty card'><div class='st-empty-icon'>🎓</div><h3 style='margin:0 0 6px'>No admission linked yet</h3><p class='muted' style='margin:0'>Ask the admin to link your Student ID to this login. Once linked, your classes, progress, fees, and certificates will appear here.</p></div>";
      return;
    }
    var reg=regs[0];
    var sid=reg.id||reg.studentId||"";
    var si=$("stSid"); if(si) si.value=sid;
    var progRes=await Promise.allSettled([rpc("getProgress",authPayload({studentId:sid}))]);
    var p=(progRes[0].status==="fulfilled"&&progRes[0].value&&progRes[0].value.progress)||null;
    var lessons=((lesRes&&lesRes.lessons)||[]).filter(function(L){
      var roster=(L.students instanceof Array)?L.students:[];
      return L.studentId===sid || L.studentUid===currentUser.id || roster.some(function(s){return s.studentId===sid||s.studentUid===currentUser.id;});
    }).sort(function(a,b){return (+a.startTs||0)-(+b.startTs||0);});
    var now=Date.now();
    var upcoming=lessons.filter(function(L){ var st=String(L.status||"").toLowerCase(); return st!=="cancelled"&&st!=="canceled"&&st!=="ended" && (+L.startTs||0) + ((+L.durMin||30)+30)*60000 >= now; });
    var next=upcoming[0]||null;
    var invoices=((invRes&&invRes.invoices)||[]).filter(function(v){ return !sid || v.studentId===sid || v.studentCode===sid; });
    var unpaid=invoices.filter(function(v){ var s=String(v.status||"").toLowerCase(); return s!=="paid"; });
    var reqs=((reqRes&&reqRes.requests)||[]).filter(function(r){ return !sid || r.studentId===sid || r.studentCode===sid; });
    var activeReq=reqs.find(function(r){ return ["open","ready","confirmed","scheduled"].indexOf(String(r.status||"").toLowerCase())>-1; }) || reqs[0];
    var certs=(certRes&&certRes.certs)||[];
    var joinable=next && !!next.teacher && ["cancelled","canceled","ended"].indexOf(String(next.status||"").toLowerCase())<0 && now>=((+next.startTs||0)-30*60000) && now<=((+next.startTs||0)+((+next.durMin||30)+30)*60000);
    var payLocked=unpaid.length>0;
    var firstName=esc((reg.studentName||currentUser.name||"Student").split(/\s+/)[0]);
    var reqMeta=activeReq?stStatusMeta(activeReq.status):{label:"No request",cls:"st-muted"};
    var nextMeta=next?stStatusMeta(next.status):{label:"No class",cls:"st-muted"};
    var progressHtml="";
    if(p){
      progressHtml='<div class="st-progress-grid">'+
        '<div class="st-progress-item"><span>Sabaq</span><b>'+esc(p.sabaq||"—")+'</b></div>'+
        '<div class="st-progress-item"><span>Sabqi</span><b>'+esc(p.sabqi||"—")+'</b></div>'+
        '<div class="st-progress-item"><span>Manzil</span><b>'+esc(p.manzil||"—")+'</b></div>'+
        '<div class="st-progress-item"><span>Classes attended</span><b>'+esc(String(p.attendance||0))+'</b></div>'+
        '<div class="st-progress-item"><span>Latest quiz</span><b>'+esc(p.quizTitle?(String(+p.quizScore||0)+"/"+String(+p.quizTotal||0)):"—")+'</b></div>'+
      '</div>'+
      (p.note?'<div class="st-note"><span>Teacher note</span><p>'+esc(p.note)+'</p></div>':'<div class="st-note st-note-empty"><span>Teacher note</span><p>No note yet. Your teacher will add guidance after class.</p></div>');
    } else {
      progressHtml='<div class="st-note st-note-empty"><span>Progress</span><p>No progress yet — your teacher will update Sabaq, Sabqi, Manzil, and notes after class.</p></div>';
    }
    var nextHtml=next?(
      '<div class="st-next-card">'+
        '<div class="st-next-top"><div><div class="st-kicker">Next class</div><h3>'+esc(next.course||next.title||"Class")+'</h3><div class="muted">'+esc(next.teacher?"With "+next.teacher:"Teacher to be assigned")+' · '+esc(String(next.durMin||30))+' min</div></div><span class="st-badge '+nextMeta.cls+'">'+esc(nextMeta.label)+'</span></div>'+
        '<div class="st-next-meta">'+
          '<div><span>When</span><b>'+esc(fmtWhen(next.startTs))+'</b></div>'+
          '<div><span>Room</span><b>'+esc(next.room||"—")+'</b></div>'+
          '<div><span>Join</span><b>'+esc(joinable?"Open now":"Opens 30 min before")+'</b></div>'+
        '</div>'+
        '<div class="st-actions">'+
          (joinable && !payLocked ? studentStartButton(next,sid,next.room||sid) : '')+
          '<button class="btn line small" onclick="switchStudentTab(\'classes\')">All classes</button>'+
        '</div>'+
      '</div>'
    ):(
      '<div class="st-next-card st-next-empty"><div class="st-kicker">Next class</div><h3>No upcoming class yet</h3><p class="muted">Send your preferred times in Availability. Once admin assigns a teacher, your class appears here.</p><div class="st-actions"><button class="btn green small" onclick="switchStudentTab(\'availability\')">Send availability</button><button class="btn line small" onclick="switchStudentTab(\'classes\')">View classes</button></div></div>'
    );
    var reqHtml='<div class="st-panel"><div class="st-panel-head"><h4>Availability request</h4><span class="st-badge '+reqMeta.cls+'">'+esc(reqMeta.label)+'</span></div>'+
      (activeReq?'<p class="muted" style="margin:0 0 10px">'+esc(activeReq.course||reg.course||"Course")+' · '+esc(activeReq.packageName||activeReq.packageMode||"Package")+(activeReq.note?' · '+esc(activeReq.note):'')+'</p>':'<p class="muted" style="margin:0 0 10px">No active request. Send 2-3 preferred times so admin can arrange your class.</p>')+
      '<div class="st-actions"><button class="btn line small" onclick="switchStudentTab(\'availability\')">'+(activeReq?'View request':'Send availability')+'</button></div></div>';
    box.innerHTML=
      '<div class="st-hero">'+
        '<div><div class="st-kicker">Welcome back</div><h2 class="st-hero-title">'+firstName+'\'s learning space</h2>'+
        '<p class="muted" style="margin:6px 0 0;max-width:720px">Track your next class, progress, and messages from one clean dashboard.</p>'+
        '<div class="st-hero-meta"><span class="st-chip">Student ID: <b>'+esc(sid)+'</b></span><span class="st-chip">'+esc(reg.course||"Course not set")+'</span>'+((reg.packageName||reg.package)?'<span class="st-chip">'+esc(reg.packageName||reg.package)+'</span>':'')+'</div></div>'+
        '<div class="st-actions st-hero-actions">'+
          (joinable && !payLocked ? studentStartButton(next,sid,next.room||sid) : '<button class="btn green small" onclick="switchStudentTab(\'classes\')">View classes</button>')+
          '<button class="btn line small" onclick="switchStudentTab(\'availability\')">Availability</button>'+
        '</div>'+
      '</div>'+
      '<div class="st-stats">'+
        '<div class="st-stat"><span class="st-stat-label">Next class</span><b>'+esc(next?fmtWhen(next.startTs):"Not scheduled")+'</b><small>'+esc(next?(next.teacher||"Teacher TBD"):"Send availability")+'</small></div>'+
        '<div class="st-stat"><span class="st-stat-label">Progress</span><b>'+esc(p?(String(p.attendance||0)+" classes"):"New")+'</b><small>'+esc(p?(("Sabaq "+(p.sabaq||"—"))):"Awaiting first update")+'</small></div>'+
        '<div class="st-stat"><span class="st-stat-label">Certificates</span><b>'+esc(String(certs.length||0))+'</b><small>'+esc(certs.length?"Available to view":"Issued after completion")+'</small></div>'+
      '</div>'+
      '<div class="st-grid">'+
        '<div class="st-col-main">'+nextHtml+
          '<div class="st-panel"><div class="st-panel-head"><h4>Learning progress</h4></div>'+progressHtml+'</div>'+
        '</div>'+
        '<div class="st-col-side">'+reqHtml+
          '<div class="st-panel"><div class="st-panel-head"><h4>Quick actions</h4></div><div class="st-quick">'+
            '<button class="st-quick-btn" onclick="switchStudentTab(\'homework\')"><span>Homework</span><small>View and submit assignments</small></button>'+
            '<button class="st-quick-btn" onclick="switchStudentTab(\'quizzes\')"><span>Quizzes</span><small>Practice and test yourself</small></button>'+
            '<button class="st-quick-btn" onclick="openChatDock()"><span>Messages</span><small>Open chat on the right</small></button>'+
            '<button class="st-quick-btn" onclick="switchStudentTab(\'certs\')"><span>Certificates</span><small>View issued certificates</small></button>'+
          '</div></div>'+
        '</div>'+
      '</div>';
  }catch(e){ box.innerHTML="<div class='card'><span class='muted'>"+esc(friendlyErr(e))+"</span></div>"; }
};
window.studentProgress=async function(){
  var sid=($("stSid")||{}).value||"";
  var box=$("stProg");
  if(!box) return;
  if(!sid){ box.innerHTML=""; return; }
  try{
    var r=await rpc("getProgress",authPayload({studentId:sid}));
    var p=r.progress;
    box.innerHTML=p?("<b>Sabaq:</b> "+esc(p.sabaq||"—")+"<br><b>Sabqi:</b> "+esc(p.sabqi||"—")+"<br><b>Manzil:</b> "+esc(p.manzil||"—")+"<br><b>Classes:</b> "+esc(String(p.attendance||0))+"<br><b>Note:</b> "+esc(p.note||"")+quizProgressLine(p)):"";
    box.style.display="none";
  }catch(e){ box.innerHTML=""; box.style.display="none"; }
};

/* ---------- certificates ---------- */
window.toggleCertFormUI=function(){
  var f=$("certForm"); if(!f) return;
  var opening=f.classList.contains("hidden");
  f.classList.toggle("hidden",!opening);
  if(opening&&$("cfStudent")) $("cfStudent").focus();
};
window.loadAdminCerts=async function(){
  var box=$("adminCertList"), msg=$("certAdminMsg");
  if(!box||!isAdmin()) return;
  if(msg) msg.textContent="Loading...";
  try{
    var r=await rpc("listCertificates",authPayload({}));
    var rows=(r instanceof Array)?r:((r&&r.certs)||[]);
    if(msg) msg.textContent=rows.length+" certificate(s)";
    box.innerHTML=rows.length?rows.map(function(c){
      return "<div style='border:1px solid var(--line);border-radius:10px;padding:8px;margin:6px 0;font-size:13px'>"+
        "<b>"+esc(c.code)+"</b> — "+esc(c.studentName||c.studentId||"")+
        "<div class='muted'>"+esc(c.course||"")+(c.teacher?" • "+esc(c.teacher):"")+(c.ts?" • "+new Date(c.ts).toLocaleString():"")+"</div>"+
        (c.note?"<div class='muted'>"+esc(c.note)+"</div>":"")+"</div>";
    }).join(""):"<span class='muted'>No certificates issued yet.</span>";
  }catch(e){
    if(msg) msg.textContent="";
    box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>";
  }
};
window.issueCertUI=async function(){
  var m=$("cfMsg"); m.textContent="Issuing...";
  try{
    var r=await rpc("issueCertificate",authPayload({studentId:$("cfStudent").value,course:$("cfCourse").value,note:$("cfNote").value}));
    m.innerHTML="✓ Issued. Code: <b>"+esc(r.certificate.code)+"</b>";
    loadMyCerts(); if(isAdmin()) loadAdminCerts(); toast("Certificate issued: "+r.certificate.code);
  }catch(e){ m.textContent=friendlyErr(e); }
};
window.loadMyCerts=async function(){
  var box=$("myCerts"); if(!box||!currentUser) return;
  if(isTeacher()||isAdmin()) return;
  box.innerHTML="<span class='spin'></span> Loading results...";
  try{
    var r=await rpc("myCerts",authPayload({}));
    var rows=(r&&r.certs)||[];
    if(!rows.length){ box.innerHTML="<span class='muted'>No finalized course results have been published yet.</span>"; return; }
    box.innerHTML="<div class='table-wrap results-table-wrap'><table class='data-table results-table'><thead><tr><th>Child / Student</th><th>Course</th><th>Final result</th><th>Certificate</th></tr></thead><tbody>"+
      rows.map(function(c){
        return "<tr><td data-label='Child / Student'><span class='result-student-name'>"+esc(c.studentName||"—")+"</span></td><td data-label='Course'><span class='result-course-name'>"+esc(c.course||"—")+"</span></td><td data-label='Final result'><span class='result-status'>✓ Completed</span></td><td data-label='Certificate'><button type='button' class='btn line small result-certificate-btn' onclick='viewCertUI("+JSON.stringify(String(c.code||""))+")'>View / Download</button></td></tr>";
      }).join("")+"</tbody></table></div>";
  }catch(e){ box.innerHTML="<span class='muted'>"+esc(friendlyErr(e))+"</span>"; }
};
window.viewCertUI=function(code){
  var host=window.open("","_blank");
  if(!host){ toast("Allow pop-ups to view or download the certificate."); return; }
  rpc("verifyCertificate",{code:String(code||"")}).then(function(r){
    if(!r||!r.valid||!r.certificate){ host.close(); toast("Certificate could not be verified."); return; }
    var c=r.certificate;
    var html="<!doctype html><html><head><meta charset='utf-8'><title>"+esc(siteBrand())+" Certificate</title><style>body{font-family:Georgia,serif;background:#f4f1e9;padding:32px;color:#20251f}.paper{max-width:900px;margin:20px auto;background:#fffdf7;border:12px double #a58a50;padding:56px;text-align:center;min-height:520px;box-sizing:border-box}.brand{letter-spacing:5px;color:#8a713c;font:bold 17px Arial}.title{font-size:38px;margin:38px 0 18px;color:#263d31}.name{font-size:34px;border-bottom:1px solid #a58a50;display:inline-block;padding:8px 35px;margin:18px}.course{font-size:22px;margin:22px}.meta{margin-top:50px;color:#555}.code{font:13px Arial;color:#777;margin-top:25px}.print{display:block;margin:15px auto;padding:12px 20px;background:#263d31;color:white;border:0;border-radius:6px;cursor:pointer}@media print{body{background:white;padding:0}.paper{margin:0;max-width:none;min-height:95vh}.print{display:none}}</style></head><body><button class='print' onclick='window.print()'>Print / Save as PDF</button><main class='paper'><div class='brand'>"+esc(String(siteBrand()).toUpperCase())+"</div><h1 class='title'>Certificate of Completion</h1><p>This certificate is proudly presented to</p><div class='name'>"+esc(c.studentName)+"</div><p>for successfully completing the course</p><div class='course'>"+esc(c.course)+"</div><div class='meta'>"+(c.teacher?"Teacher: "+esc(c.teacher):"")+"<br>"+(c.ts?new Date(c.ts).toLocaleDateString():"")+"</div><div class='code'>Certificate ID: "+esc(c.code)+"</div></main></body></html>";
    host.document.open(); host.document.write(html); host.document.close();
  }).catch(function(){ host.close(); toast("Unable to load certificate."); });
};
window.verifyCertUI=async function(){
  var code=$("verifyInput").value.trim();
  var box=$("verifyResult");
  if(!code){ box.textContent="Enter a code."; return; }
  box.innerHTML="<span class='spin'></span> Verifying...";
  try{
    var r=await rpc("verifyCertificate",{code:code});
    if(r.valid){
      var c=r.certificate;
      box.innerHTML="<div style='border:2px solid var(--green);border-radius:12px;padding:12px;background:#f0faf5'>✓ <b>VALID CERTIFICATE</b><br>Student: <b>"+esc(c.studentName)+"</b><br>Course: "+esc(c.course)+"<br>Teacher: "+esc(c.teacher)+"<br><span class='muted'>Issued: "+new Date(c.ts).toLocaleDateString()+" • Code: "+esc(c.code)+"</span></div>";
    }else box.innerHTML="<div style='border:2px solid #a00;border-radius:12px;padding:12px'>✗ Invalid code — no such certificate.</div>";
  }catch(e){ box.textContent="Error: "+e.message; }
};

/* ---------- boot ---------- */
/* ---------- boot ---------- */
function boot(){
  try{ renderStatic(); }catch(e){ console.warn("renderStatic failed",e); }
  try{ renderSiteSettingsLinks(); }catch(e){ console.warn("site settings links failed",e); }
  try{ initMarquees(); }catch(e){ console.warn("marquees failed",e); }
  try{ initBoard(); }catch(e){ console.warn("board failed",e); }
  try{ initBookPointer(); }catch(e){ console.warn("pointer failed",e); }
  try{ initRteEditors(); }catch(e){ console.warn("rich-text editor failed",e); }
  try{ ensureSocket(); }catch(e){}
  try{ loadCatalog(); }catch(e){}
  /* Session restoration is awaited before the initial hash route is applied. */
  try{ setLang(LANG); }catch(e){}
  try{ var yr=new Date().getFullYear(); var hfy=$("homeFootYear"); if(hfy) hfy.textContent=yr; document.querySelectorAll(".portal-year").forEach(function(el){ el.textContent=yr; }); }catch(e){}
  try{ startNotifPoll(); }catch(e){}
  document.querySelectorAll("#mainNav button").forEach(function(b){
    b.onclick=function(){ showView(b.getAttribute("data-view")); };
  });
    var ci=$("chatInput"); if(ci) ci.addEventListener("keydown",function(e){ if(e.key==="Enter") sendChat(); });
  try{
    window.addEventListener("beforeunload",cleanupClassroomForPageExit);
    window.addEventListener("pagehide",cleanupClassroomForPageExit);
    window.addEventListener("pageshow",function(e){ if(e.persisted) classroomPageExitCleaned=false; });
  }catch(e){}
  var mi=$("msgInput"); if(mi) mi.addEventListener("keydown",function(e){ if(e.key==="Enter") sendMsgUI(); });
  var ic=$("inContact"); if(ic) ic.onchange=function(){ openThread(ic.value); };
  var st=$("showTrans"); if(st) st.onchange=function(){ renderQuran(); };
  window.routeHash=function(){
  var pathname=(location.pathname||"/").replace(/\/+$/,"").toLowerCase()||"/";
  var pathRole=liveClassRoleFromPath();
  if(pathRole){
    if(!currentUser){showView("classroom");return;}
    var actualRole=liveClassRoleForUser();
    if(!actualRole){showView("account");return;}
    if(pathRole!==actualRole){
      try{history.replaceState(null,"","/classroom");}catch(e){}
    }
    showView("classroom");
    return;
  }
  if(pathname==="/trial"){
    showView("home");
    try{history.replaceState(null,"","/trial");}catch(e){}
    openTrialPopup();
    return;
  }
  var views=["tregister","register","classroom","parent","student","teacher","admin","account","legal"];
  for(var i=0;i<views.length;i++){
    if(pathname==="/"+views[i]){
      if(views[i]==="admin"&&currentUser&&currentUser.role==="admin") currentAdminTab="home"; 
      showView(views[i]); 
      return; 
    }
  }
  if(pathname==="/dashboard"||pathname.indexOf("/dashboard/")===0){ goPortal(); return; }
  if(pathname==="/home"){ try{history.replaceState(null,"","/");}catch(e){} pathname="/"; }
  if(pathname==="/") showView("home");
};
  try{ window.addEventListener("popstate",function(){ window.routeHash(); }); }catch(e){}
  /* Restore the saved user before opening a direct live-class URL or dashboard route. */
  restoreSession().then(function(){ window.routeHash(); }).catch(function(){ window.routeHash(); });
  }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot);
else boot();
})();
