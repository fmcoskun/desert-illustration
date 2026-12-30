(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const byId = (id) => document.getElementById(id);

  const root = document.documentElement;
  const scene = byId('scene');
  const canvas = byId('stars');
  const ctx = canvas.getContext('2d');
  const landscape = byId('landscape');
  const sun = byId('sun');
  const moon = byId('moon');
  const clouds = byId('clouds');
  const birdLayer = byId('birds');
  const pond = byId('pond');
  const glint = byId('glint');
  const rippleGroup = byId('ripples');
  const tent = byId('tentLight');
  const route = byId('route');
  const prints = byId('prints');
  const camel = byId('camel');
  const nomad = byId('nomad');
  const rope = byId('rope');
  const timeSlider = byId('timeSlider');
  const timeLabel = byId('timeLabel');
  const nowButton = byId('nowButton');
  const motionToggle = byId('motionToggle');
  const fullscreenToggle = byId('fullscreenToggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const random = (min, max) => min + Math.random() * (max - min);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = (t) => t * t * (3 - 2 * t);
  const move = (element, x, y, rest = '') =>
    element.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})${rest}`);

  function svg(name, attributes = {}, parent = null) {
    const element = document.createElementNS(SVG_NS, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (parent) parent.append(element);
    return element;
  }

  /* Günün renkleri ------------------------------------------ */

  // Her satır: gece, şafak, gündüz, gün batımı. Gündüz sütunu desert.jpeg'den alındı.
  const PALETTE = {
    'sky-1': ['#071a28', '#3c5f7c', '#25706a', '#2a3358'],
    'sky-2': ['#0c2a3a', '#8d8c96', '#437d5f', '#73466a'],
    'sky-3': ['#15424e', '#e2ab8e', '#648a5a', '#d2664e'],
    'sky-4': ['#2a6468', '#fbd9a0', '#7f985f', '#fcae58'],
    cloud: ['#4f8288', '#ffdcbc', '#c3b98a', '#ffb184'],
    'far-1': ['#17414c', '#a08a86', '#5a7a54', '#99515a'],
    'far-2': ['#1c4d56', '#c7a28c', '#718c5b', '#bd6a58'],
    'mid-1': ['#12343f', '#856f74', '#637a51', '#713f53'],
    'mid-2': ['#1c4a51', '#b48f7c', '#8a955e', '#a65b52'],
    mist: ['#7fb5b0', '#ffe8cb', '#d5cc8c', '#ffc08a'],
    'back-1': ['#4a6a78', '#f0be8c', '#f8c368', '#ee9558'],
    'back-2': ['#2b4a5a', '#d89a6c', '#f1a949', '#c4653f'],
    'dune-1': ['#5b7c8a', '#f8cd98', '#fcd270', '#f8a860'],
    'dune-2': ['#365766', '#e6aa74', '#fdb547', '#dd7c44'],
    'dune-3': ['#1c3646', '#c17f59', '#fc9a32', '#a54b38'],
    shade: ['#142c3b', '#b0735a', '#e58a36', '#8e3f38'],
    shadow: ['#08171f', '#7c4c42', '#b5631f', '#57232c'],
    'sun-1': ['#ff9a55', '#ffe2a8', '#fdd472', '#ffb45e'],
    'sun-2': ['#ff7a45', '#ffb877', '#fd9c38', '#f96a3c'],
    'water-1': ['#2c5f68', '#efc9a4', '#bccfa8', '#e29a72'],
    'water-2': ['#173e4b', '#8fb0ac', '#86b8ae', '#85556a'],
    trunk: ['#14222a', '#5d3a30', '#6f3c1f', '#40211f'],
    'frond-1': ['#223a3c', '#806045', '#8c5a2a', '#663526'],
    'frond-2': ['#14282c', '#4b4d3a', '#4b4c26', '#36272a'],
    grass: ['#1f3338', '#7a5a44', '#94692a', '#5c3028'],
    'tent-1': ['#2a3339', '#8a5c4e', '#90593c', '#6b3834'],
    'tent-2': ['#38444a', '#a97c65', '#b98253', '#88493c'],
    'tent-3': ['#56646a', '#e6b791', '#e9b67c', '#cc7c58'],
    'camel-1': ['#1a262c', '#57423b', '#574532', '#42282a'],
    'camel-2': ['#0d171c', '#3a2c2b', '#362c24', '#28191d'],
    'camel-3': ['#0a1216', '#2e2325', '#2a221d', '#1e1318'],
    robe: ['#445058', '#a9786a', '#a9704c', '#874a42'],
    'robe-2': ['#323d45', '#8d6057', '#8c5a3e', '#6c3937'],
    skin: ['#0f191e', '#46302b', '#4d2f1f', '#331c1d'],
    cactus: ['#0e1e28', '#36424b', '#33424b', '#29253a'],
    'cactus-rim': ['#3f6470', '#93a2a0', '#6f8c8c', '#b06a5e'],
    flower: ['#c2708a', '#f58a94', '#f0566a', '#ee5470'],
    'rock-1': ['#1c343f', '#66777c', '#527b7c', '#4b4557'],
    'rock-2': ['#28444f', '#81908f', '#6b9492', '#6b5662'],
    'rock-3': ['#4a6e78', '#bcc0b2', '#92bbb4', '#b5837a'],
    bird: ['#0b1a20', '#4b4549', '#3a4637', '#3b2430'],
  };
  const LEVELS = {
    stars: [1, 0.15, 0, 0.2],
    lamps: [1, 0.4, 0, 1],
    moon: [1, 0.5, 0, 0.5],
    birds: [0, 0.8, 1, 1],
  };
  const [NIGHT, DAWN, DAY, DUSK] = [0, 1, 2, 3];
  const TIMELINE = [
    [0, NIGHT], [4.5, NIGHT], [6.75, DAWN], [8.75, DAY],
    [16.5, DAY], [18.75, DUSK], [21, NIGHT], [24, NIGHT],
  ];
  const SUNRISE = 5.75;
  const SUNSET = 19.75;
  const MOONRISE = 17.5;
  const MOON_HOURS = 14;
  const BEHIND_RIDGE = 570; // güneşin ve ayın tamamen gizlendiği y

  const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const rgbPalette = Object.entries(PALETTE).map(([name, colors]) => [name, colors.map(toRgb)]);
  const setVar = (name, value) => scene.style.setProperty(`--${name}`, value);

  const ART = { width: 1600, height: 1279, focusX: 480 };
  const view = { x: 0, y: 0, width: ART.width, height: ART.height }; // çizimin görünen parçası
  const level = {};
  let shownHour = 0; // ekrandaki saat; hedefe yumuşakça yaklaşır
  let targetHour = 0;
  let appliedHour = -1;
  let followClock = true;
  let lampsOn = null;

  function placeLight(element, progress, fromX, toX) {
    const up = progress > 0 && progress < 1;
    const altitude = up ? Math.sin(progress * Math.PI) : 0;
    const x = lerp(fromX, toX, clamp(progress));
    const peak = Math.max(255, view.y + view.height * 0.125);
    move(element, view.x + x * view.width, lerp(BEHIND_RIDGE, peak, altitude ** 0.8));
    element.style.display = up ? '' : 'none';
    return { up, altitude, x };
  }

  function castShadows({ x, altitude }, strength, darkness) {
    setVar('shadow-x', clamp((x - 0.5) * 2.6, -1.1, 1.1).toFixed(3));
    setVar('shadow-y', (-lerp(1, 0.4, altitude)).toFixed(3));
    setVar('shadow-a', (strength * darkness).toFixed(3));
    // Işığın sudaki yansıması, gökteki yerini izler.
    move(glint, 910 + (x - 0.5) * 500, 0);
    glint.setAttribute('opacity', (strength * 0.8).toFixed(3));
  }

  function applyHour(hour) {
    appliedHour = hour;
    const next = Math.max(1, TIMELINE.findIndex(([h]) => h >= hour));
    const [fromHour, from] = TIMELINE[next - 1];
    const [toHour, to] = TIMELINE[next];
    const mix = smooth((hour - fromHour) / (toHour - fromHour));

    for (const [name, colors] of rgbPalette) {
      const rgb = colors[from].map((channel, i) => Math.round(lerp(channel, colors[to][i], mix)));
      setVar(name, `rgb(${rgb.join(' ')})`);
    }
    for (const [name, values] of Object.entries(LEVELS)) {
      level[name] = lerp(values[from], values[to], mix);
    }
    setVar('moon', level.moon.toFixed(3));

    const sunPlace = placeLight(sun, (hour - SUNRISE) / (SUNSET - SUNRISE), 0.08, 0.92);
    const moonPlace = placeLight(moon, ((hour - MOONRISE + 24) % 24) / MOON_HOURS, 0.25, 0.95);
    setVar('glint', sunPlace.up ? '#fff3c4' : '#f4f6ee');
    if (sunPlace.up) {
      castShadows(sunPlace, clamp(sunPlace.altitude * 4), 0.42);
    } else {
      const sinceSun = hour < SUNRISE ? SUNRISE - hour : hour - SUNSET;
      castShadows(moonPlace, clamp(sinceSun / 1.5), 0.45);
    }

    // Çadırın ışığı akşam yanar, sabah söner; elle yapılan seçim bir sonraki geçişe dek kalır.
    const shouldLight = level.lamps > 0.5;
    if (shouldLight !== lampsOn) {
      lampsOn = shouldLight;
      tent.setAttribute('aria-pressed', lampsOn);
    }

    birdLayer.setAttribute('opacity', level.birds.toFixed(3));
    birdLayer.style.display = level.birds > 0 ? '' : 'none';
  }

  function setTargetHour(hour) {
    targetHour = hour;
    const minutes = Math.floor(hour * 60 + 1e-6);
    const text = [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':');
    timeSlider.value = minutes;
    timeSlider.setAttribute('aria-valuetext', text);
    timeLabel.textContent = text;
    if (!playing) {
      shownHour = targetHour;
      applyHour(shownHour);
      draw();
    }
  }

  function syncClock() {
    if (!followClock) return;
    const now = new Date();
    setTargetHour(now.getHours() + now.getMinutes() / 60);
  }

  function setFollowClock(value) {
    followClock = value;
    nowButton.setAttribute('aria-pressed', value);
    syncClock();
  }

  /* Gökyüzü ------------------------------------------------- */

  let width = 0;
  let height = 0;
  let stars = [];
  let meteors = [];
  let nextMeteor = random(2, 5); // saniye
  let clock = 0; // duraklatıldığında ilerlemeyen sahne saati
  let lastFrame = 0;
  let frameId = 0;
  let playing = false;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

  // Konumlar oransal tutulur; pencere boyutu değişince yıldızlar yer değiştirmez.
  function createStar() {
    return {
      x: Math.random(),
      y: Math.random() ** 1.4 * 0.6,
      radius: Math.random() < 0.12 ? random(1.2, 1.8) : random(0.4, 1.1),
      alpha: random(0.4, 1),
      speed: random(0.4, 1.8),
      phase: random(0, TAU),
    };
  }

  // Geniş pencerede alttan ve üstten, dar pencerede yanlardan kırpar; dar kadraj vahayı, çadırı ve kervanı birlikte alır.
  function fitView() {
    const aspect = width / height;
    if (aspect >= ART.width / ART.height) {
      view.width = ART.width;
      view.height = ART.width / aspect;
      view.x = 0;
      view.y = (ART.height - view.height) * 0.55;
    } else {
      view.height = ART.height;
      view.width = ART.height * aspect;
      view.x = clamp(ART.focusX - view.width / 2, 0, ART.width - view.width);
      view.y = 0;
    }
    landscape.setAttribute('viewBox', [view.x, view.y, view.width, view.height].map((n) => n.toFixed(2)).join(' '));
    move(clouds, 0, view.y * 0.35);
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = scene.clientWidth;
    height = scene.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.round(clamp((width * height) / 5500, 90, 420));
    while (stars.length < count) stars.push(createStar());
    stars.length = count;
    fitView();
    applyHour(shownHour); // güneş ve ay görünen alana göre yerleşir
    draw();
  }

  function launchMeteor(x, y) {
    meteors.push({
      x,
      y,
      angle: random(2.6, 2.85), // sola ve aşağı
      speed: random(480, 760),
      length: random(90, 170),
      life: random(0.7, 1.1),
      age: 0,
    });
  }

  function updateMeteors(delta) {
    for (const meteor of meteors) meteor.age += delta;
    meteors = meteors.filter((meteor) => meteor.age < meteor.life);
    if (clock >= nextMeteor) {
      nextMeteor = clock + random(5, 12);
      if (level.stars > 0.5) launchMeteor(random(0.25, 1) * width, random(0.03, 0.2) * height);
    }
  }

  function drawMeteor(meteor) {
    const dx = Math.cos(meteor.angle);
    const dy = Math.sin(meteor.angle);
    const x = meteor.x + dx * meteor.speed * meteor.age;
    const y = meteor.y + dy * meteor.speed * meteor.age;
    const tailX = x - dx * meteor.length;
    const tailY = y - dy * meteor.length;
    const trail = ctx.createLinearGradient(x, y, tailX, tailY);
    trail.addColorStop(0, '#fff');
    trail.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = Math.sin((meteor.age / meteor.life) * Math.PI) * level.stars;
    ctx.strokeStyle = trail;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (!(level.stars > 0)) return;

    ctx.fillStyle = '#fff';
    for (const star of stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(clock * star.speed + star.phase);
      ctx.globalAlpha = star.alpha * twinkle * (1 - star.y) * level.stars;
      ctx.beginPath();
      ctx.arc(star.x * width - pointer.x * 2, star.y * height - pointer.y, star.radius, 0, TAU);
      ctx.fill();
    }

    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    meteors.forEach(drawMeteor);
    ctx.globalAlpha = 1;
  }

  /* Kuşlar -------------------------------------------------- */

  // Resimdeki sürü: x, y, boyut.
  const FLOCK = [
    [0, 0, 1], [57, -27, 1], [-65, 23, 0.85], [-27, 36, 0.9],
    [38, 36, 0.8], [-100, 45, 0.8], [72, 58, 0.55], [103, 40, 0.65],
  ];
  const MAX_FLOCKS = 5; // tıklamayla gelenler
  const birdTemplate = byId('bird');
  let flocks = [];

  function createFlock(birds, options) {
    const element = svg('g', {}, birdLayer);
    const members = birds.map(([x, y, scale]) => {
      const holder = svg('g', {}, element);
      const bird = birdTemplate.cloneNode(true);
      bird.removeAttribute('id');
      bird.setAttribute('class', 'bird');
      bird.style.setProperty('--d', `${random(-1.8, 0).toFixed(2)}s`);
      holder.append(bird);
      return { holder, x, y, scale: scale * 0.75, phase: random(0, TAU) };
    });
    flocks.push({ element, members, age: 0, ...options });
  }

  function launchFlock(x, y) {
    if (flocks.length > MAX_FLOCKS) return;
    const birds = Array.from({ length: 5 }, (_, i) => [
      (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 26 + random(-6, 6),
      Math.ceil(i / 2) * 15 + random(-5, 5),
      random(0.6, 0.95),
    ]);
    const direction = x > view.x + view.width / 2 ? -1 : 1;
    createFlock(birds, { x, y, speedX: direction * random(70, 100), speedY: random(-34, -18), grow: true });
  }

  function updateFlocks(delta) {
    const left = view.x - 160;
    const right = view.x + view.width + 160;
    flocks = flocks.filter((flock) => {
      flock.age += delta;
      flock.x += flock.speedX * delta;
      flock.y += flock.speedY * delta;
      if (flock.home && flock.x > right) flock.x = left;
      if (!flock.home && (flock.x < left || flock.x > right || flock.y < view.y - 100)) {
        flock.element.remove();
        return false;
      }
      const size = flock.grow ? smooth(clamp(flock.age / 0.8)) : 1;
      const facing = flock.speedX < 0 ? -1 : 1;
      move(flock.element, flock.x, flock.y);
      for (const { holder, x, y, scale, phase } of flock.members) {
        move(holder,
          x * size + Math.sin(clock * 0.7 + phase) * 5,
          y * size + Math.sin(clock * 1.1 + phase * 2) * 4,
          ` scale(${(scale * size * facing).toFixed(3)} ${(scale * size).toFixed(3)})`);
      }
      return true;
    });
  }

  /* Vaha ---------------------------------------------------- */

  // Ekran noktasını, elemanın kendi SVG koordinatlarına çevirir.
  function toLocal(element, event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(element.getScreenCTM().inverse());
  }

  const RIPPLE_LIFE = 3.2; // saniye
  let ripples = [];
  let nextRipple = 4;

  function addRipples(x, y, count) {
    for (let i = 0; i < count; i += 1) {
      const element = svg('ellipse', { class: 'ripple', cx: x, cy: y, opacity: 0 }, rippleGroup);
      ripples.push({ element, age: -i * 0.45 });
    }
  }

  function updateRipples(delta) {
    if (clock >= nextRipple) {
      nextRipple = clock + random(6, 13);
      addRipples(random(720, 1120), random(1100, 1150), 1);
    }
    ripples = ripples.filter((ripple) => {
      ripple.age += delta;
      if (ripple.age >= RIPPLE_LIFE) {
        ripple.element.remove();
        return false;
      }
      const progress = clamp(ripple.age / RIPPLE_LIFE);
      const radius = 200 * Math.sqrt(progress);
      ripple.element.setAttribute('rx', radius.toFixed(1));
      ripple.element.setAttribute('ry', (radius * 0.22).toFixed(1));
      ripple.element.setAttribute('opacity', ripple.age > 0 ? ((1 - progress) * 0.8).toFixed(2) : 0);
      return true;
    });
  }

  /* Gölgeler ve çiçekler ------------------------------------ */

  function addShadow(host, shape) {
    const shadow = svg('g', { class: 'shadow', 'aria-hidden': 'true' });
    shadow.append(shape.cloneNode(true));
    host.prepend(shadow);
    return shadow;
  }

  for (const item of scene.querySelectorAll('.casts')) addShadow(item, item.querySelector('use'));

  const cacti = [...scene.querySelectorAll('.cactus')];
  for (const cactus of cacti) {
    [[-15, -72], [1, -76], [17.5, -63], [-3, -40], [13, -33]].forEach(([x, y], i) => {
      const holder = svg('g', { transform: `translate(${x} ${y})` }, cactus);
      const flower = svg('use', { href: '#flower', class: 'flower' }, holder);
      flower.style.setProperty('--d', `${i * 0.09}s`);
    });
    svg('rect', { class: 'hit', x: -26, y: -82, width: 52, height: 88 }, cactus);
  }

  /* Yolcu ve deve ------------------------------------------- */

  const WALK_SPEED = 17; // birim/saniye
  const NOMAD_LEAD = 112; // yolcu, devenin bu kadar önünde yürür
  const PRINT_LIFE = 36; // saniye; style.css'teki fade ile aynı
  const CAMEL_STEP = 31; // yarım adımda alınan yol; ayaklar kaymasın diye bacak boyundan gelir
  const NOMAD_STEP = 17;
  const PAUSE = 3.6; // deve tıklanınca durma süresi

  for (const figure of [camel, nomad]) addShadow(figure, figure.querySelector('.figure'));

  const parts = (host, selector) => [...host.querySelectorAll(selector)];
  const legs = ['hind-near', 'fore-near', 'hind-far', 'fore-far'].map((name, i) => ({
    hips: parts(camel, `[data-hip="${name}"]`),
    knees: parts(camel, `[data-knee="${name}"]`),
    // Develer aynı yandaki iki bacağı birlikte atar.
    phase: (i > 1 ? Math.PI : 0) + (i % 2 ? -0.5 : 0),
  }));
  const steps = ['step-near', 'step-far'].map((name, i) => ({ hips: parts(nomad, `[data-hip="${name}"]`), phase: i * Math.PI }));
  const arms = parts(nomad, '[data-arm]');
  const heads = parts(camel, '[data-head]');
  const routeLength = route.getTotalLength();
  const rotate = (elements, angle) => {
    for (const element of elements) element.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
  };

  function distanceAt(x) {
    let low = 0;
    let high = routeLength;
    while (high - low > 0.5) {
      const middle = (low + high) / 2;
      if (route.getPointAtLength(middle).x < x) low = middle;
      else high = middle;
    }
    return low;
  }

  let walked = 0;
  let walk = 1; // 1 yürüyor, 0 duruyor
  let pauseLeft = 0;
  let headTurn = 1; // 1 ileri, -1 geri bakıyor

  function addPrint(distance, offset, size, age = 0) {
    const { x, y } = route.getPointAtLength(distance);
    const print = svg('ellipse', { cx: x.toFixed(1), cy: (y + offset).toFixed(1), rx: size, ry: size * 0.4 }, prints);
    print.style.setProperty('--d', `${-age.toFixed(1)}s`);
    print.addEventListener('animationend', () => print.remove());
  }

  // from ile to arasında basılan her adım için bir iz bırakır.
  function leavePrints(from, to, spacing, size, aged = false) {
    for (let i = Math.floor(from / spacing) + 1; i * spacing <= to; i += 1) {
      const distance = i * spacing;
      addPrint(distance, i % 2 ? -1 : 3, size, aged ? (to - distance) / WALK_SPEED : 0);
    }
  }

  function placeCaravan() {
    const lead = Math.min(walked + NOMAD_LEAD, routeLength);
    const back = route.getPointAtLength(Math.max(walked - 30, 0));
    const front = route.getPointAtLength(walked + 30);
    const slope = Math.atan2(front.y - back.y, front.x - back.x);
    const at = route.getPointAtLength(walked);
    const guide = route.getPointAtLength(lead);
    move(camel, at.x, at.y, ` rotate(${((slope * 180) / Math.PI).toFixed(2)})`);
    move(nomad, guide.x, guide.y);

    const gait = (walked / CAMEL_STEP) * Math.PI;
    for (const { hips, knees, phase } of legs) {
      rotate(hips, -15 * Math.sin(gait + phase) * walk);
      rotate(knees, 34 * Math.max(0, Math.cos(gait + phase)) * walk);
    }
    const pace = (walked / NOMAD_STEP) * Math.PI;
    for (const { hips, phase } of steps) rotate(hips, -22 * Math.sin(pace + phase) * walk);
    rotate(arms, 10 * Math.sin(pace) * walk);
    const nod = Math.sin(gait * 2) * 3 * walk;
    for (const head of heads) head.setAttribute('transform', `rotate(${nod.toFixed(2)}) scale(${headTurn.toFixed(3)} 1)`);

    // Yular: devenin çenesinden yolcunun eline.
    const chinX = 60.4 + headTurn * 4;
    const chinY = -86;
    const x1 = at.x + chinX * Math.cos(slope) - chinY * Math.sin(slope);
    const y1 = at.y + chinX * Math.sin(slope) + chinY * Math.cos(slope);
    const x2 = guide.x - 13;
    const y2 = guide.y - 44;
    const sag = Math.max(y1, y2) + 12;
    rope.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + 2).toFixed(1)} ${sag.toFixed(1)} ${lerp(x1, x2, 0.6).toFixed(1)} ${sag.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }

  function updateCaravan(delta) {
    pauseLeft = Math.max(0, pauseLeft - delta);
    const ease = 1 - Math.exp(-delta * 5);
    walk += ((pauseLeft > 0 ? 0 : 1) - walk) * ease;
    const looksBack = pauseLeft > 0.9 && pauseLeft < PAUSE - 0.5;
    headTurn += ((looksBack ? -1 : 1) - headTurn) * ease;

    const before = walked;
    walked += WALK_SPEED * walk * delta;
    leavePrints(before, walked, 15, 3.2);
    leavePrints(before + NOMAD_LEAD, walked + NOMAD_LEAD, NOMAD_STEP / 2, 2.2);

    // Görünen alandan çıkınca soldaki tepenin ardından yeniden gelirler.
    if (walked > routeLength - NOMAD_LEAD - 1 || route.getPointAtLength(walked).x > view.x + view.width + 90) walked = 0;
    placeCaravan();
  }

  /* Döngü --------------------------------------------------- */

  function updateHour(delta) {
    // Gece yarısının iki yanı arasında kısa yoldan git.
    const distance = ((targetHour - shownHour + 36) % 24) - 12;
    shownHour = Math.abs(distance) < 0.005
      ? targetHour
      : (shownHour + distance * (1 - Math.exp(-delta * 4)) + 24) % 24;
    if (shownHour !== appliedHour) applyHour(shownHour);
  }

  function frame(now) {
    // Sekme arka plandan dönünce büyük bir sıçrama olmasın.
    const delta = clamp((now - lastFrame) / 1000, 0, 0.05);
    lastFrame = now;
    clock += delta;

    const ease = 1 - Math.exp(-delta * 4);
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;
    setVar('px', pointer.x.toFixed(4));
    setVar('py', pointer.y.toFixed(4));

    updateHour(delta);
    updateFlocks(delta);
    updateRipples(delta);
    updateCaravan(delta);
    updateMeteors(delta);
    draw();
    frameId = requestAnimationFrame(frame);
  }

  function setPlaying(value) {
    playing = value;
    root.dataset.motion = playing ? 'playing' : 'paused';
    const label = playing ? 'Animasyonu durdur' : 'Animasyonu oynat';
    motionToggle.setAttribute('aria-label', label);
    motionToggle.title = label;

    cancelAnimationFrame(frameId);
    if (playing) {
      lastFrame = performance.now();
      frameId = requestAnimationFrame(frame);
    }
  }

  /* Etkileşim ----------------------------------------------- */

  function onActivate(element, action) {
    element.addEventListener('click', (event) => action(event));
    element.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (!event.repeat) action();
    });
  }

  for (const item of [tent, ...cacti]) {
    onActivate(item, () => {
      item.setAttribute('aria-pressed', item.getAttribute('aria-pressed') !== 'true');
    });
  }

  onActivate(camel, () => {
    if (playing && pauseLeft === 0) pauseLeft = PAUSE;
  });

  onActivate(pond, (event) => {
    if (!playing) return;
    const { x, y } = event ? toLocal(pond, event) : { x: 910, y: 1130 };
    addRipples(x, y, 3);
  });

  landscape.addEventListener('click', (event) => {
    if (!playing || event.target.closest('.ground')) return;
    if (level.stars > 0.5) {
      launchMeteor(event.clientX, event.clientY);
    } else {
      const { x, y } = toLocal(birdLayer, event);
      launchFlock(x, y);
    }
  });

  timeSlider.addEventListener('input', () => {
    setFollowClock(false);
    setTargetHour(timeSlider.valueAsNumber / 60);
  });
  nowButton.addEventListener('click', () => setFollowClock(true));

  motionToggle.addEventListener('click', () => setPlaying(!playing));
  reducedMotion.addEventListener('change', (event) => setPlaying(!event.matches));

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.targetX = (event.clientX / width) * 2 - 1;
    pointer.targetY = (event.clientY / height) * 2 - 1;
  });
  root.addEventListener('pointerleave', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
  });

  if (document.fullscreenEnabled) {
    fullscreenToggle.hidden = false;
    fullscreenToggle.addEventListener('click', () => {
      const change = document.fullscreenElement
        ? document.exitFullscreen()
        : root.requestFullscreen();
      change.catch(() => {}); // Tarayıcı reddederse sahne olduğu gibi kalır.
    });
    document.addEventListener('fullscreenchange', () => {
      const label = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran';
      fullscreenToggle.setAttribute('aria-label', label);
      fullscreenToggle.title = label;
    });
  }

  addEventListener('resize', resize);
  syncClock(); // henüz oynatılmadığı için ilk saat geçişsiz uygulanır
  setInterval(syncClock, 5000);
  resize();
  // Resimdeki yerlerinden başlarlar; dar kadrajda görünen alana çekilirler.
  const viewRight = view.x + view.width;
  walked = distanceAt(Math.min(655, viewRight - 210));
  createFlock(FLOCK, { x: Math.min(1010, viewRight - 170), y: 432, speedX: 16, speedY: 0, home: true });
  updateFlocks(0);
  leavePrints(Math.max(0, walked - WALK_SPEED * PRINT_LIFE), walked, 15, 3.2, true);
  leavePrints(walked, walked + NOMAD_LEAD, NOMAD_STEP / 2, 2.2, true);
  placeCaravan();
  setPlaying(!reducedMotion.matches);
})();
