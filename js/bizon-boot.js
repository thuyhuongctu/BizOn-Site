/* ============================================================================
   BizOn Clay – khởi động sớm cho các trang web đất sét (KHÔNG nạp trên game).
   Nạp ĐỒNG BỘ trong <head>, trước css/bizon-clay.css, để không nháy:
   1) Sáng/tối: localStorage['bizon-theme'] ('light'/'dark') nếu người dùng đã
      bấm chọn, không thì theo prefers-color-scheme của máy. Đặt
      <html data-theme="light|dark">. Chỉ LƯU khi người dùng bấm nút ☀️/🌙.
   2) Ngôn ngữ: khách chưa có localStorage['bizon-lang'] thì dùng mặc định của
      trang (EN; game ghi <html data-default-lang="vi">). Chữ gốc trong HTML là
      VI nên khi sẽ ra EN thì đặt sẵn lang="en" và tạm ẩn chữ trong <body> (class
      clay-lang-wait) tới khi bizon-clay-i18n.js dịch xong. Hạn chót an toàn
      1,5 giây: i18n lỗi hay không tải được thì chữ vẫn hiện.
      Từ 28/12/2026 còn dịch sớm chữ (data-en, data-en-html) ngay khi trình
      duyệt đọc tới từng thẻ, trước lần vẽ đầu: bizon-clay-i18n.js nạp kiểu defer
      nên trên máy chậm trang đã vẽ chữ VI rồi mới đổi sang EN, đoạn EN dài hơn
      một dòng là đẩy cả trang xuống (tin-tuc.html ở 390 px: CLS 0,165).
   ========================================================================== */
(function(){
  if(window.__bizonBoot) return; window.__bizonBoot = true;
  var root = document.documentElement;
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }

  /* ---------- Sáng / tối ---------- */
  var TKEY = 'bizon-theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function chosen(){ var t = get(TKEY); return t === 'dark' || t === 'light' ? t : null; }
  function systemTheme(){ return mq && mq.matches ? 'dark' : 'light'; }
  function paint(t){
    root.setAttribute('data-theme', t);
    try{ window.dispatchEvent(new CustomEvent('bizon:themechange', { detail:{ theme:t } })); }catch(e){}
  }
  window.clayCurrentTheme = function(){ return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; };
  /* Người dùng bấm chọn: áp dụng và lưu (từ đó không theo máy nữa) */
  window.clayApplyTheme = function(t){ t = t === 'dark' ? 'dark' : 'light'; set(TKEY, t); paint(t); };
  window.clayToggleTheme = function(){ window.clayApplyTheme(window.clayCurrentTheme() === 'dark' ? 'light' : 'dark'); };
  root.setAttribute('data-theme', chosen() || systemTheme());
  /* Chưa chọn thì đổi theo máy ngay khi máy đổi chế độ */
  if(mq){
    var onSys = function(){ if(!chosen()) paint(systemTheme()); };
    if(mq.addEventListener) mq.addEventListener('change', onSys); else if(mq.addListener) mq.addListener(onSys);
  }

  /* ---------- Bảng màu: Aqua Splash 2027 (mặc định) / Đất sét (đặc tả 020) ----------
     Độc lập với sáng/tối. localStorage['bizon-bang-mau'] = 'dat-set' thì gắn <html data-bang-mau="dat-set"> ngay đây,
     trước khi vẽ, để css/bizon-clay.css tắt khối biến Aqua mà không chớp màu. Thiếu khóa, giá trị lạ hay
     localStorage bị chặn đều là Aqua. Đổi ở tab khác thì tab này đổi theo (sự kiện storage). */
  var BKEY = 'bizon-bang-mau', bangPhien = null;
  function docBang(){ try{ return localStorage.getItem(BKEY); }catch(e){ return undefined; } }   /* undefined = bị chặn */
  function bang(){ var b = docBang(); if (b === undefined) b = bangPhien; return b === 'dat-set' ? 'dat-set' : 'aqua'; }
  function veBang(b){
    if (b === 'dat-set') root.setAttribute('data-bang-mau', 'dat-set'); else root.removeAttribute('data-bang-mau');
    try{ window.dispatchEvent(new CustomEvent('bizon:palettechange', { detail:{ palette:b } })); }catch(e){}
  }
  window.clayCurrentPalette = bang;
  /* localStorage bị chặn (Safari riêng tư): vẫn đổi được trong phiên nhờ bangPhien */
  window.clayApplyPalette = function(b){ b = b === 'dat-set' ? 'dat-set' : 'aqua'; bangPhien = b; set(BKEY, b); veBang(b); };
  if (bang() === 'dat-set') root.setAttribute('data-bang-mau', 'dat-set');
  window.addEventListener('storage', function(e){ if (e.key === BKEY || e.key === null) veBang(bang()); });

  /* ---------- Dịch sớm sang EN trong lúc trình duyệt còn đọc HTML ----------
     Cùng cách ghi với bizon-clay-i18n.js (data-vi / data-vi-html giữ chữ gốc) nên bước dịch chính chạy lại sau đó
     không đổi gì thêm, và nút VI/EN vẫn trả được chữ Việt. Chỉ dịch thẻ đã ĐÓNG: thẻ còn nằm trên nhánh cuối cùng
     của cây (chưa có gì theo sau nó hay theo sau các thẻ bọc nó) có thể mới đọc được nửa chữ, dịch lúc ấy thì phần
     chữ Việt còn lại sẽ nối vào sau chữ Anh. Thẻ như vậy chờ lượt sau. Thuộc tính (placeholder, aria-label, alt…)
     không đổi bố cục nên để bizon-clay-i18n.js lo. Dừng khi HTML đọc xong hoặc khi bước dịch chính đã chạy. */
  function dichSom(){
    var cho = [], da = [], n = 0, mo;
    if(typeof MutationObserver !== 'function') return function(){ return false; };
    /* Còn có thể đang đọc dở: nằm trên nhánh cuối của cây. Không tính nút đứng sau ở tầng con của <body> và <html>:
       script hay gắn thêm nút vào đó giữa lúc đọc (document.body.appendChild, lớp che của capture-guard.js, tiện ích
       trình duyệt), nên có nút đứng sau ở hai tầng ấy chưa chắc là thẻ đã đóng. */
    function conMo(el){
      for(var e = el; e && e !== root && e !== document.body && e.parentNode !== document.body; e = e.parentNode) if(e.nextSibling) return false;
      return true;
    }
    /* Lưới an toàn: thẻ đã dịch mà trình duyệt còn nối thêm chữ Việt vào sau (vẫn bị coi nhầm là đã đóng) thì chuyển
       phần đuôi ấy về data-vi và đặt lại chữ Anh, để chữ Việt gốc không bị cụt khi khách bấm VI. */
    function soatLai(){
      for(var i = 0; i < da.length; i++){
        var el = da[i], en = el.dataset.en, t = el.textContent;
        if(el.isConnected && !el.children.length && t !== en && t.indexOf(en) === 0){ el.dataset.vi += t.slice(en.length); el.textContent = en; }
      }
    }
    function dich(el){
      if(!el.isConnected) return true;
      if(conMo(el)) return false;
      if(el.hasAttribute('data-en-html')){
        if(el.dataset.viHtml == null){ el.dataset.viHtml = el.innerHTML; el.innerHTML = el.dataset.enHtml; n++; }
      } else if(el.dataset.vi == null){
        for(var i = 0; i < el.children.length; i++) if(!el.children[i].classList.contains('clay-go')) return true;
        el.dataset.vi = el.textContent; el.textContent = el.dataset.en; n++; da.push(el);
      }
      return true;
    }
    function chay(ds){
      var con = [];
      for(var i = 0; i < ds.length; i++) if(!dich(ds[i])) con.push(ds[i]);
      return con;
    }
    function dung(){ if(mo){ soatLai(); mo.disconnect(); mo = null; cho = []; da = []; } }
    mo = new MutationObserver(function(rs){
      if(window.__bizonLang){ dung(); return; }
      var moi = cho; cho = [];
      for(var i = 0; i < rs.length; i++) for(var j = 0; j < rs[i].addedNodes.length; j++){
        var nd = rs[i].addedNodes[j];
        if(nd.nodeType !== 1) continue;
        if(nd.hasAttribute('data-en') || nd.hasAttribute('data-en-html')) moi.push(nd);
        var trong = nd.querySelectorAll('[data-en],[data-en-html]');
        for(var k = 0; k < trong.length; k++) moi.push(trong[k]);
      }
      soatLai();
      cho = chay(moi);
      if(n) root.lang = 'en';   /* chữ đã là tiếng Anh thì lang phải là en, kể cả khi hạn 1,5 giây đã trả lang về vi */
    });
    mo.observe(root, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', dung);
    return function(){ return n > 0; };
  }

  /* ---------- Ngôn ngữ (cùng quy tắc với bizon-clay-i18n.js) ---------- */
  var l = get('bizon-lang');
  if(l !== 'en' && l !== 'vi') l = root.getAttribute('data-default-lang') === 'vi' ? 'vi' : 'en';
  if(l === 'en'){
    root.lang = 'en';
    root.classList.add('clay-lang-wait');
    var daDich = dichSom();
    setTimeout(function(){
      root.classList.remove('clay-lang-wait');
      if(!window.__bizonLang && !daDich()) root.lang = 'vi'; /* i18n chưa chạy và chưa dịch sớm được gì: chữ vẫn là VI gốc */
    }, 1500);
  }
})();
