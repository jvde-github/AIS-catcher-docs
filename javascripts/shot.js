(function () {
    var legend = document.querySelector('.ais-shot + .ais-steps');
    if (!legend || !('IntersectionObserver' in window)) return;
    var pins = Array.from(legend.previousElementSibling.querySelectorAll('.ais-shot__pin'));
    var items = Array.from(legend.children);
    var still = matchMedia('(prefers-reduced-motion: reduce)');
    var lit = -1, seen = false, held = false, timer;

    function light(n) {
        lit = n;
        [pins, items].forEach(function (list) {
            list.forEach(function (el, i) { el.classList.toggle('is-lit', i === n); });
        });
    }

    function run() {
        clearInterval(timer);
        if (held) return;
        if (!seen || still.matches) return light(-1);
        if (lit < 0) light(0);
        timer = setInterval(function () { light((lit + 1) % items.length); }, 2000);
    }

    [pins, items].forEach(function (list) {
        list.forEach(function (el, i) {
            el.addEventListener('pointerenter', function () { held = true; light(i); run(); });
            el.addEventListener('pointerleave', function () { held = false; run(); });
        });
    });
    still.addEventListener('change', run);
    new IntersectionObserver(function (entries) {
        seen = entries.pop().isIntersecting;
        run();
    }, { threshold: 1 }).observe(legend);
})();
