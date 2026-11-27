(() => {
  const release = '__BUILD_RELEASE__';
  const updateParam = '_christmas_update';
  let interacted = false;
  let checking = false;
  let navigating = false;

  function protectGame() {
    interacted = true;
    if (navigating) {
      navigating = false;
      window.stop();
    }
  }

  // Capture input before the game's handlers, including keyboard and assistive clicks.
  for (const type of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(type, protectGame, { capture: true, once: true });
  }

  async function checkRelease() {
    if (interacted || checking || navigating) return;
    checking = true;
    try {
      const manifest = new URL('release.txt', location.href);
      const nonce = Date.now() + '-' + Math.random().toString(36).slice(2);
      manifest.searchParams.set('check', nonce);
      const response = await fetch(manifest, { cache: 'no-store' });
      if (!response.ok) return;
      const latest = (await response.text()).trim();
      if (interacted || latest === release || !/^[a-f0-9]{24}$/.test(latest)) return;

      const destination = new URL(location.href);
      // An edge can publish the manifest and HTML at different times.
      if (destination.searchParams.get(updateParam)?.startsWith(latest + '.')) return;
      destination.searchParams.set(updateParam, latest + '.' + nonce);
      navigating = true;
      location.replace(destination);
    } catch {
      // Play continues if the release endpoint is unavailable.
    } finally {
      checking = false;
    }
  }

  checkRelease();
  addEventListener('pageshow', event => {
    if (event.persisted) {
      navigating = false;
      checkRelease();
    }
  });
})();
