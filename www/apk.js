(async () => {
  const p = window.Capacitor?.Plugins;
  if (!p?.App || !p?.Filesystem || !p?.FileOpener) return;
  const repo = 'salehahmed1111222233334444-rgb/adhan';
  const button = document.createElement('button');
  button.textContent = '⟳';
  button.setAttribute('aria-label', 'التحديث');
  button.style.cssText = 'position:fixed;left:14px;top:calc(env(safe-area-inset-top,0px) + 40px);width:40px;height:40px;padding:0;border-radius:50%;font-size:22px';
  button.onclick = async () => {
    button.disabled = true;
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { cache: 'no-store' });
      if (!res.ok) throw new Error('GitHub ' + res.status);
      const tag = (await res.json()).tag_name;
      const mine = Number((await p.App.getInfo()).build);
      const latest = Number(tag.slice(1));
      if (latest <= mine) {
        alert(`أنت على آخر إصدار (${mine})`);
      } else if (confirm(`نسختك ${mine} وآخر إصدار ${latest}. تنزّله؟`)) {
        button.textContent = '…';
        const file = await p.Filesystem.downloadFile({
          url: `https://github.com/${repo}/releases/download/${tag}/app-debug.apk`,
          path: `update-${latest}.apk`, directory: 'CACHE'
        });
        await p.FileOpener.open({ filePath: file.path,
          contentType: 'application/vnd.android.package-archive' });
      }
    } catch (e) {
      alert('حصل خطأ: ' + e.message);
    }
    button.textContent = '⟳';
    button.disabled = false;
  };
  document.body.appendChild(button);
})();
