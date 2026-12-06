/**
 * Click (or Enter/Space) to pause/resume a looping figure video.
 *
 * Markup:
 *   <div class="pausable-gif" title="Click to pause">
 *     <video src="..." autoplay muted loop playsinline></video>
 *   </div>
 */
(function () {
    'use strict';

    function sync(wrap, video) {
        var paused = video.paused;
        wrap.classList.toggle('is-paused', paused);
        wrap.setAttribute('aria-pressed', paused ? 'true' : 'false');
        wrap.title = paused ? 'Click to play' : 'Click to pause';
    }

    function toggle(wrap, video) {
        if (video.paused) {
            var playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(function () {});
            }
        } else {
            video.pause();
        }
        sync(wrap, video);
    }

    document.querySelectorAll('.pausable-gif').forEach(function (wrap) {
        var video = wrap.querySelector('video');
        if (!video) return;

        video.controls = false;
        video.disablePictureInPicture = true;
        wrap.setAttribute('role', 'button');
        wrap.setAttribute('tabindex', '0');
        if (!wrap.title) wrap.title = 'Click to pause';
        sync(wrap, video);

        wrap.addEventListener('click', function () {
            toggle(wrap, video);
        });
        wrap.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle(wrap, video);
            }
        });
        video.addEventListener('play', function () { sync(wrap, video); });
        video.addEventListener('pause', function () { sync(wrap, video); });
    });
})();
