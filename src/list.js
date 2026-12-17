const ROW = 34;

export function createList(root, { onCopy }) {
  const spacer = document.createElement('div');
  spacer.className = 'spacer';
  const body = document.createElement('div');
  body.className = 'rows';
  spacer.append(body);
  root.append(spacer);
  let items = [];
  let pool = [];

  function cell(cls, text, copy) {
    const el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    if (copy) el.dataset.copy = text;
    return el;
  }

  function draw() {
    const first = Math.max(0, Math.floor(root.scrollTop / ROW) - 5);
    const count = Math.ceil(root.clientHeight / ROW) + 10;
    const last = Math.min(items.length, first + count);
    body.style.transform = `translateY(${first * ROW}px)`;
    while (pool.length < last - first) {
      const el = document.createElement('div');
      el.className = 'row';
      pool.push(el);
      body.append(el);
    }
    for (let i = 0; i < pool.length; i++) {
      const el = pool[i];
      const it = items[first + i];
      if (!it) { el.hidden = true; continue; }
      el.hidden = false;
      if (el.item === it) continue;
      el.item = it;
      el.replaceChildren(
        cell(`kind ${it.kind}`, it.kind),
        cell('model', it.model, true),
        cell('info', it.info),
        cell('hex', it.hex, true),
        cell('signed', String(it.signed), true),
      );
    }
  }

  root.addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  window.addEventListener('resize', draw);
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-copy]');
    if (t) onCopy(t.dataset.copy);
  });

  return {
    set(next) {
      items = next;
      spacer.style.height = `${items.length * ROW}px`;
      root.scrollTop = 0;
      for (const el of pool) el.item = null;
      draw();
    },
  };
}
