/* The photo collection and the interactive tour share one device shortlist. */
{
  const cartKey = 'nv-cart';
  const cartPanel = document.getElementById('cart');
  const openButton = document.getElementById('openCart');
  const closeButton = document.getElementById('closeCart');
  const overlay = document.getElementById('veil');
  const checkout = document.getElementById('checkout');
  const items = document.getElementById('items');
  let quantities = readCart();
  let toastTimer;
  let opener;
  const background = new Set();

  function readCart() {
    const result = {};
    try {
      const saved = JSON.parse(localStorage.getItem(cartKey));
      for (const product of products) {
        const quantity = saved?.[product.id];
        if (Number.isSafeInteger(quantity) && quantity > 0) result[product.id] = quantity;
      }
    } catch { /* The cart also works in memory when storage is unavailable. */ }
    return result;
  }

  function updateQuantity(id, delta) {
    const quantity = (quantities[id] || 0) + delta;
    if (quantity > 0) quantities[id] = quantity;
    else delete quantities[id];
    try { localStorage.setItem(cartKey, JSON.stringify(quantities)); } catch {}
    renderCart();
  }

  function selectedProducts() {
    return products.filter(product => quantities[product.id]);
  }

  function renderCart() {
    const selected = selectedProducts();
    const total = selected.reduce((sum, product) => sum + product.price * quantities[product.id], 0);
    const count = selected.reduce((sum, product) => sum + quantities[product.id], 0);
    document.getElementById('count').textContent = count || '';
    openButton.setAttribute('aria-label', 'Open shortlist, ' + count + (count === 1 ? ' item' : ' items'));
    document.getElementById('total').textContent = formatPrice(total);
    checkout.disabled = !count;
    const briefSelection = document.getElementById('brief-selection');
    if (briefSelection) {
      briefSelection.hidden = !count;
      document.getElementById('brief-lines').replaceChildren(...selected.map(product => {
        const line = document.createElement('li');
        line.textContent = quantities[product.id] + ' × ' + product.name;
        return line;
      }));
      document.getElementById('brief-total').textContent = formatPrice(total);
    }
    items.innerHTML = selected.length ? selected.map(product => `
      <div class="it">
        <div><b>${product.name}</b><small>${formatPrice(product.price)} each</small></div>
        <button class="q" data-q="${product.id}" data-d="-1" aria-label="Remove one ${product.name}">−</button>
        <span>${quantities[product.id]}</span>
        <button class="q" data-q="${product.id}" data-d="1" aria-label="Add one ${product.name}">+</button>
      </div>`).join('') : '<p>Your shortlist is empty.</p><a class="empty-link" href="index.html?collection=All#shop">Browse devices</a>';
  }

  function setCartOpen(open) {
    cartPanel.inert = !open;
    cartPanel.classList.toggle('open', open);
    overlay.style.display = open ? 'block' : 'none';
    if (open) {
      for (const section of document.body.children) {
        if (section.inert || [cartPanel, overlay, document.getElementById('toast')].includes(section) || section.tagName === 'SCRIPT') continue;
        section.inert = true;
        background.add(section);
      }
    } else {
      background.forEach(section => { section.inert = false; });
      background.clear();
    }
    document.body.style.overflow = open ? 'hidden' : '';
    (open ? closeButton : opener?.getClientRects().length ? opener : openButton).focus({preventScroll: true});
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-shortlist], #openCart');
    if (trigger) {
      const dialog = trigger.closest('dialog[open]');
      opener = dialog ? document.getElementById('shop-room') : trigger;
      dialog?.close();
      setCartOpen(true);
      return;
    }
    const add = event.target.closest('[data-add]');
    if (!add) return;
    const product = products.find(item => item.id === add.dataset.add);
    if (!product) return;
    updateQuantity(product.id, 1);
    const toast = document.getElementById('toast');
    toast.textContent = product.name + ' added to your shortlist';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  });
  items.addEventListener('click', event => {
    const button = event.target.closest('[data-q]');
    if (!button) return;
    updateQuantity(button.dataset.q, Number(button.dataset.d));
    (items.querySelector(`[data-q="${button.dataset.q}"][data-d="${button.dataset.d}"]`) || closeButton).focus();
  });
  items.addEventListener('click', event => {
    if (event.target.closest('a')) setCartOpen(false);
  });
  closeButton.addEventListener('click', () => setCartOpen(false));
  overlay.addEventListener('click', () => setCartOpen(false));
  cartPanel.addEventListener('keydown', event => {
    if (event.key === 'Escape') setCartOpen(false);
    if (event.key !== 'Tab') return;
    const buttons = Array.from(cartPanel.querySelectorAll('button:not(:disabled), a[href]'));
    const end = event.shiftKey ? buttons[0] : buttons.at(-1);
    if (document.activeElement === end) {
      event.preventDefault();
      (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
    }
  });
  checkout.addEventListener('click', () => {
    setCartOpen(false);
    if (!document.getElementById('form')) {
      location.href = 'index.html#contact';
      return;
    }
    location.hash = 'contact';
    document.getElementById('fm').focus({preventScroll: true});
  });
  window.addEventListener('storage', event => {
    if (event.key === cartKey || event.key === null) {
      quantities = readCart();
      renderCart();
    }
  });
  renderCart();
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      quantities = readCart();
      renderCart();
    }
  });

  const form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const fields = new FormData(form);
      const selected = selectedProducts();
      const lines = [
        'Nivaas Smart Home | Project brief', '',
        ...['name', 'phone', 'city'].filter(key => fields.get(key).trim()).map(key =>
          key[0].toUpperCase() + key.slice(1) + ': ' + fields.get(key).trim()),
        ...(fields.get('homeType') ? ['Home type: ' + fields.get('homeType')] : []), '',
        'Room plans', fields.get('notes').trim() || 'To discuss', '', 'Device shortlist',
        ...selected.map(p => quantities[p.id] + ' × ' + p.name + ' — ' + formatPrice(p.price * quantities[p.id])),
        selected.length ? 'Sample total including GST: ' + document.getElementById('total').textContent : 'No devices selected.'
      ];
      const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], {type: 'text/plain;charset=utf-8'}));
      const link = Object.assign(document.createElement('a'), {href: url, download: 'nivaas-project-brief.txt'});
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      document.getElementById('fmsg').textContent = 'Your project brief is ready to share. Your contact details stay on this device.';
    });
  }
}
