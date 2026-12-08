(function () {
    "use strict";

    const themeKey = "site-theme";
    const root = document.documentElement;
    const themeToggle = document.getElementById("theme-toggle");

    function updateThemeLabel() {
        document.getElementById("theme-label").textContent =
            root.dataset.theme === "light" ? "Dark mode" : "Light mode";
    }

    updateThemeLabel();
    themeToggle.hidden = false;
    themeToggle.addEventListener("click", () => {
        const theme = root.dataset.theme === "light" ? "dark" : "light";
        root.dataset.theme = theme;
        updateThemeLabel();
        try {
            localStorage.setItem(themeKey, theme);
        } catch {
            // The theme still works for the current page when storage is blocked.
        }
    });

    const commandMenu = document.querySelector("[data-command-menu]");
    if (commandMenu) {
        const commands = Array.from(commandMenu.querySelectorAll("a"));
        const directions = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 };

        commandMenu.addEventListener("keydown", (event) => {
            if (!Object.hasOwn(directions, event.key) || event.altKey || event.ctrlKey ||
                event.metaKey || event.shiftKey) {
                return;
            }
            const index = commands.indexOf(event.target);
            if (index !== -1) {
                event.preventDefault();
                commands[(index + directions[event.key] + commands.length) % commands.length].focus();
            }
        });
    }

    const searchInput = document.getElementById("blog-search-input");
    if (searchInput) {
        const cards = Array.from(document.querySelectorAll("#pokedex .poke-card"));
        const searchableText = cards.map((card) => card.textContent.replace(/\s+/g, " ").toLowerCase());
        const meta = document.getElementById("blog-search-meta");
        const emptyState = document.getElementById("blog-search-empty");

        function updateSearch() {
            const term = searchInput.value.trim().toLowerCase();
            let visibleCount = 0;
            cards.forEach((card, index) => {
                const matches = searchableText[index].includes(term);
                card.hidden = !matches;
                if (matches) {
                    visibleCount += 1;
                }
            });
            meta.textContent = term
                ? `Showing ${visibleCount} of ${cards.length} entries`
                : `Showing ${cards.length} entries`;
            emptyState.hidden = visibleCount !== 0;
        }

        searchInput.disabled = false;
        searchInput.addEventListener("input", updateSearch);
        window.addEventListener("pageshow", updateSearch);
        updateSearch();

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const loader = document.querySelector(".pokedex-loader");
            const label = loader.querySelector("#pokedex-loader-text");
            const progress = loader.querySelector("progress");
            const steps = ["Booting Pokedex", "Syncing entries", "Indexing logs", "Preparing display"];
            let index = 0;
            loader.hidden = false;
            const timer = window.setInterval(() => {
                index += 1;
                progress.value = index * 25;
                if (index === steps.length) {
                    window.clearInterval(timer);
                    loader.hidden = true;
                } else {
                    label.textContent = steps[index];
                }
            }, 150);
        }
    }

    const nowPlaying = document.querySelector("[data-now-playing]");
    if (nowPlaying) {
        const listener = "easw3r";

        function showTrackFallback(message) {
            const profile = document.createElement("a");
            profile.href = `https://www.last.fm/user/${listener}`;
            profile.textContent = "View on Last.fm";
            nowPlaying.replaceChildren(`${message} · `, profile);
        }

        async function showRecentTrack() {
            const parameters = new URLSearchParams({
                method: "user.getrecenttracks",
                user: listener,
                api_key: "b8ceb8a6de64edcbba90e86730f0efef",
                format: "json",
                limit: "1",
            });
            const request = new AbortController();
            const timeout = window.setTimeout(() => request.abort(), 8000);

            try {
                const response = await fetch(`https://ws.audioscrobbler.com/2.0/?${parameters}`, {
                    signal: request.signal,
                });
                if (!response.ok) {
                    throw new Error("Last.fm request failed");
                }
                const data = await response.json();
                if (data.error) {
                    throw new Error("Last.fm returned an API error");
                }
                const track = data.recenttracks?.track?.[0];
                if (!track?.name || !track.artist?.["#text"]) {
                    showTrackFallback("🎵 No recent tracks");
                    return;
                }
                const song = `${track.name} - ${track.artist["#text"]}`;
                const status = track["@attr"]?.nowplaying === "true" ? "Now Playing" : "Last Played";
                nowPlaying.textContent = `🎵 ${status}: "${song}"`;
            } catch {
                showTrackFallback("🎵 Unable to fetch song");
            } finally {
                window.clearTimeout(timeout);
            }
        }

        showRecentTrack();
    }
})();
