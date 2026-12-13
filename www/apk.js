(async () => {
  const p = window.Capacitor?.Plugins;
  if (!p?.App || !p?.Filesystem || !p?.FileOpener) return;
  const repo = 'salehahmed1111222233334444-rgb/adhan';
  const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`);
  if (!res.ok) return;
  const tag = (await res.json()).tag_name;
  const { build } = await p.App.getInfo();
  const isNew = Number(tag.slice(1)) > Number(build);
  const button = document.createElement('button');
  button.textContent = 'ثبّت آخر APK';
  button.style.marginTop = '12px';
  button.onclick = async () => {
    button.textContent = 'جاري التنزيل...';
    try {
      const file = await p.Filesystem.downloadFile({
        url: `https://github.com/${repo}/releases/download/${tag}/app-debug.apk`,
        path: 'update.apk', directory: 'CACHE'
      });
      await p.FileOpener.open({ filePath: file.path,
        contentType: 'application/vnd.android.package-archive' });
      button.textContent = 'ثبّت آخر APK';
    } catch (e) {
      button.textContent = 'حصل خطأ، جرّب تاني';
    }
  };
  document.body.appendChild(button);
})();
