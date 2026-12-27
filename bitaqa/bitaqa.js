(() => {
  const index = document.querySelector('.study-index');
  const links = [...index.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));

  function setSection() {
    if (!index.offsetWidth) return;
    const active = sections.findLastIndex(section =>
      section.getBoundingClientRect().top <= window.innerHeight * 0.35
    );
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? links[links.length - 1] : links[Math.max(0, active)];
    if (current.hasAttribute('aria-current')) return;
    index.querySelector('[aria-current]')?.removeAttribute('aria-current');
    current.setAttribute('aria-current', 'location');
  }

  window.addEventListener('scroll', setSection, { passive: true });
  window.addEventListener('resize', setSection);
  setSection();

  const viewer = document.querySelector('.study-viewer');
  const area = viewer.querySelector('.viewer-area');
  const image = area.querySelector('img');
  const zoom = viewer.querySelector('.viewer-size');
  const cursor = document.getElementById('custom-cursor');

  function setZoom(enlarged, x = 0.5, y = 0.5) {
    area.classList.toggle('zoomed', enlarged);
    zoom.textContent = enlarged ? 'Fit to screen' : 'Zoom in';
    zoom.setAttribute('aria-pressed', String(enlarged));
    if (enlarged) {
      const fit = Math.min((area.clientWidth - 32) / image.naturalWidth,
                           (area.clientHeight - 28) / image.naturalHeight);
      const width = Math.max(image.naturalWidth, image.naturalWidth * fit * 2);
      area.style.setProperty('--zoom-width', width + 'px');
      area.scrollLeft = image.offsetLeft + x * width - area.clientWidth / 2;
      area.scrollTop = y * image.offsetHeight + 8 - area.clientHeight / 2;
    } else {
      area.scrollTo(0, 0);
    }
  }

  document.querySelectorAll('.study-zoom').forEach(link => {
    link.addEventListener('click', event => {
      if (!viewer.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.alt = link.querySelector('img').alt;
      zoom.disabled = true;
      image.onload = () => { zoom.disabled = false; };
      image.src = link.href;
      setZoom(false);
      viewer.showModal();
      if (cursor) viewer.append(cursor);
    });
  });

  zoom.addEventListener('click', () => setZoom(!area.classList.contains('zoomed')));
  area.addEventListener('click', event => {
    if (area.classList.contains('zoomed')) return setZoom(false);
    if (zoom.disabled) return;
    const rect = image.getBoundingClientRect();
    const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    const x = .5 + (event.clientX - rect.left - rect.width / 2) / (image.naturalWidth * scale);
    const y = .5 + (event.clientY - rect.top - rect.height / 2) / (image.naturalHeight * scale);
    if (x < 0 || x > 1 || y < 0 || y > 1) viewer.close();
    else setZoom(true, x, y);
  });
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    if (cursor) document.body.append(cursor);
    image.removeAttribute('src');
  });
})();
