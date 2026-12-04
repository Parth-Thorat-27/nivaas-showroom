{
  const image = document.getElementById('hero-image');
  const scenes = {
    residence: ['01', 'The residence at dusk', 'An elevated view of the illuminated villa and pool at dusk', 'villa', 0],
    living: ['02', 'The living room', 'Warm lighting behind a television reveals the timber grain in the living room', 'living-on', 3],
    bedroom: ['03', 'The bedroom', 'Pendant lights and under-bed lighting illuminate the bedroom at dusk', 'bedroom-on', 4]
  };
  const scenePicker = document.querySelector('.scene-picker');
  scenePicker.addEventListener('click', event => {
    const button = event.target.closest('[data-scene]');
    if (!button) return;
    const name = button.dataset.scene;
    const [number, caption, alt, asset, chapter] = scenes[name];
    const path = 'assets/tour/stills/' + asset;
    document.getElementById('phone-scene').srcset = path + '-small.webp';
    image.srcset = path + '-small.webp 820w, ' + path + '.webp 1920w';
    image.src = path + '.webp';
    image.alt = alt;
    document.getElementById('enter-tour').href = 'tour.html#s' + chapter;
    document.getElementById('enter-tour').textContent = chapter ? 'Tour this room' : 'Tour the villa';
    document.getElementById('scene-caption').textContent = caption;
    document.getElementById('scene-number').textContent = number;
    scenePicker.querySelectorAll('button').forEach(option => option.setAttribute('aria-pressed', option === button));
  });

  const menu = document.querySelector('.menu');
  const navigation = document.getElementById('navigation');
  const header = document.querySelector('.header');
  function pinHeader() {
    header.classList.toggle('solid-header', scrollY > 40);
  }
  window.addEventListener('scroll', pinHeader, {passive: true});
  pinHeader();
  function setMenu(open) {
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navigation.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'false';
    setMenu(open);
    if (open) navigation.querySelector('a').focus({preventScroll: true});
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.menu') && (!navigation.contains(event.target) || event.target.closest('a'))) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

  const tabs = document.getElementById('tabs');
  const grid = document.getElementById('grid');
  const showAll = document.getElementById('show-all');
  const categories = ['Featured', 'All', 'Lighting', 'Control', 'Comfort', 'Security'];
  const room = {lock: 1, cam: 0, switch: 2, curtain: 3, panel: 3, strip: 3, facade: 0, cob: 1, dimmer: 4, hub: 6};
  const featured = ['lock', 'switch', 'curtain'];
  function currentFilter() {
    const value = new URLSearchParams(location.search).get('collection');
    return categories.includes(value) ? value : 'Featured';
  }
  let category = currentFilter();
  tabs.innerHTML = categories.map(name => `<button type="button" data-category="${name}">${name}</button>`).join('');

  function renderCollection() {
    const matching = products.filter(product => category === 'All' || product.category === category);
    const visible = category === 'Featured' ? featured.map(id => products.find(p => p.id === id)) : matching;
    document.getElementById('results').textContent = visible.length + ' of ' + products.length + ' devices';
    tabs.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', button.dataset.category === category));
    grid.innerHTML = visible.map(product => `
      <article class="product">
        <img src="assets/products/${product.id}.webp" alt="${product.name} concept" width="750" height="500" loading="lazy">
        <div class="product-body">
          <small>${product.category}</small><h3>${product.name}</h3><p>${product.description}</p>
          <details><summary>Device details</summary>
            <ul>${product.features.map(feature => '<li>' + feature + '</li>').join('')}</ul>
            ${product.id in room ? `<a href="tour.html?device=${product.id}#s${room[product.id]}">See it in the home tour</a>` : ''}
          </details>
          <div class="buy"><strong>${formatPrice(product.price)}</strong><button class="button dark" data-add="${product.id}" aria-label="Shortlist ${product.name}">Shortlist device</button></div>
        </div>
      </article>`).join('');
    showAll.hidden = category !== 'Featured';
    showAll.textContent = 'Browse all ' + products.length + ' devices';
  }
  function selectCategory(name) {
    category = name;
    const url = new URL(location.href);
    url.searchParams.set('collection', name);
    url.hash = 'shop';
    if (url.href !== location.href) history.pushState(null, '', url);
    renderCollection();
  }
  tabs.addEventListener('click', event => {
    const filter = event.target.closest('[data-category]');
    if (filter) selectCategory(filter.dataset.category);
  });
  document.querySelectorAll('[data-category-link]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      selectCategory(link.dataset.categoryLink);
      document.getElementById('shop').scrollIntoView();
      tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    });
  });
  showAll.addEventListener('click', () => {
    selectCategory('All');
    tabs.scrollIntoView();
    tabs.querySelector('[data-category=All]').focus({preventScroll:true});
  });
  window.addEventListener('popstate', () => {
    category = currentFilter();
    renderCollection();
  });
  renderCollection();

  // Bookmarks from the original scroll tour still open the matching room.
  if (/^#s[1-6]$/.test(location.hash)) location.replace('tour.html' + location.hash);
}
