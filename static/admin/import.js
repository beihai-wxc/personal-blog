/* 内容管理后台扩展
   1. 保存时如果「发布日期」为空，自动填入当前时间（文章、关于页）
   2. 导入文章文件：.md / .markdown / .txt / .docx 自动识别并填入表单
   依赖：decap-cms.js、mammoth.browser.min.js、turndown.js、turndown-plugin-gfm.js */
(function () {
  'use strict';

  var CMS = window.CMS;
  if (!CMS) return;

  /* 导入的正文先存这里：编辑器没写进去时，保存前由 preSave 兜底写入 */
  var pending = { body: null };

  /* ---------------- 工具 ---------------- */
  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function nowString() {
    var d = new Date();
    return (
      d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
    );
  }

  function stamp() {
    var d = new Date();
    return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' +
      pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  }

  function field(name) {
    return document.querySelector('[id^="' + name + '-field-"]');
  }

  /* React 受控输入：必须走原生 setter 再派发 input 事件 */
  function setNativeValue(el, value) {
    var proto = Object.getPrototypeOf(el);
    var desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, value);
    else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function toast(msg, ms) {
    var el = document.getElementById('cx-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cx-toast';
      el.style.cssText =
        'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:99999;' +
        'max-width:80vw;padding:14px 20px;background:#161513;color:#f2efe8;' +
        'font:14px/1.6 system-ui,-apple-system,"Microsoft YaHei",sans-serif;' +
        'border:1.5px solid #161513;box-shadow:0 6px 24px rgba(0,0,0,.18)';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.style.display = 'none';
    }, ms || 7000);
  }

  /* ---------------- 1. 保存时自动填日期 + 兜底写入导入的正文 ---------------- */
  CMS.registerEventListener({
    name: 'preSave',
    handler: function (ctx) {
      var entry = ctx.entry;
      var collection = entry.get('collection');
      if (collection !== 'post' && collection !== 'about') {
        return entry.get('data');
      }
      var data = entry.get('data');
      if (!data.get('date')) {
        data = data.set('date', nowString());
      }
      var body = data.get('body');
      var empty = !body || (typeof body === 'string' && !body.trim());
      if (empty && pending.body) {
        data = data.set('body', pending.body);
        pending.body = null;
      }
      return data;
    }
  });

  CMS.registerEventListener({
    name: 'postSave',
    handler: function () {
      pending.body = null;
    }
  });

  window.addEventListener('hashchange', function () {
    pending.body = null;
  });

  /* ---------------- 2. 导入文章文件 ---------------- */
  function unquote(s) {
    s = String(s == null ? '' : s).trim();
    if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
    return s;
  }

  /* 只解析文章 front matter 常用的扁平字段：key: value、key: [a, b]、key: 后跟 - 列表 */
  function parseSimpleYaml(src) {
    var out = {};
    var key = null;
    src.split(/\r?\n/).forEach(function (line) {
      if (!line.trim() || /^\s*#/.test(line)) return;
      var item = /^\s*-\s+(.*)$/.exec(line);
      if (item && key) {
        if (!Array.isArray(out[key])) out[key] = [];
        out[key].push(unquote(item[1]));
        return;
      }
      var m = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
      if (!m) return;
      key = m[1];
      var val = m[2].trim();
      if (!val) {
        out[key] = [];
      } else if (/^\[.*\]$/.test(val)) {
        out[key] = val.slice(1, -1).split(',').map(function (s) { return unquote(s); }).filter(Boolean);
      } else {
        out[key] = unquote(val);
      }
    });
    return out;
  }

  function splitFrontMatter(text) {
    var m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
    if (!m) return { meta: {}, body: text };
    return { meta: parseSimpleYaml(m[1]), body: text.slice(m[0].length) };
  }

  function docxToMarkdown(buffer, fileName) {
    if (!window.mammoth) return Promise.reject(new Error('缺少 mammoth'));
    return window.mammoth.convertToHtml({ arrayBuffer: buffer }).then(function (res) {
      var td = new window.TurndownService({
        headingStyle: 'atx',
        codeBlockStyle: 'fenced',
        bulletListMarker: '-'
      });
      if (window.turndownPluginGfm && window.turndownPluginGfm.gfm) {
        td.use(window.turndownPluginGfm.gfm);
      }
      return { text: td.turndown(res.value || ''), fileName: fileName };
    });
  }

  /* 正文编辑器是 Slate（contenteditable），不是 textarea：
     先切到 Markdown 原始模式，再选中全部内容并派发 paste 事件写入 */
  function setBody(markdown, done) {
    var editor = document.querySelector('.cms-editor-visual');
    if (editor) {
      var sw = editor.querySelector('button[role="switch"]');
      if (sw) sw.click();
    }

    setTimeout(function () {
      var raw =
        document.querySelector('.cms-editor-raw [data-slate-editor="true"]') ||
        document.querySelector('[data-slate-editor="true"]');
      if (!raw) {
        done(false);
        return;
      }

      try {
        raw.focus();
        var range = document.createRange();
        range.selectNodeContents(raw);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        /* Slate 靠 selectionchange 事件同步内部选区，手动触发一次 */
        document.dispatchEvent(new Event('selectionchange'));
      } catch (e) {
        /* 选中失败不影响后续 paste */
      }

      setTimeout(function () {
        var pasted = false;
        try {
          var dt = new DataTransfer();
          dt.setData('text/plain', markdown);
          raw.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
          pasted = true;
        } catch (e2) {
          pasted = false;
        }
        if (!pasted) {
          try {
            document.execCommand('insertText', false, markdown);
          } catch (e3) {
            /* 忽略：交给 preSave 兜底 */
          }
        }

        setTimeout(function () {
          var text = raw.textContent || '';
          var probe = markdown.replace(/\s+/g, ' ').trim().slice(0, 16);
          var hit = probe && text.replace(/\s+/g, ' ').indexOf(probe) !== -1;
          done(!!hit);
        }, 700);
      }, 350);
    }, 700);
  }

  /* 源文件里「每行一段、但段落之间没有空行」时补上空行。
     Markdown 会把连续的行当成同一段，不补的话整篇会被渲染成一大段。
     已经有空行、或内容里有 Markdown 结构（代码块、列表、标题、表格、引用）时不动。 */
  function looksLikePlainText(text) {
    return !/(^|\n)(```|~~~|[ \t]*[-*+][ \t]|[ \t]*\d+\.[ \t]|#{1,6}[ \t]|>|\|)/.test(text);
  }

  function normalizeParagraphs(body, isPlainText) {
    if (!body) return body;
    if (/\n[ \t]*\n/.test(body)) return body;

    var lines = body
      .split('\n')
      .map(function (l) {
        return l.replace(/^[ \t]+/, '').replace(/[ \t]+$/, '');
      })
      .filter(function (l) {
        return l !== '';
      });
    if (lines.length < 2) return body;
    if (!isPlainText && !looksLikePlainText(body)) return body;

    return lines.join('\n\n');
  }

  function applyImport(payload) {
    var parsed = splitFrontMatter(String(payload.text || '').replace(/\r\n/g, '\n'));
    var meta = parsed.meta;
    var body = parsed.body.trim();

    /* 标题：front matter → 一级标题 → 开头短行 → 文件名 */
    var title = meta.title || '';
    if (!title) {
      var h = /^#\s+(.+)$/m.exec(body);
      if (h) {
        title = h[1].trim();
        body = body.replace(h[0], '').trim();
      }
    }
    if (!title) {
      var lines = body.split('\n');
      var first = (lines[0] || '').trim();
      var secondBlank = lines.length < 2 || !lines[1].trim();
      if (first && first.length <= 40 && !/[。！？.!?]$/.test(first) && secondBlank) {
        title = first;
        body = lines.slice(1).join('\n').trim();
      }
    }
    if (!title && payload.fileName) {
      title = payload.fileName.replace(/\.[^.]+$/, '');
    }

    /* 段落之间补空行：源文件「每行一段但没有空行」时，不补会被渲染成一大段 */
    body = normalizeParagraphs(body, payload.plainText);

    /* 简介：front matter → 第一段正文 */
    var desc = meta.description || '';
    if (!desc) {
      var para = body
        .split(/\n{2,}/)
        .filter(function (p) {
          var t = p.trim();
          return t && !/^#{1,6}\s/.test(t) && !/^[>*-]/.test(t) && !/^```/.test(t);
        })[0] || '';
      desc = para.replace(/\s+/g, ' ').trim().slice(0, 80);
    }

    /* 网址后缀：必须是小写字母、数字和连字符。
       标题里的中文无法直接做后缀，所以统一加日期前缀，避免生成 word、test 这类太泛的名字 */
    var slug = meta.slug || '';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      var ascii = String(title || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/, '');
      var d = new Date();
      var day = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
      slug = ascii ? day + '-' + ascii : stamp();
    }

    var titleEl = field('title');
    if (titleEl) setNativeValue(titleEl, title);
    var descEl = field('description');
    if (descEl && desc) setNativeValue(descEl, desc);
    var slugEl = field('slug');
    if (slugEl) setNativeValue(slugEl, slug);
    var videoEl = field('video');
    if (videoEl && meta.video) setNativeValue(videoEl, meta.video);

    pending.body = body;

    setBody(body, function (ok) {
      toast(
        ok
          ? '已导入「' + (title || '未命名') + '」：标题、简介、网址后缀、正文已填好，发布日期保存时自动填当前时间；分类和标签请手动选择。'
          : '已导入「' + (title || '未命名') + '」：标题、简介、网址后缀已填好，正文会在保存时自动写入；分类和标签请手动选择。'
      );
    });
  }

  function handleFile(file) {
    var name = file.name || '';
    var ext = (name.split('.').pop() || '').toLowerCase();

    if (ext === 'docx') {
      var r = new FileReader();
      r.onload = function () {
        docxToMarkdown(r.result, name)
          .then(applyImport)
          .catch(function (e) {
            toast('Word 解析失败：' + (e && e.message ? e.message : e));
          });
      };
      r.onerror = function () {
        toast('读取文件失败');
      };
      r.readAsArrayBuffer(file);
      return;
    }

    if (ext === 'md' || ext === 'markdown' || ext === 'txt') {
      var r2 = new FileReader();
      r2.onload = function () {
        applyImport({ text: String(r2.result || ''), fileName: name, plainText: ext === 'txt' });
      };
      r2.onerror = function () {
        toast('读取文件失败');
      };
      r2.readAsText(file, 'utf-8');
      return;
    }

    toast('暂不支持 .' + ext + '，请上传 Markdown（.md）、纯文本（.txt）或 Word（.docx）');
  }

  function pickFile() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md,.markdown,.txt,.docx';
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (file) handleFile(file);
    });
    input.click();
  }

  /* 只在文章 / 关于页的编辑界面显示导入按钮 */
  function ensureButton() {
    var exist = document.getElementById('cx-import');
    var inEditor = !!field('title') && !!document.querySelector('[data-slate-editor="true"]');
    if (!inEditor) {
      if (exist) exist.remove();
      return;
    }
    if (exist) return;

    var btn = document.createElement('button');
    btn.id = 'cx-import';
    btn.type = 'button';
    btn.textContent = '导入文章文件';
    btn.title = '支持 .md / .markdown / .txt / .docx';
    btn.style.cssText =
      'position:fixed;right:24px;bottom:24px;z-index:9999;padding:13px 18px;' +
      'background:#161513;color:#f2efe8;border:1.5px solid #161513;' +
      'font:700 13px/1 system-ui,-apple-system,"Microsoft YaHei",sans-serif;' +
      'letter-spacing:.08em;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.18)';
    btn.addEventListener('click', pickFile);
    document.body.appendChild(btn);
  }

  setInterval(ensureButton, 600);
})();
