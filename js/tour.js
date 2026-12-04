{
  const rooms = [
    {id: 'garden', name: 'Garden', title: 'garden', heading: 'In the garden', description: 'Facade lights pick out the planting along the path. Beyond it, the pool glows at dusk.', alt: 'A contemporary villa overlooking a garden path and illuminated pool', products: ['facade', 'cam']},
    {id: 'door', name: 'Front door', title: 'front door', heading: 'At the front door', description: 'A single downlight pools on the stone threshold, beside a lock set into the timber door.', alt: 'A timber front door and slatted wall beneath a lit porch', products: ['lock', 'cob']},
    {id: 'entrance', name: 'Entrance', title: 'entrance', heading: 'In the entrance', description: 'A touch panel beside the console controls the spots along the hall.', alt: 'An entrance hallway lit by recessed ceiling spots above a timber console', products: ['switch', 'cob']},
    {id: 'living', name: 'Living room', title: 'living room', heading: 'In the living room', description: 'Soft light behind the television brings out the grain of the timber wall.', alt: 'A cream sofa facing an illuminated timber media wall', products: ['curtain', 'panel', 'cob', 'strip']},
    {id: 'bedroom', name: 'Bedroom', title: 'bedroom', heading: 'In the bedroom', description: 'Two glass pendants light the bedside. A lower strip leaves a clear path around the bed.', alt: 'A bedroom with glowing pendant lamps and warm under-bed lighting', products: ['dimmer', 'curtain', 'panel', 'strip']},
    {id: 'bathroom', name: 'Bathroom', title: 'bathroom', heading: 'In the bathroom', description: 'A halo around the mirror casts warm light across the stone basin.', alt: 'A softly illuminated round mirror above a timber vanity and stone basin', products: ['switch', 'panel', 'cob']},
    {id: 'overview', name: 'Overview', title: 'whole home', heading: 'Across the home', description: 'From above, the illuminated rooms open onto a single garden and pool.', alt: 'An aerial view of the illuminated villa and pool at blue hour', products: ['hub']}
  ];
  const byId = id => document.getElementById(id);
  const base = 'assets/tour/';
  const stills = base + 'stills/';
  const stops = Array.from(byId('stops').children);
  const chapters = byId('chapters');
  const slot = byId('video-slot');
  const poster = byId('room-poster');
  const motion = byId('motion');
  const light = byId('light-switch');
  const map = byId('room-map');
  const shop = byId('room-shop');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pins = [[61,66],[56,39],[43,37],[48,29],[24,62],[24,43]];
  const framing = ['50%', '54%', '44%', '55%', '52%', '43%', '50%'];
  const guideShots = [];
  rooms.forEach((room, index) => {
    if (!index) guideShots.push({index, file: 'arrival'});
    guideShots.push({index, file: index === 6 ? 'aerial' : 'light-' + room.id});
    if (index < 6) guideShots.push({index, file: 'to-' + rooms[index + 1].id});
  });

  let active = -1;
  let phase = '';
  let player = null;
  let walkRequest = null;
  let walkURL = null;
  let mediaKey = '';
  let requestedTime = 0;
  let stillState = null;
  let paused = reduce.matches;
  let guidedShot = -1;
  let visible = true;
  let framePending = false;

  chapters.innerHTML = rooms.map((room, i) => `<a class="chapter" href="#s${i}" data-room="${i}">
    <span>${room.name}</span></a>`).join('');
  byId('map-pins').innerHTML = pins.map(([x,y], i) => `<a class="map-pin" href="#s${i}" data-room="${i}" style="left:${x}%;top:${y}%" aria-label="Visit ${rooms[i].name}"><span>${i + 1}</span></a>`).join('');
  byId('map-index').innerHTML = rooms.map((room,i) => `<a href="#s${i}" data-room="${i}"><small>${i + 1}</small>${room.name}</a>`).join('');

  function removePlayer() {
    if (!player) return;
    const old = player;
    player = null;
    walkRequest?.abort();
    walkRequest = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
    old.remove();
    if (walkURL) URL.revokeObjectURL(walkURL);
    walkURL = null;
  }

  function updateControls() {
    const stopped = paused || Boolean(stillState) || !player || player.ended;
    motion.classList.toggle('paused', stopped);
    motion.title = stopped ? 'Play background video' : 'Pause background video';
    motion.setAttribute('aria-label', motion.title);
    light.classList.toggle('off', stillState === 'off');
    light.hidden = active === 6;
    if (stopped) byId('walk-caption').hidden = true;
    byId('light-label').textContent = stillState === 'off' ? 'View lights on' : 'View lights off';
  }

  function setPoster() {
    const room = rooms[active];
    poster.src = stills + (active === 6 ? 'villa' : room.id + '-' + (stillState || 'on')) + '.webp';
    poster.alt = stillState === 'off' ? room.name + ' with the lights off' : room.alt;
  }

  function renderRoom(index) {
    if (active >= 0 && !reduce.matches) {
      byId('room-title').animate([{opacity: .35, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}], {duration: 230, easing: 'ease-out'});
    }
    active = index;
    stillState = null;
    const room = rooms[index];
    const url = new URL(location.href);
    const device = room.products.find(id => id === url.searchParams.get('device'));
    if (!device) url.searchParams.delete('device');
    url.hash = 's' + index;
    if (url.href !== location.href) history.replaceState(null, '', url);
    const modelURL = 'tour-3d.html' + (device ? '?device=' + device : '') + url.hash;
    document.querySelectorAll('.model-link').forEach(link => link.href = modelURL);
    byId('room-title').innerHTML = 'The <em>' + room.title + '</em>';
    byId('room-summary').textContent = room.description;
    byId('chapter-count').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(rooms.length).padStart(2, '0');
    byId('screen').style.setProperty('--framing', framing[index]);
    byId('devices-heading').textContent = room.heading;
    byId('room-message').textContent = '';
    const ids = device ? [device, ...room.products.filter(id => id !== device)] : room.products;
    byId('room-products').innerHTML = ids.map(id => {
      const product = products.find(p => p.id === id);
      return `<article class="room-product"><img src="assets/products/${id}.webp" alt="" width="76" height="58" loading="lazy">
        <div><h3>${product.name}</h3><p>${formatPrice(product.price)}</p></div>
        <button class="button dark" data-add="${id}" aria-label="Add ${product.name} to shortlist">Shortlist</button></article>`;
    }).join('');
    document.querySelectorAll('[data-room]').forEach(link => link.setAttribute('aria-current', Number(link.dataset.room) === index));
    const current = chapters.children[index];
    if (chapters.scrollWidth > chapters.clientWidth) {
      chapters.scrollLeft += current.getBoundingClientRect().left - chapters.getBoundingClientRect().left - (chapters.clientWidth - current.clientWidth) / 2;
    }
    setPoster();
    updateControls();
  }

  function suspended() {
    return !visible || document.hidden || map.open || shop.open || byId('cart').classList.contains('open');
  }
  function resume(video) {
    video.play().catch(error => {
      if (video !== player || error.name === 'AbortError') return;
      guidedShot = -1;
      removePlayer();
      updateControls();
    });
  }

  // A walk is tied to distance scrolled. Coalesce seeks while the decoder is busy.
  function seekWalk() {
    if (!player || phase !== 'walk' || guidedShot >= 0 || !Number.isFinite(player.duration) || player.seeking) return;
    const target = Math.min(player.duration - .05, requestedTime * player.duration);
    if (Math.abs(target - player.currentTime) > .06) player.currentTime = target;
  }

  async function loadClip(file, scrub) {
    removePlayer();
    mediaKey = file;
    if (paused || stillState || suspended()) {
      updateControls();
      return;
    }
    const video = document.createElement('video');
    player = video;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.addEventListener('loadeddata', () => {
      if (video !== player) return;
      video.classList.add('ready');
      if (scrub) seekWalk();
    });
    if (scrub) video.addEventListener('seeked', seekWalk);
    video.addEventListener('ended', () => {
      if (video !== player) return;
      if (guidedShot >= 0 && guidedShot + 1 < guideShots.length) {
        playGuide(guidedShot + 1);
        return;
      }
      guidedShot = -1;
      updateControls();
    });
    video.addEventListener('error', () => {
      if (player !== video) return;
      guidedShot = -1;
      removePlayer();
      updateControls();
    });
    slot.append(video);
    const source = base + file + '.mp4';
    video.dataset.clip = file;
    if (scrub) {
      // A local blob supports backwards seeking even on servers without byte ranges.
      walkRequest = new AbortController();
      try {
        const response = await fetch(source, {signal: walkRequest.signal});
        if (!response.ok) throw new Error('Walk unavailable');
        const bytes = await response.blob();
        if (player !== video) return;
        walkURL = URL.createObjectURL(bytes);
        video.src = walkURL;
      } catch {
        if (player !== video) return;
        video.src = source;
      }
    } else {
      video.src = source;
      resume(video);
    }
    updateControls();
  }

  function syncScroll(force = false) {
    if (guidedShot >= 0) return;
    const position = Math.max(0, -byId('stops').getBoundingClientRect().top / stops[0].offsetHeight);
    const index = Math.min(rooms.length - 1, Math.floor(position + .001));
    const fraction = Math.max(0, position - index);
    const nextPhase = index < 6 && fraction >= .55 ? 'walk' : 'room';
    if (index !== active) renderRoom(index);
    if (phase !== nextPhase) {
      stillState = null;
      setPoster();
    }
    const walkCaption = byId('walk-caption');
    if (nextPhase === 'walk' && (phase !== nextPhase || walkCaption.dataset.room !== String(index))) {
      walkCaption.textContent = index === 5 ? 'Rising above the villa' : 'Walking to the ' + rooms[index + 1].name.toLowerCase();
      walkCaption.dataset.room = String(index);
    }
    walkCaption.hidden = nextPhase !== 'walk' || paused || Boolean(stillState);
    phase = nextPhase;
    requestedTime = Math.min(1, Math.max(0, (fraction - .55) / .45));
    const room = rooms[index];
    let file = index === 6 ? 'aerial' : 'light-' + room.id;
    if (index === 0 && fraction < .17) file = 'arrival';
    if (phase === 'walk') file = 'to-' + rooms[index + 1].id;
    if (force || file !== mediaKey) loadClip(file, phase === 'walk');
    else if (phase === 'walk' && !paused && !suspended()) seekWalk();
  }

  function jump(index) {
    const top = Math.max(0, stops[index].getBoundingClientRect().top + scrollY);
    window.scrollTo({top: Math.ceil(top), behavior: 'instant'});
  }
  function playGuide(index) {
    guidedShot = index;
    paused = false;
    stillState = null;
    const shot = guideShots[index];
    jump(shot.index);
    if (active !== shot.index) renderRoom(shot.index);
    byId('walk-caption').hidden = true;
    phase = 'guided';
    loadClip(shot.file, false);
  }
  function leaveGuide() {
    if (guidedShot < 0) return;
    guidedShot = -1;
    syncScroll(true);
  }
  function scheduleScroll() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      framePending = false;
      if (guidedShot >= 0 && Math.abs(stops[active].getBoundingClientRect().top) > 3) leaveGuide();
      else syncScroll();
    });
  }
  function readLink() {
    const match = /^#s([0-6])$/.exec(location.hash);
    if (match) {
      guidedShot = -1;
      jump(Number(match[1]));
      syncScroll();
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-room]');
    if (!link) return;
    event.preventDefault();
    if (map.open) map.close();
    guidedShot = -1;
    const index = Number(link.dataset.room);
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    jump(index);
    syncScroll(true);
    if (map.contains(link)) byId('map-open').focus({preventScroll:true});
  });

  motion.addEventListener('click', () => {
    if (player && !player.ended && !stillState) {
      paused = !paused;
      if (paused) player.pause();
      else if (phase === 'walk') seekWalk();
      else resume(player);
      updateControls();
      return;
    }
    paused = false;
    stillState = null;
    setPoster();
    syncScroll(true);
  });
  light.addEventListener('click', () => {
    guidedShot = -1;
    stillState = stillState === 'off' ? 'on' : 'off';
    removePlayer();
    setPoster();
    updateControls();
  });
  function syncVisibility() {
    if (suspended()) player?.pause();
    else if (!paused && !stillState) {
      if (player && !player.ended && (phase !== 'walk' || guidedShot >= 0)) resume(player);
      else if (!player) syncScroll(true);
    }
  }
  for (const [button, dialog] of [[byId('map-open'), map], [byId('shop-room'), shop]]) {
    button.addEventListener('click', () => { dialog.showModal(); syncVisibility(); });
    dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', syncVisibility);
  }
  shop.addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (button) byId('room-message').textContent = products.find(p => p.id === button.dataset.add).name + ' added to your shortlist.';
  });
  new MutationObserver(syncVisibility).observe(byId('cart'), {attributes:true, attributeFilter:['class']});
  new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    syncVisibility();
  }).observe(byId('screen'));
  document.addEventListener('visibilitychange', syncVisibility);
  reduce.addEventListener('change', event => {
    paused = event.matches;
    guidedShot = -1;
    syncScroll(true);
  });
  byId('guided').addEventListener('click', () => { visible = true; playGuide(0); });
  const expand = byId('expand');
  if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
    expand.hidden = false;
    expand.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { expand.hidden = true; }
    });
    document.addEventListener('fullscreenchange', () => {
      expand.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
      expand.setAttribute('aria-label', expand.title);
    });
  }
  window.addEventListener('scroll', scheduleScroll, {passive:true});
  window.addEventListener('resize', scheduleScroll);
  window.addEventListener('hashchange', readLink);
  readLink();
  syncScroll();
}
