const responsive_menu_btn = document.querySelector('.responsive_btn');
responsive_menu_btn.addEventListener('click', menuToggle);
const responsive_header_nav_lists = document.querySelector('.header_nav_lists');
responsive_header_nav_lists.addEventListener('click', menuToggle);

function menuToggle() {
  const header_menu_detail = document.querySelector('.header_nav');
  header_menu_detail.classList.toggle('menu_active');
}

document.addEventListener('DOMContentLoaded', function () {
  const root = document.getElementById('career-scale');
  if (!root) return;
  const host = root.querySelector('.career-scale-body');
  const svg = root.querySelector('.career-scale-plot');
  const data = [
    { id: 'unyte', name: '株式会社 Unyte', role: 'AI・システム開発', href: 'https://www.unyte.co.jp/', start: '2026.08', period: '2026.08 — 現在', kind: 'current' },
    { id: 'recruit-now', name: '株式会社 リクルート', role: 'データスペシャリスト', href: 'https://www.recruit.co.jp/', start: '2024.04', period: '2024.04 — 現在', kind: 'current' },
    { id: 'kamakura', name: '株式会社 カマクラ電工', role: '経営・IT', href: 'https://kamakuradenko.github.io/', start: '2024.01', period: '2024.01 — 現在', kind: 'current' },
    { id: 'kyoto-culture', name: '京都大学 Office Assistant', role: '知能と文化の進化動力学', start: '2023.11', end: '2024.03', period: '2023.11 — 2024.03', kind: 'range' },
    { id: 'datagrid', name: '株式会社 データグリッド', role: '音楽生成AI関連エンジニア', href: 'https://datagrid.co.jp/', start: '2023.02', end: '2023.09', period: '2023.02 — 2023.09', kind: 'range' },
    { id: 'tier4', name: '株式会社 ティアフォー', role: '自動運転・機械学習に関する研究調査開発及びエンジニア', href: 'https://tier4.co.jp/', start: '2022.12', end: '2023.07', period: '2022.12 — 2023.07', kind: 'range' },
    { id: 'recruit-2022', name: '株式会社 リクルート', role: 'データサイエンスグループ', href: 'https://www.recruit.co.jp/', start: '2022.08', durationWeeks: 5, period: '2022.08 / 5週間', kind: 'duration' },
    { id: 'kyoto-research', name: '京都大学 Office Assistant', role: '研究', start: '2022.04', end: '2024.03', period: '2022.04 — 2024.03', kind: 'range' },
    { id: 'graduate-entry', name: '京都大学大学院　入学', role: '情報学研究科 知能情報学専攻 音声メディア研究室', start: '2022.04', period: '2022.04', kind: 'point' },
    { id: 'kyoto-graduation', name: '京都大学　卒業', role: '', start: '2022.03', period: '2022.03', kind: 'point' },
    { id: 'space', name: '株式会社 空間精度研究所', role: '内部システム開発', href: 'https://volumetric.jp/ja/', start: '2020.10', durationMonths: 6, period: '2020.10 / 6ヶ月間', kind: 'duration' },
    { id: 'mebio', name: '医学部進学予備校メビオ', role: '数学・理系非常勤講師', start: '2018.11', end: '2024.03', period: '2018.11 — 2024.03', kind: 'range' },
    { id: 'kyoto-entry', name: '京都大学　入学', role: '工学部情報学科 計算機科学コース', start: '2018.04', period: '2018.04', kind: 'point' }
  ];

  const month = function (value) {
    const parts = value.split('.').map(Number);
    return parts[0] * 12 + parts[1] - 1;
  };
  const present = month('2026.12');

  function durationEnd(item) {
    if (item.durationMonths) return item.startValue + item.durationMonths;
    if (item.durationWeeks) {
      const parts = item.start.split('.').map(Number);
      const endpoint = new Date(Date.UTC(parts[0], parts[1] - 1, 1 + item.durationWeeks * 7));
      const year = endpoint.getUTCFullYear();
      const mon = endpoint.getUTCMonth();
      const days = new Date(Date.UTC(year, mon + 1, 0)).getUTCDate();
      return year * 12 + mon + (endpoint.getUTCDate() - 1) / days;
    }
    return null;
  }

  data.forEach(function (item) {
    item.startValue = month(item.start);
    if (item.kind === 'current') item.endValue = present;
    else if (item.end) item.endValue = month(item.end);
    else item.endValue = durationEnd(item);
  });

  const ranges = data.filter(function (item) { return item.endValue !== null; })
    .sort(function (a, b) { return a.startValue - b.startValue; });
  const laneEnds = [];
  ranges.forEach(function (item) {
    let lane = laneEnds.findIndex(function (end) { return end < item.startValue; });
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = item.endValue;
    item.lane = lane;
  });

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function svgEl(tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attributes).forEach(function (key) {
      node.setAttribute(key, String(attributes[key]));
    });
    return node;
  }

  function entry(item) {
    const article = el('article', 'career-entry' + (item.kind === 'point' ? ' is-point' : ''));
    article.dataset.id = item.id;
    const title = el('h3');
    if (item.href) {
      const link = el('a', '', item.name);
      link.href = item.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      title.append(link);
    } else {
      title.textContent = item.name;
    }
    article.append(title);
    if (item.role) article.append(el('p', 'career-role', item.role));
    article.append(el('p', 'career-period', item.period));
    return article;
  }

  const events = data.map(function (item, index) {
    return { value: item.startValue, date: item.start, item: item, rank: index + 1 };
  });
  events.push({ value: present, date: '2026.12', type: 'now', rank: -3 });
  for (let year = 2018; year <= 2026; year += 1) {
    events.push({ value: month(year + '.01'), date: year + '.01', type: 'year', year: year, rank: 1000 });
  }
  events.sort(function (a, b) { return b.value - a.value || a.rank - b.rank; });
  events.forEach(function (event) {
    if (event.item) {
      host.append(entry(event.item));
      return;
    }
    if (event.type === 'year') {
      const anchor = el('div', 'career-year-anchor');
      anchor.dataset.year = String(event.year);
      anchor.setAttribute('aria-hidden', 'true');
      host.append(anchor);
      return;
    }
    const marker = el('div', 'career-now', '2026.12 / 現在');
    marker.dataset.anchor = event.date;
    host.append(marker);
  });

  function draw() {
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
    svg.setAttribute('width', String(box.width));
    svg.setAttribute('height', String(box.height));
    svg.replaceChildren();
    const mid = function (node) {
      const rect = node.getBoundingClientRect();
      return rect.top - box.top + rect.height / 2;
    };
    const anchorY = function (date) {
      return mid(host.querySelector('[data-anchor="' + date + '"]'));
    };
    const titlePoint = function (id) {
      const title = host.querySelector('[data-id="' + id + '"] h3');
      const rect = title.getBoundingClientRect();
      return {
        x: rect.left - box.left,
        y: rect.top - box.top + Math.min(rect.height, 24) / 2
      };
    };
    const itemY = function (id) {
      return titlePoint(id).y;
    };
    const mark = function (item) {
      const group = svgEl('g', { class: 'career-mark', 'data-id': item.id });
      Array.from(arguments).slice(1).forEach(function (node) {
        group.append(node);
      });
      svg.append(group);
      return group;
    };
    const stem = function (item, x, y) {
      const point = titlePoint(item.id);
      return svgEl('line', {
        x1: x + 4.5,
        x2: Math.max(x + 10, point.x - 12),
        y1: y,
        y2: y,
        class: 'career-scale-stem'
      });
    };
    const timeAnchors = data.map(function (item) {
      return { value: item.startValue, y: itemY(item.id) };
    });
    host.querySelectorAll('[data-anchor]').forEach(function (node) {
      timeAnchors.push({ value: month(node.dataset.anchor), y: mid(node) });
    });
    host.querySelectorAll('[data-year]').forEach(function (node) {
      timeAnchors.push({ value: month(node.dataset.year + '.01'), y: mid(node) });
    });
    timeAnchors.sort(function (a, b) { return a.value - b.value || a.y - b.y; });
    const unique = timeAnchors.filter(function (anchor, index) {
      return index === 0 || anchor.value !== timeAnchors[index - 1].value;
    });
    const timeY = function (value) {
      if (value <= unique[0].value) return unique[0].y;
      for (let i = 1; i < unique.length; i += 1) {
        const from = unique[i - 1];
        const to = unique[i];
        if (value <= to.value) return from.y + (to.y - from.y) * (value - from.value) / (to.value - from.value);
      }
      return unique[unique.length - 1].y;
    };
    const yearNodes = Array.from(host.querySelectorAll('[data-year]'));
    const lastY = mid(yearNodes[yearNodes.length - 1]);
    svg.append(svgEl('path', { d: 'M34 ' + anchorY('2026.12') + ' V' + lastY, class: 'career-scale-ruler' }));
    yearNodes.forEach(function (node) {
      const y = mid(node);
      svg.append(svgEl('line', { x1: 30, x2: 37, y1: y, y2: y, class: 'career-scale-tick' }));
      const label = svgEl('text', { x: 0, y: y + 4, class: 'career-scale-year' });
      label.textContent = node.dataset.year;
      svg.append(label);
    });
    ranges.forEach(function (item) {
      const x = 43 + item.lane * 7;
      const startY = itemY(item.id);
      const endY = item.kind === 'current' ? anchorY('2026.12') : timeY(item.endValue);
      const current = item.kind === 'current' ? ' is-current' : '';
      mark(
        item,
        svgEl('path', { d: 'M' + x + ' ' + startY + ' V' + endY, class: 'career-scale-line' + current }),
        stem(item, x, startY),
        svgEl('circle', { cx: x, cy: startY, r: 2.2, class: 'career-scale-node' + current }),
        svgEl('circle', { cx: x, cy: endY, r: 2.2, class: 'career-scale-node' + current })
      );
    });
    data.filter(function (item) { return item.endValue === null; }).forEach(function (item) {
      const x = 57;
      const y = itemY(item.id);
      const point = item.kind === 'point';
      mark(
        item,
        stem(item, x, y),
        svgEl('circle', {
          cx: x,
          cy: y,
          r: point ? 2 : 2.6,
          class: point ? 'career-scale-dot' : 'career-scale-node'
        })
      );
    });
    const hot = host.querySelector('.career-entry.is-hot');
    if (hot) {
      const active = svg.querySelector('.career-mark[data-id="' + hot.dataset.id + '"]');
      if (active) active.classList.add('is-hot');
    }
  }

  let frame = 0;
  const schedule = function () {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      draw();
    });
  };
  host.querySelectorAll('.career-entry').forEach(function (article) {
    const setHot = function (hot) {
      article.classList.toggle('is-hot', hot);
      const active = svg.querySelector('.career-mark[data-id="' + article.dataset.id + '"]');
      if (active) active.classList.toggle('is-hot', hot);
    };
    article.addEventListener('mouseenter', function () { setHot(true); });
    article.addEventListener('mouseleave', function () { setHot(false); });
    article.addEventListener('focusin', function () { setHot(true); });
    article.addEventListener('focusout', function () { setHot(false); });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  new ResizeObserver(schedule).observe(root);
  draw();
  schedule();
});