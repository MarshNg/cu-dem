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
