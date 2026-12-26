// Chay ben trong moi cuon sach: nho cho dang doc va doi sang/toi theo trang ngoai.
{
  const cha = window.parent;
  if (cha !== window) {
    const doan = [...document.querySelectorAll('main p, main h2, main h3, main li, main figure')];
    const cuon = () => document.scrollingElement;
    let hen = 0, sanSang = false;
    const gui = () => {
      hen = 0;
      if (!sanSang) return;
      let i = 0, f = 0;
      for (let k = 0; k < doan.length; k++) {
        const r = doan[k].getBoundingClientRect();
        if (r.height && r.bottom > 70) { i = k; f = (70 - r.top) / r.height; break; }
      }
      const c = cuon(), dai = c.scrollHeight - innerHeight;
      cha.postMessage({ tv: 'cho', i, f, p: dai > 0 ? Math.min(1, scrollY / dai) : 0 }, '*');
    };
    addEventListener('scroll', () => { if (!hen) hen = setTimeout(gui, 350); }, { passive: true });
    addEventListener('message', e => {
      if (e.source !== cha || !e.data) return;
      const d = e.data;
      if (d.tv === 'mau') {
        if (d.mau) document.documentElement.dataset.theme = d.mau;
        else delete document.documentElement.dataset.theme;
      }
      if (d.tv === 'toi') {
        const el = doan[d.i];
        if (el && d.p > 0) {
          const den = () => { const r = el.getBoundingClientRect(); scrollBy({ top: r.top + d.f * r.height - 70, behavior: 'instant' }); };
          den(); requestAnimationFrame(den);
        }
        setTimeout(() => { sanSang = true; }, 200);
      }
    });
    cha.postMessage({ tv: 'san' }, '*');
  }
}

// To mau va ghi chu. Chi bat khi trang ngoai gui danh sach ghi chu vao.
{
  const cha = window.parent, CHON = 'p,h2,h3,li,figcaption,.vi,.it';
  const MAU = [['vang', 'Vàng'], ['luc', 'Xanh lá'], ['lam', 'Xanh dương'], ['hong', 'Hồng']];
  let khoi = [], ds = new Map(), dai = null, mauCuoi = 'vang', dangMo = null, vua = null;
  const tao = (the, thuoc = {}, ...con) => { const e = Object.assign(document.createElement(the), thuoc); e.append(...con); return e; };
  const gui = m => cha.postMessage({ tv: 'ghi-luu', m }, '*');
  // Cac mau chu cua mot khoi, khong tinh khoi nam long ben trong.
  const chu = k => { const w = document.createTreeWalker(k, 4), r = []; while (w.nextNode()) if (w.currentNode.parentElement.closest(CHON) === k) r.push(w.currentNode); return r; };
  const loi = k => chu(k).map(n => n.data).join('');

  const tuVung = v => {
    const r = [];
    khoi.forEach((k, i) => {
      if (!v.intersectsNode(k) || getComputedStyle(k).display === 'none') return;
      let vt = 0, a = -1, b = -1;
      for (const n of chu(k)) {
        if (v.intersectsNode(n)) {
          const x = n === v.startContainer ? v.startOffset : 0, y = n === v.endContainer ? v.endOffset : n.length;
          if (y > x) { if (a < 0) a = vt + x; b = vt + y; }
        }
        vt += n.length;
      }
      if (a < 0) return;
      const t = loi(k).slice(a, b), dau = t.length - t.trimStart().length;
      if (t.trim()) r.push([i, a + dau, a + t.trimEnd().length, t.trim()]);
    });
    return r;
  };
  // Neu ban dich co sua thi tim lai theo chinh cau chu, lay cho gan nhat.
  const timLai = ([i, a, b, t]) => {
    if (khoi[i] && loi(khoi[i]).slice(a, b) === t) return [i, a, b];
    let tot = null;
    khoi.forEach((k, j) => { const p = loi(k).indexOf(t); if (p >= 0 && (!tot || Math.abs(j - i) < Math.abs(tot[0] - i))) tot = [j, p, p + t.length]; });
    return tot;
  };
  const xoaVe = id => document.querySelectorAll(`mark[data-g="${CSS.escape(id)}"]`).forEach(m => { const c = m.parentNode; m.replaceWith(...m.childNodes); c.normalize(); });
  const ve = m => {
    xoaVe(m.id);
    if (m.x) return;
    for (const d of m.d) {
      const o = timLai(d);
      if (!o) continue;
      let vt = 0;
      for (const n of chu(khoi[o[0]])) {
        const x = Math.max(o[1] - vt, 0), y = Math.min(o[2] - vt, n.length);
        vt += n.length;
        if (y <= x) continue;
        const g = n.splitText(x); g.splitText(y - x);
        const e = tao('mark', { className: 'g-' + m.m + (m.s === 'xong' ? ' da' : m.g ? ' co' : '') }); e.dataset.g = m.id;
        g.replaceWith(e); e.append(g);
      }
    }
  };
  const doi = (m, khac) => { m = { ...m, ...khac, t: Date.now() }; if (m.x) ds.delete(m.id); else ds.set(m.id, m); ve(m); gui(m); return m; };

  document.head.append(tao('style', { textContent: `
mark{color:inherit;background:var(--g);border-radius:2px;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone}
mark.co{border-bottom:2px solid currentColor}mark.da{background:none;color:inherit;border-bottom:2px dotted var(--q)}mark.nhay{outline:3px solid var(--a);outline-offset:2px}
.g-vang{--g:#ffc80066}.g-luc{--g:#35c46a55}.g-lam{--g:#3f9dff55}.g-hong{--g:#ff6fa655}
@supports(color:light-dark(red,red)){mark{color:light-dark(var(--ink),var(--c))}.o i{background:light-dark(var(--g),var(--c))!important}
.g-vang{--g:light-dark(#ffc80066,#3d3523);--c:#f5dda0}.g-luc{--g:light-dark(#35c46a55,#20382d);--c:#a8e0bf}.g-lam{--g:light-dark(#3f9dff55,#22344f);--c:#aed0fa}.g-hong{--g:light-dark(#ff6fa655,#43293a);--c:#f6b8d1}}
#gt,#gs,#gb{font:15px/1.45 system-ui,"Segoe UI",sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--q);box-shadow:0 6px 28px #0005;position:fixed;z-index:20}
#gt[hidden],#gs[hidden],#gb[hidden]{display:none}
#gt{display:flex;align-items:center;gap:2px;padding:4px;border-radius:8px}
#gt button,#gs button,#gb button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 12px;border-radius:6px;font-weight:600;white-space:nowrap}
#gt button:hover,#gs button:hover,#gb button:hover{background:var(--t)}#gt button:focus-visible,#gs button:focus-visible,#gb button:focus-visible{outline:2px solid var(--a)}
#gt .o,#gs .o{padding:0}.o i{width:26px;height:26px;border-radius:50%;background:linear-gradient(var(--g),var(--g)),var(--bg);border:1px solid var(--q)}.o[aria-pressed=true] i{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ink)}
#gs{left:50%;translate:-50% 0;bottom:20px;width:min(460px,calc(100vw - 24px));padding:14px;border-radius:10px}
#gs textarea{display:block;width:100%;box-sizing:border-box;min-height:96px;resize:vertical;font:16px/1.5 system-ui,sans-serif;color:inherit;background:var(--t);border:1px solid var(--q);border-radius:6px;padding:10px 12px}
#gs .hs{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px}#gs .hs[hidden]{display:none}#gs .h2{display:flex;align-items:center;margin:0 0 8px}#gs .ch{display:flex;align-items:center;justify-content:space-between;margin-top:8px}#gs .ch .xong{background:var(--ink);color:var(--bg)}
#gb{left:50%;translate:-50% 0;bottom:20px;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 16px;border-radius:8px;width:max-content;max-width:calc(100vw - 24px)}
@media(max-width:720px){#gt{left:50%!important;top:auto!important;translate:-50% 0;bottom:14px}}
@media(max-width:380px){#gt button{padding:0 9px}#gt .o{min-width:38px}}
@media print{#gt,#gs,#gb{display:none}}` }));

  const oMau = chon => MAU.map(([k, t]) => { const b = tao('button', { type: 'button', className: 'o g-' + k, title: t, onclick: () => chon(k) }, tao('i')); b.setAttribute('aria-label', 'Tô ' + t.toLowerCase()); b.dataset.m = k; return b; });
  const taoMoi = g => {
    if (!dai) return null;
    const d = tuVung(dai);
    an(); getSelection().removeAllRanges();
    if (!d.length) return null;
    const q = d.map(x => x[3]).join(' ').replace(/\s*\*(?=\s|$)/g, '');
    return doi({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), d, q, m: mauCuoi, g: '', n: Date.now() }, g);
  };
  const gt = tao('div', { id: 'gt', hidden: true }, ...oMau(k => { mauCuoi = k; taoMoi({ m: k }); }), tao('button', { type: 'button', textContent: 'Ghi chú', onclick: () => { const m = taoMoi({}); if (m) mo(m.id, true); } }), tao('button', { type: 'button', textContent: 'Tra từ', onclick: () => { const v = dai; an(); getSelection().removeAllRanges(); if (v) window.cuTra?.(v); } }));
  gt.setAttribute('role', 'toolbar'); gt.setAttribute('aria-label', 'Tô màu hoặc ghi chú');
  gt.addEventListener('pointerdown', e => e.preventDefault());
  const an = () => { gt.hidden = true; };

  const o = tao('textarea', { placeholder: 'Bạn nghĩ gì về đoạn này?' }); o.setAttribute('aria-label', 'Ghi chú');
  let hen = 0;
  const ghiLai = () => { clearTimeout(hen); hen = 0; const m = ds.get(dangMo); if (m && m.g !== o.value.trim()) { doi(m, { g: o.value.trim(), ...(m.s ? { s: '' } : {}) }); xemSua(); } };
  // Ghi chu da duoc sua: hien loi tra loi, va nut mo lai neu chua ung.
  const loiSua = tao('span'), hangSua = tao('div', { className: 'hs', hidden: true }, loiSua, tao('button', { type: 'button', textContent: 'Chưa ưng', onclick: () => { const m = ds.get(dangMo); if (m) doi(m, { s: '' }); xemSua(); o.focus(); } }));
  const xemSua = () => { const m = ds.get(dangMo); hangSua.hidden = m?.s !== 'xong'; loiSua.textContent = 'Đã sửa. ' + (m?.tl || ''); };
  o.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(ghiLai, 500); });
  const dong = () => { if (dangMo) ghiLai(); dangMo = null; gs.hidden = true; };
  const soMau = () => gs.querySelectorAll('.o').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === ds.get(dangMo)?.m));
  const gs = tao('div', { id: 'gs', hidden: true },
    tao('div', { className: 'h2' }, ...oMau(k => { mauCuoi = k; doi(ds.get(dangMo), { m: k }); soMau(); })), hangSua, o,
    tao('div', { className: 'ch' },
      tao('button', { type: 'button', textContent: 'Xoá', onclick: () => { clearTimeout(hen); const m = ds.get(dangMo); dangMo = null; gs.hidden = true; if (!m) return; vua = { ...m, g: o.value.trim() }; doi(m, { x: 1 }); bao('Đã xoá.', 'Hoàn tác', () => { doi(vua, { x: 0 }); }); } }),
      tao('button', { type: 'button', className: 'xong', textContent: 'Xong', onclick: () => dong() })));
  gs.setAttribute('role', 'dialog'); gs.setAttribute('aria-label', 'Ghi chú');
  const mo = (id, go) => { const m = ds.get(id); if (!m) return; dong(); an(); gb.hidden = true; dangMo = id; o.value = m.g; gs.hidden = false; soMau(); xemSua(); if (go) o.focus({ preventScroll: true }); };

  const gb = tao('div', { id: 'gb', hidden: true }); gb.setAttribute('role', 'status');
  let henBao = 0;
  const bao = (t, nut, lam, lau = 7000) => { clearTimeout(henBao); gb.replaceChildren(tao('span', { textContent: t }), tao('button', { type: 'button', textContent: nut, onclick: () => { gb.hidden = true; lam?.(); } })); gb.hidden = false; henBao = setTimeout(() => { gb.hidden = true; }, lau); };

  let henChon = 0;
  const xemChon = () => {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed || !document.querySelector('main').contains(s.getRangeAt(0).commonAncestorContainer) || !s.toString().trim()) { an(); return; }
    dai = s.getRangeAt(0).cloneRange();
    if (dangMo) dong();
    gb.hidden = true; gt.hidden = false;
    const r = dai.getBoundingClientRect(), w = gt.offsetWidth, h = gt.offsetHeight;
    gt.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    gt.style.top = (r.top - h - 10 > 56 ? r.top - h - 10 : Math.min(innerHeight - h - 10, r.bottom + 10)) + 'px';
  };
  const bat = () => {
    khoi = [...document.querySelectorAll('main')].flatMap(m => [...m.querySelectorAll(CHON)]).filter(k => !k.closest('.het'));
    document.body.append(gt, gs, gb);
    document.addEventListener('selectionchange', () => { clearTimeout(henChon); henChon = setTimeout(xemChon, 220); });
    document.addEventListener('click', e => {
      if (e.target.closest('#gt,#gs,#gb,#td,#sn')) return;
      const m = e.target.closest('mark[data-g]');
      if (m && !e.target.closest('a') && getSelection().isCollapsed) mo(m.dataset.g); else if (dangMo) dong();
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') { dong(); an(); } });
    addEventListener('pagehide', dong);
  };
  addEventListener('message', e => {
    if (cha === window || e.source !== cha || !e.data) return;
    const d = e.data;
    if (d.tv === 'ghi') {
      if (!khoi.length) bat();
      ds.forEach(m => xoaVe(m.id)); ds = new Map(d.ds.map(m => [m.id, m])); ds.forEach(ve);
      if (d.nhac) bao('Bôi chọn một câu để tô màu, ghi chú hoặc tra từ.', 'Hiểu rồi', null, 9000);
    }
    if (d.tv === 'ghi-toi') setTimeout(() => {
      const m = document.querySelector(`mark[data-g="${CSS.escape(d.id)}"]`);
      if (!m) return;
      const den = () => m.scrollIntoView({ block: 'center', behavior: 'instant' });
      den(); requestAnimationFrame(den);
      m.classList.add('nhay'); setTimeout(() => m.classList.remove('nhay'), 1600);
    }, 120);
  });
}
// Doc song ngu va tra tu. Tu dien nam trong td/, moi file goi cuTD(ten, {f: dang -> goc, d: goc -> muc}).
{
  const GOP = false; // true: moi thu tieng mot file; false: chia theo chu dau
  const goc = new URL('td/', document.currentScript.src).href;
  const tao = (the, thuoc = {}, ...con) => { const e = Object.assign(document.createElement(the), thuoc); e.append(...con); return e; };
  const nut = (t, lam, thuoc = {}) => tao('button', { type: 'button', textContent: t, onclick: lam, ...thuoc });
  const cat = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return null; } };
  const TEN = { en: 'Tiếng Anh', grc: 'Tiếng Hy Lạp', de: 'Tiếng Đức', it: 'Tiếng Ý', fa: 'Tiếng Ba Tư', vi: 'Tiếng Việt', la: 'Tiếng Latinh' };
  const NGUON = { en: 'Từ điển Anh Việt, Hồ Ngọc Đức (GPL)', vi: 'Từ điển tiếng Việt, Hồ Ngọc Đức (GPL)', grc: 'Logeion, Perseus, Liddell và Scott (CC BY-SA). Nghĩa bằng tiếng Anh.', de: 'Wiktionary Đức Anh (CC BY-SA). Nghĩa bằng tiếng Anh.', it: 'Wiktionary Ý Anh (CC BY-SA). Nghĩa bằng tiếng Anh.', fa: 'Steingass, 1892. Nghĩa bằng tiếng Anh.' };
  const wiki = (w, l) => `https://${l === 'vi' ? 'vi' : 'en'}.wiktionary.org/wiki/${encodeURIComponent(w)}`;

  // ---- Tai tu dien va tim tu
  const kho = {};
  window.cuTD = (k, d) => { kho[k].d = d; };
  const tai = k => (kho[k] ||= { p: new Promise(xong => {
    const s = tao('script', { src: goc + k + '.js' });
    s.onload = () => xong(kho[k].d || null);
    s.onerror = () => { s.remove(); const mat = !navigator.onLine || GOP; if (mat) delete kho[k]; xong(mat ? undefined : null); };
    document.head.append(s);
  }) }).p;
  const dau = w => { const c = [...w.toLowerCase().replace(/đ/g, 'd').replace(/æ/g, 'ae').normalize('NFD')].find(x => /\p{L}/u.test(x)) || '_'; return /[\x00-\x7f]/.test(c) ? c : c.codePointAt(0).toString(16); };
  // "hoà" va "hòa" la mot.
  const BO = [['òa', 'oà'], ['óa', 'oá'], ['ỏa', 'oả'], ['õa', 'oã'], ['ọa', 'oạ'], ['òe', 'oè'], ['óe', 'oé'], ['ỏe', 'oẻ'], ['õe', 'oẽ'], ['ọe', 'oẹ'], ['ùy', 'uỳ'], ['úy', 'uý'], ['ủy', 'uỷ'], ['ũy', 'uỹ'], ['ụy', 'uỵ']];
  const bien = (w, l) => {
    const r = [w, w.toLowerCase()], hoa = w[0].toUpperCase() + w.slice(1).toLowerCase();
    if (l === 'vi') for (const x of [...r]) for (const [a, b] of BO) { const s = '(?![\\p{L}])'; r.push(x.replace(new RegExp(a + s, 'gu'), b), x.replace(new RegExp(b + s, 'gu'), a)); }
    return [...new Set([...r, hoa])];
  };
  // Tra ve [[goc, nhan, muc]...], [] neu khong co, undefined neu khong tai duoc.
  const tim = async (w, l) => {
    if (!NGUON[l]) return [];
    const t = await tai(GOP ? l : l + '-' + dau(w));
    if (t === undefined) return undefined;
    if (!t) return [];
    const co = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    for (const x of bien(w, l)) {
      const f = co(t.f, x) ? t.f[x] : co(t.d, x) ? x : null;
      if (f) return (Array.isArray(f) ? f : [f]).map(g => Array.isArray(g) ? g : [g, '']).map(([g, n]) => [g, n, t.d[g]]).filter(m => m[2]);
    }
    return [];
  };

  // ---- Tim chu duoi con tro
  const CHU = /[\p{L}\p{M}]+(?:[\u200c'’][\p{L}\p{M}]+)*(?:[᾽ʼ’'](?![\p{L}]))?/gu;
  const KHOI = 'p,li,h2,h3,figcaption,blockquote,.vi,.it,.en,.gr,.de>div,.en>div,.td-n,.td-v,.nghia';
  const taiDiem = (x, y) => {
    let n, o;
    if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); n = c?.offsetNode; o = c?.offset; }
    else { const c = document.caretRangeFromPoint?.(x, y); n = c?.startContainer; o = c?.startOffset; }
    if (n?.nodeType !== 3) return null;
    const cha = n.parentElement;
    if (cha.closest('button,.st,.n,.k,.no,.r,figure a,summary')) return null;
    const l = cha.closest('[lang]').lang, khoi = cha.closest(KHOI) || cha;
    const w = document.createTreeWalker(khoi, 4), nut = []; let t = '', vt = -1;
    while (w.nextNode()) { const m = w.currentNode; if (m.parentElement.closest('.st,.n,.k,.r,.no')) continue; if (m !== n && m.parentElement.closest('[lang]').lang !== l) continue; if (m === n) vt = t.length + o; nut.push([t.length, m]); t += m.data; }
    if (vt < 0) return null;
    const tu = [...t.matchAll(CHU)].map(m => {
      const s = l === 'it' ? 0 : /['’᾽ʼ]$/.test(m[0]) && l === 'en' ? 1 : 0;
      return { w: s ? m[0].slice(0, -1) : m[0], a: m.index, b: m.index + m[0].length - s };
    }).flatMap(m => { const i = l === 'it' || l === 'de' ? m.w.search(/['’](?=\p{L})/u) : -1; return i > 0 ? [{ w: m.w.slice(0, i + 1), a: m.a, b: m.a + i + 1 }, { w: m.w.slice(i + 1), a: m.a + i + 1, b: m.b }] : [m]; });
    const i = tu.findIndex(m => m.a <= vt && vt <= m.b && !(vt === m.b && tu.some(q => q.a === vt)));
    if (i < 0) return null;
    const dai = (a, b) => { const r = document.createRange(), cho = (v, cuoi) => { for (let k = nut.length - 1; k >= 0; k--) if (cuoi ? nut[k][0] < v : nut[k][0] <= v) return [nut[k][1], Math.min(v - nut[k][0], nut[k][1].length)]; return [nut[0][1], 0]; }; r.setStart(...cho(a)); r.setEnd(...cho(b, true)); return r; };
    const r = dai(tu[i].a, tu[i].b);
    if (![...r.getClientRects()].some(q => x >= q.left - 4 && x <= q.right + 4 && y >= q.top - 4 && y <= q.bottom + 4)) return null;
    return { l, t, tu, i, dai };
  };
  const taiChon = v => { const q = [...v.getClientRects()].find(r => r.width > 2); return q && taiDiem(q.left + Math.min(4, q.width / 2), q.top + q.height / 2); };
  // Cum tu dai truoc, roi toi tung chu.
  const traCho = async c => {
    const { tu, i, l, t } = c, ds = [], lien = (a, b) => { for (let k = a; k < b; k++) if (!/^[\s-]+$/.test(t.slice(tu[k].b, tu[k + 1].a))) return false; return true; };
    if (l === 'en' || l === 'vi') for (let n = 4; n > 1; n--) for (let a = i; a >= Math.max(0, l === 'vi' ? i - n + 1 : i); a--) if (a + n <= tu.length && lien(a, a + n - 1)) ds.push([a, a + n - 1]);
    const ca = [...ds, [i, i]], kq = await Promise.all(ca.map(([a, b]) => tim(tu.slice(a, b + 1).map(m => m.w).join(' '), l)));
    if (kq.at(-1) === undefined) return { loi: true, w: tu[i].w, r: c.dai(tu[i].a, tu[i].b), l };
    const k = kq.findIndex(x => x?.length), [a, b] = ca[k < 0 ? ca.length - 1 : k];
    const muc = k < 0 ? [] : [...kq[k], ...(k < ca.length - 1 ? kq.at(-1) : [])];
    // Cau chua chu, de luu cung tu.
    const g = tu[a].a, h = tu[b].b; let d = Math.max(...['. ', '! ', '? ', '; ', '· ', ': '].map(s => t.lastIndexOf(s, g - 1) + 1), 0), e = t.slice(h).search(/[.!?;·]/); e = e < 0 ? t.length : h + e + 1;
    if (g - d > 260) d = t.indexOf(' ', g - 240) + 1; if (e - h > 260) e = t.lastIndexOf(' ', h + 240);
    return { w: t.slice(g, h), l, muc, r: c.dai(g, h), cau: [t.slice(d, g).trimStart(), t.slice(g, h), t.slice(h, e).trimEnd()] };
  };

  // ---- Tu da luu
  const docTu = () => cat('cu-dem-tu') || {};
  const tieude = document.querySelector('h1')?.textContent.trim() || document.title;
  const nghiaNgan = m => m[1].flatMap(([p, ds]) => ds.slice(0, 4).map(d => (p ? `(${p}) ` : '') + d[0])).slice(0, 6);
  const luuTu = (kq, m) => {
    const g = docTu(), k = kq.l + ':' + m[0];
    if (g[k]) delete g[k]; else g[k] = { w: m[0], d: kq.w, l: kq.l, p: m[2][0], n: nghiaNgan(m[2]), c: kq.cau, s: tieude, t: Date.now() };
    const duoc = cat('cu-dem-tu', g); demTu(); return duoc && !!g[k];
  };
  const xuatAnki = () => {
    const e = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/[\t\n]/g, ' ').replace(/\*([^*]+)\*/g, '<i>$1</i>');
    const d = Object.values(docTu()).sort((a, b) => a.t - b.t).map(m => [e(m.w), e(m.p), '<ul>' + m.n.map(x => `<li>${e(x)}</li>`).join('') + '</ul>', m.c ? `${e(m.c[0])}<b>${e(m.c[1])}</b>${e(m.c[2])}` : '', e(m.s), 'cu-dem::' + m.l].join('\t'));
    const a = tao('a', { href: URL.createObjectURL(new Blob(['#separator:tab\n#html:true\n#notetype column:0\n#columns:Từ\tPhát âm\tNghĩa\tCâu\tSách\tTags\n#tags column:6\n'.replace('#notetype column:0\n', '') + d.join('\n') + '\n'], { type: 'text/plain' })), download: 'cu-dem-anki.txt' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  };

  // ---- Bang tra tu
  const td = tao('div', { id: 'td', hidden: true }), lop = []; let moi = null, henLuot = 0;
  td.setAttribute('role', 'dialog'); td.setAttribute('aria-label', 'Tra từ');
  const to = r => { if (!window.Highlight || !CSS.highlights) return; if (r) CSS.highlights.set('cu-tra', new Highlight(r)); else CSS.highlights.delete('cu-tra'); };
  const dong = () => { td.hidden = true; lop.length = 0; moi = null; to(); };
  // *chu nghieng* trong nguon thanh <i>
  const chuCo = (s, the, thuoc) => { const e = tao(the, thuoc); s.split(/\*([^*]+)\*/).forEach((x, i) => { if (x) e.append(i % 2 ? tao('i', { textContent: x }) : x); }); return e; };
  const noi = (w, l) => { try { const v = speechSynthesis.getVoices().find(x => x.lang.toLowerCase().startsWith(l)); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = l; if (v) u.voice = v; speechSynthesis.speak(u); } catch {} };
  const veNghia = (ds, ln, lg) => {
    const o = tao(ds.length > 1 ? 'ol' : 'div', { className: 'td-o' });
    for (const [n, vd] of ds) {
      const x = tao(ds.length > 1 ? 'li' : 'div', {}, chuCo(n, 'span', { className: 'td-n', lang: ln }));
      if (vd) for (const [a, b] of vd) x.append(tao('div', { className: 'td-e' }, chuCo(a, 'span', { className: 'td-v', lang: lg }), ...(b ? [' ', chuCo(b, 'span', { className: 'td-n', lang: ln })] : [])));
      o.append(x);
    }
    return o;
  };
  const veMuc = (kq, [g, nhan, m]) => {
    const { l } = kq, ln = l === 'en' || l === 'vi' ? 'vi' : 'en', da = () => !!docTu()[l + ':' + g];
    const sao = nut('', () => { luuTu(kq, [g, nhan, m]); ve2(); }, { className: 'td-s' }), ve2 = () => { const x = da(); sao.textContent = x ? '★ Đã lưu' : '☆ Lưu'; sao.setAttribute('aria-pressed', x); };
    ve2();
    const e = tao('section', {}, tao('div', { className: 'td-h' }, tao('strong', { textContent: g, lang: l, dir: 'auto' }), sao));
    const phu = tao('div', { className: 'td-p' });
    if (m[0]) phu.append(tao('span', { textContent: '/' + m[0] + '/' }));
    if (['en', 'de', 'it'].includes(l) && window.speechSynthesis) phu.append(nut('Nghe', () => noi(g, l)));
    if (phu.childNodes.length) e.append(phu);
    if (nhan || g.toLowerCase() !== kq.w.toLowerCase()) e.append(tao('p', { className: 'td-d' }, tao('span', { textContent: kq.w, lang: l, dir: 'auto' }), nhan ? ': ' + nhan : ' → ' + g));
    for (const [p, ds] of m[1]) { if (p) e.append(chuCo(p, 'p', { className: 'td-t' })); e.append(veNghia(ds, ln, l)); }
    if (m[2]) { const d = tao('details', {}, tao('summary', { textContent: `Thành ngữ (${m[2].length})` })); for (const [t, ds] of m[2]) d.append(tao('p', { className: 'td-t', textContent: t, lang: l }), veNghia(ds, ln, l)); e.append(d); }
    return e;
  };
  // ---- Wikipedia hien ngay trong bang; Google mo cua so rieng vi khong cho nhung.
  const MW = { grc: 'el' }, WTEN = { ...TEN, el: 'Tiếng Hy Lạp' };
  const hoi = async (w, q) => { const r = await fetch(`https://${w}.wikipedia.org/w/api.php?` + new URLSearchParams({ origin: '*', format: 'json', formatversion: 2, redirects: 1, ...q })); if (!r.ok) throw r.status; return r.json(); };
  // Bai Hy Lap hien dai chi dung mot dau sac.
  const chuTra = kq => { const w = kq.chon || kq.muc?.[0]?.[0] || kq.w; return kq.l === 'grc' ? w.normalize('NFD').replace(/[\u0313\u0314\u0345]/g, '').replace(/[\u0300\u0342]/g, '\u0301').normalize('NFC') : w; };
  const THE = new Set(['P', 'B', 'STRONG', 'I', 'EM', 'UL', 'OL', 'LI', 'H2', 'H3', 'H4', 'BLOCKQUOTE', 'SUB', 'SUP', 'BR', 'DL', 'DT', 'DD']);
  const BO_WK = 'style,script,table,figure,img,audio,video,.reference,.mw-editsection,.navbox,.infobox,.thumb,.gallery,.hatnote,.noprint,.shortdescription,.mw-empty-elt,.metadata,.reflist,.references,.toc,.mw-kartographer-container,.sistersitebox,.portalbox,.ambox,.sidebar,.side-box,annotation';
  // Dung lai tung the duoc phep, khong dua HTML ngoai vao trang.
  const loc = (n, w, ra) => {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) { ra.append(c.data); continue; }
      if (c.nodeType !== 1 || c.matches(BO_WK) || /display:\s*none/.test(c.getAttribute('style') || '')) continue;
      const h = c.tagName === 'A' && c.getAttribute('href'), m = h && h.match(/^(?:https?:\/\/[^/]+)?\/wiki\/([^#?]+)/), t = m && decodeURIComponent(m[1]).replace(/_/g, ' ');
      if (t && !/^[^ :]+:\S/.test(t)) { const b = tao('a', { href: `https://${w}.wikipedia.org/wiki/${m[1]}`, onclick: e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); moBai(w, t); } }); loc(c, w, b); if (b.textContent.trim()) ra.append(b); continue; }
      if (THE.has(c.tagName)) { const e = tao(c.tagName); loc(c, w, e); if (e.textContent.trim() || c.tagName === 'BR') ra.append(e); } else loc(c, w, ra);
    }
    return ra;
  };
  const taiBai = async (o, w, t, het) => {
    const [a, b] = await Promise.all([
      hoi(w, { action: 'parse', page: t, prop: 'text', disableeditsection: 1, disabletoc: 1, ...(het ? {} : { section: 0 }) }),
      hoi(w, { action: 'query', titles: t, prop: 'pageimages|langlinks', piprop: 'thumbnail', pithumbsize: 640, lllimit: 'max' })]);
    if (a.error) throw a.error.code;
    const g = b.query?.pages?.[0] || {}, d = new DOMParser().parseFromString(a.parse.text, 'text/html');
    Object.assign(o, { w, t: a.parse.title, than: loc(d.querySelector('.mw-parser-output') || d.body, w, tao('div', { className: 'td-w', lang: w })), anh: g.thumbnail?.source, ds: null, het, noi: { [w]: a.parse.title, ...Object.fromEntries((g.langlinks || []).map(x => [x.lang, x.title])) } });
  };
  const lamWk = async (o, lam) => { o.cho = true; o.loi = false; ve(); try { await lam(); } catch { o.loi = true; } o.cho = false; if (lop.at(-1) === o) ve(); };
  const moBai = (w, t) => { const cu = lop.at(-1), o = { wk: true, w, q: t, goc: cu.goc, tu: cu.tu }; lop.push(o); lamWk(o, () => taiBai(o, w, t)); };
  const timBai = (o, w) => lamWk(o, async () => {
    const d = await hoi(w, { action: 'query', list: 'search', srsearch: o.q, srlimit: 8, srprop: 'snippet' });
    Object.assign(o, { w, than: null, ds: (d.query?.search || []).map(x => [x.title, new DOMParser().parseFromString(x.snippet, 'text/html').body.textContent]) });
  });
  // Tim bai dung ten o Wikipedia cua thu tieng do, roi sang ban tieng Viet, hoac tieng Anh, neu co.
  const moWk = tu => {
    const w = MW[tu.l] || tu.l, q = chuTra(tu), o = { wk: true, w, q, goc: w, tu }; lop.push(o);
    lamWk(o, async () => {
      const g = q.length < 200 && (await hoi(w, { action: 'query', titles: q.replace(/[|#<>[\]{}]/g, ' '), prop: 'langlinks', lllimit: 'max' })).query?.pages?.[0];
      if (g && !g.missing && !g.invalid) { const n = Object.fromEntries((g.langlinks || []).map(x => [x.lang, x.title])), v = w === 'vi' || w === 'en' ? w : n.vi ? 'vi' : n.en ? 'en' : w; await taiBai(o, v, v === w ? g.title : n[v]); }
      else await timBai(o, w);
    });
  };
  const google = (t, href) => tao('a', { textContent: t + ' ↗', href, target: '_blank', rel: 'noopener', onclick: e => { if (HEP.matches || e.ctrlKey || e.metaKey) return; const c = window.open(href, 'cu-google', `popup,width=980,height=720,left=${Math.max(0, screenX + 80)},top=${Math.max(0, screenY + 60)}`); if (c) { e.preventDefault(); try { c.opener = null; } catch {} } } });
  const thanhTab = (tu, wk) => {
    const q = encodeURIComponent((tu.chon || tu.w).slice(0, 1500)), a = encodeURIComponent((tu.chon || tu.muc?.[0]?.[0] || tu.w).slice(0, 200));
    const t1 = nut('Từ điển', () => { if (wk) { while (lop.length > 1 && lop.at(-1).wk) lop.pop(); ve(); } }), t2 = nut('Wikipedia', () => { if (!wk) moWk(tu); });
    t1.setAttribute('aria-pressed', !wk); t2.setAttribute('aria-pressed', !!wk);
    return tao('div', { className: 'td-tab' }, t1, t2, google('Google Dịch', `https://translate.google.com/?sl=${{ grc: 'el' }[tu.l] || tu.l}&tl=${tu.l === 'vi' ? 'en' : 'vi'}&op=translate&text=${q}`), google('Google Ảnh', `https://www.google.com/search?udm=2&hl=vi&q=${a}`));
  };
  const veWk = o => {
    const than = tao('div', { className: 'td-b' }), mo = (t, h) => tao('a', { textContent: t, href: h, target: '_blank', rel: 'noopener' });
    const tieng = [...new Set(o.than ? ['vi', 'en', o.goc] : ['vi', 'en', o.goc])].filter(x => x === o.w || !o.than || o.noi[x]);
    if (!o.cho && !o.loi && tieng.length > 1) than.append(tao('div', { className: 'td-l' }, ...tieng.map(x => { const b = nut(WTEN[x] || x, () => { if (x === o.w) return; if (o.than) lamWk(o, () => taiBai(o, x, o.noi[x])); else timBai(o, x); }); b.setAttribute('aria-pressed', x === o.w); return b; })));
    const web = `https://${o.w}.wikipedia.org/wiki/`;
    if (o.cho) than.append(tao('p', { textContent: 'Đang tải Wikipedia…' }));
    else if (o.loi) than.append(tao('p', {}, 'Không tải được Wikipedia ở đây. ', mo('Mở trên Wikipedia', web + 'Special:Search?search=' + encodeURIComponent(o.q))));
    else if (o.ds) {
      than.append(tao('p', { className: 'td-d', textContent: o.ds.length ? `Các bài có nhắc tới “${o.q}”` : `Wikipedia không có bài nào về “${o.q}”.` }));
      for (const [t, m] of o.ds) than.append(tao('div', { className: 'td-k' }, nut(t, () => moBai(o.w, t)), tao('p', { textContent: m, lang: o.w })));
    } else {
      than.append(tao('div', { className: 'td-h' }, tao('strong', { textContent: o.t, lang: o.w })));
      if (o.anh) than.append(tao('img', { src: o.anh, alt: '', className: 'td-a', loading: 'lazy', referrerPolicy: 'no-referrer' }));
      than.append(o.than);
      const h = tao('div', { className: 'td-l' }); if (!o.het) h.append(nut('Đọc cả bài', () => lamWk(o, () => taiBai(o, o.w, o.t, true)))); h.append(nut('Tìm bài khác', () => { const n = { wk: true, w: o.w, q: o.q, goc: o.goc, tu: o.tu }; lop.push(n); timBai(n, o.w); })); than.append(h);
      than.append(tao('p', { className: 'td-g' }, 'Wikipedia, CC BY-SA 4.0. ', mo('Mở trên Wikipedia', web + encodeURIComponent(o.t.replace(/ /g, '_')))));
    }
    return than;
  };
  const ve = () => {
    const dau = lop.at(-1), wk = dau.wk, tu = wk ? dau.tu : dau;
    if (wk) { const than = veWk(dau); td.replaceChildren(tao('header', {}, nut('← Lùi', () => { lop.pop(); ve(); }), tao('span', { textContent: '' }), nut('Đóng', dong)), thanhTab(tu, true), than); td.hidden = false; dat(lop[0].r); return; }
    const kq = dau, than = tao('div', { className: 'td-b' });
    const lui = nut('← Lùi', () => { lop.pop(); ve(); }, { hidden: lop.length < 2 });
    if (kq.loi) than.append(tao('p', { textContent: 'Chưa tải được từ điển. Hãy kiểm tra mạng rồi bấm lại vào chữ này.' }));
    else if (!kq.muc.length) than.append(tao('div', { className: 'td-h' }, tao('strong', { textContent: kq.w, lang: kq.l, dir: 'auto' })), tao('p', { textContent: NGUON[kq.l] ? 'Từ điển này không có chữ này. Có thể đây là tên riêng hoặc cách viết cổ.' : 'Chưa có từ điển cho thứ tiếng này.' }));
    else than.append(...kq.muc.map(m => veMuc(kq, m)));
    than.append(tao('p', { className: 'td-g' }, NGUON[kq.l] ? NGUON[kq.l] + ' ' : '', tao('a', { textContent: 'Xem trên Wiktionary', href: wiki(kq.muc?.[0]?.[0] || kq.w, kq.l), target: '_blank', rel: 'noopener' })));
    if (kq.chon) than.prepend(tao('p', { className: 'td-d', textContent: 'Wikipedia và Google tra cả đoạn đã chọn.' }));
    td.replaceChildren(tao('header', {}, lui, tao('span', { textContent: TEN[kq.l] || '' }), nut('Đóng', dong)), thanhTab(kq, false), than);
    td.hidden = false; than.scrollTop = 0; dat(lop[0].r);
  };
  const HEP = matchMedia('(max-width:720px)');
  const dat = r => {
    if (HEP.matches) { td.style.cssText = ''; const q = r.getBoundingClientRect(), t = innerHeight - td.offsetHeight; if (lop.length === 1 && q.bottom > t - 12) scrollBy({ top: q.bottom - t + 40, behavior: 'smooth' }); return; }
    const q = [...r.getClientRects()].find(x => x.width) || r.getBoundingClientRect(), W = td.offsetWidth, duoi = innerHeight - q.bottom - 20, tren = q.top - 20, d = duoi >= 300 || duoi >= tren;
    td.style.left = Math.max(10, Math.min(document.documentElement.clientWidth - W - 10, q.left - 20)) + 'px'; td.style.maxHeight = Math.min(lop.at(-1).wk ? 580 : 460, Math.max(160, d ? duoi : tren)) + 'px';
    td.style.top = d ? q.bottom + 8 + 'px' : 'auto'; td.style.bottom = d ? 'auto' : innerHeight - q.top + 8 + 'px';
  };
  const tra = async (c, sau, chon) => {
    if (!c) return;
    const lan = moi = {}, kq = await traCho(c);
    if (lan !== moi) return;
    if (!sau) { lop.length = 0; to(kq.r); }
    if (chon && /\s/.test(chon) && chon.toLowerCase() !== kq.w.toLowerCase()) kq.chon = chon;
    lop.push(kq); ve();
  };
  window.cuTra = v => tra(taiChon(v), false, v.toString().replace(/\s+/g, ' ').trim());
  td.addEventListener('click', e => { if (e.target.closest('button,a,summary') || !getSelection().isCollapsed) return; const c = taiDiem(e.clientX, e.clientY); if (c && NGUON[c.l] && e.target.closest('[lang]') !== document.documentElement) tra(c, true); });

  // ---- Bang song ngu
  const cu = [...document.querySelectorAll('.bt button[data-k], header #b')], CHONG = '.en,.gr,.de';
  const hai = cu.length > 0 && !!document.querySelector('article>.en,article>.gr,article>.de,section>.en');
  const LANG = { e: 'en', g: document.querySelector('.gr')?.lang || 'grc', d: 'de' }, ma = b => b.dataset.k || 'i';
  let nho = cat('cu-dem-sn') || {};
  const luuNho = x => { nho = { ...nho, ...x }; cat('cu-dem-sn', nho); };
  const bat = b => b.getAttribute('aria-pressed') === 'true', tenNut = b => b.textContent.replace(/^(Hiện|Ẩn) t/, 'T');
  // Gom ban dich va nguyen van cua moi doan thanh mot cap, de dung canh nhau.
  let daGom = false;
  const gom = () => {
    if (daGom) return; daGom = true;
    document.querySelectorAll(CHONG).forEach(o => {
      if (o.tagName === 'SPAN' || o.closest('.td-goc')) return;
      const goc = tao('div', { className: 'td-goc' }), dich = tao('div', { className: 'td-dich' }), v = [];
      for (let k = o.previousElementSibling; k && k.matches('p:not(.nd,.kh),figure.sv,blockquote,ul:not(.nt),ol'); k = k.previousElementSibling) v.unshift(k);
      if (!v.length) return;
      const ng = []; for (let k = o; k?.matches?.(CHONG + ',.vt'); k = k.nextElementSibling) ng.push(k);
      const cap = tao('div', { className: 'td-cap' }, dich, goc); v[0].before(cap); dich.append(...v); goc.append(...ng);
      // Moi doan Viet mot hang; nguyen van cua doan nao nam ngang doan do. Hang le cho thu tieng dau, hang chan cho thu tieng sau.
      const doan = v.filter(x => x.tagName === 'P'), hang = new Map(v.map((x, i) => [x, i]));
      v.forEach((x, i) => { x.style.gridRow = `${2 * i + 1} / span 2`; });
      ng.filter(x => !x.matches('.vt')).forEach((x, j) => {
        const con = [...x.children].filter(y => y.matches('.dg') || x.tagName === 'DIV');
        if (con.length > 1 && con.length === doan.length) { x.classList.add('nh'); con.forEach((y, i) => { y.style.setProperty('--h', 2 * hang.get(doan[i]) + 1); y.style.setProperty('--j', j ? 1 : 0); }); }
        else if (v.length > 1) x.style.gridRow = `1 / span ${2 * v.length}`; else { x.style.setProperty('--h', 1); x.style.setProperty('--j', j ? 1 : 0); }
      });
    });
  };
  const giuCho = lam => {
    const a = [...document.querySelectorAll('article,section>p,.t')].find(x => x.getBoundingClientRect().bottom > 60), y = a?.getBoundingClientRect().top;
    lam(); if (a && scrollY > 200) scrollBy({ top: a.getBoundingClientRect().top - y, behavior: 'instant' });
  };
  const cot = () => giuCho(() => { const c = hai && nho.cot && matchMedia('(min-width:981px)').matches && cu.some(bat); if (c) gom(); document.body.classList.toggle('cot', !!c); document.body.classList.toggle('mot', cu.filter(bat).length === 1); });
  const sn = tao('div', { id: 'sn', hidden: true }); sn.setAttribute('role', 'dialog'); sn.setAttribute('aria-label', 'Song ngữ và tra từ');
  const nutSn = nut(cu.length ? 'Song ngữ' : 'Tra từ', () => { if (sn.hidden) moSn(); else sn.hidden = true; }, { id: 'nsn' });
  const demTu = () => { const o = sn.querySelector('#ntu'); if (o) o.textContent = `Từ đã lưu (${Object.keys(docTu()).length})`; };
  const congTac = (t, on, lam) => { const b = nut(t, lam, { className: 'td-c' }); b.setAttribute('aria-pressed', on); return b; };
  const moSn = () => {
    const r = [tao('header', {}, tao('b', { textContent: cu.length ? 'Đọc song ngữ' : 'Tra từ' }), nut('Đóng', () => { sn.hidden = true; }))];
    if (cu.length) r.push(tao('div', { className: 'sn-h' }, ...cu.map(b => congTac(tenNut(b), bat(b), () => { b.click(); const x = {}; x[ma(b)] = bat(b); luuNho({ mo: { ...nho.mo, ...x } }); cot(); moSn(); }))));
    if (hai && matchMedia('(min-width:981px)').matches) r.push(tao('p', { className: 'sn-r', textContent: 'Đặt nguyên văn' }), tao('div', { className: 'sn-h' }, congTac('Dưới mỗi đoạn', !nho.cot, () => { luuNho({ cot: 0 }); cot(); moSn(); }), congTac('Hai cột', !!nho.cot, () => { luuNho({ cot: 1 }); if (!cu.some(bat)) { const b = cu.at(-1); b.click(); luuNho({ mo: { ...nho.mo, [ma(b)]: true } }); } cot(); moSn(); })));
    if (!cu.length) r.push(tao('p', { textContent: 'Cuốn này chưa có nguyên văn để đọc song ngữ, nhưng vẫn tra được chữ trong bản dịch.' }));
    r.push(tao('p', { textContent: cu.length ? 'Bấm vào một chữ trong nguyên văn để tra. Trong bản dịch, bôi chọn chữ rồi bấm Tra từ, hoặc giữ Shift và rê chuột.' : 'Bôi chọn một chữ rồi bấm Tra từ, hoặc giữ Shift và rê chuột.' }));
    r.push(nut('', moTu, { id: 'ntu' }));
    sn.replaceChildren(...r); sn.hidden = false; demTu(); dong();
  };
  const moTu = () => {
    const ds = Object.entries(docTu()).sort((a, b) => b[1].t - a[1].t), d = tao('div', { className: 'sn-d' });
    for (const [k, m] of ds) d.append(tao('div', { className: 'sn-t' }, tao('div', {}, tao('strong', { textContent: m.w, lang: m.l, dir: 'auto' }), chuCo(m.n[0] || '', 'span', {}), tao('small', { textContent: m.s })), nut('Xoá', () => { const g = docTu(); delete g[k]; cat('cu-dem-tu', g); moTu(); })));
    if (!ds.length) d.append(tao('p', { textContent: 'Chưa lưu từ nào. Khi tra, bấm Lưu để giữ lại chữ đó cùng câu trong sách.' }));
    sn.replaceChildren(tao('header', {}, nut('← Lùi', moSn), tao('b', { textContent: `Từ đã lưu (${ds.length})` }), nut('Đóng', () => { sn.hidden = true; })), d, ...(ds.length ? [nut('Tải cho Anki', xuatAnki, { className: 'sn-a' }), tao('p', { textContent: 'Trong Anki: File, Import, rồi chọn tệp vừa tải.' })] : []));
  };

  document.head.append(tao('style', { textContent: `
.bt,header #b{display:none!important}
#td,#sn{font:15px/1.5 system-ui,"Segoe UI",sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--q);border-radius:10px;box-shadow:0 8px 32px #0005;position:fixed;z-index:30;width:min(400px,calc(100vw - 20px))}
#td[hidden],#sn[hidden]{display:none}#td{display:flex;flex-direction:column;overflow:hidden}
#td button,#sn button,#nsn{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:0 12px;border-radius:6px;font:600 15px/1.3 system-ui,"Segoe UI",sans-serif;white-space:nowrap}
#td button[hidden]{display:none}#td button:hover,#sn button:hover{background:var(--t)}#td button:focus-visible,#sn button:focus-visible,#nsn:focus-visible{outline:2px solid var(--a);outline-offset:-2px}
#td header,#sn header{all:unset;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:46px;padding:0 4px 0 16px;border-bottom:1px solid var(--l)}#td header span{color:var(--q);margin-right:auto}#td header button:first-child:not([hidden]){margin-left:-12px}
.td-b{overflow:auto;overscroll-behavior:contain;padding:12px 16px 14px;min-height:0}.td-b section+section{border-top:1px solid var(--l);margin-top:14px;padding-top:12px}
.td-h{display:flex;align-items:center;justify-content:space-between;gap:10px}.td-h strong{font:700 25px/1.25 Georgia,"Palatino Linotype","Noto Serif",serif;overflow-wrap:anywhere}
#td .td-p button:first-child{margin-left:-12px}#td .td-s{color:var(--a)}.td-p{display:flex;align-items:center;gap:4px;color:var(--q)}#td .td-p button{color:var(--a)}
#td p,#sn p{margin:4px 0 6px;text-indent:0;display:block;padding:0}#td .td-d{color:var(--q)}#td .td-t{font-weight:600;color:var(--a);margin:10px 0 2px}
.td-o{margin:0;padding:0}ol.td-o{padding-left:22px}.td-o li{margin:0 0 5px}.td-e{color:var(--q);font-size:14px;margin:2px 0 4px;padding-left:12px}.td-e .td-v{font-style:italic}
.td-n:hover,.td-v:hover{cursor:pointer}#td details{margin-top:10px}#td summary{cursor:pointer;min-height:44px;line-height:44px;font-weight:600}
#td .td-g{margin-top:14px;padding-top:8px;border-top:1px solid var(--l);font-size:13px;color:var(--q)}.td-g a{color:var(--a)}
.td-tab{display:flex;flex-wrap:wrap;border-bottom:1px solid var(--l);padding:0 6px}.td-tab>*,#td .td-tab button{flex:1 0 auto;justify-content:center;border-radius:0;padding:0 7px;font:600 14px/1.3 system-ui,"Segoe UI",sans-serif;box-shadow:inset 0 -2px transparent}.td-tab a{display:inline-flex;align-items:center;min-height:44px;color:var(--ink);text-decoration:none;white-space:nowrap}.td-tab a:hover{background:var(--t)}.td-tab a:focus-visible{outline:2px solid var(--a);outline-offset:-2px}#td .td-tab [aria-pressed=true]{color:var(--a);box-shadow:inset 0 -2px var(--a)}
.td-l{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 6px -12px}#td .td-l button{color:var(--q)}#td .td-l button[aria-pressed=true]{color:var(--a)}
.td-a{display:block;max-width:100%;max-height:240px;border-radius:6px;margin:8px 0 10px}.td-w a,.td-b p a{color:var(--a)}#td .td-w p{margin:0 0 10px}.td-w ul,.td-w ol{padding-left:22px;margin:0 0 10px}.td-w h2,.td-w h3,.td-w h4{font:700 17px/1.35 system-ui,"Segoe UI",sans-serif;margin:16px 0 6px}
#td .td-k{border-bottom:1px solid var(--l);padding:4px 0 8px}#td .td-k button{padding:0;color:var(--a);white-space:normal}#td .td-k p{margin:0;color:var(--q);font-size:14px}
#nsn{background:var(--t);width:100%;margin:0 0 14px}#nsn:hover{color:var(--a)}
#sn{right:14px;top:14px;padding-bottom:12px;max-height:calc(100vh - 28px);overflow:auto}#sn>p{padding:0 16px;color:var(--q)}#sn .sn-r{margin:12px 0 0}#sn>button{margin:2px 4px 0}
.sn-h{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px 4px}#sn .sn-r+.sn-h{padding-top:4px}#sn .td-c{border:1px solid var(--q)}#sn .td-c[aria-pressed=true]{background:var(--a);color:var(--bg);border-color:var(--a)}
#sn header button:first-child{margin-left:-12px}.sn-d{padding:0 16px}.sn-t{display:flex;align-items:start;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--l)}.sn-t div{min-width:0}.sn-t strong,.sn-t small{display:block}.sn-t small{color:var(--q)}#sn .sn-a{background:var(--a);color:var(--bg);margin:14px 16px 4px}
::highlight(cu-tra){background-color:#ffc80077}
@supports(color:light-dark(red,red)){::selection{background-color:light-dark(#b9d2f5,#46557a);color:light-dark(#22252a,#fff)}::highlight(cu-tra){background-color:light-dark(#ffc80077,#eb9c93);color:light-dark(#22252a,#16181c)}}
[lang]:is(.en,.gr,.de,.it):not(#td *){cursor:pointer}
@media(min-width:981px){.cot .p{grid-template-columns:200px minmax(0,1080px);gap:72px;max-width:1400px}.cot main>:not(section,footer),.cot section>:not(article,.td-cap,.k),.cot article>:not(.td-cap){max-width:660px}
.cot .td-cap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:44px;align-items:start}.cot .td-dich,.cot .td-goc,.cot.e .en.nh,.cot.g .gr.nh,.cot.d .de.nh{display:contents}
.cot .td-dich>*{grid-column:1;margin-top:0}.cot .td-goc>*,.cot .nh>*{grid-column:2;margin-top:0}.cot .nh>*{display:block;margin-bottom:16px}.cot .td-goc>*,.cot .nh>*{grid-row:calc(var(--h,1) + var(--j,0))}.cot.mot .td-goc>*,.cot.mot .nh>*{grid-row:var(--h,1) / span 2}
.cot.mot .td-goc>*{font-size:19px;line-height:1.75}}
@media(max-width:980px){#nsn{position:fixed;right:14px;bottom:14px;width:auto;margin:0;z-index:3;background:var(--bg);box-shadow:0 0 0 1px var(--q)}}
@media(max-width:720px){#td{left:0;right:0;bottom:0;top:auto;width:auto;max-height:56vh;border-radius:14px 14px 0 0;border-width:1px 0 0}#sn{left:10px;right:10px;top:auto;bottom:10px;width:auto}}
@media print{#td,#sn,#nsn{display:none!important}}` }));

  // ---- Gan vao trang
  document.querySelectorAll('.by').forEach(p => p.childNodes.forEach(n => { if (n.nodeType === 3) n.data = n.data.replace(/Hai nút "[^"]+" và "[^"]+" hiện/, 'Nút Song ngữ hiện'); }));
  const cho = document.querySelector('.bt') || document.querySelector('header #b');
  if (cho) cho.after(nutSn); else document.querySelector('nav')?.prepend(nutSn);
  document.body.append(td, sn);
  const mo = nho.mo || {}; cu.forEach(b => { if (mo[ma(b)] && !bat(b)) b.click(); }); cot();
  document.addEventListener('click', e => {
    if (e.composedPath().some(x => ['td', 'sn', 'nsn', 'gt', 'gs', 'gb', 'tn'].includes(x.id))) return;
    sn.hidden = true;
    if (e.target.closest('a,button,mark,summary') || !getSelection().isCollapsed) { dong(); return; }
    const c = taiDiem(e.clientX, e.clientY);
    if (c && c.l !== 'vi') tra(c); else dong();
  });
  let cuoi = '';
  addEventListener('mousemove', e => {
    if (!e.shiftKey || e.buttons || e.target.closest?.('#td,#sn,#gs')) return;
    clearTimeout(henLuot);
    henLuot = setTimeout(() => { const c = taiDiem(e.clientX, e.clientY); if (!c) return; const k = c.t.length + ':' + c.tu[c.i].a; if (k === cuoi && !td.hidden) return; cuoi = k; tra(c); }, 60);
  }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') { dong(); sn.hidden = true; } });
  // Noi khong co thanh to mau thi hien rieng mot nut Tra tu khi boi chon.
  const tn = tao('div', { id: 'tn', hidden: true }), nutTn = nut('Tra từ', () => { const s = getSelection(); if (s.rangeCount) { const r = s.getRangeAt(0).cloneRange(); s.removeAllRanges(); tn.hidden = true; window.cuTra(r); } }, { id: 'nsn2' });
  nutTn.style.cssText = 'all:unset;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:0 16px;font:600 15px system-ui,sans-serif;color:var(--bg);background:var(--ink);border-radius:8px'; tn.style.cssText = 'position:fixed;z-index:20'; tn.append(nutTn); tn.addEventListener('pointerdown', e => e.preventDefault()); document.body.append(tn);
  document.addEventListener('selectionchange', () => { clearTimeout(tn.h); tn.h = setTimeout(() => {
    const s = getSelection(), r = s.rangeCount && !s.isCollapsed && s.getRangeAt(0);
    if (!r || document.getElementById('gt') || !document.querySelector('main').contains(r.commonAncestorContainer) || !s.toString().trim()) { tn.hidden = true; return; }
    tn.hidden = false; const q = r.getBoundingClientRect(); tn.style.left = Math.max(8, Math.min(innerWidth - 100, q.left + q.width / 2 - 45)) + 'px'; tn.style.top = Math.min(innerHeight - 54, q.bottom + 10) + 'px';
  }, 220); });
}
