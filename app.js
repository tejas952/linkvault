(function () {
  'use strict';
  var KEY = 'linkvault.v1';
  var links = load();
  var $ = function (id) { return document.getElementById(id); };

  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v; } catch (e) {}
    return [];
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(links)); }
  function host(url) { try { return new URL(url).hostname.replace('www.', ''); } catch (e) { return url; } }
  function allTags() {
    var s = {};
    links.forEach(function (l) { (l.tags || []).forEach(function (t) { s[t] = 1; }); });
    return Object.keys(s).sort();
  }
  function renderFilter() {
    var sel = $('tag-filter'), current = sel.value;
    sel.innerHTML = '<option value="">All tags</option>';
    allTags().forEach(function (t) {
      var o = document.createElement('option'); o.value = t; o.textContent = t; sel.appendChild(o);
    });
    sel.value = current;
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function render() {
    var q = $('search').value.trim().toLowerCase(), tag = $('tag-filter').value;
    var shown = links.filter(function (l) {
      if (tag && (l.tags || []).indexOf(tag) === -1) return false;
      if (!q) return true;
      return (l.title + ' ' + l.url + ' ' + (l.tags || []).join(' ')).toLowerCase().indexOf(q) !== -1;
    });
    var list = $('list'); list.innerHTML = '';
    $('empty').style.display = links.length ? 'none' : 'block';
    $('count').textContent = shown.length + ' of ' + links.length + ' link' + (links.length === 1 ? '' : 's');
    shown.forEach(function (l, i) {
      var item = document.createElement('div'); item.className = 'item';
      item.innerHTML = '<div class="favicon">' + escapeHtml(l.title.charAt(0).toUpperCase()) + '</div>' +
        '<div class="meta"><a href="' + escapeHtml(l.url) + '" target="_blank" rel="noopener">' + escapeHtml(l.title) + '</a>' +
        '<p>' + escapeHtml(host(l.url)) + '</p><div class="tags"></div></div>' +
        '<button class="remove" title="Delete">×</button>';
      var tagsBox = item.querySelector('.tags');
      (l.tags || []).forEach(function (t) {
        var b = document.createElement('span'); b.className = 'tag'; b.textContent = '#' + t;
        b.addEventListener('click', function () { $('tag-filter').value = t; render(); });
        tagsBox.appendChild(b);
      });
      item.querySelector('.remove').addEventListener('click', function () {
        var idx = links.indexOf(l); links.splice(idx, 1); save(); render(); renderFilter();
      });
      list.appendChild(item);
    });
  }
  $('add-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var url = $('url').value.trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    var tags = $('tags').value.split(',').map(function (t) { return t.trim().toLowerCase(); }).filter(Boolean);
    links.unshift({ title: $('title').value.trim(), url: url, tags: tags, added: Date.now() });
    $('add-form').reset(); save(); renderFilter(); render();
  });
  $('search').addEventListener('input', render);
  $('tag-filter').addEventListener('change', render);
  $('export').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(links, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'linkvault.json'; a.click(); URL.revokeObjectURL(a.href);
  });
  $('import').addEventListener('change', function (e) {
    var file = e.target.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!Array.isArray(data)) throw new Error('Invalid file');
        data.forEach(function (l) { if (l && l.title && l.url) links.push(l); });
        save(); renderFilter(); render();
      } catch (err) { alert('Could not import that file.'); }
    };
    reader.readAsText(file); e.target.value = '';
  });
  renderFilter(); render();
})();
