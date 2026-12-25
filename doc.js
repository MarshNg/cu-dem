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
        const e = tao('mark', { className: 'g-' + m.m + (m.g ? ' co' : '') }); e.dataset.g = m.id;
        g.replaceWith(e); e.append(g);
      }
    }
  };
  const doi = (m, khac) => { m = { ...m, ...khac, t: Date.now() }; if (m.x) ds.delete(m.id); else ds.set(m.id, m); ve(m); gui(m); return m; };

  document.head.append(tao('style', { textContent: `
mark{color:inherit;background:var(--g);border-radius:2px;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone}
mark.co{border-bottom:2px solid currentColor}mark.nhay{outline:3px solid var(--a);outline-offset:2px}
.g-vang{--g:#ffc80066}.g-luc{--g:#35c46a55}.g-lam{--g:#3f9dff55}.g-hong{--g:#ff6fa655}
#gt,#gs,#gb{font:15px/1.45 system-ui,"Segoe UI",sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--q);box-shadow:0 6px 28px #0005;position:fixed;z-index:20}
#gt[hidden],#gs[hidden],#gb[hidden]{display:none}
#gt{display:flex;align-items:center;gap:2px;padding:4px;border-radius:8px}
#gt button,#gs button,#gb button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 12px;border-radius:6px;font-weight:600;white-space:nowrap}
#gt button:hover,#gs button:hover,#gb button:hover{background:var(--t)}#gt button:focus-visible,#gs button:focus-visible,#gb button:focus-visible{outline:2px solid var(--a)}
#gt .o,#gs .o{padding:0}.o i{width:26px;height:26px;border-radius:50%;background:linear-gradient(var(--g),var(--g)),var(--bg);border:1px solid var(--q)}.o[aria-pressed=true] i{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ink)}
#gs{left:50%;translate:-50% 0;bottom:20px;width:min(460px,calc(100vw - 24px));padding:14px;border-radius:10px}
#gs textarea{display:block;width:100%;box-sizing:border-box;min-height:96px;resize:vertical;font:16px/1.5 system-ui,sans-serif;color:inherit;background:var(--t);border:1px solid var(--q);border-radius:6px;padding:10px 12px}
#gs .h2{display:flex;align-items:center;margin:0 0 8px}#gs .ch{display:flex;align-items:center;justify-content:space-between;margin-top:8px}#gs .ch .xong{background:var(--ink);color:var(--bg)}
#gb{left:50%;translate:-50% 0;bottom:20px;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 16px;border-radius:8px;width:max-content;max-width:calc(100vw - 24px)}
@media(max-width:720px){#gt{left:50%!important;top:auto!important;translate:-50% 0;bottom:14px}}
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
  const gt = tao('div', { id: 'gt', hidden: true }, ...oMau(k => { mauCuoi = k; taoMoi({ m: k }); }), tao('button', { type: 'button', textContent: 'Ghi chú', onclick: () => { const m = taoMoi({}); if (m) mo(m.id, true); } }));
  gt.setAttribute('role', 'toolbar'); gt.setAttribute('aria-label', 'Tô màu hoặc ghi chú');
  gt.addEventListener('pointerdown', e => e.preventDefault());
  const an = () => { gt.hidden = true; };

  const o = tao('textarea', { placeholder: 'Bạn nghĩ gì về đoạn này?' }); o.setAttribute('aria-label', 'Ghi chú');
  let hen = 0;
  const ghiLai = () => { clearTimeout(hen); hen = 0; const m = ds.get(dangMo); if (m && m.g !== o.value.trim()) doi(m, { g: o.value.trim() }); };
  o.addEventListener('input', () => { clearTimeout(hen); hen = setTimeout(ghiLai, 500); });
  const dong = () => { if (dangMo) ghiLai(); dangMo = null; gs.hidden = true; };
  const soMau = () => gs.querySelectorAll('.o').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === ds.get(dangMo)?.m));
  const gs = tao('div', { id: 'gs', hidden: true },
    tao('div', { className: 'h2' }, ...oMau(k => { mauCuoi = k; doi(ds.get(dangMo), { m: k }); soMau(); })), o,
    tao('div', { className: 'ch' },
      tao('button', { type: 'button', textContent: 'Xoá', onclick: () => { clearTimeout(hen); const m = ds.get(dangMo); dangMo = null; gs.hidden = true; if (!m) return; vua = { ...m, g: o.value.trim() }; doi(m, { x: 1 }); bao('Đã xoá.', 'Hoàn tác', () => { doi(vua, { x: 0 }); }); } }),
      tao('button', { type: 'button', className: 'xong', textContent: 'Xong', onclick: () => dong() })));
  gs.setAttribute('role', 'dialog'); gs.setAttribute('aria-label', 'Ghi chú');
  const mo = (id, go) => { const m = ds.get(id); if (!m) return; dong(); an(); gb.hidden = true; dangMo = id; o.value = m.g; gs.hidden = false; soMau(); if (go) o.focus({ preventScroll: true }); };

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
      if (e.target.closest('#gt,#gs,#gb')) return;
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
      if (d.nhac) bao('Bôi chọn một câu để tô màu hoặc ghi chú.', 'Hiểu rồi', null, 9000);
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
