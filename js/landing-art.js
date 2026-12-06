(function () {
	'use strict';

	var W = 30;
	var APPLE = 'O';
	var BRANCH_ROW = 3;
	var BRANCH_COL = 6; // leftmost branch: "  ,%%%O ..."
	var GROUND_ROW = 8;

	// Straight drop in BRANCH_COL
	var FALL_PATH = [
		[4, BRANCH_COL],
		[5, BRANCH_COL],
		[6, BRANCH_COL],
		[7, BRANCH_COL],
		[8, BRANCH_COL]
	];

	var BASE = [
		'      %%%,%%%%%%%         ',
		"       ,'%% \\\\-*%%%%%%%   ",
		' ;%%%%%*%   _%%%%"        ',
		'  ,%%%       \\(_.*%%%%.   ',
		'  % *%%, ,%%%%*(    \'     ',
		'%^     ,*%%% )\\|,%%*%,_   ',
		'     *%    \\/ #).-"*%%*   ',
		'         _.) ,/ *%,       ',
		' _________/)#(_____________'
	].map(function (line) {
		return (line + '                              ').slice(0, W);
	});

	function cloneRows(rows) {
		return rows.slice();
	}

	function setChar(rows, r, c, ch) {
		if (r < 0 || r >= rows.length || c < 0 || c >= W) return;
		rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1);
	}

	function withApple(rows, r, c) {
		var out = cloneRows(rows);
		setChar(out, r, c, APPLE);
		return out;
	}

	function clearBranch(rows) {
		var out = cloneRows(rows);
		// leave the left branch tip empty where the apple was
		setChar(out, BRANCH_ROW, BRANCH_COL, ' ');
		return out;
	}

	function shake(rows, dx) {
		var out = [];
		for (var i = 0; i < rows.length; i++) {
			if (i === GROUND_ROW) {
				out.push(rows[i]);
				continue;
			}
			var line = rows[i];
			if (dx > 0) out.push((' ' + line).slice(0, W));
			else if (dx < 0) out.push((line.slice(1) + ' ').slice(0, W));
			else out.push(line);
		}
		return out;
	}

	function escapeHtml(s) {
		return s
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;');
	}

	function render(el, rows) {
		var html = rows.map(function (line) {
			return escapeHtml(line).replace(
				APPLE,
				'<span class="landing-apple">' + APPLE + '</span>'
			);
		}).join('\n');
		el.innerHTML = html;
	}

	function wait(ms) {
		return new Promise(function (resolve) { setTimeout(resolve, ms); });
	}

	async function play(el) {
		var resting = withApple(BASE, BRANCH_ROW, BRANCH_COL);
		render(el, resting);
		await wait(800);

		var shakePattern = [1, 0, -1, 0, 1, -1, 0, 1, 0, -1, 0];
		for (var i = 0; i < shakePattern.length; i++) {
			var dx = shakePattern[i];
			render(el, withApple(shake(BASE, dx), BRANCH_ROW, BRANCH_COL + dx));
			await wait(95);
		}

		render(el, resting);
		await wait(320);

		render(el, clearBranch(BASE));
		await wait(140);

		for (var f = 0; f < FALL_PATH.length; f++) {
			var pos = FALL_PATH[f];
			render(el, withApple(clearBranch(BASE), pos[0], pos[1]));
			await wait(f === FALL_PATH.length - 1 ? 180 : 130);
		}

		var bounce = FALL_PATH[FALL_PATH.length - 2];
		render(el, withApple(clearBranch(BASE), bounce[0], bounce[1]));
		await wait(110);

		var land = FALL_PATH[FALL_PATH.length - 1];
		render(el, withApple(clearBranch(BASE), land[0], land[1]));
	}

	var STORAGE_KEY = 'landing-art-played';

	function finalFrame() {
		var land = FALL_PATH[FALL_PATH.length - 1];
		return withApple(clearBranch(BASE), land[0], land[1]);
	}

	function hasPlayed() {
		try {
			return window.localStorage.getItem(STORAGE_KEY) === '1';
		} catch (e) {
			return false;
		}
	}

	function markPlayed() {
		try {
			window.localStorage.setItem(STORAGE_KEY, '1');
		} catch (e) {
			/* private mode / blocked storage — ignore */
		}
	}

	function setCredit(returning) {
		var credit = document.getElementById('landing-art-credit');
		if (!credit) return;
		credit.hidden = false;
		credit.textContent = returning
			? 'art by Joris Bellenger'
			: 'art by Joris Bellenger · animated by me';
	}

	document.addEventListener('DOMContentLoaded', function () {
		var el = document.getElementById('landing-art');
		if (!el) return;

		var returning = hasPlayed();
		setCredit(returning);

		var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || returning) {
			render(el, finalFrame());
			if (!returning) markPlayed();
			return;
		}

		play(el).then(markPlayed);
	});
})();
