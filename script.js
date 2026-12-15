/* ==========================================================================
   Zheng Zhang - Scroll-Driven 2.5D Cinema Parallax Engine
   Pure reversible function of scroll progress p in [0, 1].
   Supports ?p=<0..1>, ?screenshot=1, and ?reducedMotion=1 QA hooks.
   ========================================================================== */

(function () {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const IS_SCREENSHOT = params.get('screenshot') === '1';
  const PARAM_P = params.has('p') ? clamp(parseFloat(params.get('p')), 0, 1) : null;
  const REDUCED_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const COARSE_MQ = window.matchMedia('(pointer: coarse)');
  let isReducedMotion = params.get('reducedMotion') === '1' || REDUCED_MQ.matches;

  // Scroll timeline boundaries (6 acts + 5 transitions, matched to QA chapters & seams)
  const TIMELINE = {
    s1End: 0.13,
    t1Start: 0.13, t1End: 0.18,
    s2Start: 0.18, s2End: 0.30,
    t2Start: 0.30, t2End: 0.35,
    s3Start: 0.35, s3End: 0.47,
    t3Start: 0.47, t3End: 0.52,
    s4Start: 0.52, s4End: 0.64,
    t4Start: 0.64, t4End: 0.69,
    s5Start: 0.69, s5End: 0.81,
    t5Start: 0.81, t5End: 0.86,
    s6Start: 0.86, s6End: 1.00,
  };

  // Calibrated alpha bounds (% of 16:9 canvas) from inspect-alpha reports
  const LAYER_BOUNDS = {
    s1Mid:     { anchors: ['bottom'], visL: 17.89, visR: 82.08, visT: 46.06, visB: 99.95 },
    s1Near:    { anchors: ['left', 'right', 'top', 'bottom'], visL: 0.00, visR: 99.97, visT: 0.00, visB: 99.95 },
    t1Left:    { anchors: ['left', 'top', 'bottom'], visL: 0.00, visR: 49.97, solL: 0.00, solR: 49.97 },
    t1Right:   { anchors: ['right', 'top', 'bottom'], visL: 50.00, visR: 99.97, solL: 50.00, solR: 99.97 },
    s2Mid:     { anchors: ['bottom', 'right'], visL: 57.55, visR: 99.97, visT: 76.71, visB: 99.95 },
    s2Near:    { anchors: ['right', 'top', 'bottom'], visL: 64.11, visR: 99.97, visT: 0.00, visB: 99.95 },
    t2Col:     { anchors: ['top', 'bottom'], visL: 33.80, visR: 66.17, solL: 34.48, solR: 65.49 },
    s3Mid:     { anchors: ['bottom', 'left'], visL: 0.00, visR: 54.69, visT: 70.05, visB: 99.95 },
    s3Near:    { anchors: ['left', 'top', 'bottom'], visL: 0.00, visR: 26.90, visT: 0.00, visB: 99.95 },
    t3Beam:    { anchors: ['left', 'right'], visT: 32.87, visB: 67.55, solT: 35.37, solB: 65.09 },
    s4Mid:     { anchors: ['bottom', 'right'], visL: 57.42, visR: 99.97, visT: 66.99, visB: 99.95 },
    s4Near:    { anchors: ['right', 'top', 'bottom'], visL: 83.26, visR: 99.97, visT: 0.00, visB: 99.95 },
    t4Pier:    { anchors: ['top', 'bottom'], visL: 35.03, visR: 64.82, solL: 35.21, solR: 64.74 },
    // Calibrated bounds for Scene 5 & Transition 5 from fan-art inspect-alpha (#38)
    s5FanMid:  { anchors: ['bottom', 'left'], visL: 0.00, visR: 30.26, visT: 73.01, visB: 99.95 },
    s5FanNear: { anchors: ['left', 'top', 'bottom'], visL: 0.00, visR: 7.73, visT: 0.00, visB: 99.95 },
    t5Lintel:  { anchors: ['left', 'right'], visT: 33.29, visB: 66.67, solT: 33.52, solB: 66.44 },
    s6Mid:     { anchors: ['bottom', 'left', 'right'], visL: 0.00, visR: 99.97, visT: 78.61, visB: 99.95 },
    s6Near:    { anchors: ['left', 'right', 'top', 'bottom'], visL: 0.00, visR: 99.97, visT: 0.00, visB: 100.00 },
  };

  // DOM References
  const dom = {
    loader: document.getElementById('stage-loader'),
    header: document.getElementById('site-header'),
    brandHome: document.getElementById('brand-home'),
    scrollTrack: document.getElementById('scroll-track'),

    scene1: document.getElementById('scene-1'),
    s1Scene: document.getElementById('s1-scene'),
    s1Mid: document.getElementById('s1-mid'),
    s1Near: document.getElementById('s1-near'),
    coverTitleLayer: document.getElementById('cover-title-layer'),
    coverSubtitleLayer: document.getElementById('cover-subtitle-layer'),

    scene2: document.getElementById('scene-2'),
    s2Scene: document.getElementById('s2-scene'),
    s2Mid: document.getElementById('s2-mid'),
    s2Near: document.getElementById('s2-near'),

    wipeT1: document.getElementById('wipe-t1'),
    t1Left: document.getElementById('t1-left'),
    t1Right: document.getElementById('t1-right'),

    scene3: document.getElementById('scene-3'),
    s3Scene: document.getElementById('s3-scene'),
    s3Mid: document.getElementById('s3-mid'),
    s3Near: document.getElementById('s3-near'),

    wipeT2: document.getElementById('wipe-t2'),
    t2Col: document.getElementById('t2-column'),

    scene4: document.getElementById('scene-4'),
    s4Scene: document.getElementById('s4-scene'),
    s4Mid: document.getElementById('s4-mid'),
    s4Near: document.getElementById('s4-near'),

    wipeT3: document.getElementById('wipe-t3'),
    t3Beam: document.getElementById('t3-beam'),

    scene5: document.getElementById('scene-5'),
    s5FanScene: document.getElementById('s5-fan-scene'),
    s5FanMid: document.getElementById('s5-fan-mid'),
    s5FanNear: document.getElementById('s5-fan-near'),

    wipeT4: document.getElementById('wipe-t4'),
    t4Pier: document.getElementById('t4-pier'),

    scene6: document.getElementById('scene-6'),
    s6Scene: document.getElementById('s6-scene'),
    s6Mid: document.getElementById('s6-mid'),
    s6Near: document.getElementById('s6-near'),

    wipeT5: document.getElementById('wipe-t5'),
    t5Lintel: document.getElementById('t5-lintel'),

    copy2: document.getElementById('copy-2'),
    copy3: document.getElementById('copy-3'),
    copy4: document.getElementById('copy-4'),
    copy5: document.getElementById('copy-5'),
    copy6: document.getElementById('copy-6'),

    dossierDialog: document.getElementById('dossier-dialog'),
    dossierScroll: document.getElementById('dossier-scroll'),
    contactDialog: document.getElementById('contact-dialog'),
    copyEmailBtn: document.getElementById('copy-email-btn'),
    switchToDossierBtn: document.getElementById('switch-to-dossier'),
  };

  // Runtime state
  let targetP = PARAM_P !== null ? PARAM_P : 0;
  let currentP = targetP;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = 0;
  let active4KLayers = [];

  // Math helpers
  function clamp(v, lo, hi) {
    if (Number.isNaN(v)) return lo;
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function invLerp(a, b, v) {
    if (b === a) return 0;
    return clamp((v - a) / (b - a), 0, 1);
  }

  function smoothstep(edge0, edge1, x) {
    const t = invLerp(edge0, edge1, x);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function getMaxScroll() {
    const trackH = dom.scrollTrack ? dom.scrollTrack.offsetHeight : document.documentElement.scrollHeight;
    return Math.max(1, trackH - window.innerHeight);
  }

  function readScrollP() {
    return clamp(window.scrollY / getMaxScroll(), 0, 1);
  }

  // Asymmetric edge-clamp keeps cut outer borders offscreen while allowing free outward tuck
  function clampEdgeTravel(tx, ty, scale, anchors) {
    const margin = Math.max(0, (scale - 1) * 50);
    const hasL = anchors.includes('left');
    const hasR = anchors.includes('right');
    const hasT = anchors.includes('top');
    const hasB = anchors.includes('bottom');

    let cx = tx;
    let cy = ty;

    if (hasL && hasR) {
      cx = clamp(cx, -margin, margin);
    } else if (hasL) {
      cx = Math.min(cx, margin);
    } else if (hasR) {
      cx = Math.max(cx, -margin);
    }

    if (hasT && hasB) {
      cy = clamp(cy, -margin, margin);
    } else if (hasT) {
      cy = Math.min(cy, margin);
    } else if (hasB) {
      cy = Math.max(cy, -margin);
    }

    return [cx, cy];
  }

  function cullElement(el) {
    if (!el) return;
    el.style.visibility = 'hidden';
    el.style.willChange = 'auto';
    el.style.filter = 'none';
  }

  function hideContainer(el, planes) {
    if (el) {
      el.style.visibility = 'hidden';
      el.style.clipPath = 'none';
    }
    for (let i = 0; i < planes.length; i++) {
      cullElement(planes[i]);
    }
  }

  function setPlaneTransform(el, {
    tx = 0,
    ty = 0,
    scale = 1,
    scaleX = null,
    scaleY = null,
    bounds = null,
    pMulX = 0,
    pMulY = 0,
    clipMode = null,
    clipVal = 0,
    blurPx = 0,
  }) {
    if (!el) return false;

    const px = isReducedMotion ? 0 : pointerX;
    const py = isReducedMotion ? 0 : pointerY;
    let fx = tx + px * pMulX;
    let fy = ty + py * pMulY;

    if (bounds && bounds.anchors) {
      [fx, fy] = clampEdgeTravel(fx, fy, scale, bounds.anchors);
    }

    // Exact transformed visible bounds for occlusion & clip culling
    if (bounds) {
      const sx = scaleX !== null ? scaleX : scale;
      const sy = scaleY !== null ? scaleY : scale;
      const vL = bounds.visL !== undefined ? bounds.visL : 0;
      const vR = bounds.visR !== undefined ? bounds.visR : 100;
      const vT = bounds.visT !== undefined ? bounds.visT : 0;
      const vB = bounds.visB !== undefined ? bounds.visB : 100;

      const curL = 50 + (vL - 50) * sx + fx;
      const curR = 50 + (vR - 50) * sx + fx;
      const curT = 50 + (vT - 50) * sy + fy;
      const curB = 50 + (vB - 50) * sy + fy;

      if (curR <= -0.5 || curL >= 100.5 || curB <= -0.5 || curT >= 100.5) {
        cullElement(el);
        return false;
      }
      if (clipMode === 'clipRightOf' && curR <= clipVal - 0.5) {
        cullElement(el);
        return false;
      }
      if (clipMode === 'occludedRightOf' && curL >= clipVal + 0.5) {
        cullElement(el);
        return false;
      }
      if (clipMode === 'clipBelow' && curB <= clipVal - 0.5) {
        cullElement(el);
        return false;
      }
      if (clipMode === 'occludedBelow' && curT >= clipVal + 0.5) {
        cullElement(el);
        return false;
      }
    }

    el.style.visibility = 'visible';
    if (scaleX !== null || scaleY !== null) {
      const sx = scaleX !== null ? scaleX : scale;
      const sy = scaleY !== null ? scaleY : scale;
      el.style.transform = `translate3d(${fx.toFixed(3)}%, ${fy.toFixed(3)}%, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    } else {
      el.style.transform = `translate3d(${fx.toFixed(3)}%, ${fy.toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;
    }
    el.style.willChange = (IS_SCREENSHOT || isReducedMotion) ? 'auto' : 'transform';
    el.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
    active4KLayers.push(el.id);
    return true;
  }

  function updateHeader(p) {
    const show = p > 0.035;
    if (!show) {
      dom.header.style.opacity = '0';
      dom.header.classList.remove('is-visible');
      dom.header.setAttribute('inert', '');
      return;
    }
    const op = smoothstep(0.035, 0.048, p);
    dom.header.style.opacity = op.toFixed(4);
    dom.header.classList.add('is-visible');
    if (op >= 0.4) {
      dom.header.removeAttribute('inert');
    } else {
      dom.header.setAttribute('inert', '');
    }
  }

  function updateBeat(el, opacity, yOffsetPx) {
    if (!el) return;
    const isFinale = el.classList.contains('beat-finale');
    if (opacity <= 0.004) {
      el.style.opacity = '0';
      el.classList.remove('is-active');
      el.setAttribute('inert', '');
      return;
    }
    el.style.opacity = opacity.toFixed(4);
    el.classList.add('is-active');
    if (opacity >= 0.5) {
      el.removeAttribute('inert');
    } else {
      el.setAttribute('inert', '');
    }
    const dy = isReducedMotion ? 0 : yOffsetPx;
    if (isFinale && window.innerWidth > 720) {
      el.style.transform = `translate3d(-50%, ${dy.toFixed(2)}px, 0)`;
    } else {
      el.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
    }
  }

  function beatOpacity(p, start, end, keepAtEnd) {
    if (p < start || (!keepAtEnd && p > end)) return 0;
    const fadeIn = smoothstep(start, start + 0.014, p);
    if (keepAtEnd) return fadeIn;
    const fadeOut = 1 - smoothstep(end - 0.014, end, p);
    return fadeIn * fadeOut;
  }

  // Compute wipe states purely from p
  function computeWipeStates(p) {
    const out = {
      t1Active: false, t1U: 0, t1Swapped: false,
      t2Active: false, t2U: 0, t2SeamX: 105, t2Tx: 0,
      t3Active: false, t3U: 0, t3SeamY: 105, t3Ty: 0,
      t4Active: false, t4U: 0, t4SeamX: 105, t4Tx: 0,
      t5Active: false, t5U: 0, t5SeamY: 105, t5Ty: 0,
    };

    if (p >= TIMELINE.t1Start && p <= TIMELINE.t1End) {
      const u = invLerp(TIMELINE.t1Start, TIMELINE.t1End, p);
      out.t1Active = u > 0.0001 && u < 0.9999;
      out.t1U = u;
      out.t1Swapped = u >= 0.5;
    }

    if (p >= TIMELINE.t2Start && p <= TIMELINE.t2End) {
      const u = invLerp(TIMELINE.t2Start, TIMELINE.t2End, p);
      const b = LAYER_BOUNDS.t2Col;
      const spineX = (b.solL + b.solR) * 0.5;
      const txStart = 101 - b.visL;
      const txEnd = -b.visR - 1;
      const tx = lerp(txStart, txEnd, u);
      out.t2Active = u > 0.0001 && u < 0.9999;
      out.t2U = u;
      out.t2Tx = tx;
      out.t2SeamX = spineX + tx;
    }

    if (p >= TIMELINE.t3Start && p <= TIMELINE.t3End) {
      const u = invLerp(TIMELINE.t3Start, TIMELINE.t3End, p);
      const b = LAYER_BOUNDS.t3Beam;
      const spineY = (b.solT + b.solB) * 0.5;
      const tyStart = 101 - b.visT;
      const tyEnd = -b.visB - 1;
      const ty = lerp(tyStart, tyEnd, u);
      out.t3Active = u > 0.0001 && u < 0.9999;
      out.t3U = u;
      out.t3Ty = ty;
      out.t3SeamY = spineY + ty;
    }

    if (p >= TIMELINE.t4Start && p <= TIMELINE.t4End) {
      const u = invLerp(TIMELINE.t4Start, TIMELINE.t4End, p);
      const b = LAYER_BOUNDS.t4Pier;
      const spineX = (b.solL + b.solR) * 0.5;
      const txStart = 101 - b.visL;
      const txEnd = -b.visR - 1;
      const tx = lerp(txStart, txEnd, u);
      out.t4Active = u > 0.0001 && u < 0.9999;
      out.t4U = u;
      out.t4Tx = tx;
      out.t4SeamX = spineX + tx;
    }

    if (p >= TIMELINE.t5Start && p <= TIMELINE.t5End) {
      const u = invLerp(TIMELINE.t5Start, TIMELINE.t5End, p);
      const b = LAYER_BOUNDS.t5Lintel;
      const s = 1.02;
      const effVisT = 50 + (b.visT - 50) * s;
      const effVisB = 50 + (b.visB - 50) * s;
      const effSolT = 50 + (b.solT - 50) * s;
      const effSolB = 50 + (b.solB - 50) * s;
      const spineY = (effSolT + effSolB) * 0.5;
      const tyStart = 101 - effVisT;
      const tyEnd = -effVisB - 1;
      const ty = lerp(tyStart, tyEnd, u);
      out.t5Active = u > 0.0001 && u < 0.9999;
      out.t5U = u;
      out.t5Ty = ty;
      out.t5SeamY = spineY + ty;
    }

    return out;
  }

  function renderStage(p) {
    active4KLayers = [];
    const w = computeWipeStates(p);
    const motion = isReducedMotion ? 0 : 1;

    // ------------------------------------------------------------------
    // SCENE 1: Opening Cover (visible until T1 midpoint swap at p = 0.155)
    // ------------------------------------------------------------------
    const s1Visible = p < TIMELINE.t1Start || (p <= TIMELINE.t1End && !w.t1Swapped);
    if (s1Visible) {
      const t = invLerp(0, TIMELINE.s1End, p) * motion;
      dom.scene1.style.visibility = 'visible';
      dom.scene1.style.clipPath = 'none';

      setPlaneTransform(dom.s1Scene, {
        tx: 0,
        ty: lerp(1.8, 3.0, t),
        scale: lerp(1.06, 1.13, t),
        pMulX: 0.65,
        pMulY: 0.4,
      });

      setPlaneTransform(dom.s1Mid, {
        tx: 0,
        ty: lerp(0, 7.5, t),
        scale: lerp(1.03, 1.16, t),
        bounds: LAYER_BOUNDS.s1Mid,
        pMulX: -1.35,
        pMulY: -0.75,
      });

      setPlaneTransform(dom.s1Near, {
        tx: 0,
        ty: lerp(0, -1.0, t),
        scale: lerp(1.04, 1.18, t),
        bounds: LAYER_BOUNDS.s1Near,
        pMulX: -2.1,
        pMulY: -1.0,
      });

      // Z-sandwiched monumental cover title & lower cinema billing subtitle
      const titleOp = p <= 0.070 ? 1 : 1 - smoothstep(0.070, 0.122, p);
      const subOp = p <= 0.065 ? 1 : 1 - smoothstep(0.065, 0.115, p);
      const px = isReducedMotion ? 0 : pointerX;
      const py = isReducedMotion ? 0 : pointerY;

      if (titleOp > 0.004) {
        const titleScale = lerp(1.0, 1.08, t);
        const titleTy = lerp(0, -5.5, t) - py * 0.25;
        const titleTx = -px * 0.35;
        dom.coverTitleLayer.style.visibility = 'visible';
        dom.coverTitleLayer.style.opacity = titleOp.toFixed(4);
        dom.coverTitleLayer.style.transform =
          `translate3d(calc(-50% + ${titleTx.toFixed(3)}%), calc(-50% + ${titleTy.toFixed(3)}%), 0) scale(${titleScale.toFixed(4)})`;
      } else {
        dom.coverTitleLayer.style.visibility = 'hidden';
        dom.coverTitleLayer.style.opacity = '0';
      }

      if (subOp > 0.004) {
        const subTy = lerp(0, 2.2, t) - py * 0.3;
        const subTx = -px * 0.35;
        dom.coverSubtitleLayer.style.visibility = 'visible';
        dom.coverSubtitleLayer.style.opacity = subOp.toFixed(4);
        dom.coverSubtitleLayer.style.transform =
          `translate3d(calc(-50% + ${subTx.toFixed(3)}%), calc(-50% + ${subTy.toFixed(3)}%), 0)`;
      } else {
        dom.coverSubtitleLayer.style.visibility = 'hidden';
        dom.coverSubtitleLayer.style.opacity = '0';
      }
    } else {
      hideContainer(dom.scene1, [dom.s1Scene, dom.s1Mid, dom.s1Near]);
      dom.coverTitleLayer.style.visibility = 'hidden';
      dom.coverTitleLayer.style.opacity = '0';
      dom.coverSubtitleLayer.style.visibility = 'hidden';
      dom.coverSubtitleLayer.style.opacity = '0';
    }

    // ------------------------------------------------------------------
    // TRANSITION 1: Parting Velvet Curtains (p = 0.13 .. 0.18)
    // ------------------------------------------------------------------
    if (w.t1Active && !isReducedMotion) {
      dom.wipeT1.style.visibility = 'visible';
      const u = w.t1U;
      // Close smoothly 0..0.46, hold fully overlapped 0.46..0.54, open 0.54..1.00
      let closedFrac = 1;
      if (u < 0.46) {
        closedFrac = easeInOutCubic(invLerp(0, 0.46, u));
      } else if (u > 0.54) {
        closedFrac = 1 - easeInOutCubic(invLerp(0.54, 1.0, u));
      }

      const bL = LAYER_BOUNDS.t1Left;
      const bR = LAYER_BOUNDS.t1Right;
      const sxL = Math.max(1.06, 55 / Math.max(20, bL.solR));
      const sxR = Math.max(1.06, 55 / Math.max(20, 100 - bR.solL));

      const txOpenL = -(bL.visR * sxL) - 2;
      const txClosedL = -2;
      const txL = lerp(txOpenL, txClosedL, closedFrac);

      const txOpenR = ((100 - bR.visL) * sxR) + 2;
      const txClosedR = 2;
      const txR = lerp(txOpenR, txClosedR, closedFrac);

      dom.t1Left.style.visibility = 'visible';
      dom.t1Left.style.transform = `translate3d(${txL.toFixed(3)}%, 0, 0) scale(${sxL.toFixed(4)}, 1.04)`;
      dom.t1Left.style.willChange = IS_SCREENSHOT ? 'auto' : 'transform';
      active4KLayers.push(dom.t1Left.id);

      dom.t1Right.style.visibility = 'visible';
      dom.t1Right.style.transform = `translate3d(${txR.toFixed(3)}%, 0, 0) scale(${sxR.toFixed(4)}, 1.04)`;
      dom.t1Right.style.willChange = IS_SCREENSHOT ? 'auto' : 'transform';
      active4KLayers.push(dom.t1Right.id);
    } else {
      hideContainer(dom.wipeT1, [dom.t1Left, dom.t1Right]);
    }

    // ------------------------------------------------------------------
    // SCENE 2: Live Vision & Engineering (p = 0.155 .. 0.35 while seamX > 0)
    // ------------------------------------------------------------------
    const s2DuringT1 = p >= TIMELINE.t1Start && p <= TIMELINE.t1End && w.t1Swapped;
    const s2Rest = p > TIMELINE.t1End && p < TIMELINE.t2Start;
    const s2DuringT2 = p >= TIMELINE.t2Start && p <= TIMELINE.t2End && (isReducedMotion ? w.t2U < 0.5 : w.t2SeamX > 0);
    const s2Visible = s2DuringT1 || s2Rest || s2DuringT2;

    if (s2Visible) {
      const t = invLerp(TIMELINE.s2Start, TIMELINE.s2End, p) * motion;
      const clipMode = (!isReducedMotion && s2DuringT2 && w.t2SeamX < 100) ? 'occludedRightOf' : null;
      const clipVal = w.t2SeamX;

      dom.scene2.style.visibility = 'visible';
      dom.scene2.style.clipPath = 'none';

      setPlaneTransform(dom.s2Scene, {
        tx: lerp(1.5, -2.0, t),
        ty: lerp(0.3, -0.7, t),
        scale: lerp(1.07, 1.13, t),
        pMulX: 0.65,
        pMulY: 0.35,
      });

      setPlaneTransform(dom.s2Mid, {
        tx: lerp(1.0, 5.2, t),
        ty: lerp(0.0, 3.0, t),
        scale: lerp(1.04, 1.12, t),
        bounds: LAYER_BOUNDS.s2Mid,
        pMulX: -1.3,
        pMulY: -0.7,
        clipMode,
        clipVal,
      });

      setPlaneTransform(dom.s2Near, {
        tx: lerp(0.5, 7.5, t),
        ty: lerp(0.0, -1.5, t),
        scale: lerp(1.05, 1.15, t),
        bounds: LAYER_BOUNDS.s2Near,
        pMulX: -2.2,
        pMulY: -1.1,
        clipMode,
        clipVal,
      });
    } else {
      hideContainer(dom.scene2, [dom.s2Scene, dom.s2Mid, dom.s2Near]);
    }

    // ------------------------------------------------------------------
    // TRANSITION 2: Lateral Concrete Pier Wipe (Right -> Left, p = 0.30 .. 0.35)
    // ------------------------------------------------------------------
    if (w.t2Active && !isReducedMotion) {
      dom.wipeT2.style.visibility = 'visible';
      dom.t2Col.style.visibility = 'visible';
      dom.t2Col.style.transform = `translate3d(${w.t2Tx.toFixed(3)}%, 0, 0) scale(1.02)`;
      dom.t2Col.style.willChange = IS_SCREENSHOT ? 'auto' : 'transform';
      active4KLayers.push(dom.t2Col.id);
    } else {
      hideContainer(dom.wipeT2, [dom.t2Col]);
    }

    // ------------------------------------------------------------------
    // SCENE 3: Real2Sim2Real & Research (p = 0.30 .. 0.52)
    // Activated STRICTLY inside T2 once seamX < 100 (zero pre-wipe flash)
    // ------------------------------------------------------------------
    const s3DuringT2 = p >= TIMELINE.t2Start && p <= TIMELINE.t2End && (isReducedMotion ? w.t2U >= 0.5 : w.t2SeamX < 100);
    const s3Rest = p > TIMELINE.t2End && p < TIMELINE.t3Start;
    const s3DuringT3 = p >= TIMELINE.t3Start && p <= TIMELINE.t3End && (isReducedMotion ? w.t3U < 0.5 : w.t3SeamY > 0);
    const s3Visible = s3DuringT2 || s3Rest || s3DuringT3;

    if (s3Visible) {
      const t = invLerp(TIMELINE.s3Start, TIMELINE.s3End, p) * motion;
      let clipMode = null;
      let clipVal = 0;

      dom.scene3.style.visibility = 'visible';
      if (!isReducedMotion && s3DuringT2 && w.t2SeamX > 0) {
        const insetL = clamp(w.t2SeamX, 0, 100);
        dom.scene3.style.clipPath = `inset(0 0 0 ${insetL.toFixed(3)}%)`;
        clipMode = 'clipRightOf';
        clipVal = insetL;
      } else {
        dom.scene3.style.clipPath = 'none';
        if (!isReducedMotion && s3DuringT3 && w.t3SeamY < 100) {
          clipMode = 'occludedBelow';
          clipVal = w.t3SeamY;
        }
      }

      setPlaneTransform(dom.s3Scene, {
        tx: lerp(-1.4, 1.8, t),
        ty: lerp(0.8, -1.2, t),
        scale: lerp(1.05, 1.13, t),
        pMulX: 0.65,
        pMulY: 0.35,
      });

      // Ease s3-mid cleanly downward right as T3 approaches so active 4K textures stay <= 6
      const s3MidExit = s3DuringT3 ? lerp(0, 32, invLerp(0, 0.2, w.t3U)) : 0;
      setPlaneTransform(dom.s3Mid, {
        tx: lerp(0, -3.5, t),
        ty: lerp(0, 4.2, t) + s3MidExit,
        scale: lerp(1.04, 1.13, t),
        bounds: LAYER_BOUNDS.s3Mid,
        pMulX: -1.35,
        pMulY: -0.7,
        clipMode,
        clipVal,
      });

      setPlaneTransform(dom.s3Near, {
        tx: lerp(0, -5.5, t),
        ty: lerp(0, -1.0, t),
        scale: lerp(1.05, 1.16, t),
        bounds: LAYER_BOUNDS.s3Near,
        pMulX: -2.2,
        pMulY: -1.05,
        clipMode,
        clipVal,
      });
    } else {
      hideContainer(dom.scene3, [dom.s3Scene, dom.s3Mid, dom.s3Near]);
    }

    // ------------------------------------------------------------------
    // TRANSITION 3: Vertical Film-Gate Beam Wipe (Bottom -> Top, p = 0.47 .. 0.52)
    // ------------------------------------------------------------------
    if (w.t3Active && !isReducedMotion) {
      dom.wipeT3.style.visibility = 'visible';
      dom.t3Beam.style.visibility = 'visible';
      dom.t3Beam.style.transform = `translate3d(0, ${w.t3Ty.toFixed(3)}%, 0) scale(1.02)`;
      dom.t3Beam.style.willChange = IS_SCREENSHOT ? 'auto' : 'transform';
      active4KLayers.push(dom.t3Beam.id);
    } else {
      hideContainer(dom.wipeT3, [dom.t3Beam]);
    }

    // ------------------------------------------------------------------
    // SCENE 4: 35mm Editing Suite & Cinephile Archive (p = 0.47 .. 0.69)
    // Activated STRICTLY inside T3 once seamY < 100 (zero pre-wipe flash)
    // ------------------------------------------------------------------
    const s4DuringT3 = p >= TIMELINE.t3Start && p <= TIMELINE.t3End && (isReducedMotion ? w.t3U >= 0.5 : w.t3SeamY < 100);
    const s4Rest = p > TIMELINE.t3End && p < TIMELINE.t4Start;
    const s4DuringT4 = p >= TIMELINE.t4Start && p <= TIMELINE.t4End && (isReducedMotion ? w.t4U < 0.5 : w.t4SeamX > 0);
    const s4Visible = s4DuringT3 || s4Rest || s4DuringT4;

    if (s4Visible) {
      const t = invLerp(TIMELINE.s4Start, TIMELINE.s4End, p) * motion;
      let clipMode = null;
      let clipVal = 0;

      dom.scene4.style.visibility = 'visible';
      if (!isReducedMotion && s4DuringT3 && w.t3SeamY > 0) {
        const insetT = clamp(w.t3SeamY, 0, 100);
        dom.scene4.style.clipPath = `inset(${insetT.toFixed(3)}% 0 0 0)`;
        clipMode = 'clipBelow';
        clipVal = insetT;
      } else {
        dom.scene4.style.clipPath = 'none';
        if (!isReducedMotion && s4DuringT4 && w.t4SeamX < 100) {
          clipMode = 'occludedRightOf';
          clipVal = w.t4SeamX;
        }
      }

      setPlaneTransform(dom.s4Scene, {
        tx: lerp(1.2, -1.8, t),
        ty: lerp(0.3, -0.8, t),
        scale: lerp(1.05, 1.12, t),
        pMulX: 0.65,
        pMulY: 0.35,
      });

      setPlaneTransform(dom.s4Mid, {
        tx: lerp(0.5, 4.8, t),
        ty: lerp(0.0, 3.5, t),
        scale: lerp(1.04, 1.13, t),
        bounds: LAYER_BOUNDS.s4Mid,
        pMulX: -1.35,
        pMulY: -0.75,
        clipMode,
        clipVal,
      });

      // Right-anchored film strips glide outward past the right border by p = 0.64
      // keeping Scene 4 -> Scene 5 wipe strictly <= 6 active 4K textures
      const s4NearOut = Math.max(0, 101 - LAYER_BOUNDS.s4Near.visL);
      const s4NearTx = lerp(0, Math.min(24, s4NearOut + 2), smoothstep(0.55, 1.0, t)) + lerp(0, 4.0, t);
      setPlaneTransform(dom.s4Near, {
        tx: s4NearTx,
        ty: lerp(0, -1.5, t),
        scale: lerp(1.05, 1.14, t),
        bounds: LAYER_BOUNDS.s4Near,
        pMulX: -2.15,
        pMulY: -1.0,
        clipMode,
        clipVal,
      });
    } else {
      hideContainer(dom.scene4, [dom.s4Scene, dom.s4Mid, dom.s4Near]);
    }

    // ------------------------------------------------------------------
    // TRANSITION 4: Lateral Mahogany Pier Wipe (Right -> Left, p = 0.64 .. 0.69)
    // ------------------------------------------------------------------
    if (w.t4Active && !isReducedMotion) {
      dom.wipeT4.style.visibility = 'visible';
      dom.t4Pier.style.visibility = 'visible';
      dom.t4Pier.style.transform = `translate3d(${w.t4Tx.toFixed(3)}%, 0, 0) scale(1.02)`;
      dom.t4Pier.style.willChange = IS_SCREENSHOT ? 'auto' : 'transform';
      active4KLayers.push(dom.t4Pier.id);
    } else {
      hideContainer(dom.wipeT4, [dom.t4Pier]);
    }

    // ------------------------------------------------------------------
    // SCENE 5: Match Nights & Team Colors (p = 0.64 .. 0.86)
    // Activated STRICTLY inside T4 once seamX < 100 (zero pre-wipe flash)
    // ------------------------------------------------------------------
    const s5DuringT4 = p >= TIMELINE.t4Start && p <= TIMELINE.t4End && (isReducedMotion ? w.t4U >= 0.5 : w.t4SeamX < 100);
    const s5Rest = p > TIMELINE.t4End && p < TIMELINE.t5Start;
    const s5DuringT5 = p >= TIMELINE.t5Start && p <= TIMELINE.t5End && (isReducedMotion ? w.t5U < 0.5 : w.t5SeamY > 0);
    const s5Visible = s5DuringT4 || s5Rest || s5DuringT5;

    if (s5Visible) {
      const t = invLerp(TIMELINE.s5Start, TIMELINE.s5End, p) * motion;
      let clipMode = null;
      let clipVal = 0;

      dom.scene5.style.visibility = 'visible';
      if (!isReducedMotion && s5DuringT4 && w.t4SeamX > 0) {
        const insetL = clamp(w.t4SeamX, 0, 100);
        dom.scene5.style.clipPath = `inset(0 0 0 ${insetL.toFixed(3)}%)`;
        clipMode = 'clipRightOf';
        clipVal = insetL;
      } else {
        dom.scene5.style.clipPath = 'none';
        if (!isReducedMotion && s5DuringT5 && w.t5SeamY < 100) {
          clipMode = 'occludedBelow';
          clipVal = w.t5SeamY;
        }
      }

      setPlaneTransform(dom.s5FanScene, {
        tx: lerp(-1.2, 1.8, t),
        ty: lerp(0.8, -1.0, t),
        scale: lerp(1.05, 1.12, t),
        pMulX: 0.65,
        pMulY: 0.35,
      });

      setPlaneTransform(dom.s5FanMid, {
        tx: lerp(5.0, 7.6, t),
        ty: lerp(-4.2, -2.0, t),
        scale: lerp(1.12, 1.18, t),
        bounds: LAYER_BOUNDS.s5FanMid,
        pMulX: -1.35,
        pMulY: -0.7,
        clipMode,
        clipVal,
      });

      // Far-left framing edge glides outward past the left border by p = 0.81
      // keeping Scene 5 -> Scene 6 vertical wipe strictly <= 6 active 4K textures
      const s5NearOut = Math.max(0, LAYER_BOUNDS.s5FanNear.visR + 8);
      const s5NearTx = lerp(3.8, 0.8, t) - lerp(0, Math.min(24, s5NearOut), smoothstep(0.60, 1.0, t));
      setPlaneTransform(dom.s5FanNear, {
        tx: s5NearTx,
        ty: lerp(0, -1.2, t),
        scale: lerp(1.09, 1.16, t),
        bounds: LAYER_BOUNDS.s5FanNear,
        pMulX: -2.15,
        pMulY: -1.0,
        clipMode,
        clipVal,
      });
    } else {
      hideContainer(dom.scene5, [dom.s5FanScene, dom.s5FanMid, dom.s5FanNear]);
    }

    // ------------------------------------------------------------------
    // TRANSITION 5: Vertical Terrace Lintel Wipe (Bottom -> Top, p = 0.81 .. 0.86)
    // ------------------------------------------------------------------
    if (w.t5Active && !isReducedMotion) {
      dom.wipeT5.style.visibility = 'visible';
      dom.t5Lintel.style.visibility = 'visible';
      dom.t5Lintel.style.transform = `translate3d(0, ${w.t5Ty.toFixed(3)}%, 0) scale(1.02)`;
      dom.t5Lintel.style.willChange = IS_SCREENSHOT ? 'auto' : 'transform';
      active4KLayers.push(dom.t5Lintel.id);
    } else {
      hideContainer(dom.wipeT5, [dom.t5Lintel]);
    }

    // ------------------------------------------------------------------
    // SCENE 6: Midnight Rooftop Finale (p = 0.81 .. 1.00)
    // Activated STRICTLY inside T5 once seamY < 100 (zero pre-wipe flash)
    // ------------------------------------------------------------------
    const s6DuringT5 = p >= TIMELINE.t5Start && p <= TIMELINE.t5End && (isReducedMotion ? w.t5U >= 0.5 : w.t5SeamY < 100);
    const s6Rest = p > TIMELINE.t5End;
    const s6Visible = s6DuringT5 || s6Rest;

    if (s6Visible) {
      const t = invLerp(TIMELINE.s6Start, TIMELINE.s6End, p) * motion;
      let clipMode = null;
      let clipVal = 0;

      dom.scene6.style.visibility = 'visible';
      if (!isReducedMotion && s6DuringT5 && w.t5SeamY > 0) {
        const insetT = clamp(w.t5SeamY, 0, 100);
        dom.scene6.style.clipPath = `inset(${insetT.toFixed(3)}% 0 0 0)`;
        clipMode = 'clipBelow';
        clipVal = insetT;
      } else {
        dom.scene6.style.clipPath = 'none';
      }

      setPlaneTransform(dom.s6Scene, {
        tx: 0,
        ty: lerp(1.4, -1.4, t),
        scale: lerp(1.05, 1.11, t),
        pMulX: 0.6,
        pMulY: 0.35,
      });

      setPlaneTransform(dom.s6Mid, {
        tx: 0,
        ty: lerp(0, 4.2, t),
        scale: lerp(1.04, 1.10, t),
        bounds: LAYER_BOUNDS.s6Mid,
        pMulX: -1.25,
        pMulY: -0.65,
        clipMode,
        clipVal,
      });

      setPlaneTransform(dom.s6Near, {
        tx: 0,
        ty: lerp(0, -1.8, t),
        scale: lerp(1.05, 1.13, t),
        bounds: LAYER_BOUNDS.s6Near,
        pMulX: -2.0,
        pMulY: -0.95,
        clipMode,
        clipVal,
      });
    } else {
      hideContainer(dom.scene6, [dom.s6Scene, dom.s6Mid, dom.s6Near]);
    }

    // ------------------------------------------------------------------
    // Corner Header & Story Copy Beats
    // ------------------------------------------------------------------
    updateHeader(p);

    const op2 = beatOpacity(p, TIMELINE.s2Start, TIMELINE.s2End, false);
    const dy2 = lerp(18, -14, invLerp(TIMELINE.s2Start, TIMELINE.s2End, p));
    updateBeat(dom.copy2, op2, dy2);

    const op3 = beatOpacity(p, TIMELINE.s3Start, TIMELINE.s3End, false);
    const dy3 = lerp(18, -14, invLerp(TIMELINE.s3Start, TIMELINE.s3End, p));
    updateBeat(dom.copy3, op3, dy3);

    const op4 = beatOpacity(p, TIMELINE.s4Start, TIMELINE.s4End, false);
    const dy4 = lerp(18, -14, invLerp(TIMELINE.s4Start, TIMELINE.s4End, p));
    updateBeat(dom.copy4, op4, dy4);

    const op5 = beatOpacity(p, TIMELINE.s5Start, TIMELINE.s5End, false);
    const dy5 = lerp(18, -14, invLerp(TIMELINE.s5Start, TIMELINE.s5End, p));
    updateBeat(dom.copy5, op5, dy5);

    const op6 = beatOpacity(p, TIMELINE.s6Start, TIMELINE.s6End, true);
    const dy6 = lerp(16, 0, invLerp(TIMELINE.s6Start, TIMELINE.s6Start + 0.045, p));
    updateBeat(dom.copy6, op6, dy6);

    window.__STAGE_DEBUG__ = {
      p: Number(p.toFixed(4)),
      activeCount: active4KLayers.length,
      activeLayers: active4KLayers.slice(),
      wipes: w,
    };
  }

  // ==========================================================================
  // Animation Loop (smooth lerp in interactive mode, instant in reduced/QA)
  // ==========================================================================
  function tick() {
    rafId = 0;
    const lerpRate = isReducedMotion ? 1 : 0.14;
    const pDiff = targetP - currentP;
    const xDiff = targetPointerX - pointerX;
    const yDiff = targetPointerY - pointerY;

    if (Math.abs(pDiff) < 0.00008) {
      currentP = targetP;
    } else {
      currentP += pDiff * lerpRate;
    }

    if (Math.abs(xDiff) < 0.0005) {
      pointerX = targetPointerX;
    } else {
      pointerX += xDiff * 0.1;
    }

    if (Math.abs(yDiff) < 0.0005) {
      pointerY = targetPointerY;
    } else {
      pointerY += yDiff * 0.1;
    }

    renderStage(currentP);

    if (
      Math.abs(targetP - currentP) >= 0.00008 ||
      Math.abs(targetPointerX - pointerX) >= 0.0005 ||
      Math.abs(targetPointerY - pointerY) >= 0.0005
    ) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function scheduleTick() {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  // ==========================================================================
  // Modals (<dialog> Dossier & Contact)
  // ==========================================================================
  function openDialog(name, sectionId) {
    const dlg = name === 'contact' ? dom.contactDialog : dom.dossierDialog;
    if (!dlg) return;
    if (name === 'dossier' && dom.contactDialog && dom.contactDialog.open) {
      dom.contactDialog.close();
    }
    if (name === 'contact' && dom.dossierDialog && dom.dossierDialog.open) {
      dom.dossierDialog.close();
    }
    if (!dlg.open) {
      dlg.showModal();
    }
    if (name === 'dossier' && dom.dossierScroll) {
      if (sectionId) {
        const target = document.getElementById(sectionId);
        if (target) {
          requestAnimationFrame(() => target.scrollIntoView({
            behavior: (isReducedMotion || IS_SCREENSHOT) ? 'auto' : 'smooth',
            block: 'start',
          }));
        }
      } else {
        dom.dossierScroll.scrollTop = 0;
      }
    }
  }

  function wireDialogs() {
    document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openDialog(btn.getAttribute('data-open-dialog'), btn.getAttribute('data-section'));
      });
    });

    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dlg = btn.closest('dialog');
        if (dlg && dlg.open) dlg.close();
      });
    });

    [dom.dossierDialog, dom.contactDialog].forEach((dlg) => {
      if (!dlg) return;
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    });

    if (dom.switchToDossierBtn) {
      dom.switchToDossierBtn.addEventListener('click', () => openDialog('dossier', null));
    }

    if (dom.copyEmailBtn) {
      dom.copyEmailBtn.addEventListener('click', () => {
        const email = 'zhangznesta@gmail.com';
        const done = () => {
          dom.copyEmailBtn.textContent = 'Copied';
          setTimeout(() => { dom.copyEmailBtn.textContent = 'Copy'; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(done).catch(done);
        } else {
          done();
        }
      });
    }

    if (dom.brandHome) {
      dom.brandHome.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: isReducedMotion ? 'auto' : 'smooth' });
      });
    }
  }

  // ==========================================================================
  // Reliable 4K Image Loading, Warm-Decoding & Deterministic QA Mode
  // ==========================================================================
  function waitForImages(imgs, timeoutMs) {
    return new Promise((resolve) => {
      const pending = imgs.filter((img) => img && !(img.complete && img.naturalWidth > 0));
      if (pending.length === 0) {
        resolve();
        return;
      }
      let settled = false;
      let remaining = pending.length;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      const onDone = () => {
        remaining -= 1;
        if (remaining <= 0) finish();
      };
      const timer = setTimeout(finish, timeoutMs);
      pending.forEach((img) => {
        img.addEventListener('load', onDone, { once: true });
        img.addEventListener('error', onDone, { once: true });
      });
    });
  }

  function warmDecodeOffscreenLayers() {
    const offscreen = [
      dom.t1Left, dom.t1Right,
      dom.s2Scene, dom.s2Mid, dom.s2Near,
      dom.t2Col,
      dom.s3Scene, dom.s3Mid, dom.s3Near,
      dom.t3Beam,
      dom.s4Scene, dom.s4Mid, dom.s4Near,
      dom.t4Pier,
      dom.s5FanScene, dom.s5FanMid, dom.s5FanNear,
      dom.t5Lintel,
      dom.s6Scene, dom.s6Mid, dom.s6Near,
    ];
    let idx = 0;
    const step = () => {
      if (idx >= offscreen.length) return;
      const img = offscreen[idx++];
      const next = () => setTimeout(step, 40);
      if (img && typeof img.decode === 'function') {
        img.decode().then(next).catch(next);
      } else {
        next();
      }
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(step, { timeout: 1200 });
    } else {
      setTimeout(step, 300);
    }
  }

  function collectQaTextBoxes(p) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const selector = 'h1, h2, h3, h4, p, a, button, .brand-mark, .cover-title, .cover-subtitle, .finale-motto';
    const boxes = [];

    const effectiveOpacity = (el) => {
      let cur = el;
      let op = 1;
      while (cur && cur.nodeType === 1) {
        const cs = getComputedStyle(cur);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return 0;
        op *= parseFloat(cs.opacity || '1');
        if (op <= 0) return 0;
        cur = cur.parentElement;
      }
      return op;
    };

    document.querySelectorAll(selector).forEach((el) => {
      if (el.closest('dialog:not([open])')) return;
      const text = (el.innerText || el.textContent || '').trim();
      if (!text) return;
      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0
      );
      if (el.querySelector('h1, h2, h3, p, button, a') && !hasDirectText) return;

      const effOp = effectiveOpacity(el);
      if (effOp < 0.25) return;

      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || r.right <= 0 || r.left >= vw || r.bottom <= 0 || r.top >= vh) return;

      const x0 = Math.max(0, Math.round(r.left));
      const y0 = Math.max(0, Math.round(r.top));
      const x1 = Math.min(vw, Math.round(r.right));
      const y1 = Math.min(vh, Math.round(r.bottom));
      if (x1 - x0 < 4 || y1 - y0 < 4) return;

      const cs = getComputedStyle(el);
      const tag = el.tagName.toLowerCase();
      boxes.push({
        label: el.getAttribute('data-qa-label') || `${tag}: ${text.replace(/\s+/g, ' ').slice(0, 36)}`,
        color: cs.color,
        opacity: effOp,
        fontSize: parseFloat(cs.fontSize || '16'),
        fontWeight: parseInt(cs.fontWeight || '400', 10) || 400,
        x0,
        y0,
        x1,
        y1,
        allowBusyBg: Boolean(p < TIMELINE.t1Start && (tag === 'h1' || el.classList.contains('cover-title'))),
      });
    });

    return boxes;
  }

  function getVisibleStageImages() {
    const imgs = [];
    document.querySelectorAll('.stage-canvas img').forEach((img) => {
      if (img.style.visibility === 'visible') imgs.push(img);
    });
    return imgs;
  }

  async function bootScreenshotMode() {
    if (dom.loader) dom.loader.style.display = 'none';
    const p = PARAM_P !== null ? PARAM_P : 0;
    targetP = p;
    currentP = p;
    pointerX = 0;
    pointerY = 0;

    window.scrollTo(0, Math.round(p * getMaxScroll()));
    renderStage(p);

    const visibleImgs = getVisibleStageImages();
    await waitForImages(visibleImgs, 18000);
    await Promise.all(
      visibleImgs.map((img) => (typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve()))
    );
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    renderStage(p);
    window.__QA_TEXT_BOXES__ = collectQaTextBoxes(p);
    document.body.id = 'screenshot-ready';
  }

  function bootInteractiveMode() {
    if (PARAM_P !== null) {
      window.scrollTo(0, Math.round(PARAM_P * getMaxScroll()));
      targetP = PARAM_P;
      currentP = PARAM_P;
    } else {
      targetP = readScrollP();
      currentP = targetP;
    }
    renderStage(currentP);

    // Gate boot loader strictly on Scene 1 images (+ error + timeout)
    waitForImages([dom.s1Scene, dom.s1Mid, dom.s1Near], 4500).then(() => {
      if (dom.loader) dom.loader.classList.add('is-ready');
      warmDecodeOffscreenLayers();
    });

    window.addEventListener('scroll', () => {
      targetP = readScrollP();
      scheduleTick();
    }, { passive: true });

    window.addEventListener('resize', () => {
      targetP = readScrollP();
      renderStage(currentP);
    }, { passive: true });

    if (!COARSE_MQ.matches) {
      window.addEventListener('pointermove', (e) => {
        if (isReducedMotion) return;
        targetPointerX = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
        targetPointerY = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
        scheduleTick();
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        targetPointerX = 0;
        targetPointerY = 0;
        scheduleTick();
      });
    }

    REDUCED_MQ.addEventListener('change', (e) => {
      isReducedMotion = params.get('reducedMotion') === '1' || e.matches;
      document.documentElement.classList.toggle('is-reduced-motion', isReducedMotion);
      if (isReducedMotion) {
        targetPointerX = 0;
        targetPointerY = 0;
        pointerX = 0;
        pointerY = 0;
      }
      renderStage(currentP);
    });
  }

  // Initialize
  wireDialogs();
  if (IS_SCREENSHOT) {
    bootScreenshotMode();
  } else {
    bootInteractiveMode();
  }
})();
