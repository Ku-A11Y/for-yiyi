/**
 * 全站统一暗夜 Apple Liquid Glass 现代弹窗系统：
 * - 无边框大圆角现代相册卡（支持上一张 / 下一张 + 键盘方向键翻阅）
 * - 通透暗玫 Liquid Glass 情书信笺（支持上一封 / 下一封 + 键盘方向键翻阅）
 * - 现实礼物液态玻璃揭晓卡（柔光樱花气垫梳 / 2027 专属新年日历 / 彩蛋礼盒）
 * - 礼物与来信快捷清单
 * - 祎祎视角纯净九宫格回忆相册（底部极低调换图 / 换歌小入口）
 */

export function createModalSystem({
  backdropEl,
  contentEl,
  config,
  onSelectPhoto,
  onSelectLetter,
  onSelectGift,
  onTriggerPhotoUpload,
  onTriggerMusicUpload,
}) {
  let isOpen = false;
  let activeView = null; // { type: 'photo' | 'letter', index: number }

  backdropEl.addEventListener('click', (e) => {
    if (e.target === backdropEl) close();
  });

  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (!activeView) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepActive(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepActive(1);
    }
  });

  function stepActive(delta) {
    if (!activeView) return;
    if (activeView.type === 'photo' && config.photos.length > 1) {
      const nextIdx = (activeView.index + delta + config.photos.length) % config.photos.length;
      showPhoto(config.photos[nextIdx]);
    } else if (activeView.type === 'letter' && config.letters.length > 1) {
      const nextIdx = (activeView.index + delta + config.letters.length) % config.letters.length;
      showLetter(config.letters[nextIdx]);
    }
  }

  function openHtml(html) {
    contentEl.innerHTML = html;
    contentEl.querySelector('.modal-close')?.addEventListener('click', close);
    backdropEl.classList.remove('hidden');
    isOpen = true;
  }

  function close() {
    backdropEl.classList.add('hidden');
    isOpen = false;
    activeView = null;
  }

  function showPhoto(photo) {
    const idx = Math.max(
      0,
      config.photos.findIndex((p) => p.id === photo.id)
    );
    activeView = { type: 'photo', index: idx };

    const src = photo._resolvedUrl || photo.url;
    const total = config.photos.length;
    const pageStr = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    openHtml(`
      <article class="glass-card photo-glass-modal">
        <button class="modal-close" type="button" aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
          </svg>
        </button>
        <div class="photo-hero-frame">
          <img src="${escapeAttr(src)}" alt="${escapeAttr(photo.title)}" />
          <div class="photo-hero-vignette" aria-hidden="true"></div>
        </div>
        <div class="photo-glass-body">
          <div class="photo-meta">
            <h2 class="photo-title">${escapeHtml(photo.title)}</h2>
            <span class="photo-date">${escapeHtml(photo.date || '')}</span>
          </div>
          <p class="photo-caption">${escapeHtml(photo.caption || '')}</p>
          <div class="modal-pager">
            <button class="pager-btn" type="button" data-step="-1" aria-label="上一张">
              <span>←</span> 上一张
            </button>
            <span class="pager-index">${pageStr}</span>
            <button class="pager-btn" type="button" data-step="1" aria-label="下一张">
              下一张 <span>→</span>
            </button>
          </div>
        </div>
      </article>
    `);

    contentEl.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => stepActive(Number(btn.dataset.step)));
    });
  }

  function showLetter(letter) {
    const idx = Math.max(
      0,
      config.letters.findIndex((l) => l.id === letter.id)
    );
    activeView = { type: 'letter', index: idx };

    const total = config.letters.length;
    const pageStr = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const paragraphs = (letter.paragraphs || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');

    openHtml(`
      <article class="glass-card letter-glass-modal">
        <button class="modal-close" type="button" aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
          </svg>
        </button>
        <div class="letter-glass-header">
          <div class="wax-seal-emblem" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 20.2c-.3 0-.6-.1-.8-.3C6.1 15.6 3 12.6 3 8.9 3 6.2 5.1 4.2 7.7 4.2c1.6 0 3.1.8 4.3 2.1 1.2-1.3 2.7-2.1 4.3-2.1 2.6 0 4.7 2 4.7 4.7 0 3.7-3.1 6.7-8.2 11-.2.2-.5.3-.8.3Z"/>
            </svg>
          </div>
          <p class="letter-tag">${escapeHtml(letter.tag || 'CHRISTMAS LETTER')}</p>
          <h2 class="letter-heading">${escapeHtml(letter.title)}</h2>
        </div>

        <div class="letter-glass-content">
          <p class="letter-salutation">${escapeHtml(letter.salutation || '')}</p>
          <div class="letter-body">${paragraphs}</div>
          <footer class="letter-footer">
            <strong>${escapeHtml(letter.signature || '')}</strong>
            <span>${escapeHtml(letter.date || '')}</span>
          </footer>
        </div>

        <div class="modal-pager">
          <button class="pager-btn" type="button" data-step="-1" aria-label="上一封">
            <span>←</span> 上一封
          </button>
          <span class="pager-index">${pageStr}</span>
          <button class="pager-btn" type="button" data-step="1" aria-label="下一封">
            下一封 <span>→</span>
          </button>
        </div>
      </article>
    `);

    contentEl.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => stepActive(Number(btn.dataset.step)));
    });
  }

  function showGift(gift) {
    activeView = null;
    openHtml(`
      <article class="glass-card gift-reveal-card">
        <button class="modal-close" type="button" aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
          </svg>
        </button>
        <span class="gift-badge">${escapeHtml(gift.badge)}</span>
        <div class="gift-preview-stage">
          ${renderGiftArtSvg(gift.modelType)}
        </div>
        <h2 class="gift-name">${escapeHtml(gift.name)}</h2>
        <p class="gift-subtitle">${escapeHtml(gift.subtitle || '')}</p>
        <p class="gift-desc">${escapeHtml(gift.description)}</p>
        <div class="gift-tip">${escapeHtml(gift.tip)}</div>
      </article>
    `);
  }

  function showGiftsDrawer() {
    activeView = null;
    const giftsHtml = config.gifts
      .map(
        (g, idx) => `
        <button class="drawer-item" type="button" data-gift-id="${escapeAttr(g.id)}">
          <span class="drawer-kicker">GIFT 0${idx + 1}</span>
          <strong>${escapeHtml(g.name)}</strong>
          <span>${escapeHtml(g.badge)}</span>
        </button>
      `
      )
      .join('');

    const lettersHtml = config.letters
      .map(
        (l, idx) => `
        <button class="drawer-item" type="button" data-letter-id="${escapeAttr(l.id)}">
          <span class="drawer-kicker">LETTER 0${idx + 1}</span>
          <strong>${escapeHtml(l.title)}</strong>
          <span>${escapeHtml(l.date || l.tag)}</span>
        </button>
      `
      )
      .join('');

    openHtml(`
      <section class="glass-card panel-modal">
        <button class="modal-close" type="button" aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
          </svg>
        </button>
        <p class="panel-eyebrow">FOR ${escapeHtml(config.recipientName)} · DAY ${escapeHtml(
          config.daysKnown || 226
        )}</p>
        <h2 class="panel-title">献给${escapeHtml(config.recipientName)}的礼物与来信</h2>
        <p class="panel-subtitle">可以点击圣诞树上的礼盒与信封，也可以从这里一一拆开。</p>

        <p class="panel-section-label">树底的四份礼盒</p>
        <div class="drawer-grid">${giftsHtml}</div>

        <p class="panel-section-label">树间的四封来信</p>
        <div class="drawer-grid">${lettersHtml}</div>
      </section>
    `);

    contentEl.querySelectorAll('[data-gift-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gift = config.gifts.find((g) => g.id === btn.dataset.giftId);
        if (gift) onSelectGift?.(gift);
      });
    });

    contentEl.querySelectorAll('[data-letter-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const letter = config.letters.find((l) => l.id === btn.dataset.letterId);
        if (letter) onSelectLetter?.(letter);
      });
    });
  }

  function showPhotoManager() {
    activeView = null;
    const thumbsHtml = config.photos
      .map(
        (p, idx) => `
        <button
          class="photo-thumb-item"
          type="button"
          data-photo-id="${escapeAttr(p.id)}"
          title="查看：${escapeAttr(p.title)}"
        >
          <img src="${escapeAttr(p._resolvedUrl || p.url)}" alt="${escapeAttr(p.title)}" />
          <span class="photo-thumb-index">${String(idx + 1).padStart(2, '0')}</span>
          <span class="photo-thumb-label">${escapeHtml(p.title)}</span>
        </button>
      `
      )
      .join('');

    openHtml(`
      <section class="glass-card panel-modal album-modal">
        <button class="modal-close" type="button" aria-label="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" />
          </svg>
        </button>
        <p class="panel-eyebrow">MEMORY ALBUM · ${config.photos.length} FRAMES</p>
        <h2 class="panel-title">致${escapeHtml(config.recipientName)} · 回忆相册</h2>
        <p class="panel-subtitle">
          认识你的第 ${escapeHtml(config.daysKnown || 226)} 天，把想偷偷珍藏的瞬间都挂在了这棵圣诞树里。点击任意一张即可放大翻阅。
        </p>

        <div class="photo-thumb-grid">${thumbsHtml}</div>

        <footer class="album-subtle-tools">
          <span>想临时换几张新合照或背景音乐？</span>
          <button id="btn-do-upload-photos" class="subtle-link-btn" type="button">换照片</button>
          <span class="subtle-dot">·</span>
          <button id="btn-do-upload-music" class="subtle-link-btn" type="button">换圣诞曲</button>
        </footer>
      </section>
    `);

    contentEl.querySelector('#btn-do-upload-photos')?.addEventListener('click', () => {
      onTriggerPhotoUpload?.();
    });
    contentEl.querySelector('#btn-do-upload-music')?.addEventListener('click', () => {
      onTriggerMusicUpload?.();
    });
    contentEl.querySelectorAll('[data-photo-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const photo = config.photos.find((p) => p.id === card.dataset.photoId);
        if (photo) onSelectPhoto?.(photo);
      });
    });
  }

  return {
    showPhoto,
    showLetter,
    showGift,
    showGiftsDrawer,
    showPhotoManager,
    close,
    get isOpen() {
      return isOpen;
    },
  };
}

/**
 * 礼物揭晓卡内的精致专属插画 SVG（樱花粉气垫梳 / 2027 新年日历 / 高定丝绒礼盒）
 */
function renderGiftArtSvg(modelType) {
  if (modelType === 'comb') {
    return `
      <svg viewBox="0 0 120 120" fill="none">
        <defs>
          <linearGradient id="combPink" x1="25" y1="15" x2="95" y2="105" gradientUnits="userSpaceOnUse">
            <stop stop-color="#fff4fa"/>
            <stop offset="0.5" stop-color="#ffbad9"/>
            <stop offset="1" stop-color="#e883b4"/>
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="46" rx="28" ry="34" fill="url(#combPink)" stroke="#fff7fb" stroke-width="1.8"/>
        <ellipse cx="60" cy="45" rx="21" ry="27" fill="#fff7fb"/>
        <g fill="#e8ba74">
          <circle cx="50" cy="28" r="2.2"/><circle cx="60" cy="25" r="2.2"/><circle cx="70" cy="28" r="2.2"/>
          <circle cx="46" cy="38" r="2.2"/><circle cx="55" cy="36" r="2.2"/><circle cx="65" cy="36" r="2.2"/><circle cx="74" cy="38" r="2.2"/>
          <circle cx="46" cy="49" r="2.2"/><circle cx="55" cy="47" r="2.2"/><circle cx="65" cy="47" r="2.2"/><circle cx="74" cy="49" r="2.2"/>
          <circle cx="50" cy="59" r="2.2"/><circle cx="60" cy="58" r="2.2"/><circle cx="70" cy="59" r="2.2"/>
        </g>
        <path d="M52 78h16l-2 29a6 6 0 0 1-12 0l-2-29Z" fill="url(#combPink)" stroke="#fff7fb" stroke-width="1.5"/>
        <path d="M22 24l2.8 6.5 6.5 2.8-6.5 2.8-2.8 6.5-2.8-6.5-6.5-2.8 6.5-2.8 2.8-6.5Z" fill="#ffe9b8"/>
        <path d="M97 64l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2 2-4.5Z" fill="#ffd4ec"/>
      </svg>
    `;
  }

  if (modelType === 'calendar') {
    return `
      <svg viewBox="0 0 120 120" fill="none">
        <defs>
          <linearGradient id="calTop" x1="24" y1="28" x2="96" y2="52" gradientUnits="userSpaceOnUse">
            <stop stop-color="#f4a4c9"/>
            <stop offset="1" stop-color="#e8be98"/>
          </linearGradient>
          <linearGradient id="calPaper" x1="28" y1="48" x2="92" y2="104" gradientUnits="userSpaceOnUse">
            <stop stop-color="#fffbfd"/>
            <stop offset="1" stop-color="#f9e6f0"/>
          </linearGradient>
        </defs>
        <path d="M32 34L22 98H98L88 34H32Z" fill="rgba(222,126,170,0.28)" stroke="#f6d6b8" stroke-width="1.2"/>
        <rect x="26" y="30" width="68" height="68" rx="10" fill="url(#calPaper)" stroke="#fff3f8" stroke-width="1.8"/>
        <path d="M26 40a10 10 0 0 1 10-10h48a10 10 0 0 1 10 10v12H26V40Z" fill="url(#calTop)"/>
        <g stroke="#f4cf97" stroke-width="3" stroke-linecap="round">
          <line x1="40" y1="22" x2="40" y2="34"/>
          <line x1="53" y1="22" x2="53" y2="34"/>
          <line x1="67" y1="22" x2="67" y2="34"/>
          <line x1="80" y1="22" x2="80" y2="34"/>
        </g>
        <text x="60" y="74" text-anchor="middle" fill="#a85179" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" font-size="21" font-weight="500" letter-spacing="1.5">2027</text>
        <g fill="#d9a5bf">
          <circle cx="40" cy="86" r="2.1"/><circle cx="48" cy="86" r="2.1"/><circle cx="56" cy="86" r="2.1"/>
          <circle cx="64" cy="86" r="2.6" fill="#e678ab"/>
          <circle cx="72" cy="86" r="2.1"/><circle cx="80" cy="86" r="2.1"/>
        </g>
        <path d="M98 22l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4 2.4-5.6Z" fill="#ffe9b8"/>
        <path d="M18 68l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8 1.8-4Z" fill="#ffd2eb"/>
      </svg>
    `;
  }

  return `
    <svg viewBox="0 0 120 120" fill="none">
      <rect x="26" y="52" width="68" height="48" rx="9" fill="#d98bb2" stroke="#ffeef6" stroke-width="1.8"/>
      <rect x="20" y="38" width="80" height="16" rx="5" fill="#e9a9c8" stroke="#ffeef6" stroke-width="1.8"/>
      <rect x="54" y="38" width="12" height="62" fill="#f3d19c"/>
      <path d="M60 38c-10-15-24-13-22-2 1 8 14 4 22 2Z" fill="#f3d19c"/>
      <path d="M60 38c10-15 24-13 22-2-1 8-14 4-22 2Z" fill="#f3d19c"/>
      <path d="M92 22l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5 2.5-6Z" fill="#fff0c0"/>
    </svg>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}
