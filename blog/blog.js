(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripFrontmatter(md) {
    if (md.startsWith('---')) {
      var end = md.indexOf('\n---', 3);
      if (end !== -1) {
        return md.slice(end + 4).replace(/^\s+/, '');
      }
    }
    return md;
  }

  function protectMath(md) {
    var tokens = [];
    var counter = 0;

    function stash(match) {
      var key = '@@MATH_TOKEN_' + counter + '@@';
      counter += 1;
      tokens.push({ key: key, value: match });
      return key;
    }

    // Protect fenced code blocks temporarily so $ inside code is untouched
    var codeBlocks = [];
    var text = md.replace(/```[\s\S]*?```|`[^`\n]+`/g, function (m) {
      var k = '@@CODE_TOKEN_' + codeBlocks.length + '@@';
      codeBlocks.push({ key: k, value: m });
      return k;
    });

    text = text.replace(/\$\$[\s\S]+?\$\$/g, stash);
    text = text.replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$/g, stash);

    codeBlocks.forEach(function (item) {
      text = text.split(item.key).join(item.value);
    });

    return { text: text, tokens: tokens };
  }

  function restoreMath(html, tokens) {
    var out = html;
    tokens.forEach(function (item) {
      out = out.split(item.key).join(escapeHtml(item.value));
    });
    return out;
  }

  function fallbackMarkdown(md) {
    var lines = md.split(/\r?\n/);
    var html = [];
    var inList = false;
    var inCode = false;
    var codeBuf = [];

    function closeList() {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
    }

    lines.forEach(function (line) {
      if (line.trim().startsWith('```')) {
        closeList();
        if (!inCode) {
          inCode = true;
          codeBuf = [];
        } else {
          inCode = false;
          html.push('<pre><code>' + escapeHtml(codeBuf.join('\n')) + '</code></pre>');
        }
        return;
      }
      if (inCode) {
        codeBuf.push(line);
        return;
      }

      var trimmed = line.trim();
      if (!trimmed) {
        closeList();
        return;
      }
      if (trimmed === '---') {
        closeList();
        html.push('<hr>');
        return;
      }
      var hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        closeList();
        var level = hMatch[1].length;
        html.push('<h' + level + '>' + escapeHtml(hMatch[2]) + '</h' + level + '>');
        return;
      }
      if (trimmed.startsWith('> ')) {
        closeList();
        html.push('<blockquote><p>' + escapeHtml(trimmed.slice(2)) + '</p></blockquote>');
        return;
      }
      if (/^[-*]\s+/.test(trimmed)) {
        if (!inList) {
          html.push('<ul>');
          inList = true;
        }
        html.push('<li>' + escapeHtml(trimmed.replace(/^[-*]\s+/, '')) + '</li>');
        return;
      }
      closeList();
      html.push('<p>' + escapeHtml(trimmed) + '</p>');
    });
    closeList();
    return html.join('\n');
  }

  function renderMarkdown(rawMd) {
    var cleaned = stripFrontmatter(rawMd);
    var protectedData = protectMath(cleaned);
    var html;

    if (window.marked && typeof window.marked.parse === 'function') {
      html = window.marked.parse(protectedData.text, { gfm: true, breaks: false });
    } else {
      html = fallbackMarkdown(protectedData.text);
    }

    if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      html = window.DOMPurify.sanitize(html);
    }

    return restoreMath(html, protectedData.tokens);
  }

  function loadPosts() {
    return fetch('./posts.json').then(function (res) {
      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      return res.json();
    });
  }

  function initBlogIndex() {
    var listEl = document.getElementById('post-list');
    var filtersEl = document.getElementById('tag-filters');
    var searchEl = document.getElementById('blog-search');
    if (!listEl) return;

    var activeTag = 'all';
    var allPosts = [];

    function renderPosts() {
      var query = (searchEl ? searchEl.value : '').trim().toLowerCase();
      var filtered = allPosts.filter(function (post) {
        var matchesTag =
          activeTag === 'all' ||
          (Array.isArray(post.tags) && post.tags.indexOf(activeTag) !== -1);
        if (!matchesTag) return false;
        if (!query) return true;
        var haystack = [
          post.title || '',
          post.summary || '',
          (post.tags || []).join(' ')
        ]
          .join(' ')
          .toLowerCase();
        return haystack.indexOf(query) !== -1;
      });

      listEl.innerHTML = '';
      if (filtered.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'content-panel empty-state';
        empty.textContent = 'No matching posts found.';
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach(function (post) {
        var card = document.createElement('a');
        card.className = 'post-card';
        card.href = './post.html?slug=' + encodeURIComponent(post.slug);

        var meta = document.createElement('div');
        meta.className = 'post-card-meta';

        var datePill = document.createElement('span');
        datePill.className = 'date-pill';
        datePill.textContent = post.date || '';
        meta.appendChild(datePill);

        if (post.readingTime) {
          var rt = document.createElement('span');
          rt.textContent = post.readingTime;
          meta.appendChild(rt);
        }

        var title = document.createElement('h2');
        title.className = 'post-card-title';
        title.textContent = post.title || post.slug;

        var summary = document.createElement('p');
        summary.className = 'post-card-summary';
        summary.textContent = post.summary || '';

        var tagsWrap = document.createElement('div');
        tagsWrap.className = 'tag-row';
        (post.tags || []).forEach(function (tag) {
          var pill = document.createElement('span');
          pill.className = 'tag-pill';
          pill.textContent = tag;
          tagsWrap.appendChild(pill);
        });

        card.appendChild(meta);
        card.appendChild(title);
        card.appendChild(summary);
        card.appendChild(tagsWrap);
        listEl.appendChild(card);
      });
    }

    function renderFilters() {
      if (!filtersEl) return;
      var tagSet = [];
      allPosts.forEach(function (post) {
        (post.tags || []).forEach(function (t) {
          if (tagSet.indexOf(t) === -1) tagSet.push(t);
        });
      });

      filtersEl.innerHTML = '';
      var allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'tag-btn active';
      allBtn.textContent = 'All';
      allBtn.addEventListener('click', function () {
        activeTag = 'all';
        updateActiveButtons(allBtn);
        renderPosts();
      });
      filtersEl.appendChild(allBtn);

      tagSet.forEach(function (tag) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tag-btn';
        btn.textContent = tag;
        btn.addEventListener('click', function () {
          activeTag = tag;
          updateActiveButtons(btn);
          renderPosts();
        });
        filtersEl.appendChild(btn);
      });
    }

    function updateActiveButtons(activeBtn) {
      var buttons = filtersEl.querySelectorAll('.tag-btn');
      buttons.forEach(function (b) {
        b.classList.toggle('active', b === activeBtn);
      });
    }

    if (searchEl) {
      searchEl.addEventListener('input', renderPosts);
    }

    loadPosts()
      .then(function (posts) {
        allPosts = (posts || []).slice().sort(function (a, b) {
          return (b.date || '').localeCompare(a.date || '');
        });
        renderFilters();
        renderPosts();
      })
      .catch(function () {
        listEl.innerHTML =
          '<div class="content-panel empty-state">Unable to load posts. Serve this site via HTTP (e.g. GitHub Pages or <code>python3 -m http.server</code>).</div>';
      });
  }

  function initPostReader() {
    var titleEl = document.getElementById('post-title');
    var metaEl = document.getElementById('post-meta');
    var bodyEl = document.getElementById('post-body');
    var navEl = document.getElementById('post-nav');
    if (!titleEl || !bodyEl) return;

    var params = new URLSearchParams(window.location.search);
    var requestedSlug = params.get('slug') || '';

    loadPosts()
      .then(function (posts) {
        var sorted = (posts || []).slice().sort(function (a, b) {
          return (b.date || '').localeCompare(a.date || '');
        });
        var index = -1;
        for (var i = 0; i < sorted.length; i += 1) {
          if (sorted[i].slug === requestedSlug) {
            index = i;
            break;
          }
        }
        if (index === -1) {
          titleEl.textContent = 'Post Not Found';
          bodyEl.innerHTML =
            '<p>The requested post could not be found. Return to the <a href="./">blog index</a>.</p>';
          return null;
        }

        var post = sorted[index];
        document.title = post.title + ' — Yueyi Liu';
        titleEl.textContent = post.title;

        metaEl.innerHTML = '';
        var datePill = document.createElement('span');
        datePill.className = 'date-pill';
        datePill.textContent = post.date || '';
        metaEl.appendChild(datePill);

        if (post.readingTime) {
          var rt = document.createElement('span');
          rt.textContent = post.readingTime;
          metaEl.appendChild(rt);
        }

        (post.tags || []).forEach(function (t) {
          var tagPill = document.createElement('span');
          tagPill.className = 'tag-pill';
          tagPill.textContent = t;
          metaEl.appendChild(tagPill);
        });

        if (navEl) {
          navEl.innerHTML = '';
          if (index > 0) {
            var newer = sorted[index - 1];
            var newerLink = document.createElement('a');
            newerLink.href = './post.html?slug=' + encodeURIComponent(newer.slug);
            newerLink.textContent = '← Newer: ' + newer.title;
            navEl.appendChild(newerLink);
          } else {
            navEl.appendChild(document.createElement('span'));
          }
          if (index < sorted.length - 1) {
            var older = sorted[index + 1];
            var olderLink = document.createElement('a');
            olderLink.href = './post.html?slug=' + encodeURIComponent(older.slug);
            olderLink.textContent = 'Older: ' + older.title + ' →';
            navEl.appendChild(olderLink);
          }
        }

        return fetch('./posts/' + encodeURIComponent(post.slug) + '.md').then(function (res) {
          if (!res.ok) throw new Error('Markdown fetch failed');
          return res.text();
        });
      })
      .then(function (mdText) {
        if (mdText === null || mdText === undefined) return;
        bodyEl.innerHTML = renderMarkdown(mdText);

        if (typeof window.renderMathInElement === 'function') {
          window.renderMathInElement(bodyEl, {
            delimiters: [
              { left: '$$', right: '$$', display: true },
              { left: '$', right: '$', display: false },
              { left: '\\(', right: '\\)', display: false },
              { left: '\\[', right: '\\]', display: true }
            ],
            throwOnError: false
          });
        }
      })
      .catch(function () {
        titleEl.textContent = 'Unable to Load Post';
        bodyEl.innerHTML =
          '<p>Could not load this post. Please open the site over HTTP or return to the <a href="./">blog index</a>.</p>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBlogIndex();
    initPostReader();
  });
})();
