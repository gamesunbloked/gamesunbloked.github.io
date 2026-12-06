// Game player: "Play now" start screen, share, theater mode and fullscreen.
// The game iframe has no src until the visitor presses Play now (data-src holds the URL).
(function () {
    var player = document.querySelector(".game-player");
    if (!player) return;

    var frame = player.querySelector("#gameFrame");
    var box = player.querySelector(".game-iframe-container");
    var start = player.querySelector(".gp-start");
    var playBtn = player.querySelector(".gp-play");
    var shareBtn = player.querySelector(".gp-share");
    var shareMenu = player.querySelector(".gp-share-menu");
    var theaterBtn = player.querySelector(".gp-theater");
    var fullBtn = player.querySelector(".gp-full");
    var row = player.closest(".row");

    function startGame() {
        if (!frame || frame.getAttribute("src")) return;
        frame.setAttribute("src", frame.getAttribute("data-src"));
        if (start) start.hidden = true;
        player.classList.add("is-playing");
        frame.focus();
    }

    if (playBtn) playBtn.addEventListener("click", startGame);

    // ---- fullscreen (the game box, so it works before and after starting) ----
    function isFull() {
        return document.fullscreenElement || document.webkitFullscreenElement;
    }

    if (fullBtn) {
        fullBtn.addEventListener("click", function () {
            if (isFull()) {
                (document.exitFullscreen || document.webkitExitFullscreen).call(document);
                return;
            }
            startGame();
            var req = box.requestFullscreen || box.webkitRequestFullscreen || box.msRequestFullscreen;
            if (req) req.call(box);
        });
    }

    function syncFull() {
        var on = !!isFull();
        player.classList.toggle("is-fullscreen", on);
        if (fullBtn) {
            fullBtn.setAttribute("aria-label", on ? "Exit fullscreen" : "Fullscreen");
            fullBtn.title = on ? "Exit fullscreen" : "Fullscreen";
        }
    }
    document.addEventListener("fullscreenchange", syncFull);
    document.addEventListener("webkitfullscreenchange", syncFull);

    // ---- theater mode: player uses the full page width ----
    function setTheater(on) {
        if (!row) return;
        row.classList.toggle("is-theater", on);
        if (theaterBtn) {
            theaterBtn.setAttribute("aria-pressed", on ? "true" : "false");
            theaterBtn.title = on ? "Default view" : "Theater mode";
            theaterBtn.setAttribute("aria-label", theaterBtn.title);
        }
    }

    if (theaterBtn) {
        theaterBtn.addEventListener("click", function () {
            setTheater(!row.classList.contains("is-theater"));
            player.scrollIntoView({ block: "start", behavior: "smooth" });
        });
    }

    // ---- share: native share sheet when available, otherwise a small menu ----
    var pageUrl = location.href.split("#")[0];
    var gameName = (player.querySelector(".single-title") || {}).textContent || document.title;

    function closeMenu() {
        if (!shareMenu) return;
        shareMenu.hidden = true;
        shareBtn.setAttribute("aria-expanded", "false");
    }

    if (shareBtn && shareMenu) {
        var enc = encodeURIComponent(pageUrl);
        var encText = encodeURIComponent("Play " + gameName.trim() + " unblocked");
        shareMenu.querySelector(".gp-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + enc;
        shareMenu.querySelector(".gp-x").href = "https://twitter.com/intent/tweet?url=" + enc + "&text=" + encText;

        shareBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
                navigator.share({ title: gameName.trim(), url: pageUrl }).catch(function () {});
                return;
            }
            var open = shareMenu.hidden;
            shareMenu.hidden = !open;
            shareBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });

        shareMenu.querySelector(".gp-copy").addEventListener("click", function () {
            var btn = this;
            function done() {
                var label = btn.querySelector("span");
                var old = label.textContent;
                label.textContent = "Link copied";
                setTimeout(function () { label.textContent = old; closeMenu(); }, 1200);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(pageUrl).then(done, function () { window.prompt("Copy this link:", pageUrl); });
            } else {
                window.prompt("Copy this link:", pageUrl);
            }
        });

        document.addEventListener("click", function (e) {
            if (!shareMenu.hidden && !shareMenu.contains(e.target)) closeMenu();
        });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        closeMenu();
        if (row && row.classList.contains("is-theater") && !isFull()) setTheater(false);
    });
})();
