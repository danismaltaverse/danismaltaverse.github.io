/* Danism Altaverse - site behaviour (menu, cursor, boot, sound, 3D hero) */
(function () {
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ---------- Mobile menu ---------- */
    const btn = document.getElementById('mobileMenuBtn');
    const links = document.getElementById('navLinks');
    const scrim = document.getElementById('scrim');
    const siteNav = document.getElementById('siteNav');

    function setMenu(open) {
        links.classList.toggle('active', open);
        scrim.classList.toggle('show', open);
        btn.setAttribute('aria-expanded', open);
        document.body.style.overflow = open ? 'hidden' : '';
        if (open) siteNav.classList.remove('nav-hidden');
    }
    btn.addEventListener('click', () => setMenu(!links.classList.contains('active')));
    scrim.addEventListener('click', () => setMenu(false));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    addEventListener('resize', () => { if (innerWidth > 768) setMenu(false); });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

    /* ---------- Scroll progress + hide/show nav ---------- */
    const progress = document.getElementById('progress');
    let lastY = scrollY;
    function onScroll() {
        const y = scrollY;
        const h = document.documentElement.scrollHeight - innerHeight;
        progress.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';

        if (!links.classList.contains('active')) {
            const delta = y - lastY;
            if (y < 80) siteNav.classList.remove('nav-hidden');
            else if (delta > 6) siteNav.classList.add('nav-hidden');
            else if (delta < -6) siteNav.classList.remove('nav-hidden');
        }
        if (Math.abs(y - lastY) > 6 || y < 80) lastY = y;
    }
    addEventListener('scroll', onScroll, { passive: true });
    siteNav.addEventListener('focusin', () => siteNav.classList.remove('nav-hidden'));
    onScroll();

    const navAnchors = [...links.querySelectorAll('a')];
    const sectionObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(s => sectionObs.observe(s));

    /* ---------- Scroll reveal ---------- */
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                revealObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach((el, i) => {
        el.style.transitionDelay = (el.classList.contains('card') ? (i % 3) * 90 : 0) + 'ms';
        revealObs.observe(el);
    });

    /* ---------- Headline decode (one orchestrated entrance) ---------- */
    const glyphs = '!<>-_\\/[]{}=+*^?#01';
    function decode(el, text, delay, duration) {
        if (reduce) { el.textContent = text; return; }
        const start = performance.now() + delay;
        el.textContent = '';
        (function frame(now) {
            if (now < start) { requestAnimationFrame(frame); return; }
            const p = Math.min(1, (now - start) / duration);
            let out = '';
            for (let i = 0; i < text.length; i++) {
                out += p >= 0.15 + 0.85 * (i / text.length) ? text[i] : glyphs[(Math.random() * glyphs.length) | 0];
            }
            el.textContent = out;
            if (p < 1) requestAnimationFrame(frame); else el.textContent = text;
        })(performance.now());
    }
    window.__startHero = function () {
        document.querySelectorAll('#heroTitle span').forEach((s, i) => decode(s, s.dataset.text, 150 + i * 350, 900));
    };
    if (!root.classList.contains('booting')) window.__startHero();

    /* ---------- Particle field ---------- */
    const field = document.getElementById('field');
    const fctx = field.getContext('2d');
    let W, H, dpr, particles = [];
    const mouse = { x: -9999, y: -9999 };

    function sizeField() {
        dpr = Math.min(devicePixelRatio || 1, 2);
        W = innerWidth; H = innerHeight;
        field.width = W * dpr; field.height = H * dpr;
        fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(120, Math.floor((W * H) / 14000));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.4 + 0.5
        }));
    }
    function drawField() {
        fctx.clearRect(0, 0, W, H);
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (!reduce) {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > W) p.vx *= -1;
                if (p.y < 0 || p.y > H) p.vy *= -1;
                const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
                if (d < 140 && d > 0) { p.x += (dx / d) * (140 - d) * 0.03; p.y += (dy / d) * (140 - d) * 0.03; }
            }
            fctx.beginPath();
            fctx.arc(p.x, p.y, p.r, 0, 6.2832);
            fctx.fillStyle = 'rgba(230, 190, 255, 0.75)';
            fctx.fill();
            for (let j = i + 1; j < particles.length; j++) {
                const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
                if (d < 120) {
                    fctx.strokeStyle = 'rgba(199, 77, 189,' + (0.22 * (1 - d / 120)) + ')';
                    fctx.lineWidth = 1;
                    fctx.beginPath(); fctx.moveTo(p.x, p.y); fctx.lineTo(q.x, q.y); fctx.stroke();
                }
            }
            const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
            if (md < 170) {
                fctx.strokeStyle = 'rgba(95, 243, 255,' + (0.5 * (1 - md / 170)) + ')';
                fctx.beginPath(); fctx.moveTo(p.x, p.y); fctx.lineTo(mouse.x, mouse.y); fctx.stroke();
            }
        }
        if (!reduce) requestAnimationFrame(drawField);
    }
    sizeField();
    drawField();
    addEventListener('resize', () => { sizeField(); if (reduce) drawField(); });

    /* ---------- Orb parallax ---------- */
    const stage = document.getElementById('stage');
    const orb = document.getElementById('orb');
    addEventListener('pointermove', e => {
        mouse.x = e.clientX; mouse.y = e.clientY;
        if (reduce) return;
        orb.style.setProperty('--px', (e.clientX / innerWidth - 0.5) * 2);
        orb.style.setProperty('--py', (e.clientY / innerHeight - 0.5) * 2);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

    /* ---------- Card tilt + spotlight ---------- */
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left, y = e.clientY - r.top;
            card.style.setProperty('--mx', x + 'px');
            card.style.setProperty('--my', y + 'px');
            if (fine && !reduce) {
                const rx = ((y / r.height) - 0.5) * -8;
                const ry = ((x / r.width) - 0.5) * 8;
                card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
            }
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    if (!fine) return; // everything below is mouse-only

    /* ---------- Custom cursor + comet trail ---------- */
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    const trail = document.getElementById('trail');
    const tctx = trail.getContext('2d');
    let tw, th;
    function sizeTrail() {
        tw = innerWidth; th = innerHeight;
        trail.width = tw * dpr; trail.height = th * dpr;
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeTrail();
    addEventListener('resize', sizeTrail);

    root.classList.add('has-cursor');
    let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
    const T = window.__trail = { h: 185, s: 120 };
    const pts = [], sparks = [];
    const LIFE = 650;

    addEventListener('pointermove', e => {
        cx = e.clientX; cy = e.clientY;
        root.classList.add('cursor-on');
        if (reduce) return;
        pts.push({ x: cx, y: cy, t: performance.now() });
        if (Math.random() < 0.55) {
            sparks.push({
                x: cx, y: cy,
                vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6 + 0.2,
                t: performance.now(), life: 500 + Math.random() * 500,
                hue: T.h + (Math.random() < 0.5 ? 0 : T.s)
            });
        }
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => root.classList.remove('cursor-on'));
    document.documentElement.addEventListener('mouseenter', () => root.classList.add('cursor-on'));

    addEventListener('pointerdown', e => {
        ring.style.transform += ' scale(0.7)';
        if (reduce) return;
        for (let i = 0; i < 22; i++) {
            const a = (i / 22) * Math.PI * 2, s = 1.5 + Math.random() * 2.5;
            sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                t: performance.now(), life: 600 + Math.random() * 400, hue: T.h + (i % 2 ? 0 : T.s) });
        }
    });
    addEventListener('pointerup', () => { ring.style.transform = ring.style.transform.replace(' scale(0.7)', ''); });

    const hoverSel = 'a, button, [data-hover]';
    document.addEventListener('pointerover', e => { if (e.target.closest(hoverSel)) ring.classList.add('hover'); });
    document.addEventListener('pointerout', e => { if (e.target.closest(hoverSel)) ring.classList.remove('hover'); });

    /* Magnetic buttons */
    document.querySelectorAll('.magnetic').forEach(el => {
        el.addEventListener('pointermove', e => {
            if (reduce) return;
            const r = el.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
            el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    function loop(now) {
        rx += (cx - rx) * 0.16; ry += (cy - ry) * 0.16;
        const down = ring.style.transform.includes('scale') ? ' scale(0.7)' : '';
        dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
        ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)' + down;

        if (!reduce) {
            tctx.clearRect(0, 0, tw, th);
            tctx.globalCompositeOperation = 'lighter';
            tctx.lineCap = 'round';
            while (pts.length && now - pts[0].t > LIFE) pts.shift();

            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1], b = pts[i];
                const age = (now - b.t) / LIFE;
                const k = 1 - age;
                tctx.strokeStyle = 'hsla(' + (T.h + age * T.s) + ',100%,' + (62 + k * 12) + '%,' + (k * 0.9) + ')';
                tctx.lineWidth = 1 + k * 7;
                tctx.shadowColor = 'hsla(' + (T.h + age * T.s) + ',100%,60%,' + k + ')';
                tctx.shadowBlur = 16 * k;
                tctx.beginPath(); tctx.moveTo(a.x, a.y); tctx.lineTo(b.x, b.y); tctx.stroke();
            }
            tctx.shadowBlur = 0;

            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i], age = (now - s.t) / s.life;
                if (age >= 1) { sparks.splice(i, 1); continue; }
                s.x += s.vx; s.y += s.vy; s.vx *= 0.97; s.vy *= 0.97;
                tctx.fillStyle = 'hsla(' + s.hue + ',100%,70%,' + (1 - age) + ')';
                tctx.beginPath(); tctx.arc(s.x, s.y, 2.2 * (1 - age) + 0.4, 0, 6.2832); tctx.fill();
            }
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
})();

(function () {
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const $ = id => document.getElementById(id);

    /* ================= Sound (synthesised, off by default) ================= */
    const Sfx = (function () {
        let ctx, master, on = false, lastHover = 0;
        try { on = localStorage.getItem('daSound') === '1'; } catch (e) {}
        function ensure() {
            if (!ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return false;
                ctx = new AC();
                master = ctx.createGain();
                master.gain.value = 0.16;
                master.connect(ctx.destination);
            }
            if (ctx.state === 'suspended') ctx.resume();
            return true;
        }
        function tone(o) {
            if (!on || !ensure() || ctx.state !== 'running') return;
            const f = o.f || 600, dur = o.dur || 0.12, vol = o.vol || 0.4;
            const t = ctx.currentTime + (o.delay || 0);
            const osc = ctx.createOscillator(), g = ctx.createGain();
            osc.type = o.type || 'sine';
            osc.frequency.setValueAtTime(f, t);
            if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            osc.connect(g); g.connect(master);
            osc.start(t); osc.stop(t + dur + 0.03);
        }
        return {
            get on() { return on; },
            set(v) {
                on = v;
                try { localStorage.setItem('daSound', v ? '1' : '0'); } catch (e) {}
                if (v && ensure()) {
                    const go = () => { tone({ f: 520, dur: .12 }); tone({ f: 780, dur: .12, delay: .09 }); tone({ f: 1170, dur: .2, delay: .18 }); };
                    ctx.state === 'running' ? go() : ctx.resume().then(go);
                }
            },
            hover() { const n = performance.now(); if (n - lastHover < 70) return; lastHover = n; tone({ f: 1100, to: 1500, dur: .05, vol: .18 }); },
            click() { tone({ f: 520, to: 180, dur: .14, type: 'triangle', vol: .35 }); tone({ f: 1400, dur: .05, vol: .12 }); },
            open()  { tone({ f: 260, to: 900, dur: .28, type: 'triangle', vol: .3 }); },
            close() { tone({ f: 900, to: 260, dur: .22, type: 'triangle', vol: .25 }); },
            pulse() { tone({ f: 120, to: 40, dur: .5, vol: .7 }); tone({ f: 640, to: 1280, dur: .35, vol: .15 }); },
            copy()  { tone({ f: 880, dur: .08, vol: .3 }); tone({ f: 1320, dur: .14, vol: .3, delay: .08 }); },
            boot()  { tone({ f: 180, to: 960, dur: .7, type: 'sawtooth', vol: .12 }); tone({ f: 523, dur: .5, vol: .25, delay: .45 }); tone({ f: 784, dur: .6, vol: .25, delay: .5 }); }
        };
    })();

    const soundBtn = $('soundBtn');
    function paintSound() {
        soundBtn.setAttribute('aria-pressed', Sfx.on);
        soundBtn.setAttribute('aria-label', Sfx.on ? 'Turn sound off' : 'Turn sound on');
        soundBtn.title = Sfx.on ? 'Sound on' : 'Sound off';
    }
    paintSound();
    soundBtn.addEventListener('click', () => { Sfx.set(!Sfx.on); paintSound(); });

    const hoverSel = 'a, button, [data-hover]';
    if (fine) {
        let lastEl = null;
        document.addEventListener('pointerover', e => {
            const el = e.target.closest(hoverSel);
            if (el && el !== lastEl) Sfx.hover();
            lastEl = el;
        });
    }
    document.addEventListener('pointerdown', e => {
        if (e.target.closest(hoverSel + ', .scrim') && !e.target.closest('#soundBtn')) Sfx.click();
    });
    $('mobileMenuBtn').addEventListener('click', () => {
        $('navLinks').classList.contains('active') ? Sfx.open() : Sfx.close();
    });

    /* ================= Cursor label + per-section colours ================= */
    const ring = document.querySelector('.cursor-ring');
    if (fine && ring) {
        const label = document.createElement('span');
        label.className = 'cursor-label';
        ring.appendChild(label);
        document.addEventListener('pointerover', e => {
            const el = e.target.closest('[data-cursor]');
            if (el) { label.textContent = el.dataset.cursor; ring.classList.add('labelled'); }
        });
        document.addEventListener('pointerout', e => {
            if (e.target.closest('[data-cursor]')) ring.classList.remove('labelled');
        });
    }

    const palette = { home: [185, 120], services: [150, 110], about: [300, 60], contact: [45, -90] };
    const wrap = h => ((h % 360) + 360) % 360;
    function setMode(id) {
        const p = palette[id], T = window.__trail;
        if (!p) return;
        if (T) { T.h = p[0]; T.s = p[1]; }
        root.style.setProperty('--cur-a', 'hsl(' + wrap(p[0]) + ' 100% 66%)');
        root.style.setProperty('--cur-b', 'hsl(' + wrap(p[0] + p[1]) + ' 100% 62%)');
    }
    const fab = $('fab');
    const modeObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            setMode(e.target.id);
            fab.classList.toggle('hide', e.target.id === 'contact');
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section[id]').forEach(sec => modeObs.observe(sec));

    /* ================= Copy buttons ================= */
    const toast = $('toast');
    let toastTimer;
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
    document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
        const v = b.dataset.copy;
        let ok = false;
        try { await navigator.clipboard.writeText(v); ok = true; }
        catch (e) {
            const ta = document.createElement('textarea');
            ta.value = v; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            try { ok = document.execCommand('copy'); } catch (_) {}
            ta.remove();
        }
        showToast(ok ? b.dataset.copyLabel + ' copied' : 'Could not copy. Please copy it manually.');
        if (ok) Sfx.copy();
    }));

    /* ================= Boot sequence ================= */
    (function boot() {
        const el = $('boot');
        if (!root.classList.contains('booting')) { if (el) el.remove(); return; }
        const bar = $('bootBar'), pct = $('bootPct'), line = $('bootLine');
        const steps = [[0, 'Initialising altaverse'], [30, 'Loading interface'], [60, 'Calibrating 3D core'], [92, 'Ready']];
        const MIN = 1900, t0 = performance.now();
        let loaded = document.readyState === 'complete', finished = false;
        addEventListener('load', () => { loaded = true; });
        function leave() {
            try { sessionStorage.setItem('daBoot', '1'); } catch (e) {}
            el.classList.add('done');
            root.classList.add('booting-out');
            root.classList.remove('booting');
            if (window.__startHero) window.__startHero();
            Sfx.boot();
            setTimeout(() => { root.classList.remove('booting-out'); el.remove(); }, 900);
        }
        (function tick(now) {
            if (now - t0 > 5000) loaded = true;
            const t = Math.min(1, (now - t0) / MIN);
            let p = 1 - Math.pow(1 - t, 2.2);
            if (!loaded) p = Math.min(p, 0.92);
            const v = Math.round(p * 100);
            bar.style.strokeDashoffset = 326.7 * (1 - p);
            pct.textContent = v + '%';
            steps.forEach(s => { if (v >= s[0]) line.textContent = s[1]; });
            if (p >= 1 && !finished) { finished = true; leave(); return; }
            requestAnimationFrame(tick);
        })(performance.now());
    })();

    /* ================= 3D hero (Three.js) ================= */
    const stage = $('stage'), canvas = $('glcanvas');
    const ptr = { x: 0, y: 0 };
    let pulse = 0;
    addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; }, { passive: true });
    stage.addEventListener('click', () => { pulse = 1; Sfx.pulse(); });

    function initGL() {
        if (!window.THREE || !canvas) return; /* CSS rings stay as the fallback */
        try {
            const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
            renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
            renderer.setClearColor(0x000000, 0);
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
            camera.position.z = 8.5;
            const group = new THREE.Group();
            scene.add(group);

            /* soft round sprite for glowing points */
            const gc = document.createElement('canvas');
            gc.width = gc.height = 64;
            const g2 = gc.getContext('2d');
            const gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
            gr.addColorStop(0, 'rgba(255,255,255,1)');
            gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
            gr.addColorStop(1, 'rgba(255,255,255,0)');
            g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
            const glow = new THREE.CanvasTexture(gc);

            const wire = (c, o) => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: o });
            const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5, 1), wire(0xc74dbd, 0.32));
            const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.95, 0), wire(0x5ff3ff, 0.24));
            group.add(shell, core);

            /* particle shell */
            const N = innerWidth < 700 ? 380 : 750;
            const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
            const c1 = new THREE.Color(0x5ff3ff), c2 = new THREE.Color(0xff6ec7), tmp = new THREE.Color();
            for (let i = 0; i < N; i++) {
                const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
                const r = 2.7 + Math.random() * 0.55, s = Math.sqrt(1 - u * u);
                pos[i * 3] = r * s * Math.cos(th); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * s * Math.sin(th);
                tmp.copy(c1).lerp(c2, Math.random());
                col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
            }
            const pgeo = new THREE.BufferGeometry();
            pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            pgeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
            const dust = new THREE.Points(pgeo, new THREE.PointsMaterial({
                size: 0.12, map: glow, vertexColors: true, transparent: true,
                depthWrite: false, blending: THREE.AdditiveBlending
            }));
            group.add(dust);

            /* orbit rings with travelling light nodes */
            const rings = [];
            [[3.05, 0xc74dbd, [1.2, 0, 0], 0.5], [3.2, 0x5ff3ff, [0.5, 0.9, 0], -0.7], [2.9, 0x7a3cff, [1.45, 0.4, 0.6], 0.9]]
                .forEach((d, i) => {
                    const g = new THREE.Group();
                    g.rotation.set(d[2][0], d[2][1], d[2][2]);
                    g.add(new THREE.Mesh(new THREE.TorusGeometry(d[0], 0.007, 6, 220),
                        new THREE.MeshBasicMaterial({ color: d[1], transparent: true, opacity: 0.55 })));
                    const ng = new THREE.BufferGeometry();
                    ng.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
                    const node = new THREE.Points(ng, new THREE.PointsMaterial({
                        size: 0.5, map: glow, color: d[1], transparent: true,
                        depthWrite: false, blending: THREE.AdditiveBlending
                    }));
                    g.add(node);
                    group.add(g);
                    rings.push({ R: d[0], spd: d[3], node: node, a: i * 2.1 });
                });

            function resize() {
                const w = canvas.clientWidth, h = canvas.clientHeight;
                if (!w || !h) return;
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                if (reduce) renderer.render(scene, camera);
            }
            new ResizeObserver(resize).observe(canvas);
            resize();

            let visible = true, tx = 0, ty = 0, spin = 0;
            new IntersectionObserver(en => { visible = en[0].isIntersecting; }).observe(stage);

            function frame() {
                requestAnimationFrame(frame);
                if (!visible || document.hidden) return;
                spin += 0.0035 + pulse * 0.02;
                tx += (ptr.y * 0.7 - tx) * 0.06;
                ty += (ptr.x * 1.1 - ty) * 0.06;
                group.rotation.set(tx, spin * 0.6 + ty, 0);
                shell.rotation.y = -spin * 0.8;
                core.rotation.x = spin; core.rotation.z = spin * 0.5;
                rings.forEach(r => {
                    r.a += 0.012 * r.spd;
                    const arr = r.node.geometry.attributes.position;
                    arr.array[0] = Math.cos(r.a) * r.R; arr.array[1] = Math.sin(r.a) * r.R;
                    arr.needsUpdate = true;
                });
                pulse *= 0.95;
                dust.scale.setScalar(1 + pulse * 0.4);
                shell.material.opacity = 0.32 + pulse * 0.5;
                renderer.render(scene, camera);
            }
            if (!reduce) frame();
            stage.classList.add('gl-on');
        } catch (err) { /* WebGL unavailable: keep the CSS rings */ }
    }
    /* three.js is served from this site and fetched after the page has finished loading, so it can
       never hold up the page or the loading screen. The CSS rings stay as the fallback. */
    function loadThree() {
        if (window.THREE) { initGL(); return; }
        const s = document.createElement('script');
        s.src = 'three.min.js';   /* three.js r128, hosted with the site */
        s.async = true;
        s.onload = initGL;
        document.head.appendChild(s);
    }
    if (document.readyState === 'complete') loadThree();
    else addEventListener('load', loadThree);
})();
