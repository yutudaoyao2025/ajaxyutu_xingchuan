(() => {
  'use strict';
  const form = document.querySelector('form');
  const input = document.getElementById('password');
  const button = document.getElementById('unlock');
  const status = document.getElementById('status');
  const subtle = window.crypto?.subtle;
  if (!subtle || !window.TextEncoder || !window.TextDecoder) {
    status.textContent = '请用新版浏览器通过 HTTPS 打开。';
    return;
  }
  const encoder = new TextEncoder();

  async function download(name) {
    const response = await fetch('./' + name + '.bin', {
      credentials: 'omit', cache: 'no-store', redirect: 'error',
    });
    if (!response.ok) throw new Error('下载失败');
    return new Uint8Array(await response.arrayBuffer());
  }

  function derive(material, salt) {
    return subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 1_000_000, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['decrypt'],
    );
  }

  function decrypt(key, name, packet) {
    return subtle.decrypt({
      name: 'AES-GCM', iv: packet.subarray(0, 12), additionalData: encoder.encode(name),
    }, key, packet.subarray(12));
  }

  function openGift(bytes, key) {
    // 只解析通过完整性校验的页面。保留门页标题，避免人名进入浏览历史。
    const gift = new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'text/html');
    gift.title = document.title;
    const script = gift.querySelector('script');
    const code = new Blob([script.textContent], { type: 'text/javascript' });
    script.remove();
    const html = document.importNode(gift.documentElement, true);
    const film = html.querySelector('#film');
    const opening = html.querySelector('#opening');
    const note = document.createElement('p');
    note.setAttribute('role', 'status');
    note.style.cssText = 'position:absolute;top:44%;width:100%;text-align:center;color:#f8d9a4;letter-spacing:.12em';
    opening.append(note);
    // 片头按屏幕方向解密到内存。跳过片头、偏好减少动态时仍能直接看信。
    const movies = new Map();
    film.loadSource = async mode => {
      if (movies.has(mode)) return movies.get(mode);
      note.textContent = '正在加载片头…';
      try {
        const packet = await download(mode);
        const data = await decrypt(key, mode, packet);
        const url = URL.createObjectURL(new Blob([data], { type: 'video/mp4' }));
        movies.set(mode, url);
        return url;
      } finally {
        note.textContent = '';
      }
    };
    const runner = document.createElement('script');
    runner.src = URL.createObjectURL(code);
    runner.onload = () => URL.revokeObjectURL(runner.src);
    document.documentElement.replaceWith(html);
    document.body.append(runner);
    // 离开时清除可见内容，防止浏览器后退缓存恢复已解锁的页面。
    window.addEventListener('pagehide', () => {
      film.pause();
      for (const url of movies.values()) URL.revokeObjectURL(url);
      document.documentElement.replaceChildren();
    }, { once: true });
    window.addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });
  }

  let packet;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !input.value) return;
    const bytes = encoder.encode(input.value);
    input.value = '';
    input.disabled = button.disabled = true;
    input.removeAttribute('aria-invalid');
    status.textContent = '正在拆信…';
    try {
      const material = await subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveKey']);
      bytes.fill(0);
      packet ??= await download('gift');
      const key = await derive(material, packet.subarray(0, 16));
      const gift = await decrypt(key, 'gift', packet.subarray(16));
      packet = null;
      openGift(gift, key);
    } catch (error) {
      input.disabled = button.disabled = false;
      if (error.name === 'OperationError') {
        input.setAttribute('aria-invalid', 'true');
        status.textContent = '密码不对，请再试一次。';
      } else {
        status.textContent = '信件加载失败，请刷新后重试。';
      }
      input.focus();
    } finally {
      bytes.fill(0);
    }
  });
  window.addEventListener('pagehide', () => { input.value = ''; });
  button.disabled = false;
})();
