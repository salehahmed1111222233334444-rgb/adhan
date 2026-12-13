(async () => {
  const updater = window.Capacitor?.Plugins?.CapacitorUpdater;
  if (!updater) return;
  await updater.notifyAppReady();
  const repo = 'salehahmed1111222233334444-rgb/adhan';
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
    if (!res.ok) return;
    const tag = (await res.json()).tag_name;
    const version = Number(tag.slice(1));
    if (version <= APP_VERSION) return;
    const bundle = await updater.download({
      url: `https://github.com/${repo}/releases/download/${tag}/www.zip`,
      version: String(version)
    });
    await updater.set(bundle);
  } catch (e) {
    console.log('update failed', e);
  }
})();
