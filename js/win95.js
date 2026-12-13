/* ============================================================
   WIN95 THEME — 桌面交互
   窗口拖拽 / 最小化 / 最大化 / 关闭 / z-index / 任务栏 / 开始菜单 / 时钟
   ============================================================ */
(function () {
  'use strict';

  var isMobile = function () { return window.innerWidth <= 820; };
  var zCounter = 100;

  /* ---------- 窗口注册 ---------- */
  function allWindows() {
    return Array.prototype.slice.call(document.querySelectorAll('.window'));
  }

  function focusWindow(win) {
    win.style.zIndex = (++zCounter);
    var id = win.getAttribute('data-window');
    document.querySelectorAll('.task-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-task') === id);
    });
    // 标题栏高亮
    document.querySelectorAll('.window .titlebar').forEach(function (t) {
      t.classList.toggle('inactive', !t.closest('.window') || t.closest('.window') !== win);
    });
  }

  function showWindow(win) {
    win.style.display = '';
    win.classList.remove('minimized');
    focusWindow(win);
    var id = win.getAttribute('data-window');
    var btn = document.querySelector('.task-btn[data-task="' + id + '"]');
    if (btn) btn.style.display = '';
  }

  function hideWindow(win, keepTaskbar) {
    win.style.display = 'none';
    win.classList.add('minimized');
    if (!keepTaskbar) {
      var id = win.getAttribute('data-window');
      var btn = document.querySelector('.task-btn[data-task="' + id + '"]');
      if (btn) btn.style.display = 'none';
    }
  }

  function toggleMaximize(win, btn) {
    if (win.classList.contains('maximized')) {
      win.classList.remove('maximized');
      win.style.left = win._lastLeft || '60px';
      win.style.top = win._lastTop || '40px';
      win.style.width = win._lastW || '520px';
      win.style.height = win._lastH || 'auto';
      btn.textContent = '□';
    } else {
      win._lastLeft = win.style.left;
      win._lastTop = win.style.top;
      win._lastW = win.style.width;
      win._lastH = win.style.height;
      win.classList.add('maximized');
      btn.textContent = '❐';
    }
  }

  /* ---------- 窗口初始化 ---------- */
  allWindows().forEach(function (win) {
    var tb = win.querySelector('.titlebar');
    var controls = win.querySelector('.controls');
    var id = win.getAttribute('data-window');

    // 点击窗口置顶
    win.addEventListener('mousedown', function () { focusWindow(win); });

    if (controls) {
      var minBtn = controls.querySelector('.min');
      var maxBtn = controls.querySelector('.max');
      var closeBtn = controls.querySelector('.close');

      if (minBtn) minBtn.addEventListener('click', function () { hideWindow(win, true); });
      if (maxBtn) maxBtn.addEventListener('click', function () { toggleMaximize(win, maxBtn); });
      if (closeBtn) closeBtn.addEventListener('click', function () { hideWindow(win, false); });
    }

    // 双击标题栏最大化
    if (tb) {
      tb.addEventListener('dblclick', function (e) {
        if (e.target.closest('.controls')) return;
        if (maxBtn) toggleMaximize(win, maxBtn);
      });
    }

    // 拖拽
    if (tb) {
      tb.addEventListener('mousedown', function (e) {
        if (e.target.closest('.controls')) return;
        if (isMobile() || win.classList.contains('maximized')) return;
        var startX = e.clientX, startY = e.clientY;
        var origX = win.offsetLeft, origY = win.offsetTop;

        function onMove(ev) {
          var dx = ev.clientX - startX, dy = ev.clientY - startY;
          var left = origX + dx, top = origY + dy;
          left = Math.max(-win.offsetWidth + 60, left);
          top = Math.max(0, top);
          win.style.left = left + 'px';
          win.style.top = top + 'px';
        }
        function onUp() {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault();
      });
    }
  });

  /* ---------- 任务栏按钮：动态生成 + 事件委托 ---------- */
  var taskArea = document.getElementById('task-area');
  if (taskArea) {
    allWindows().forEach(function (win) {
      var t = win.querySelector('.titlebar .title');
      var btn = document.createElement('button');
      btn.className = 'task-btn';
      btn.setAttribute('data-task', win.getAttribute('data-window'));
      btn.textContent = t ? t.textContent : win.getAttribute('data-window');
      taskArea.appendChild(btn);
    });
    taskArea.addEventListener('click', function (e) {
      var btn = e.target.closest('.task-btn');
      if (!btn) return;
      var id = btn.getAttribute('data-task');
      var win = document.querySelector('.window[data-window="' + id + '"]');
      if (!win) return;
      if (win.style.display === 'none') {
        showWindow(win);
      } else if (btn.classList.contains('active')) {
        hideWindow(win, true);
      } else {
        focusWindow(win);
      }
    });
  }

  /* ---------- 开始菜单 ---------- */
  var startBtn = document.querySelector('.start-btn');
  var startMenu = document.querySelector('.startmenu');
  if (startBtn && startMenu) {
    startBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      startMenu.classList.toggle('open');
    });
    startMenu.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () {
      startMenu.classList.remove('open');
    });
    // 开始菜单项打开窗口
    startMenu.querySelectorAll('.sm-item[data-open]').forEach(function (item) {
      item.addEventListener('click', function () {
        var win = document.querySelector('.window[data-window="' + item.getAttribute('data-open') + '"]');
        if (win) showWindow(win);
        startMenu.classList.remove('open');
      });
    });
  }

  /* ---------- 桌面图标 ---------- */
  document.querySelectorAll('.desk-icon[data-open]').forEach(function (icon) {
    icon.addEventListener('click', function () {
      var win = document.querySelector('.window[data-window="' + icon.getAttribute('data-open') + '"]');
      if (win) showWindow(win);
      document.querySelectorAll('.desk-icon').forEach(function (i) { i.classList.remove('selected'); });
      icon.classList.add('selected');
    });
  });

  /* ---------- 时钟 ---------- */
  function tick() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    document.querySelectorAll('.clock').forEach(function (el) { el.textContent = hh + ':' + mm; });
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- 通用 data-open（CTA 按钮等） ---------- */
  document.querySelectorAll('[data-open]').forEach(function (el) {
    if (el.classList.contains('desk-icon') || el.classList.contains('sm-item')) return;
    el.addEventListener('click', function () {
      var win = document.querySelector('.window[data-window="' + el.getAttribute('data-open') + '"]');
      if (win) showWindow(win);
    });
  });

  /* ---------- 默认聚焦第一个窗口 ---------- */
  var first = allWindows()[0];
  if (first) focusWindow(first);
})();
