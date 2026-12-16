/* Nhà máy FDI – «Thử trước»: dải ước tính cho quý sắp chốt (đặc tả 023, câu chuyện 3)
 * © 2026 PGS.TS. Phan Anh Tú & NCS. Đỗ Thùy Hương. Bảo lưu mọi quyền.
 *
 * Không sửa engine và dữ liệu: chạy lại E.playQuarter trên BẢN SAO trạng thái và bản sao dữ liệu của quý,
 * trong hai kịch bản biên: cầu và giá bán ròng thấp hơn / cao hơn mức thông báo.
 *   - Cầu lệch ±BIEN_CAU, giá bán ròng lệch ±BIEN_GIA. Nhiễu cầu của engine chỉ ±5%, nên kịch bản biên dưới (cầu × 0,88)
 *     luôn thấp hơn và kịch bản biên trên (cầu × 1,12) luôn cao hơn cầu thật; lợi nhuận, xuất khẩu và tỉ lệ giá trị gia
 *     tăng trong nước tăng theo cầu và giá, nên kết quả thật gần như luôn nằm giữa hai biên.
 *   - Không bao giờ chạy với hạt giống của ván: chạy đúng hạt giống thật sẽ ra đúng kết quả, tức là lộ đáp án.
 * Dải là ước tính, không phải đáp án: trang ghi rõ «kết quả thật có thể nằm ngoài dải».
 * Tối đa SO_LAN lần mỗi quý. Bật từ DU_BAO_TU (giờ Việt Nam); `?dubao=1` bật sớm để giảng viên xem thử, `?dubao=0` tắt.
 */
(function (root) {
  'use strict';

  const DU_BAO_TU = '2026-12-16';   // chị cho bật ngay 16/12/2026 (trước đó định 28/12/2026, đầu học kỳ sau)
  const SO_LAN = 2;                 // số lần «Thử trước» mỗi quý
  const BIEN_CAU = 0.12;            // cầu có thể lệch ±12% so với mức thông báo
  const BIEN_GIA = 0.05;            // giá bán ròng có thể lệch ±5%
  const CHI_SO = ['profit', 'exports', 'dvaRatio'];

  function engine(E) {
    if (E) return E;
    if (root.FactoryEngine) return root.FactoryEngine;
    if (typeof require === 'function') return require('./nha-may-fdi-engine.js');
    throw new Error('Thiếu FactoryEngine');
  }

  // Hạt giống riêng cho dự báo, luôn khác hạt giống của ván.
  function hatGiong(E, st) {
    let s = E.seedFrom('du-bao|' + st.seed + '|' + st.quarter) >>> 0;
    if (s === (st.seed >>> 0)) s = (s + 1) >>> 0;
    return s;
  }

  // Bản sao dữ liệu: chỉ quý đang chơi đổi cầu theo hệ số fc, mọi thị trường đổi giá theo hệ số fg.
  function duLieuBien(D, q, fc, fg) {
    const ev = D.events[q - 1] || {};
    const cau = {};
    D.markets.forEach(m => { cau[m.id] = ((ev.demand && ev.demand[m.id]) || 1) * fc; });
    const events = D.events.slice();
    events[q - 1] = Object.assign({}, ev, { demand: cau });
    return Object.assign({}, D, { events, markets: D.markets.map(m => Object.assign({}, m, { priceMult: m.priceMult * fg })) });
  }

  function chayBien(E, D, st, dec, fc, fg) {
    const st2 = Object.assign({}, st, { seed: hatGiong(E, st), history: st.history.slice() });
    const kq = E.playQuarter(duLieuBien(D, st.quarter, fc, fg), st2, dec);
    return kq.history[kq.history.length - 1];
  }

  // Quyết định đã chuẩn hóa như engine sẽ dùng (để so «quyết định đã đổi sau lần thử»).
  function chuanHoa(E, D, st, dec) {
    const ind = D.industries[st.industryId];
    const local = Math.min(Math.max(Number(dec.local) || 0, 0), ind.maxLocal);
    const alloc = E.normalizeAlloc(dec.alloc || {}, D.markets);
    const r = x => Math.round(x * 1e6) / 1e6;
    const a = {}; D.markets.forEach(m => { a[m.id] = r(alloc[m.id]); });
    return { local: r(local), invest: Math.max(0, Number(dec.invest) || 0), alloc: a };
  }
  function cungQuyetDinh(a, b) { return !!a && !!b && JSON.stringify(a) === JSON.stringify(b); }

  /* duBao(D, state, decision[, E]) → { quy, dec, profit:[thấp, cao], exports:[…], dvaRatio:[…] } */
  function duBao(D, st, dec, E) {
    E = engine(E);
    if (!st || st.quarter > D.events.length) return null;
    const thap = chayBien(E, D, st, dec, 1 - BIEN_CAU, 1 - BIEN_GIA);
    const cao = chayBien(E, D, st, dec, 1 + BIEN_CAU, 1 + BIEN_GIA);
    const out = { quy: st.quarter, dec: chuanHoa(E, D, st, dec) };
    CHI_SO.forEach(k => { out[k] = [Math.min(thap[k], cao[k]), Math.max(thap[k], cao[k])]; });
    return out;
  }

  function trongDai(v, dai) { return Array.isArray(dai) && v >= dai[0] - 1e-9 && v <= dai[1] + 1e-9; }

  // Bật từ 00:00 ngày DU_BAO_TU giờ Việt Nam; ?dubao=1 bật sớm, ?dubao=0 tắt.
  function dangBat(now, search) {
    const q = /[?&]dubao=([01])(?:&|$)/.exec(search || '');
    if (q) return q[1] === '1';
    const t = now instanceof Date ? now.getTime() : Number(now);
    return t >= new Date(DU_BAO_TU + 'T00:00:00+07:00').getTime();
  }

  const api = { DU_BAO_TU, SO_LAN, BIEN_CAU, BIEN_GIA, CHI_SO, hatGiong, duLieuBien, chuanHoa, cungQuyetDinh, duBao, trongDai, dangBat };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FactoryForecast = api;
})(typeof window !== 'undefined' ? window : globalThis);
