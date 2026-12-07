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
  var OPEN_LINE = 'The line is open and it is yours. Close to the sideline and deep, stopped and low when the hitter swings.';

  var PIN = {
    'double-line': {
      ball: [8.6, -1], blockers: ['p2', 'm'],
      shots: [[1.1, 6.3, 'hard'], [0.9, 3.4, 'hard'], [7.2, 2.6, 'tip']],
      pos: {
        p2: [8.65, 0.45, 'Set the block. Outside hand on the ball: take the line away.'],
        m:  [7.8, 0.45, 'Close to the pin blocker. No gap between you: seal the seam.'],
        p4: [1.6, 3.2, SHARP],
        l:  [1.5, 6.0, 'Cross-court digger. The hard cross is the open shot and it is coming at you.'],
        p6: [5.5, 8.2, 'Double line: stay long, shaded towards the line side. Read the balls that come high off the block.'],
        p1: [7.6, 3.8, 'The line is blocked, so step up behind the block: tips and roll shots are yours.']
      }
    },
    'double-cross': {
      ball: [8.6, -1], blockers: ['p2', 'm'],
      shots: [[8.7, 6.4, 'hard'], [1.5, 2.5, 'hard'], [5.9, 1.7, 'tip']],
      pos: {
        p2: [7.9, 0.45, 'Set the block one step inside. Take the cross away and leave the line.'],
        m:  [7.05, 0.45, 'Close to the pin blocker and seal the seam. You are the middle of the cross block.'],
        p4: [5.0, 2.6, 'Off the net and all the way in, close behind the block. Tips and anything soft over or inside the block are yours.'],
        l:  [0.9, 2.9, 'Stand outside the block, where you can always see the ball. The sharp cross past the block is yours.'],
        p6: [6.2, 8.2, 'Double line: stay long, shaded towards the line side, behind the gap the block leaves.'],
        p1: [8.6, 7.2, OPEN_LINE]
      }
    },
    'single-line': {
      ball: [8.6, -1], blockers: ['p2'],
      shots: [[1.1, 6.3, 'hard'], [0.9, 3.4, 'hard'], [6.8, 2.3, 'tip']],
      pos: {
        p2: [8.6, 0.45, 'You are alone. Take the line and stay clean: one solid block beats a leaky one.'],
        m:  [6.2, 1.3, LATE],
        p4: [1.6, 3.2, SHARP],
        l:  [1.4, 6.0, 'The cross court is wide open. Hold your spot on the diagonal and dig.'],
        p6: [5.2, 8.1, 'Double line: stay long, shaded towards the line side. One blocker leaks, so expect balls off the hands.'],
        p1: [7.7, 5.0, 'The line is taken, but one blocker leaks. Behind the block, deeper than with a double.']
      }
    },
    'single-cross': {
      ball: [8.6, -1], blockers: ['p2'],
      shots: [[8.7, 6.4, 'hard'], [1.0, 6.0, 'hard'], [0.9, 3.4, 'hard'], [6.2, 2.3, 'tip']],
      pos: {
        p2: [7.9, 0.45, 'You are alone. Take the cross and leave the line to your defender.'],
        m:  [6.2, 1.3, LATE],
        p4: [1.6, 3.2, SHARP],
        l:  [1.4, 5.8, 'Cross-court digger. One blocker cannot close the whole diagonal, so stay ready for the hard cross.'],
        p6: [6.0, 8.2, 'Double line: stay long, shaded towards the line side.'],
        p1: [8.6, 7.2, OPEN_LINE]
      }
    }
  };

  // the call for 6 on a pin attack: "double line" leaves 6 as written above,
  // "double cross" sends 6 deep into the cross-court corner. Nobody else moves.
  var SIX_CROSS = [1.8, 8.0, 'Double cross: go deep into the cross-court corner, on the same side as the cross-court digger and behind the block. The deep cross is yours.'];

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
    // the helper is always the outside (4)
    double: {
      ball: [4.5, -1], blockers: ['m', 'p4'],
      shots: [[8.3, 4.6, 'hard'], [2.6, 2.4, 'tip'], [6.3, 2.3, 'tip']],
      pos: {
        m:  [4.75, 0.45, 'Front the hitter. You set the block, your helper closes to you.'],
        p4: [3.9, 0.45, 'Close in and make it two. Hands next to the middle, no seam.'],
        p2: [7.3, 2.8, PIN_OFF],
        l:  [2.3, 3.6, 'The player in front of you is blocking, so come well forward. Tips on your side and behind the block are yours.'],
        p1: [7.6, 5.0, 'The open angle is on your side. Stopped and low when the hitter swings.'],
        p6: [4.5, 8.2, 'Stay long, straight behind the block. Off the hands and deep is yours.']
      }
    }
  };

  // their back row hitting from 6: same idea as their middle, but the ball comes from further back
  var PIPE_OFF = 'Off the net to the 3 m line. The short balls on your side are yours.';
  var PIPE_DIG = 'Dig the hard angle on your side, outside the shadow of the block. A step deeper than against a front-row hit.';
  var PIPE = {
    single: {
      ball: [4.5, -2.4], blockers: ['m'],
      shots: [[1.2, 6.6, 'hard'], [7.8, 6.6, 'hard'], [2.9, 2.4, 'tip'], [6.1, 2.4, 'tip']],
      pos: {
        m:  [4.5, 0.45, 'You block alone. Be patient: the hitter takes off behind their 3 m line, so jump later than you want to.'],
        p4: [2.0, 2.8, PIPE_OFF],
        p2: [7.0, 2.8, PIPE_OFF],
        l:  [1.5, 6.2, PIPE_DIG],
        p1: [7.5, 6.2, PIPE_DIG],
        p6: [4.5, 8.3, 'Stay long, straight behind the block. Off the hands and deep is yours.']
      }
    },
    double: {
      ball: [4.5, -2.4], blockers: ['m', 'p4'],
      shots: [[8.2, 5.8, 'hard'], [2.6, 2.6, 'tip'], [6.3, 2.4, 'tip']],
      pos: {
        m:  [4.75, 0.45, 'Front the hitter and be patient. You set the block, your helper closes to you.'],
        p4: [3.9, 0.45, 'Close in and make it two. Hands next to the middle, no seam.'],
        p2: [7.0, 2.8, 'Off the net to the 3 m line. You are the only one short: tips on your side and behind the block.'],
        l:  [2.2, 4.2, 'The player in front of you is blocking, so come forward. Tips on your side and behind the block are yours.'],
        p1: [7.6, 6.0, 'The open angle is on your side. Stopped and low when the hitter swings.'],
        p6: [4.5, 8.3, 'Stay long, straight behind the block. Off the hands and deep is yours.']
      }
    }
  };

  // zones: who owns which part of the court, as a list of corners [x, y] per player.
  // They are drawn blurred and may overlap; the last one listed is painted on top.
  var FREE_4 = 'Out to the edge of the court on the 3 m line. Balls down your sideline are yours, then your approach.';
  var FREE_M = 'Middle of the court on the 3 m line. Short balls first, then your approach.';
  var FREE_L = 'Cut in and take as much court as you can: short balls too, and on a high ball even across to the other side. The first ball is yours whenever you can reach it.';
  var FREE_6 = 'Call “free” loud and early: the back row always makes the call. Stay long. Always. Everything deep is yours, and so is the ball that drops just in front of you or to your right.';
  var FREE = {
    back: {
      ball: [4.6, -3.4], hitter: false, blockers: [], setter: 'p1', label: { p1: 'S' }, name: { p1: 'Setter, from back right' },
      shots: [[4.2, 5.2, 'free']],
      zones: {
        p6: [[0, 6.8], [3.6, 6.8], [4.2, 5.6], [6.8, 5.2], [7.6, 6.6], [9, 7], [9, 9], [0, 9]],
        p4: [[0, 0], [2.3, 0], [2.3, 3.4], [1.7, 6.6], [0, 6.6]],
        m:  [[2.5, 0], [5.9, 0], [5.9, 3.3], [2.5, 3.3]],
        p2: [[6.1, 0], [9, 0], [9, 6.8], [7.7, 6.8], [7.3, 5], [6.1, 4.6]],
        l:  [[2.2, 3.2], [5.6, 3.0], [7.2, 4.4], [6.6, 5.4], [4.4, 5.8], [3.8, 7.0], [2.4, 7.2], [1.6, 5.4]]
      },
      pos: {
        p1: [6.3, 0.6, 'Run to the net as soon as you hear the call. Be there before the ball is.'],
        p2: [7.4, 3.4, 'Cover short on the setter’s side, and the strip along your sideline behind you. Then get ready to hit.'],
        p4: [1.0, 3.2, FREE_4],
        m:  [4.5, 3.0, FREE_M],
        l:  [3.4, 5.4, FREE_L],
        p6: [5.0, 7.8, FREE_6]
      }
    },
    front: {
      ball: [4.6, -3.4], hitter: false, blockers: [], setter: 'p2', label: { p2: 'S' }, name: { p2: 'Setter, front right' },
      shots: [[4.2, 5.2, 'free']],
      zones: {
        p6: [[0, 6.8], [3.6, 6.8], [4.2, 5.8], [6.8, 5.6], [7.6, 7.0], [9, 7.4], [9, 9], [0, 9]],
        p4: [[0, 0], [2.3, 0], [2.3, 3.4], [1.7, 6.6], [0, 6.6]],
        m:  [[2.5, 0], [5.9, 0], [5.9, 3.3], [2.5, 3.3]],
        p1: [[6.1, 0], [9, 0], [9, 7.2], [7.7, 7.2], [7.3, 5.8], [6.1, 5.4]],
        l:  [[2.2, 3.2], [5.6, 3.0], [6.4, 4.4], [6.2, 5.6], [4.4, 6.0], [3.8, 7.0], [2.4, 7.2], [1.6, 5.4]]
      },
      pos: {
        p2: [6.3, 0.6, 'Slide to your spot at the net as soon as you hear the call.'],
        p1: [7.3, 4.2, 'Cover short behind the setter, and the strip along your sideline behind you.'],
        p4: [1.0, 3.2, FREE_4],
        m:  [4.5, 3.0, FREE_M],
        l:  [3.4, 5.4, FREE_L],
        p6: [5.0, 7.8, FREE_6]
      }
    }
  };

  // =====================================================================
  // SPECIAL CASES
  // =====================================================================
  var DOWN_OFF = 'No block. Off the net to the 3 m line: short balls on your side first, then your approach.';
  var DOWN_DIG = 'Normal defence, a step deeper. Nobody is blocking, so the ball comes flat and deep.';
  var DOWN = {
    ball: [6.6, -3.2], blockers: [],
    shots: [[3.4, 6.4, 'hard'], [5.6, 3.4, 'tip']],
    pos: {
      p4: [1.5, 2.8, DOWN_OFF],
      m:  [4.5, 2.4, 'No block: come off the net as soon as the back row calls it. Anything short in the middle is yours.'],
      p2: [7.5, 2.8, DOWN_OFF],
      l:  [1.8, 6.0, DOWN_DIG],
      p1: [7.2, 6.0, DOWN_DIG],
      p6: [4.5, 7.8, 'Call “down” loud and early: the back row always makes the call. Stay long and read the hitter’s arm.']
    }
  };

  // their set drifts outside the antenna: the ball has to come back inside it, so there is no line shot.
  // Written for their outside (our right) and mirrored for their opposite, so no "left/right" or numbers in the jobs.
  var WIDE = {
    ball: [9.45, -0.8], blockers: ['p2', 'm'],
    shots: [[2.3, 2.6, 'hard'], [7.3, 1.9, 'tip']],
    pos: {
      p2: [8.7, 0.45, 'Block right next to the antenna. The ball has to come back inside it, so there is no line: take the cross.'],
      m:  [7.85, 0.45, 'Close to the pin blocker next to the antenna and seal the seam.'],
      p1: [7.1, 3.0, 'There is no line to defend, so close in behind the block. Tips and roll shots are yours.'],
      p4: [1.8, 3.0, 'Off the net to the 3 m line and hold it: the cross is yours. The tips are not yours this time.'],
      l:  [1.5, 6.6, 'Cross-court digger. Every hard ball has to come across the court: hold the deep cross.'],
      p6: [4.6, 8.2, 'Stay long, behind the block. Nothing can go down the line, so shade towards the middle.']
    }
  };

  // their setter attacks the second ball; the ball is at their setter
  var DUMP_M = 'Stay with their middle. The dump is not yours, unless it drops right behind you.';
  var DUMP_L = 'Step in as soon as their setter is front row and the pass is tight. The short ball on your side is yours.';
  var DUMP_1 = 'Step in. The middle of the court is the favourite dump, and it is yours.';
  var DUMP_6 = 'Stay long. The deep push to the corners is yours.';
  var DUMP = {
    block: {
      ball: [2.8, -0.5], blockers: ['p4'],
      shots: [[4.7, 3.0, 'tip'], [7.8, 7.0, 'tip']],
      pos: {
        p4: [2.8, 0.45, 'While their setter is front row, they are your hitter first. Go up with them when they jump to attack the second ball.'],
        m:  [4.5, 0.5, DUMP_M],
        p2: [7.4, 0.6, 'Stay at base, ready for your pin.'],
        l:  [2.4, 4.2, DUMP_L],
        p1: [6.4, 4.6, DUMP_1],
        p6: [4.8, 7.4, DUMP_6]
      }
    },
    none: {
      ball: [2.8, -0.5], blockers: [],
      shots: [[4.5, 2.8, 'tip'], [1.5, 2.2, 'tip'], [7.8, 7.0, 'tip']],
      pos: {
        p4: [1.6, 0.5, 'You are at base when it comes. Turn and go: short on your side of the net is yours.'],
        m:  [4.5, 0.5, DUMP_M],
        p2: [7.4, 0.5, 'Stay at base, ready for your pin.'],
        l:  [2.2, 3.9, DUMP_L],
        p1: [6.2, 4.4, DUMP_1],
        p6: [4.8, 7.4, DUMP_6]
      }
    }
  };

  // our setter digs the first ball: who sets the second one
  var SETDIG = {
    ball: [5.1, 3.0], hitter: false, blockers: [], setter: 'p1', label: { p1: 'S' }, name: { p1: 'Setter, back right' },
    shots: [[5.3, 3.5, 'free', 7.1, 5.3]],
    zones: {
      l: [[0.8, 2.0], [3.3, 1.9], [3.6, 2.8], [5.4, 2.8], [5.7, 1.9], [8.2, 2.0], [8.2, 7.4], [0.8, 7.4]],
      m: [[0.6, 0], [8.4, 0], [8.4, 1.1], [5.6, 1.1], [5.3, 2.3], [3.7, 2.3], [3.4, 1.1], [0.6, 1.1]]
    },
    pos: {
      p1: [7.3, 5.6, 'You dug it, so somebody else sets. Shout “help” as you play the ball, and dig it high to the middle of the court.'],
      l:  [4.6, 4.0, 'The second ball is yours. Call it loud and set it high to a pin. Inside the 3 m line, set with your forearms.'],
      m:  [4.5, 1.3, 'Only if the dig is tight to the net or lands right on you: then call it and set it. Otherwise clear the way and get ready to hit.'],
      p4: [0.9, 3.4, 'Off the net and wide, ready for a high ball. Most of these sets come to you.'],
      p2: [8.1, 3.2, 'Off the net and wide, ready for a high ball.'],
      p6: [4.2, 6.6, 'Leave the ball to the libero. Call for the back-row set, then cover the hitter.']
    }
  };

  // =====================================================================
  // OUR ATTACK: covering the hitter. Setter comes from the back row (1).
  // Shots here start at the net: [x, y, kind, fromX, fromY].
  // =====================================================================
  var COVER = {
    '4': {
      ball: [1.5, 0.3], hitter: false, trail: false, blockers: [], setter: 'p1', skip: ['p4'], label: { p1: 'S' }, name: { p1: 'Setter, from back right' },
      shots: [[2.2, 2.1, 'tip', 1.6, 0.1], [3.5, 4.9, 'hard', 1.6, 0.1]],
      pos: {
        p4: [1.3, 1.1, 'You hit. If the ball comes back off the block, land ready: the next one may be yours.'],
        l:  [1.0, 3.1, 'Close cover, behind the hitter towards the sideline. Low, arms out, eyes on the block and not on the hitter.'],
        p1: [2.7, 2.9, 'Follow your set. Close cover on the inside of the hitter.'],
        m:  [3.3, 1.5, 'Land from your approach and turn to the hitter. Close cover near the net.'],
        p6: [3.6, 6.0, 'Far cover. Anything that flies deep off the block is yours.'],
        p2: [6.2, 3.0, 'Come off the net to the 3 m line and face the hitter. Balls that fly across the court off the block are yours.']
      }
    },
    '2': {
      ball: [7.5, 0.3], hitter: false, trail: false, blockers: [], setter: 'p1', skip: ['p2'], label: { p1: 'S' }, name: { p1: 'Setter, from back right' },
      shots: [[6.8, 2.1, 'tip', 7.4, 0.1], [5.5, 4.9, 'hard', 7.4, 0.1]],
      pos: {
        p2: [7.7, 1.1, 'You hit. If the ball comes back off the block, land ready: the next one may be yours.'],
        p6: [8.0, 3.1, 'Close cover: come forward, behind the hitter towards the sideline. Low, arms out, eyes on the block.'],
        p1: [6.4, 2.6, 'Follow your set. You are already next to the hitter: close cover on the inside.'],
        m:  [5.4, 1.5, 'Land from your approach and turn to the hitter. Close cover near the net.'],
        l:  [5.2, 6.0, 'Far cover. Anything that flies deep off the block is yours.'],
        p4: [2.8, 3.0, 'Come off the net to the 3 m line and face the hitter. Balls that fly across the court off the block are yours.']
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

  // a scenario is picked by chapter: defence (from), special cases (sp) or our attack (cov)
  function what(s) { return s.chap === 'special' ? s.sp : s.chap === 'cover' ? 'cover' : s.from; }
  function kind(s) {
    var w = what(s);
    if (w === 'outside' || w === 'opposite' || w === 'back1' || w === 'slide') return 'pin';
    if (w === 'middle' || w === 'back6') return 'middle';
    return w;
  }

  function scene(s) {
    var w = what(s);
    if (w === 'free') return FREE[s.setter];
    if (w === 'middle') return MID[s.mid];
    if (w === 'back6') return PIPE[s.mid];
    if (w === 'down') return DOWN;
    if (w === 'wide') return s.wide === 'outside' ? WIDE : mirror(WIDE);
    if (w === 'dump') return DUMP[s.dump];
    if (w === 'setdig') return SETDIG;
    if (w === 'cover') return COVER[s.cov];
    var sc = PIN[s.n + '-' + s.take];
    if (s.six === 'cross') {
      var pos = {};
      for (var id in sc.pos) pos[id] = id === 'p6' ? SIX_CROSS : sc.pos[id];
      sc = { ball: sc.ball, blockers: sc.blockers, shots: sc.shots, pos: pos };
    }
    if (w === 'outside') return sc;
    // their opposite, their back row from 1 and their middle on a slide all hit on our other side
    sc = mirror(sc);
    if (w === 'back1') sc.ball = [0.8, -2.4];
    return sc;
  }
  function say(s) {
    var w = what(s);
    if (w === 'free') return 'Free ball. ' + (s.setter === 'back' ? 'Our setter comes from the back row.' : 'Our setter is in the front row.');
    if (w === 'down') return 'Down ball. Nobody blocks.';
    if (w === 'wide') return 'Their ' + s.wide + ' hits from beyond the antenna.';
    if (w === 'dump') return 'Their setter attacks the second ball. ' + (s.dump === 'block' ? 'Our 4 goes up with them.' : 'Nobody blocks.');
    if (w === 'setdig') return 'Our setter digs the first ball. Who sets?';
    if (w === 'cover') return 'We attack from ' + s.cov + '. Cover the hitter.';
    if (kind(s) === 'middle') return (w === 'middle' ? 'Their middle attacks. ' : 'Their back row attacks from 6. ') + (s.mid === 'single' ? 'One blocker.' : 'Two blockers: our outside helps the middle.');
    var who = w === 'back1' ? 'Their back row attacks from 1. ' : w === 'slide' ? 'Their middle hits a slide. ' : 'Their ' + w + ' attacks. ';
    return who + (s.n === 'double' ? 'Two blockers' : 'One blocker') + ', taking the ' + s.take + '. 6 plays double ' + s.six + '.';
  }
  function rule(s) {
    var w = what(s);
    if (w === 'free') return 'The back row calls “free”. 6 always stays long, the libero cuts in, and the front row drops to the 3 m line. The colours show roughly whose ball it is; where they fade into each other, call it.';
    if (w === 'down') return 'Their hitter swings from the floor or from far off the net, so we do not jump. The back row calls “down”. More than a free ball, less than an attack.';
    if (w === 'wide') return 'The ball has to cross back inside the antenna, so the line shot is gone. We always block next to the antenna, the line defender closes in for the tips, and the front-row player on the far side holds the 3 m line.';
    if (w === 'dump') return 'Only when their setter is front row: know it before every rally.' + (s.dump === 'none' ? ' This is what we do when it catches us at base.' : '');
    if (w === 'setdig') return 'The libero sets, unless the ball is tight to the net or right on the middle. Always call it! The colours show whose ball it is.';
    if (w === 'cover') return s.cov === '4' ? 'Three close, two far. From 4 the libero covers close and 6 covers far.' : 'Three close, two far. From 2 it flips: 6 covers close and the libero covers far.';
    if (w === 'middle') return s.mid === 'single' ? 'Our default against their middle: one blocker, everybody else digs around it.' : 'The exception. Mostly we block their middle with one. When we go with two, it is always the outside who helps.';
    if (w === 'back6') return s.mid === 'single' ? 'The middle blocks alone. 4 and 2 come off the net and cover the short balls.' : 'The outside closes in to help the middle, so 2 is the only one left short.';
    var call = s.six === 'line' ? ' Double line is our usual call for 6.' : ' Double cross: only 6 moves, everybody else stays where they are.';
    if (w === 'slide') return (s.n === 'double' ? 'Their middle runs behind their setter and hits at the pin. Our outside blocks and the middle closes if they can: it plays like a pin attack.' : 'The middle could not close, so the outside blocks alone and the middle covers the tips.') + call;
    var r = (s.n === 'double' ? 'Our default on the pins: two blockers.' : 'Only when the middle cannot make it to the pin.') + call;
    return w === 'back1' ? r + ' Same defence as against their opposite in the front row.' : r;
  }
  function key(s) {
    var w = what(s), k = kind(s);
    if (w === 'free') return 'free-' + s.setter;
    if (w === 'down') return 'down-ball';
    if (w === 'wide') return 'wide-' + s.wide;
    if (w === 'dump') return 'dump-' + s.dump;
    if (w === 'setdig') return 'setter-digs';
    if (w === 'cover') return 'cover-' + s.cov;
    if (k === 'middle') return w + '-' + s.mid;
    return w + '-' + s.n + '-' + s.take + (s.six === 'cross' ? '-6cross' : '');
  }

  var OPTS = {
    from: ['outside', 'middle', 'opposite', 'back1', 'back6', 'free'], sp: ['down', 'dump', 'slide', 'setdig', 'wide'], cov: ['4', '2'],
    n: ['double', 'single'], take: ['line', 'cross'], six: ['line', 'cross'], mid: ['single', 'double'], setter: ['back', 'front'], dump: ['block', 'none'], wide: ['outside', 'opposite']
  };
  var ALL = [];
  function add(base) {
    var k = kind(base), sub = k === 'middle' ? 'mid' : k === 'free' ? 'setter' : k === 'dump' ? 'dump' : k === 'wide' ? 'wide' : null;
    function push(extra) { var s = {}, i; for (i in base) s[i] = base[i]; for (i in extra) s[i] = extra[i]; ALL.push(s); }
    if (k === 'pin') OPTS.n.forEach(function (n) { OPTS.take.forEach(function (t) { OPTS.six.forEach(function (x) { push({ n: n, take: t, six: x }); }); }); });
    else if (sub) OPTS[sub].forEach(function (v) { var e = {}; e[sub] = v; push(e); });
    else push({});
  }
  OPTS.from.forEach(function (f) { add({ chap: 'defence', from: f }); });
  OPTS.sp.forEach(function (v) { add({ chap: 'special', sp: v }); });
  OPTS.cov.forEach(function (v) { add({ chap: 'cover', cov: v }); });

  // =====================================================================
  // STATE
  // =====================================================================
  var state = { chap: 'defence', from: 'outside', sp: 'down', cov: '4', n: 'double', take: 'line', six: 'line', mid: 'single', setter: 'back', dump: 'block', wide: 'outside' };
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
  [['soft', 5], ['softer', 9]].forEach(function (f) {
    el(el(defs, 'filter', { id: f[0], filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: 240, height: 300 }), 'feGaussianBlur', { stdDeviation: f[1] });
  });
  el(el(defs, 'marker', { id: 'ah', viewBox: '0 0 8 8', refX: 6.5, refY: 4, markerWidth: 5, markerHeight: 5, orient: 'auto' }),
    'path', { d: 'M1.5 1L6.5 4L1.5 7', fill: 'none', stroke: '#fff', 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

  el(svg, 'rect', { 'class': 'zone', x: 0, y: 0, width: 240, height: 300, rx: 8 });
  el(svg, 'rect', { 'class': 'floor', x: X(0), y: 0, width: 9 * U, height: Y(9) });
  el(svg, 'path', { 'class': 'lines', d: 'M' + X(0) + ' 0V' + Y(9) + 'H' + X(9) + 'V0M' + X(0) + ' ' + Y(3) + 'H' + X(9) + 'M' + X(0) + ' ' + Y(-3) + 'H' + X(9) });
  el(svg, 'text', { 'class': 'side', x: X(0) + 5, y: 12 }, 'THEM');
  el(svg, 'text', { 'class': 'side', x: X(0) + 5, y: Y(9) - 6 }, 'US');
  var shade = el(el(svg, 'g', { 'clip-path': 'url(#half)' }), 'polygon', { 'class': 'shade' });
  var gZones = el(svg, 'g', { 'clip-path': 'url(#half)' }), gTrail = el(svg, 'g'), gShots = el(svg, 'g');
  el(svg, 'line', { 'class': 'net', x1: X(0) - 8, y1: Y(0), x2: X(9) + 8, y2: Y(0) });
  // their five hitters, as faint spots you can tap: [their position, x, y, scenario]
  var gSpots = el(svg, 'g', { 'class': 'spots' });
  [['4', 8.6, -1.75, 'outside'], ['3', 4.5, -1.75, 'middle'], ['2', 0.4, -1.75, 'opposite'], ['1', 0.8, -3.15, 'back1'], ['6', 4.5, -3.15, 'back6']].forEach(function (t) {
    var g = el(gSpots, 'g', { 'class': 'spot', 'data-v': t[3], transform: 'translate(' + X(t[1]) + ' ' + Y(t[2]) + ')' });
    el(g, 'circle', { 'class': 'hit', r: 12 });
    el(g, 'circle', { 'class': 'ring', r: 6.5 });
    el(g, 'text', { y: 0.3 }, t[0]);
    g.addEventListener('click', function () {
      if (mode !== 'learn') return;
      state.chap = 'defence'; state.from = t[3]; picked = null;
      render();
    });
  });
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
    var any = false;
    Array.prototype.forEach.call(gZones.children, function (z) {
      var on = z.getAttribute('data-id') === picked;
      z.classList.toggle('sel', on);
      any = any || on;
    });
    gZones.classList.toggle('picking', any);
  }

  // areas of responsibility: soft edges, because they overlap in real life
  function zones(sc, show) {
    gZones.textContent = '';
    if (!sc.zones || !show) return;
    for (var id in sc.zones) {
      el(gZones, 'polygon', { 'class': 'zn zn-' + id, 'data-id': id, filter: 'url(#' + (id === 'l' ? 'softer' : 'soft') + ')', points: sc.zones[id].map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') });
    }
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
      var own = s.length > 3, x0 = X(own ? s[3] : sc.ball[0]), y0 = Y(own ? s[4] : sc.ball[1]), x1 = X(s[0]), y1 = Y(s[1]);
      var d = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      if (!own) { x0 += ux * 5; y0 += uy * 5; }
      var path = 'M' + x0 + ' ' + y0;
      if (s[2] === 'free' && !own) path += 'Q' + ((x0 + x1) / 2 + 26) + ' ' + ((y0 + y1) / 2) + ' ' + x1 + ' ' + y1;
      else path += 'L' + x1 + ' ' + y1;
      el(gShots, 'path', { 'class': 'shot ' + s[2], d: path, 'marker-end': 'url(#ah)' });
    });
  }

  function trails(sc) {
    gTrail.textContent = '';
    if (mode !== 'learn' || sc.trail === false) return;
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
    if (!group) return;
    Array.prototype.forEach.call(group.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === val ? 'true' : 'false'); });
  }

  function render() {
    var sc = cur = scene(state), asking = mode === 'quiz' && quiz && !quiz.done;

    press('mode', mode); press('role', role);
    for (var sk in state) press(sk, state[sk]);
    var kd = kind(state);
    var shown = 0;
    Array.prototype.forEach.call(document.querySelectorAll('#opts .opt'), function (r) {
      r.hidden = r.getAttribute('data-for') !== kd;
      if (!r.hidden) shown++;
    });
    $('opts').hidden = mode !== 'learn' || !shown;
    $('what').value = state.chap + '.' + (state.chap === 'special' ? state.sp : state.chap === 'cover' ? state.cov : state.from);
    $('pick').hidden = mode !== 'learn';
    $('ctl-quiz').hidden = mode !== 'quiz';
    $('replay').hidden = mode !== 'learn';
    $('hint').textContent = asking ? 'tap the court where you would stand' : 'solid: hard hit · dotted: soft';
    svg.classList.toggle('asking', !!asking);

    shadow(sc); shots(sc); trails(sc); zones(sc, !asking);
    gSpots.style.display = mode === 'learn' ? '' : 'none';
    Array.prototype.forEach.call(gSpots.children, function (g) {
      g.classList.toggle('on', state.chap === 'defence' && g.getAttribute('data-v') === state.from);
    });
    gGuess.textContent = '';
    var hasHitter = sc.hitter !== false;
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
      mark();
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
  var TEASE = {
    good: ['Congrats, you have no life.', 'Have you tried going outside?', 'Somebody has been studying instead of sleeping.', 'Coach’s pet.', 'Lovely. Now do it with a ball coming at your face.', 'Congrats, you have no life. Still.'],
    near: ['Close enough to watch it land next to you.', 'You would have got a hand on it. And then apologised.', 'Nearly useful.', 'Right idea, wrong postcode.'],
    far: ['Bold. Wrong, but bold.', 'Is that a new system you are inventing?', 'Somewhere, a libero is crying.', 'That is where the bench is.', 'Were you even at training?']
  };
  var lastTease = '';
  function tease(grade) {
    // the first spot-on answer always gets the house line
    if (grade === 'good' && hits === 1) return (lastTease = TEASE.good[0]);
    var t;
    do { t = TEASE[grade][Math.floor(Math.random() * TEASE[grade].length)]; } while (t === lastTease);
    return (lastTease = t);
  }
  function nextQ() {
    var s, sc, who, free, tries = 0;
    do {
      s = ALL[Math.floor(Math.random() * ALL.length)];
      sc = scene(s);
      // blockers, the setter and our own hitter: too easy to ask about
      free = IDS.filter(function (id) { return sc.blockers.indexOf(id) < 0 && sc.setter !== id && !(sc.skip && sc.skip.indexOf(id) >= 0); });
      who = role === 'any' ? free[Math.floor(Math.random() * free.length)] : (free.indexOf(role) >= 0 ? role : null);
    } while ((!who || key(s) + who === lastQ || (s.six === 'cross' && who !== 'p6')) && ++tries < 200);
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
    $('verdict').innerHTML = '<b>' + { good: 'Spot on.', near: 'Close.', far: 'Not quite.' }[grade] + ' ' + tease(grade) + '</b><br>' + d.toFixed(1) + ' m away. ' + p[2];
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
  // the situation picker: option values are "chapter.value"
  $('what').addEventListener('change', function () {
    var v = this.value.split('.');
    state.chap = v[0];
    state[v[0] === 'special' ? 'sp' : v[0] === 'cover' ? 'cov' : 'from'] = v[1];
    picked = null;
    render();
  });
  $('next').addEventListener('click', nextQ);
  $('replay').addEventListener('click', replay);

  // first paint: start at base, then walk into the scenario
  svg.classList.add('snap');
  render();
  replay();
})();
