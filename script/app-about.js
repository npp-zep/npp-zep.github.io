/* script/app-about.js — 关于页脚本 */

document.addEventListener('DOMContentLoaded', () => {
  // 背景图加载失败兜底
  const bgImage = document.getElementById('bgImage');
  if (bgImage) {
    bgImage.addEventListener('error', () => {
      bgImage.style.display = 'none';
      document.body.style.background = 'var(--bg)';
    });
  }

  // 外部链接统一新窗口打开
  document.querySelectorAll('.about-card a').forEach((a) => {
    if (a.hostname && a.hostname !== window.location.hostname) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // 最后更新日期占位填充
  const updateEl = document.getElementById('lastUpdated');
  if (updateEl) {
    updateEl.textContent = new Date().toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
});

/* Git 提交历史图：GitHub Commits API */
(function () {
  const REPO = 'npp-zep/npp-zep.github.io';
  const BRANCH = 'main';
  const PER_PAGE = 30;
  const container = document.getElementById('gitGraph');
  if (!container) return;

  const shortHash = (h) => (h || '').slice(0, 7);
  const shortDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const render = (commits) => {
    const frag = document.createDocumentFragment();
    commits.forEach((c, idx) => {
      const row = document.createElement('div');
      row.className = 'git-row' + (c.parents && c.parents.length > 1 ? ' merge' : '');

      const col = document.createElement('span');
      col.className = 'git-graph-col';

      const hash = document.createElement('span');
      hash.className = 'git-hash';
      hash.textContent = shortHash(c.sha);

      const msg = document.createElement('span');
      msg.className = 'git-msg';
      msg.textContent = (c.commit && c.commit.message || '').split('\n')[0];
      msg.title = msg.textContent;

      const meta = document.createElement('span');
      meta.className = 'git-meta';
      const author = c.commit && c.commit.author && c.commit.author.name || '';
      meta.textContent = author + ' · ' + shortDate(c.commit && c.commit.author && c.commit.author.date);

      row.appendChild(col);
      row.appendChild(hash);
      row.appendChild(msg);
      if (idx === 0) {
        const tag = document.createElement('span');
        tag.className = 'git-branch-tag';
        tag.textContent = BRANCH;
        row.appendChild(tag);
      }
      row.appendChild(meta);
      frag.appendChild(row);
    });
    container.innerHTML = '';
    container.appendChild(frag);
  };

  container.innerHTML = '<div class="git-graph-empty">正在加载提交历史…</div>';

  fetch(`https://api.github.com/repos/${REPO}/commits?sha=${BRANCH}&per_page=${PER_PAGE}`, {
    headers: { Accept: 'application/vnd.github+json' },
  })
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then((data) => {
      if (!Array.isArray(data) || !data.length) throw new Error('无提交记录');
      render(data);
    })
    .catch((err) => {
      container.innerHTML =
        '<div class="git-graph-error">提交历史加载失败：' + err.message + '</div>';
    });
})();
