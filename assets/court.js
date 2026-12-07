// The playbook. Everything is drawn as SVG at load; there is no build step.
//
// Coordinates are in metres on our half of the court, seen from behind our end line:
//   x: 0 = left sideline, 9 = right sideline
//   y: 0 = the net, 3 = the 3 m line, 9 = our end line (negative y is their side)
// To change where somebody stands, edit the [x, y] in the scenarios below.
(function () {
  var NS = 'http://www.w3.org/2000/svg', U = 20, OX = 30, OY = 90;
  function el(parent, name, attrs, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function X(m) { return OX + m * U; }
  function Y(m) { return OY + m * U; }
  function $(id) { return document.getElementById(id); }

  // =====================================================================
  // PLAYERS
  // =====================================================================
  var IDS = ['p4', 'm', 'p2', 'l', 'p6', 'p1'];
  var WHO = {
    p4: ['4', 'Outside, front left'],
    m:  ['M', 'Middle blocker'],
    p2: ['2', 'Right side, front right'],
    l:  ['L', 'Libero, back left'],
    p6: ['6', 'Back middle'],
    p1: ['1', 'Back right']
  };
  // where everybody waits before the other side sets the ball
  var BASE = { p4: [1.6, 0.5], m: [4.5, 0.5], p2: [7.4, 0.5], l: [1.8, 5.5], p6: [4.5, 7.2], p1: [7.2, 5.5] };

  // =====================================================================
  // SCENARIOS
  // Each player: [x, y, job]. Shots: [x, y, kind] is where the ball can go,
  // kind is 'hard' (a swing), 'tip' (short and soft) or 'free'.
  // The pin scenarios are written once, for an attack on our right side
  // (their outside hitter), and mirrored for their opposite.
  // =====================================================================
  var LATE = 'Late. No half block: turn off the net and take the tips behind and inside the block.';
  var SHARP = 'Off the net to the 3 m line. The sharp cross is yours, and anything short in front of you.';
  var OPEN_LINE = 'The line is open and it is yours. On the sideline, stopped and low when the hitter swings.';

  var PIN = {
    'double-line': {
      ball: [7.9, -1], blockers: ['p2', 'm'],
      shots: [[1.1, 6.3, 'hard'], [0.9, 3.4, 'hard'], [7.2, 2.6, 'tip']],
      pos: {
        p2: [8.4, 0.45, 'Set the block. Outside hand on the ball: take the line away.'],
        m:  [7.55, 0.45, 'Close to the pin blocker. No gap between you: seal the seam.'],
        p4: [1.6, 3.2, SHARP],
        l:  [1.5, 6.0, 'Cross-court digger. The hard cross is the open shot and it is coming at you.'],
        p6: [4.2, 8.2, 'Stay long. Shade to the cross side and read the balls that come high off the block.'],
        p1: [7.6, 3.8, 'The line is blocked, so step up behind the block: tips and roll shots are yours.']
      }
    },
    'double-cross': {
      ball: [7.9, -1], blockers: ['p2', 'm'],
      shots: [[8.6, 7.0, 'hard'], [0.8, 3.0, 'hard'], [5.0, 2.5, 'tip']],
      pos: {
        p2: [7.45, 0.45, 'Set the block one step inside. Take the cross away and leave the line.'],
        m:  [6.6, 0.45, 'Close to the pin blocker and seal the seam. You are the middle of the cross block.'],
        p4: [2.6, 3.0, 'Off the net to the 3 m line, a step in. The sharp cross past the block and tips into the middle are yours.'],
        l:  [1.6, 6.2, 'The cross is blocked, so expect touches and off-speed. Stay in the cross court and keep it in front of you.'],
        p6: [5.6, 8.2, 'Stay long. Shade to the line side, behind the gap the block leaves.'],
        p1: [8.3, 6.2, OPEN_LINE]
      }
    },
    'single-line': {
      ball: [7.9, -1], blockers: ['p2'],
      shots: [[1.1, 6.3, 'hard'], [3.6, 8.4, 'hard'], [0.9, 3.4, 'hard'], [6.6, 2.3, 'tip']],
      pos: {
        p2: [8.25, 0.45, 'You are alone. Take the line and stay clean: one solid block beats a leaky one.'],
        m:  [5.9, 1.3, LATE],
        p4: [1.6, 3.2, SHARP],
        l:  [1.4, 6.0, 'The cross court is wide open. Hold your spot on the diagonal and dig.'],
        p6: [3.8, 8.0, 'Stay long and slide to the cross side. The deep diagonal next to the block is yours.'],
        p1: [7.7, 5.0, 'The line is taken, but one blocker leaks. Behind the block, deeper than with a double.']
      }
    },
    'single-cross': {
      ball: [7.9, -1], blockers: ['p2'],
      shots: [[8.6, 7.0, 'hard'], [1.0, 6.0, 'hard'], [0.9, 3.4, 'hard'], [6.2, 2.3, 'tip']],
      pos: {
        p2: [7.4, 0.45, 'You are alone. Take the cross and leave the line to your defender.'],
        m:  [5.9, 1.3, LATE],
        p4: [1.6, 3.2, SHARP],
        l:  [1.4, 5.8, 'Cross-court digger. One blocker cannot close the whole diagonal, so stay ready for the hard cross.'],
        p6: [5.4, 8.2, 'Stay long. Shade to the line side.'],
        p1: [8.3, 6.2, OPEN_LINE]
      }
    }
  };

  var PIN_OFF = 'Off the net to the 3 m line. Tips and sharp angles on your side are yours.';
  var MID = {
    single: {
      ball: [4.5, -1], blockers: ['m'],
      shots: [[1.0, 5.5, 'hard'], [8.0, 5.5, 'hard'], [2.9, 2.3, 'tip'], [6.1, 2.3, 'tip']],
      pos: {
        m:  [4.5, 0.45, 'One on one. Front the hitter and take their favourite angle.'],
        p4: [1.8, 2.8, PIN_OFF],
        p2: [7.2, 2.8, PIN_OFF],
        l:  [1.6, 5.6, 'Dig the hard angle on your side, just outside the shadow of the block.'],
        p1: [7.4, 5.6, 'Dig the hard angle on your side, just outside the shadow of the block.'],
        p6: [4.5, 8.0, 'Stay long, straight behind the block. Off the hands and deep is yours.']
      }
    },
    // written with 4 helping; mirrored when 2 helps
    with4: {
      ball: [4.5, -1], blockers: ['m', 'p4'],
      shots: [[8.3, 4.6, 'hard'], [2.6, 2.4, 'tip'], [6.3, 2.3, 'tip']],
      pos: {
        m:  [4.75, 0.45, 'Front the hitter. You set the block, your helper closes to you.'],
        p4: [3.9, 0.45, 'Close in and make it two. Hands next to the middle, no seam.'],
        p2: [7.3, 2.8, PIN_OFF],
        l:  [2.0, 4.4, 'The player in front of you is blocking, so step up. The short ball on your side is yours.'],
        p1: [7.6, 5.0, 'The open angle is on your side. Stopped and low when the hitter swings.'],
        p6: [4.5, 8.2, 'Stay long, straight behind the block. Off the hands and deep is yours.']
      }
    }
  };

  var FREE = {
    back: {
      ball: [4.6, -3.4], blockers: [], setter: 'p1', label: { p1: 'S' }, name: { p1: 'Setter, from back right' },
      shots: [[4.2, 5.2, 'free']],
      pos: {
        p1: [6.3, 0.6, 'Call it and run to the net. Be there before the ball is.'],
        p2: [7.4, 3.4, 'Cover short on the setter’s side, then get ready to hit.'],
        p4: [1.0, 3.2, 'Out to the edge of the court on the 3 m line, ready for your approach.'],
        m:  [4.5, 3.0, 'Middle of the court on the 3 m line. Short balls first, then your approach.'],
        l:  [3.0, 5.9, 'Cut in and take as much court as you can. The first ball is yours whenever you can reach it.'],
        p6: [5.0, 7.8, 'Stay long. Always. Everything deep is yours.']
      }
    },
    front: {
      ball: [4.6, -3.4], blockers: [], setter: 'p2', label: { p2: 'S' }, name: { p2: 'Setter, front right' },
      shots: [[4.2, 5.2, 'free']],
      pos: {
        p2: [6.3, 0.6, 'Call it and slide to your spot at the net.'],
        p1: [7.3, 4.2, 'Cover short behind the setter.'],
        p4: [1.0, 3.2, 'Out to the edge of the court on the 3 m line, ready for your approach.'],
        m:  [4.5, 3.0, 'Middle of the court on the 3 m line. Short balls first, then your approach.'],
        l:  [3.0, 5.9, 'Cut in and take as much court as you can. The first ball is yours whenever you can reach it.'],
        p6: [5.0, 7.8, 'Stay long. Always. Everything deep is yours.']
      }
    }
  };

  var SWAP = { p4: 'p2', p2: 'p4', l: 'p1', p1: 'l', m: 'm', p6: 'p6' };
  function mirror(sc) {
    var out = { ball: [9 - sc.ball[0], sc.ball[1]], blockers: sc.blockers.map(function (id) { return SWAP[id]; }), shots: [], pos: {} };
    sc.shots.forEach(function (s) { out.shots.push([9 - s[0], s[1], s[2]]); });
    for (var id in sc.pos) out.pos[SWAP[id]] = [9 - sc.pos[id][0], sc.pos[id][1], sc.pos[id][2]];
    return out;
  }

  function scene(s) {
    if (s.from === 'free') return FREE[s.setter];
    if (s.from === 'middle') return s.mid === 'single' ? MID.single : s.mid === 'with4' ? MID.with4 : mirror(MID.with4);
    var sc = PIN[s.n + '-' + s.take];
    return s.from === 'outside' ? sc : mirror(sc);
  }
  function say(s) {
    if (s.from === 'free') return 'Free ball. ' + (s.setter === 'back' ? 'Our setter comes from the back row.' : 'Our setter is in the front row.');
    if (s.from === 'middle') return 'Their middle attacks. ' + (s.mid === 'single' ? 'One blocker.' : 'Two blockers: ' + (s.mid === 'with4' ? '4' : '2') + ' helps the middle.');
    return 'Their ' + s.from + ' attacks. ' + (s.n === 'double' ? 'Two blockers' : 'One blocker') + ', taking the ' + s.take + '.';
  }
  function rule(s) {
    if (s.from === 'free') return '6 always stays long, the libero cuts in, and the front row drops to the 3 m line.';
    if (s.from === 'middle') return s.mid === 'single' ? 'Our default against their middle: one blocker, everybody else digs around it.' : 'The exception. Mostly we block their middle with one.';
    return s.n === 'double' ? 'Our default on the pins: two blockers.' : 'Only when the middle cannot make it to the pin.';
  }
  function key(s) {
    if (s.from === 'free') return 'free-' + s.setter;
    if (s.from === 'middle') return 'middle-' + s.mid;
    return s.from + '-' + s.n + '-' + s.take;
  }

  var OPTS = { from: ['outside', 'middle', 'opposite', 'free'], n: ['double', 'single'], take: ['line', 'cross'], mid: ['single', 'with4', 'with2'], setter: ['back', 'front'] };
  var ALL = [];
  ['outside', 'opposite'].forEach(function (f) {
    OPTS.n.forEach(function (n) { OPTS.take.forEach(function (t) { ALL.push({ from: f, n: n, take: t }); }); });
  });
  OPTS.mid.forEach(function (m) { ALL.push({ from: 'middle', mid: m }); });
  OPTS.setter.forEach(function (st) { ALL.push({ from: 'free', setter: st }); });

  // =====================================================================
  // STATE
  // =====================================================================
  var state = { from: 'outside', n: 'double', take: 'line', mid: 'single', setter: 'back' };
  var mode = 'learn', role = 'any', quiz = null, hits = 0, asked = 0, lastQ = '', picked = null, cur = null;

  (function fromHash() {
    var want = location.hash.slice(1);
    ALL.forEach(function (s) { if (key(s) === want) for (var k in s) state[k] = s[k]; });
  })();

  // =====================================================================
  // THE COURT
  // =====================================================================
  var svg = $('court');
  var defs = el(svg, 'defs');
  el(el(defs, 'clipPath', { id: 'half' }), 'rect', { x: X(0), y: Y(0), width: 9 * U, height: 9 * U });
  var grad = el(defs, 'linearGradient', { id: 'shade', gradientUnits: 'userSpaceOnUse', x1: 0, y1: Y(0), x2: 0, y2: Y(7.5) });
  el(grad, 'stop', { offset: 0, 'stop-color': '#2c3839', 'stop-opacity': 0.36 });
  el(grad, 'stop', { offset: 1, 'stop-color': '#2c3839', 'stop-opacity': 0 });
  el(el(defs, 'marker', { id: 'ah', viewBox: '0 0 8 8', refX: 6.5, refY: 4, markerWidth: 5, markerHeight: 5, orient: 'auto' }),
    'path', { d: 'M1.5 1L6.5 4L1.5 7', fill: 'none', stroke: '#fff', 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

  el(svg, 'rect', { 'class': 'zone', x: 0, y: 0, width: 240, height: 300, rx: 8 });
  el(svg, 'rect', { 'class': 'floor', x: X(0), y: 0, width: 9 * U, height: Y(9) });
  el(svg, 'path', { 'class': 'lines', d: 'M' + X(0) + ' 0V' + Y(9) + 'H' + X(9) + 'V0M' + X(0) + ' ' + Y(3) + 'H' + X(9) + 'M' + X(0) + ' ' + Y(-3) + 'H' + X(9) });
  el(svg, 'text', { 'class': 'side', x: X(0) + 5, y: 12 }, 'THEM');
  el(svg, 'text', { 'class': 'side', x: X(0) + 5, y: Y(9) - 6 }, 'US');
  var shade = el(el(svg, 'g', { 'clip-path': 'url(#half)' }), 'polygon', { 'class': 'shade' });
  var gTrail = el(svg, 'g'), gShots = el(svg, 'g');
  el(svg, 'line', { 'class': 'net', x1: X(0) - 8, y1: Y(0), x2: X(9) + 8, y2: Y(0) });
  var them = el(svg, 'g', { 'class': 'them' }); el(them, 'circle', { r: 7 });
  var ball = el(svg, 'g', { 'class': 'ball' }); el(ball, 'circle', { r: 3.4 });
  var gGuess = el(svg, 'g'), gTok = el(svg, 'g');

  function place(g, p) { g.style.transform = 'translate(' + X(p[0]) + 'px,' + Y(p[1]) + 'px)'; }

  var tok = {};
  IDS.forEach(function (id) {
    var g = el(gTok, 'g', { 'class': 'tok' + (id === 'l' ? ' lib' : ''), tabindex: 0, role: 'button' });
    el(g, 'rect', { 'class': 'hands', x: -8, y: -10.6, width: 16, height: 3.2, rx: 1.6 });
    el(g, 'circle', { 'class': 'halo', r: 11.5 });
    el(g, 'circle', { 'class': 'disc', r: 8.4 });
    el(g, 'text', { y: 0.4 }, WHO[id][0]);
    place(g, BASE[id]);
    tok[id] = g;
    function pick(e) {
      if (mode !== 'learn') return;
      e.stopPropagation();
      picked = picked === id ? null : id;
      mark();
    }
    g.addEventListener('click', pick);
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
  });

  function label(sc, id) { return (sc.label && sc.label[id]) || WHO[id][0]; }
  function name(sc, id) { return (sc.name && sc.name[id]) || WHO[id][1]; }
  function chip(sc, id) { return '<i class="chip' + (id === 'l' ? ' lib' : '') + '">' + label(sc, id) + '</i>'; }

  function mark() {
    IDS.forEach(function (id) {
      tok[id].classList.toggle('sel', picked === id);
      var li = $('job-' + id);
      if (li) li.classList.toggle('sel', picked === id);
    });
  }

  // the part of our court that sits behind the block, as seen from the ball
  function shadow(sc) {
    if (!sc.blockers.length) { shade.setAttribute('points', ''); return; }
    var xs = sc.blockers.map(function (id) { return sc.pos[id][0]; });
    var l = Math.min.apply(null, xs) - 0.42, r = Math.max.apply(null, xs) + 0.42, by = 0.1;
    var k = (11 - sc.ball[1]) / (by - sc.ball[1]);
    function far(x) { return [sc.ball[0] + (x - sc.ball[0]) * k, sc.ball[1] + (by - sc.ball[1]) * k]; }
    var pts = [[l, by], [r, by], far(r), far(l)];
    shade.setAttribute('points', pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' '));
  }

  function shots(sc) {
    gShots.textContent = '';
    sc.shots.forEach(function (s) {
      var x0 = X(sc.ball[0]), y0 = Y(sc.ball[1]), x1 = X(s[0]), y1 = Y(s[1]);
      var d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      x0 += ux * 5; y0 += uy * 5;
      var path = 'M' + x0 + ' ' + y0;
      if (s[2] === 'free') path += 'Q' + ((x0 + x1) / 2 + 26) + ' ' + ((y0 + y1) / 2) + ' ' + x1 + ' ' + y1;
      else path += 'L' + x1 + ' ' + y1;
      el(gShots, 'path', { 'class': 'shot ' + s[2], d: path, 'marker-end': 'url(#ah)' });
    });
  }

  function trails(sc) {
    gTrail.textContent = '';
    if (mode !== 'learn') return;
    IDS.forEach(function (id) {
      var a = BASE[id], b = sc.pos[id];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.9) return;
      el(gTrail, 'circle', { 'class': 'start', cx: X(a[0]), cy: Y(a[1]), r: 2.2 });
      el(gTrail, 'line', { 'class': 'trail', x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]) });
    });
  }

  // =====================================================================
  // RENDER
  // =====================================================================
  function press(k, val) {
    var group = document.querySelector('.seg[data-key="' + k + '"]');
    Array.prototype.forEach.call(group.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === val ? 'true' : 'false'); });
  }

  function render() {
    var sc = cur = scene(state), asking = mode === 'quiz' && quiz && !quiz.done;

    press('mode', mode); press('role', role);
    ['from', 'n', 'take', 'mid', 'setter'].forEach(function (k) { press(k, state[k]); });
    var kind = state.from === 'free' ? 'free' : state.from === 'middle' ? 'middle' : 'pin';
    Array.prototype.forEach.call(document.querySelectorAll('.row[data-for]'), function (r) { r.hidden = r.getAttribute('data-for') !== kind; });
    $('ctl-learn').hidden = mode !== 'learn';
    $('ctl-quiz').hidden = mode !== 'quiz';
    $('replay').hidden = mode !== 'learn';
    $('hint').textContent = asking ? 'tap the court where you would stand' : 'net at the top · we are below it';
    svg.classList.toggle('asking', !!asking);

    shadow(sc); shots(sc); trails(sc);
    gGuess.textContent = '';
    var hasHitter = state.from !== 'free';
    them.classList.toggle('gone', !hasHitter);
    place(them, [sc.ball[0], hasHitter ? sc.ball[1] - 0.75 : sc.ball[1] - 1]);
    place(ball, sc.ball);
    IDS.forEach(function (id) {
      var g = tok[id];
      g.classList.toggle('blk', sc.blockers.indexOf(id) >= 0);
      g.classList.toggle('hid', !!asking && quiz.role === id);
      g.querySelector('text').textContent = label(sc, id);
      g.setAttribute('aria-label', name(sc, id) + ': ' + sc.pos[id][2]);
      place(g, sc.pos[id]);
    });

    $('title').textContent = say(state);
    $('rule').textContent = rule(state);
    $('rule').hidden = $('jobs').hidden = mode !== 'learn';
    $('quiz').hidden = mode !== 'quiz';
    if (mode === 'learn') {
      var jobs = $('jobs');
      jobs.textContent = '';
      IDS.forEach(function (id) {
        var li = document.createElement('li');
        li.id = 'job-' + id;
        li.innerHTML = chip(sc, id) + '<div><b>' + name(sc, id) + '</b><br><span>' + sc.pos[id][2] + '</span></div>';
        li.addEventListener('click', function () { picked = picked === id ? null : id; mark(); });
        jobs.appendChild(li);
      });
      mark();
      if (history.replaceState) history.replaceState(null, '', '#' + key(state));
    } else if (quiz) {
      $('ask').innerHTML = 'Where does ' + chip(sc, quiz.role) + ' stand?';
      if (!quiz.done) { $('verdict').className = 'verdict'; $('verdict').textContent = 'Tap the court.'; }
      $('next').hidden = !quiz.done;
      $('tally').textContent = asked ? hits + ' of ' + asked + ' spot on' : '';
    }
  }

  // send everybody back to base, then let them move again
  function replay() {
    svg.classList.add('snap');
    IDS.forEach(function (id) { place(tok[id], BASE[id]); });
    svg.getBoundingClientRect();
    svg.classList.remove('snap');
    setTimeout(render, 30);
  }

  // =====================================================================
  // QUIZ
  // =====================================================================
  function nextQ() {
    var s, sc, who, free, tries = 0;
    do {
      s = ALL[Math.floor(Math.random() * ALL.length)];
      sc = scene(s);
      // blockers and the setter are at the net: too easy to ask about
      free = IDS.filter(function (id) { return sc.blockers.indexOf(id) < 0 && sc.setter !== id; });
      who = role === 'any' ? free[Math.floor(Math.random() * free.length)] : (free.indexOf(role) >= 0 ? role : null);
    } while ((!who || key(s) + who === lastQ) && ++tries < 200);
    if (!who) who = free[0];
    lastQ = key(s) + who;
    for (var k in s) state[k] = s[k];
    quiz = { role: who, done: false };
    picked = null; mark();
    render();
  }

  svg.addEventListener('click', function (e) {
    if (mode !== 'quiz' || !quiz || quiz.done) return;
    var pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    pt = pt.matrixTransform(svg.getScreenCTM().inverse());
    var gx = (pt.x - OX) / U, gy = (pt.y - OY) / U;
    if (gy < -0.5) return;
    gx = Math.max(0, Math.min(9, gx)); gy = Math.max(0, Math.min(9, gy));
    var p = cur.pos[quiz.role], d = Math.hypot(gx - p[0], gy - p[1]);
    quiz.done = true; asked++;
    var grade = d <= 1.2 ? 'good' : d <= 2.2 ? 'near' : 'far';
    if (grade === 'good') hits++;
    render();
    el(gGuess, 'line', { 'class': 'miss', x1: X(gx), y1: Y(gy), x2: X(p[0]), y2: Y(p[1]) });
    el(gGuess, 'circle', { 'class': 'guess', cx: X(gx), cy: Y(gy), r: 8.4 });
    $('verdict').className = 'verdict ' + grade;
    $('verdict').innerHTML = '<b>' + { good: 'Spot on.', near: 'Close.', far: 'Not quite.' }[grade] + '</b> ' + d.toFixed(1) + ' m away. ' + p[2];
  });

  // =====================================================================
  // CONTROLS
  // =====================================================================
  Array.prototype.forEach.call(document.querySelectorAll('.seg'), function (group) {
    var k = group.getAttribute('data-key');
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var val = b.getAttribute('data-v');
      if (k === 'mode') {
        if (val === mode) return;
        mode = val; picked = null;
        if (mode === 'quiz') { hits = asked = 0; nextQ(); } else { quiz = null; render(); }
      } else if (k === 'role') {
        role = val; nextQ();
      } else {
        state[k] = val; render();
      }
    });
  });
  $('next').addEventListener('click', nextQ);
  $('replay').addEventListener('click', replay);

  // first paint: start at base, then walk into the scenario
  svg.classList.add('snap');
  render();
  replay();
})();
