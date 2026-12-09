// يحفظ الدفتر على الجهاز ليعمل دون إنترنت
var CACHE='noon-diary-v11';
var FILES=["./", "index.html", "book.html", "manifest.webmanifest", "assets/css/style.css", "assets/js/data.js", "assets/js/book.js", "assets/fonts/baloo-bhaijaan-2-arabic-400-normal.woff2", "assets/fonts/baloo-bhaijaan-2-arabic-600-normal.woff2", "assets/fonts/baloo-bhaijaan-2-arabic-700-normal.woff2", "assets/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2", "assets/fonts/baloo-bhaijaan-2-latin-400-normal.woff2", "assets/fonts/baloo-bhaijaan-2-latin-600-normal.woff2", "assets/fonts/baloo-bhaijaan-2-latin-700-normal.woff2", "assets/fonts/baloo-bhaijaan-2-latin-800-normal.woff2", "assets/img/i_book.webp", "assets/img/i_bottle.webp", "assets/img/i_bow.webp", "assets/img/i_brain.webp", "assets/img/i_calendar.webp", "assets/img/i_clock.webp", "assets/img/i_drop.webp", "assets/img/i_envelope.webp", "assets/img/i_flower.webp", "assets/img/i_flower2.webp", "assets/img/i_heart.webp", "assets/img/i_heart2.webp", "assets/img/i_hearts.webp", "assets/img/i_magnifier.webp", "assets/img/i_notebook.webp", "assets/img/i_pouch.webp", "assets/img/i_shield.webp", "assets/img/i_soap.webp", "assets/img/i_soup.webp", "assets/img/i_sparkle.webp", "assets/img/i_sparkle2.webp", "assets/img/i_star.webp", "assets/img/i_star2.webp", "assets/img/i_tape.webp", "assets/img/i_tea.webp", "assets/img/icon-192.png", "assets/img/icon-512.png", "assets/img/logo_sdf.webp", "assets/img/logo_unfpa.svg", "assets/img/mom_full.webp", "assets/img/mom_head.webp", "assets/img/noon_bust1.webp", "assets/img/noon_head.webp", "assets/img/noon_hug.webp", "assets/img/noon_jump.webp", "assets/img/noon_stand.webp", "assets/img/noon_walk.webp", "assets/img/noon_write.webp", "assets/img/rana_full.webp", "assets/img/rana_head.webp", "assets/img/salma_full.webp", "assets/img/salma_head.webp", "assets/img/uterus.webp"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==CACHE}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
// الصفحات والنصوص والتنسيق: من الشبكة أولًا (حتى تظهر التحديثات فورًا)، ومن الحفظ عند انقطاع الإنترنت
// الصور والخطوط: من الحفظ أولًا
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);
  var fresh=e.request.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/')||u.pathname.endsWith('/book');
  if(fresh){
    e.respondWith(fetch(e.request).then(function(res){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)});return res}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match('book.html')})}));
  }else{
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||fetch(e.request).then(function(res){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)});return res})}));
  }
});
