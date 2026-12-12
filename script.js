const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== 1. Aktivní tečka a odkaz podle sekce =====
const dotLinks = document.querySelectorAll('.dot-link');
const navLinks = document.querySelectorAll('#mainNav .nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        dotLinks.forEach(l => l.classList.toggle('active', l.dataset.section === id));
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
    });
}, { rootMargin: '-45% 0px -45% 0px' });

document.querySelectorAll('section').forEach(s => sectionObserver.observe(s));

// mobilní menu se po kliknutí na odkaz zavře
document.querySelectorAll('#navbarNav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
        const menu = document.getElementById('navbarNav');
        if (menu.classList.contains('show') && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
});


// ===== 2. Postupné odhalování (jen jednou) =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('active');
        entry.target.querySelectorAll('.tech-card').forEach(fillBar);
        revealObserver.unobserve(entry.target);
    });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


// ===== 3. Lišty dovedností: vyplnění a počítání procent =====
function fillBar(card) {
    const level = +card.dataset.level;
    const bar = card.querySelector('.tech-bar span');
    const pct = card.querySelector('.tech-pct');
    setTimeout(() => { bar.style.width = level + '%'; }, 150);

    if (reduceMotion) { pct.textContent = level + ' %'; return; }
    const start = performance.now();
    const step = (now) => {
        const t = Math.min((now - start) / 1400, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        pct.textContent = Math.round(level * eased) + ' %';
        if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}


// ===== 4. Přepisování úvodního slova =====
const words = ['Michal Poncza', 'programátor', 'AI nadšenec', 'student informatiky'];
const typeTarget = document.getElementById('typewriter');
let wordIndex = 0, charIndex = 0, isDeleting = false;

function typeEffect() {
    const word = words[wordIndex];
    charIndex += isDeleting ? -1 : 1;
    typeTarget.textContent = word.substring(0, charIndex);

    let delay = isDeleting ? 45 : 95;
    if (!isDeleting && charIndex === word.length) { delay = 2200; isDeleting = true; }
    else if (isDeleting && charIndex === 0) { isDeleting = false; wordIndex = (wordIndex + 1) % words.length; delay = 400; }
    setTimeout(typeEffect, delay);
}
if (reduceMotion) typeTarget.textContent = words[0];
else typeEffect();


// ===== 5. Okno editoru: kód se sám dopíše =====
// každý řádek = seznam [třída, text]; třídy barví syntaxi
const codeLines = [
    [['k', 'class '], ['f', 'Michal'], ['', ':']],
    [['', '    studium = '], ['s', '"Informatika"']],
    [['', '    mesto = '], ['s', '"Ostrava"']],
    [['', '    jazyky = ['], ['s', '"Python"'], ['', ', '], ['s', '"C/C++"'], ['', ', '], ['s', '"Java"'], ['', ']']],
    [['', '    nastroje = ['], ['s', '"Git"'], ['', ', '], ['s', '"Oracle"'], ['', ', '], ['s', '"Figma"'], ['', ']']],
    [['', '']],
    [['', '    '], ['k', 'def '], ['f', 'kontakt'], ['', '(self):']],
    [['', '        '], ['k', 'return '], ['s', '"prihlasmetam@seznam.cz"']],
    [['', '']],
    [['c', '# hledám nové projekty'], ['', ' '], ['n', '✓']]
];

const codeEl = document.getElementById('code-typed');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function renderCode(chars) {
    let left = chars, html = '';
    for (const line of codeLines) {
        for (const [cls, text] of line) {
            if (left <= 0) break;
            const part = text.slice(0, left);
            left -= part.length;
            html += cls ? `<span class="tok-${cls}">${esc(part)}</span>` : esc(part);
        }
        if (left <= 0) break;
        html += '\n';
        left -= 1;
    }
    codeEl.innerHTML = html;
}

const totalChars = codeLines.reduce((n, line) => n + line.reduce((m, [, t]) => m + t.length, 0) + 1, 0);
if (reduceMotion) renderCode(totalChars);
else {
    let shown = 0;
    setTimeout(function typeCode() {
        shown += 2;
        renderCode(shown);
        if (shown < totalChars) setTimeout(typeCode, 28);
    }, 700);
}


// ===== 6. Vypisování nadpisů sekcí (jednou) =====
const headObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        headObserver.unobserve(el);
        if (reduceMotion) return;
        const text = el.dataset.text;
        el.textContent = '';
        let i = 0;
        const timer = setInterval(() => {
            el.textContent = text.slice(0, ++i);
            if (i >= text.length) clearInterval(timer);
        }, 55);
    });
}, { threshold: 0.6 });

document.querySelectorAll('.scroll-type').forEach(el => headObserver.observe(el));


// ===== 7. Kontakt =====
document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Zkopírováno'; }
        catch (e) { btn.textContent = 'Nejde kopírovat'; }
        setTimeout(() => { btn.textContent = 'Kopírovat'; }, 2000);
    });
});

const form = document.querySelector('.contact-form');
const statusEl = form.querySelector('.form-status');
const setStatus = (text, type = '') => { statusEl.textContent = text; statusEl.className = 'form-status ' + type; };

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('.form-control')];
    fields.forEach(f => f.classList.toggle('is-invalid', !f.checkValidity()));
    const bad = fields.find(f => !f.checkValidity());
    if (bad) {
        setStatus(bad.type === 'email' && bad.value ? 'E-mailová adresa nemá správný tvar.' : 'Vyplňte prosím jméno, e-mail i zprávu.', 'err');
        bad.focus();
        return;
    }

    const data = new FormData(form);

    // dokud není nastavený Formspree, otevře se e-mailový program
    if (form.action.includes('TVOJE_ID_ZDE')) {
        const body = `${data.get('message')}\n\n${data.get('name')}\n${data.get('email')}`;
        window.location.href = `mailto:prihlasmetam@seznam.cz?subject=${encodeURIComponent('Zpráva z webu od ' + data.get('name'))}&body=${encodeURIComponent(body)}`;
        setStatus('Otevřel se váš e-mailový program. Zprávu stačí odeslat.', 'ok');
        return;
    }

    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    setStatus('Odesílám…');
    try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        setStatus('Zpráva odeslaná. Ozvu se vám na e-mail.', 'ok');
    } catch (err) {
        setStatus('Zprávu se nepodařilo odeslat. Napište mi prosím na prihlasmetam@seznam.cz.', 'err');
    } finally {
        btn.disabled = false;
    }
});

form.querySelectorAll('.form-control').forEach(f => {
    f.addEventListener('input', () => { if (f.checkValidity()) f.classList.remove('is-invalid'); });
});


// ===== 8. Minihra: Chyť bug =====
(() => {
    const canvas = document.getElementById('game');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const stage = canvas.parentElement;
    const overlay = document.querySelector('[data-overlay]');
    const msg = document.querySelector('[data-msg]');
    const startBtn = document.querySelector('[data-start]');
    const scoreEl = document.querySelector('[data-score]');
    const bestEl = document.querySelector('[data-best]');
    const comboEl = document.querySelector('[data-combo]');
    const timeEl = document.querySelector('[data-time]');

    const GAME_TIME = 30;
    let W = 0, H = 0;
    let objs = [], fx = [], splats = [];
    let state = 'idle', timeLeft = GAME_TIME, spawnIn = 0, last = 0;
    let score = 0, streak = 0, hits = 0, misses = 0, escaped = 0;
    let best = 0;
    try { best = +localStorage.getItem('bug-best') || 0; } catch (e) { /* bez úložiště */ }
    bestEl.textContent = best;

    // kód v pozadí herní plochy
    const codeLines = [
        [['k', 'import '], ['', 'random']], [['', '']],
        [['k', 'def '], ['f', 'nacti_data'], ['', '(soubor):']],
        [['', '    '], ['k', 'with '], ['f', 'open'], ['', '(soubor) '], ['k', 'as '], ['', 'f:']],
        [['', '        '], ['k', 'return '], ['', '[r.strip() '], ['k', 'for '], ['', 'r '], ['k', 'in '], ['', 'f]']], [['', '']],
        [['k', 'class '], ['f', 'Uloziste'], ['', ':']],
        [['', '    '], ['k', 'def '], ['f', '__init__'], ['', '(self, cesta):']],
        [['', '        self.cesta = cesta']],
        [['', '        self.svazky = []']], [['', '']],
        [['', '    '], ['k', 'def '], ['f', 'uloz'], ['', '(self, data):']],
        [['', '        offset = '], ['f', 'len'], ['', '(self.svazky)']],
        [['', '        self.svazky.'], ['f', 'append'], ['', '(data)']],
        [['', '        '], ['k', 'return '], ['', 'offset']], [['', '']],
        [['k', 'if '], ['', '__name__ == '], ['s', '"__main__"'], ['', ':']],
        [['', '    u = '], ['f', 'Uloziste'], ['', '('], ['s', '"data/"'], ['', ')']],
        [['', '    '], ['f', 'print'], ['', '(u.'], ['f', 'uloz'], ['', '('], ['s', '"ahoj"'], ['', '))']]
    ];
    document.querySelector('.game-code').innerHTML = codeLines
        .map(line => line.map(([c, t]) => c ? `<span class="tok-${c}">${t}</span>` : t).join(''))
        .join('\n');

    function resize() {
        const dpr = window.devicePixelRatio || 1;
        W = stage.clientWidth; H = stage.clientHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const rand = (a, b) => a + Math.random() * (b - a);
    const multiplier = () => streak >= 12 ? 3 : streak >= 5 ? 2 : 1;

    function updateHud() {
        scoreEl.textContent = score;
        comboEl.textContent = '×' + multiplier();
        timeEl.textContent = Math.ceil(timeLeft);
        timeEl.parentElement.classList.toggle('is-low', state === 'run' && timeLeft <= 5);
    }

    // nový bug vyleze z jedné hrany a míří k protější
    function spawn() {
        const progress = 1 - timeLeft / GAME_TIME;           // 0 → 1 během hry
        const r = Math.random();
        const type = r < 0.08 ? 'gold' : r < 0.2 ? 'feature' : 'bug';
        const edge = Math.floor(Math.random() * 4);
        const m = 30;
        const from = [[rand(0, W), -m], [W + m, rand(0, H)], [rand(0, W), H + m], [-m, rand(0, H)]][edge];
        const to = [[rand(0, W), H + m], [-m, rand(0, H)], [rand(0, W), -m], [W + m, rand(0, H)]][edge];
        const base = type === 'gold' ? 230 : type === 'feature' ? 55 : 70 + progress * 110;
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
        objs.push({
            type, x: from[0], y: from[1],
            dx: (to[0] - from[0]) / len, dy: (to[1] - from[1]) / len,
            speed: base * rand(.85, 1.2),
            phase: rand(0, 6.28), wobble: type === 'feature' ? 0 : rand(18, 40),
            t: 0, size: type === 'feature' ? 1 : rand(.9, 1.15)
        });
    }

    function pop(x, y, text, color) {
        fx.push({ kind: 'text', x, y, text, color, life: 1 });
        for (let i = 0; i < 12; i++) {
            const a = rand(0, 6.28), v = rand(1.2, 4);
            fx.push({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color, life: 1 });
        }
    }

    function hit(e) {
        if (state !== 'run') return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        const reach = e.pointerType === 'touch' ? 34 : 26;

        // nejbližší objekt pod kurzorem (bere se i kousek vedle, ať to není frustrující)
        let target = null, bestD = Infinity;
        for (const o of objs) {
            const d = Math.hypot(o.x - x, o.y - y) - (o.type === 'feature' ? 14 : 0);
            if (d < reach * o.size && d < bestD) { bestD = d; target = o; }
        }

        if (!target) {
            misses++; streak = 0;
            fx.push({ kind: 'ring', x, y, life: 1 });
            updateHud();
            return;
        }

        objs = objs.filter(o => o !== target);
        if (target.type === 'feature') {
            score = Math.max(0, score - 3); streak = 0; misses++;
            pop(target.x, target.y, '-3 feature', '#28C840');
        } else {
            hits++; streak++;
            const pts = (target.type === 'gold' ? 5 : 1) * multiplier();
            score += pts;
            const color = target.type === 'gold' ? '#FEBC2E' : '#FF5F57';
            pop(target.x, target.y, '+' + pts, color);
            splats.push({ x: target.x, y: target.y, color, life: 1, r: rand(14, 20) });
        }
        updateHud();
    }

    function start() {
        resize();
        objs = []; fx = []; splats = [];
        score = 0; streak = 0; hits = 0; misses = 0; escaped = 0;
        timeLeft = GAME_TIME; spawnIn = 0;
        state = 'run';
        overlay.hidden = true;
        updateHud();
    }

    function end() {
        state = 'over';
        objs = [];
        const record = score > best;
        if (record) {
            best = score; bestEl.textContent = best;
            try { localStorage.setItem('bug-best', best); } catch (e) { /* nic */ }
        }
        const shots = hits + misses;
        const acc = shots ? Math.round(hits / shots * 100) : 0;
        const word = score === 1 ? 'bod' : score >= 2 && score <= 4 ? 'body' : 'bodů';
        msg.innerHTML = `<strong>${score} ${word}</strong>${record && score > 0 ? 'Nový rekord!' : 'Čas vypršel.'}<em>Zásahy ${hits}, přesnost ${acc} %, uteklo ${escaped}</em>`;
        startBtn.textContent = 'Hrát znovu';
        overlay.hidden = false;
        updateHud();
    }

    // ---- kreslení ----
    function drawBug(o, now) {
        const color = o.type === 'gold' ? '#FEBC2E' : '#FF5F57';
        const r = 11 * o.size;
        const ang = Math.atan2(o.vy, o.vx) + Math.PI / 2;
        const step = Math.sin(now / 55 + o.phase) * r * .25;
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(ang);
        if (o.type === 'gold') { ctx.shadowColor = '#FEBC2E'; ctx.shadowBlur = 16; }
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for (const s of [-1, 1]) {
            for (const k of [-1, 0, 1]) {
                ctx.beginPath();
                ctx.moveTo(s * r * .5, k * r * .5);
                ctx.lineTo(s * r * 1.25, k * r * .7 + (k === 0 ? -step : step) * s);
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.moveTo(s * r * .2, -r * .9);
            ctx.lineTo(s * r * .6, -r * 1.5 + step * .5);
            ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.ellipse(0, r * .15, r * .65, r * .85, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -r * .72, r * .38, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, -r * .4); ctx.lineTo(0, r); ctx.stroke();
        ctx.restore();
    }

    function drawFeature(o) {
        const w = 92, h = 28;
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.fillStyle = 'rgba(40,200,64,.14)';
        ctx.strokeStyle = '#28C840'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-w / 2, -h / 2, w, h, 14) : ctx.rect(-w / 2, -h / 2, w, h);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#28C840';
        ctx.font = '600 13px "JetBrains Mono Variable", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('✓ feature', 0, 1);
        ctx.restore();
    }

    function loop(now) {
        const dt = Math.min((now - last) / 1000, 0.05); // max 50 ms, při skrytém panelu hra stojí
        last = now;

        if (state === 'run') {
            timeLeft -= dt;
            if (timeLeft <= 0) { timeLeft = 0; end(); }
            spawnIn -= dt;
            const progress = 1 - timeLeft / GAME_TIME;
            if (spawnIn <= 0 && objs.length < 4 + progress * 7) {
                spawn();
                spawnIn = rand(.75, 1.05) - progress * .5;
            }
            for (const o of objs) {
                o.t += dt;
                // pohyb po přímce + vlnění do stran
                const side = Math.sin(o.t * 4 + o.phase) * o.wobble;
                const bx = (o.bx ?? o.x) + o.dx * o.speed * dt;
                const by = (o.by ?? o.y) + o.dy * o.speed * dt;
                o.bx = bx; o.by = by;
                const nx = bx - o.dy * side, ny = by + o.dx * side;
                o.vx = nx - o.x; o.vy = ny - o.y;
                o.x = nx; o.y = ny;
            }
            const inside = o => o.x > -60 && o.y > -60 && o.x < W + 60 && o.y < H + 60;
            const gone = objs.filter(o => !inside(o) && o.type !== 'feature').length;
            objs = objs.filter(inside);
            if (gone) { escaped += gone; streak = 0; } // utekl bug: série se ruší
            if (Math.ceil(timeLeft) !== +timeEl.textContent) updateHud();
            comboEl.textContent = '×' + multiplier();
        }

        ctx.clearRect(0, 0, W, H);
        for (const s of splats) {
            ctx.globalAlpha = s.life * .55;
            ctx.fillStyle = s.color;
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1.6 - s.life * .6), 0, Math.PI * 2); ctx.fill();
            s.life -= dt * .7;
        }
        splats = splats.filter(s => s.life > 0);
        ctx.globalAlpha = 1;

        for (const o of objs) o.type === 'feature' ? drawFeature(o) : drawBug(o, now);

        for (const f of fx) {
            ctx.globalAlpha = Math.max(f.life, 0);
            if (f.kind === 'dot') {
                f.x += f.vx; f.y += f.vy; f.vx *= .9; f.vy *= .9;
                ctx.fillStyle = f.color; ctx.fillRect(f.x - 2, f.y - 2, 4, 4);
                f.life -= dt * 2.4;
            } else if (f.kind === 'ring') {
                ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(f.x, f.y, 8 + (1 - f.life) * 16, 0, Math.PI * 2); ctx.stroke();
                f.life -= dt * 3;
            } else {
                ctx.fillStyle = f.color;
                ctx.font = '800 20px "Onest Variable", sans-serif';
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(f.text, f.x, f.y - 18 - (1 - f.life) * 30);
                f.life -= dt * 1.5;
            }
        }
        fx = fx.filter(f => f.life > 0);
        ctx.globalAlpha = 1;

        requestAnimationFrame(loop);
    }

    startBtn.addEventListener('click', start);
    canvas.addEventListener('pointerdown', hit);
    window.addEventListener('resize', resize);
    resize();
    updateHud();
    requestAnimationFrame(t => { last = t; loop(t); });
})();
