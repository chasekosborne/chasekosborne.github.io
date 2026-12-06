/**
 * Click-to-copy email links.
 *
 * Any <a href="mailto:..." data-email="..."> copies the address instead of
 * opening a mail client. If the link is followed by a .copy-status element,
 * a confirmation is shown there; otherwise the link briefly flashes its
 * .copied color so surrounding text doesn't shift.
 * Falls back to the mailto: link if the clipboard is unavailable.
 */
(function () {
    'use strict';

    function legacyCopy(text) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(area);
        return ok;
    }

    function statusFor(link) {
        var next = link.nextElementSibling;
        return next && next.classList.contains('copy-status') ? next : null;
    }

    function init() {
        document.querySelectorAll('a[data-email]').forEach(function (link) {
            var status = statusFor(link);
            var timer;

            link.addEventListener('click', async function (e) {
                e.preventDefault();
                var email = link.dataset.email;
                var copied = false;
                try {
                    await navigator.clipboard.writeText(email);
                    copied = true;
                } catch (err) {
                    copied = legacyCopy(email);
                }
                if (!copied) {
                    window.location.href = link.href;
                    return;
                }
                clearTimeout(timer);
                if (status) {
                    status.textContent = '\u2713 copied to clipboard';
                    status.classList.add('visible');
                    timer = setTimeout(function () { status.classList.remove('visible'); }, 2500);
                } else {
                    link.classList.add('copied');
                    link.title = 'Copied!';
                    timer = setTimeout(function () {
                        link.classList.remove('copied');
                        link.title = 'Click to copy';
                    }, 1200);
                }
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
