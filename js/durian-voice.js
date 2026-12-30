/* BizOn Hộ Chiếu Sầu Riêng – lồng tiếng cố vấn qua Web Speech API (speechSynthesis), không cần file mp3.
 * Trình duyệt không hỗ trợ thì nút tự câm lặng, không lỗi. Gọi window.DurianVoice.say(text, speakerCode, lang).
 * Nút 🔊/🔇: đặt <span data-durian-voice></span> ở chỗ muốn có nút; trang vẽ lại chỗ ấy thì gọi DurianVoice.gan().
 * speakerCode: 'NAR' (người dẫn/SEC đọc biến cố), 'LUM' (Lumina), 'cmo'|'coo'|'cfo'|'sec' (4 vai họp đội).
 * © 2026 Đỗ Thùy Hương & Phan Anh Tú. */
(function () {
  var canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  var muted = false; try { muted = localStorage.getItem('bizon-hcsr-voice') === 'off'; } catch (e) {}
  var speaking = false, queue = [];

  // Web Speech API không chọn được giọng cụ thể theo tên trên mọi trình duyệt,
  // nên dùng pitch/rate làm tín hiệu phân biệt nhẹ giữa các nhân vật.
  var TONE = {
    NAR: { pitch: 0.9,  rate: 1 },
    LUM: { pitch: 1.3,  rate: 1.04 },
    cmo: { pitch: 1.15, rate: 1.06 },
    coo: { pitch: 0.85, rate: 0.95 },
    cfo: { pitch: 1.08, rate: 1 },
    sec: { pitch: 1,    rate: 0.98 }
  };

  // Giới tính giọng theo nhân vật: người dẫn (NAR) là nam; Lumina (LUM) và 4 vai họp đội là nữ
  var GENDER = { NAR: 'male', LUM: 'female', cmo: 'female', coo: 'female', cfo: 'female', sec: 'female' };

  function next() {
    var item = queue.shift();
    if (!item) { speaking = false; paintBtn(); return; }
    speaking = true; paintBtn();
    var tone = TONE[item.speaker] || TONE.NAR;
    var u = new SpeechSynthesisUtterance(item.text);
    u.lang = item.lang === 'en' ? 'en-US' : 'vi-VN';
    u.pitch = tone.pitch; u.rate = tone.rate;
    var lg = item.lang === 'en' ? 'en' : 'vi';
    var isMale = GENDER[item.speaker] === 'male';
    var vs = window.speechSynthesis.getVoices().filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(lg) === 0; });
    var v = vs.filter(function (x) {
      if (isMale) return /male|nam|minh|david|mark|guy/i.test(x.name) && !/female|nữ/i.test(x.name);
      return /female|nữ|linh|hoai/i.test(x.name);
    })[0] || vs[0];
    if (v) u.voice = v;
    u.onend = u.onerror = next;
    try { window.speechSynthesis.speak(u); } catch (e) { next(); }
  }
  function say(text, speaker, lang) {
    if (muted || !canSpeak || !text) return;
    var clean = String(text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    queue.push({ text: clean, speaker: speaker || 'NAR', lang: lang });
    if (!speaking) next();
  }
  function stop() {
    queue = []; speaking = false;
    if (canSpeak) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    paintBtn();
  }

  // Nút bật/tắt giọng đọc. Trang có chỗ [data-durian-voice] (thường ở thanh đầu trang) thì nút nằm trong đó, không thì nổi ở góc phải dưới.
  var btn, CHO = '[data-durian-voice]';
  var laEn = function () { return (window.clayCurrentLang ? window.clayCurrentLang() : document.documentElement.lang) === 'en'; };
  function paintBtn() {
    if (!btn) return;
    btn.innerHTML = '<span aria-hidden="true">' + (muted ? '🔇' : '🔊') + '</span>' + (speaking && !muted ? '<i class="durian-voice-pulse"></i>' : '');
    var label = laEn() ? (muted ? 'Turn voices on' : 'Turn voices off') : (muted ? 'Bật giọng đọc' : 'Tắt giọng đọc');
    btn.title = label; btn.setAttribute('aria-label', label);
    btn.classList.toggle('on', speaking && !muted);
  }
  // Đặt nút vào el, hoặc vào chỗ [data-durian-voice] đang có trên trang. Trang tự vẽ lại thanh đầu thì gọi DurianVoice.gan() sau khi vẽ.
  function gan(el) {
    if (!btn) return;
    var cho = el && el.nodeType === 1 ? el : document.querySelector(CHO);
    if ((cho || document.body) !== btn.parentNode) (cho || document.body).appendChild(btn);
    btn.classList.toggle('trong', !!cho);
    document.body.classList.toggle('dv-noi', !cho);
    paintBtn();
  }
  function injectBtn() {
    if (!canSpeak || btn) return;
    var css = document.createElement('style');
    css.textContent = '#durian-voice-btn{position:fixed;right:14px;bottom:14px;z-index:800;width:46px;height:46px;padding:0;border-radius:50%;border:0;background:#033337;color:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.25)}' +
      '#durian-voice-btn.on{background:#2E6B3A}' +
      '#durian-voice-btn:focus-visible{outline:3px solid #FDA127;outline-offset:2px}' +
      '#durian-voice-btn.trong{position:relative;right:auto;bottom:auto;z-index:auto;flex:0 0 auto;width:42px;height:38px;border-radius:14px;background:#FBF0DC;color:#1E2A22;font-size:17px;box-shadow:inset 0 -4px 0 rgba(110,70,30,.12)}' +
      '#durian-voice-btn.trong.on{background:#FFE2A0}' +
      '@media(pointer:coarse){#durian-voice-btn.trong{width:44px;height:44px}}' +
      '@media(max-width:760px){body.dv-noi{padding-bottom:70px}}' +   // nút nổi không che dòng cuối trên điện thoại
      '@media print{#durian-voice-btn{display:none}}' +
      '@keyframes durianVoicePulse{0%,100%{opacity:.4}50%{opacity:1}}' +
      '.durian-voice-pulse{position:absolute;inset:-4px;border-radius:inherit;border:2px solid #fda127;pointer-events:none;animation:durianVoicePulse 1s ease-in-out infinite}' +
      '@media(prefers-reduced-motion:reduce){.durian-voice-pulse{animation:none}}';
    document.head.appendChild(css);
    btn = document.createElement('button'); btn.id = 'durian-voice-btn'; btn.type = 'button';
    btn.onclick = function () {
      muted = !muted;
      try { localStorage.setItem('bizon-hcsr-voice', muted ? 'off' : 'on'); } catch (e) {}
      if (muted) stop(); paintBtn();
    };
    gan();
    // Trang vẽ lại sau một cú bấm mà quên gọi gan() thì nút vẫn về đúng chỗ
    document.addEventListener('click', function () { setTimeout(function () { if (!btn.isConnected || (!btn.classList.contains('trong') && document.querySelector(CHO))) gan(); }, 0); });
    window.addEventListener('bizon:langchange', paintBtn); document.addEventListener('bizon:langchange', paintBtn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectBtn); else injectBtn();

  window.DurianVoice = { say: say, stop: stop, canSpeak: canSpeak, gan: gan };
}());
