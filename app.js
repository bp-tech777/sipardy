/* ==========================================================================
   SIPARDY — Classic Jeopardy Scoring + Drinking Engine + WebRTC Phones & Host Remote
   Zero-build static app for GitHub Pages
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    CUSTOM_BOARDS: "sipardy_custom_boards_v1",
    PLAYERS: "sipardy_players_v1",
    ACTIVE_GAME: "sipardy_active_game_v2",
    SOUND: "sipardy_sound_v1",
    PHONE_NAME: "sipardy_phone_name_v1",
    PHONE_DRINKER: "sipardy_phone_drinker_v1"
  };

  const ROOM_PREFIX = "sipardy-v3-";
  const ROOM_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  const PEER_CONFIG = {
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:global.stun.twilio.com:3478" }
      ]
    }
  };

  const AVATAR_COLORS = [
    "#e7ae3e", "#4c8df6", "#26be7b", "#e56b8c",
    "#9c7cf4", "#38bdf8", "#f59e0b", "#34d399",
    "#fb7185", "#a3e635"
  ];

  /* ==================== CRISP SVG ICONS ==================== */
  const ICONS = {
    soundOn: `<svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    soundOff: `<svg class="ic" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
    edit: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    download: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    trash: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    phone: `<svg class="ic ic-sm" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/></svg>`,
    image: `<svg class="ic ic-sm" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    audio: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    video: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
    check: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`,
    x: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
  };

  /* ==================== BUILT-IN STARTER BOARDS ==================== */
  const BUILTIN_BOARDS = [
    {
      id: "builtin-pub-night",
      source: "builtin",
      title: "Pub Night Mix",
      subtitle: "Classic 5×5 trivia — 100 to 500 points (1–5 sips)",
      categories: [
        {
          name: "Booze & Brews",
          questions: [
            { points: 100, sips: 1, question: "What spirit is the main liquor in a classic Mojito?", answer: "White Rum" },
            { points: 200, sips: 2, question: "Which country is the birthplace of Guinness stout?", answer: "Ireland" },
            { points: 300, sips: 3, question: "What plant is authentic Tequila distilled from?", answer: "Blue Agave" },
            { points: 400, sips: 4, question: "What three equal-part ingredients make up a classic Negroni?", answer: "Gin, Campari, and Sweet Vermouth" },
            {
              points: 500, sips: 5,
              question: "True or False: By U.S. law, Bourbon whiskey must be produced in Kentucky?",
              answer: "False",
              note: "Legally it can be made anywhere in the United States, though ~95% comes from Kentucky."
            }
          ]
        },
        {
          name: "Movies & TV",
          questions: [
            { points: 100, sips: 1, question: "What is the name of the coffee shop in the sitcom 'Friends'?", answer: "Central Perk" },
            { points: 200, sips: 2, question: "In 'The Matrix', which color pill does Neo choose to take?", answer: "The Red Pill" },
            { points: 300, sips: 3, question: "Who directed 'Inception', 'Interstellar', and 'Oppenheimer'?", answer: "Christopher Nolan" },
            { points: 400, sips: 4, question: "Which 2019 South Korean thriller was the first non-English film to win Best Picture at the Oscars?", answer: "Parasite" },
            { points: 500, sips: 5, question: "In 'Breaking Bad' and 'Better Call Saul', what is Saul Goodman's real birth name?", answer: "Jimmy McGill (James Morgan McGill)" }
          ]
        },
        {
          name: "Music & Lyrics",
          questions: [
            { points: 100, sips: 1, question: "Finish the opening lyric: 'Is this the real life? Is this just ___?'", answer: "Fantasy", note: "Bohemian Rhapsody — Queen" },
            { points: 200, sips: 2, question: "Which pop star released the albums '1989', 'Folklore', and 'Midnights'?", answer: "Taylor Swift" },
            { points: 300, sips: 3, question: "Which band's 1969 album cover shows them walking across a London zebra crossing?", answer: "The Beatles (Abbey Road)" },
            { points: 400, sips: 4, question: "Which 1982 Michael Jackson album remains the best-selling album of all time?", answer: "Thriller" },
            { points: 500, sips: 5, question: "Name both the song and artist opening with: 'Coming out of my cage and I've been doing just fine...'", answer: "'Mr. Brightside' by The Killers" }
          ]
        },
        {
          name: "World & Geo",
          questions: [
            { points: 100, sips: 1, question: "What is the capital city of Japan?", answer: "Tokyo" },
            { points: 200, sips: 2, question: "Which country is home to the Great Barrier Reef?", answer: "Australia" },
            { points: 300, sips: 3, question: "Which major city famously straddles both Europe and Asia?", answer: "Istanbul" },
            { points: 400, sips: 4, question: "What is the smallest independent country in the world by land area?", answer: "Vatican City" },
            { points: 500, sips: 5, question: "What is the only continent with land in all four hemispheres (North, South, East, West)?", answer: "Africa" }
          ]
        },
        {
          name: "Odd Facts",
          questions: [
            { points: 100, sips: 1, question: "How many hearts does an octopus have?", answer: "Three (3)" },
            { points: 200, sips: 2, question: "What is the two-letter chemical symbol for Gold on the periodic table?", answer: "Au" },
            { points: 300, sips: 3, question: "What natural food never spoils when sealed properly, even found edible in ancient Egyptian tombs?", answer: "Honey" },
            { points: 400, sips: 4, question: "On a standard pub dartboard, what number sits directly opposite the 20?", answer: "3" },
            { points: 500, sips: 5, question: "What mythical creature is the official national animal of Scotland?", answer: "The Unicorn" }
          ]
        }
      ]
    },
    {
      id: "builtin-pop-chaos",
      source: "builtin",
      title: "Pop Culture & Chaos",
      subtitle: "Fast 5×4 round — 200 to 500 points (2–5 sips)",
      categories: [
        {
          name: "Gaming",
          questions: [
            { points: 200, sips: 2, question: "What is the name of Mario's taller, green-capped brother?", answer: "Luigi" },
            { points: 300, sips: 3, question: "In 'Minecraft', what silent green mob explodes when it gets close to you?", answer: "Creeper" },
            { points: 400, sips: 4, question: "What fictional California-inspired city is the main setting of 'Grand Theft Auto V'?", answer: "Los Santos" },
            { points: 500, sips: 5, question: "What is the name of the playable hero in 'The Legend of Zelda' games?", answer: "Link", note: "Zelda is the princess." }
          ]
        },
        {
          name: "Food & Cures",
          questions: [
            { points: 200, sips: 2, question: "Guacamole is primarily made from what mashed fruit?", answer: "Avocado" },
            { points: 300, sips: 3, question: "Which famous Italian coffee dessert literally translates to 'pick me up'?", answer: "Tiramisu" },
            { points: 400, sips: 4, question: "What is the world's most expensive spice by weight?", answer: "Saffron" },
            { points: 500, sips: 5, question: "What spicy green paste served with sushi is usually dyed horseradish outside of Japan?", answer: "Wasabi" }
          ]
        },
        {
          name: "Memes & Web",
          questions: [
            { points: 200, sips: 2, question: "What 1987 Rick Astley song plays whenever someone gets 'Rickrolled'?", answer: "Never Gonna Give You Up" },
            { points: 300, sips: 3, question: "What Japanese dog breed is the star of the 'Doge' meme?", answer: "Shiba Inu" },
            { points: 400, sips: 4, question: "What 6-second video app shut down in 2017 after birthing an entire generation of memes?", answer: "Vine" },
            { points: 500, sips: 5, question: "In 2015, the internet argued over a striped dress. What two color combinations did people see?", answer: "Blue & Black vs. White & Gold", note: "The real dress was Blue & Black." }
          ]
        },
        {
          name: "Sports",
          questions: [
            { points: 200, sips: 2, question: "How many players from one team are on the pitch at kickoff in soccer?", answer: "11" },
            { points: 300, sips: 3, question: "In ten-pin bowling, what is three strikes in a row called?", answer: "A Turkey" },
            { points: 400, sips: 4, question: "Which country has won the most FIFA Men's World Cup titles?", answer: "Brazil (5 titles)" },
            { points: 500, sips: 5, question: "Name all five colors of the interlocking rings on the Olympic flag.", answer: "Blue, Yellow, Black, Green, and Red" }
          ]
        },
        {
          name: "Space & Sci",
          questions: [
            { points: 200, sips: 2, question: "Which planet in our solar system is called the 'Red Planet'?", answer: "Mars" },
            { points: 300, sips: 3, question: "What gas do plants absorb from the air during photosynthesis?", answer: "Carbon Dioxide (CO₂)" },
            { points: 400, sips: 4, question: "What is the hardest naturally occurring mineral on Earth?", answer: "Diamond" },
            { points: 500, sips: 5, question: "Roughly how many minutes does it take light from the Sun to reach Earth?", answer: "About 8 minutes (8 min 20 sec)" }
          ]
        }
      ]
    }
  ];

  /* ==================== SYNTH SOUND EFFECTS ==================== */
  const SoundFX = (() => {
    let ctx = null;
    let enabled = localStorage.getItem(STORAGE_KEYS.SOUND) !== "off";

    function getCtx() {
      if (!enabled) return null;
      try {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return null;
          ctx = new AudioCtx();
        }
        if (ctx.state === "suspended") ctx.resume();
        return ctx;
      } catch { return null; }
    }

    function tone(freq, duration, type = "sine", startOffset = 0, vol = 0.12, slideTo = null) {
      const c = getCtx();
      if (!c) return;
      try {
        const now = c.currentTime + startOffset;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch { /* ignore */ }
    }

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        localStorage.setItem(STORAGE_KEYS.SOUND, enabled ? "on" : "off");
        if (enabled) this.click();
        return enabled;
      },
      click() { tone(520, 0.06, "triangle", 0, 0.09, 660); },
      buzz() { tone(880, 0.11, "triangle", 0, 0.16); tone(1174.66, 0.18, "sine", 0.055, 0.15); },
      reveal() { tone(523.25, 0.12, "sine", 0, 0.1); tone(783.99, 0.2, "triangle", 0.07, 0.11); },
      dailyDouble() { [392, 523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, 0.2, "triangle", i * 0.07, 0.11)); },
      correct() {
        tone(523.25, 0.15, "triangle", 0, 0.11);
        tone(659.25, 0.15, "triangle", 0.07, 0.11);
        tone(783.99, 0.17, "triangle", 0.14, 0.12);
        tone(1046.5, 0.3, "sine", 0.21, 0.13);
      },
      wrong() {
        tone(311.13, 0.2, "sawtooth", 0, 0.075, 293.66);
        tone(277.18, 0.22, "sawtooth", 0.2, 0.075, 261.63);
        tone(233.08, 0.42, "sawtooth", 0.4, 0.085, 185.0);
      },
      win() {
        const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
        const times = [0, 0.09, 0.18, 0.29, 0.42, 0.54];
        seq.forEach((f, i) => tone(f, i === seq.length - 1 ? 0.55 : 0.16, "triangle", times[i], 0.12));
      }
    };
  })();

  /* ==================== CONFETTI ENGINE ==================== */
  const Confetti = (() => {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    let particles = [];
    let rafId = null;

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    window.addEventListener("resize", resize);
    resize();

    function burst(count = 75) {
      const colors = ["#e7ae3e", "#f7cc6c", "#26be7b", "#4c8df6", "#f4f6fb"];
      for (let i = 0; i < count; i++) {
        const angle = (Math.random() * Math.PI) - Math.PI;
        const speed = 6 + Math.random() * 10;
        particles.push({
          x: canvas.width * (0.22 + Math.random() * 0.56),
          y: canvas.height * 0.56,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 5,
          vy: Math.sin(angle) * speed - Math.random() * 5,
          size: 5 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          rot: Math.random() * 360,
          vRot: (Math.random() - 0.5) * 12,
          life: 1
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.rot += p.vRot;
        p.life -= 0.009;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        ctx.restore();
      });
      particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 40);
      if (particles.length > 0) rafId = requestAnimationFrame(loop);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); rafId = null; }
    }

    return { burst };
  })();

  /* ==================== HELPERS & MEDIA PARSERS ==================== */
  const $ = (sel) => document.querySelector(sel);

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeMediaUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";
    if (/^(https?:\/\/|data:(?:image|audio|video)\/)/i.test(trimmed)) return trimmed;
    if (/^(\.\/)?[a-zA-Z0-9_\-./ %]+$/.test(trimmed) && !trimmed.includes("..") && !trimmed.startsWith("//")) {
      return trimmed;
    }
    return "";
  }

  function parseTimestampSeconds(val) {
    if (val === undefined || val === null || val === "") return null;
    if (typeof val === "number" && Number.isFinite(val)) return Math.max(0, Math.floor(val));
    const s = String(val).trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    const m = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/i);
    if (!m) return null;
    const total = (parseInt(m[1] || "0", 10) * 3600) + (parseInt(m[2] || "0", 10) * 60) + parseInt(m[3] || "0", 10);
    return total > 0 ? total : null;
  }

  function parseYouTube(rawUrl, explicitStart, explicitEnd) {
    try {
      const u = new URL(rawUrl);
      const host = u.hostname.replace(/^www\./, "").toLowerCase();
      let id = "";
      if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
      else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
        if (u.pathname === "/watch") id = u.searchParams.get("v") || "";
        else if (u.pathname.startsWith("/shorts/")) id = u.pathname.split("/")[2] || "";
        else if (u.pathname.startsWith("/embed/")) id = u.pathname.split("/")[2] || "";
      }
      if (!id || !/^[a-zA-Z0-9_-]{6,15}$/.test(id)) return null;

      const start = parseTimestampSeconds(explicitStart) ??
        parseTimestampSeconds(u.searchParams.get("t")) ??
        parseTimestampSeconds(u.searchParams.get("start"));
      const end = parseTimestampSeconds(explicitEnd) ?? parseTimestampSeconds(u.searchParams.get("end"));

      const params = new URLSearchParams({ rel: "0", modestbranding: "1" });
      if (start !== null) params.set("start", String(start));
      if (end !== null && (start === null || end > start)) params.set("end", String(end));

      return {
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`,
        watchUrl: rawUrl
      };
    } catch { return null; }
  }

  function buildMediaMarkup({ image, audio, video, videoStart, videoEnd }) {
    const parts = [];
    if (image) {
      parts.push(`
        <button type="button" class="media-image-btn" data-zoom-img="${esc(image)}" title="Click to enlarge">
          <img src="${esc(image)}" alt="Clue visual" loading="lazy" />
        </button>
      `);
    }
    if (audio) {
      parts.push(`
        <div class="media-audio-card">
          <div class="media-audio-head">
            <span>AUDIO CLUE</span>
            <button type="button" class="btn btn-ghost btn-xs" data-replay-audio>Replay</button>
          </div>
          <audio controls preload="metadata" src="${esc(audio)}"></audio>
        </div>
      `);
    }
    if (video) {
      const yt = parseYouTube(video, videoStart, videoEnd);
      if (yt) {
        parts.push(`
          <div style="width:100%;max-width:560px;">
            <div class="media-video-wrap">
              <div class="yt-ratio">
                <iframe src="${esc(yt.embedUrl)}" title="Video clue" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
              </div>
            </div>
            <a class="media-ext-link" href="${esc(yt.watchUrl)}" target="_blank" rel="noopener noreferrer">Open video on YouTube</a>
          </div>
        `);
      } else {
        const startSec = parseTimestampSeconds(videoStart);
        const srcWithTime = startSec !== null && !video.includes("#t=") ? `${video}#t=${startSec}` : video;
        parts.push(`
          <div class="media-video-wrap">
            <video controls playsinline preload="metadata" src="${esc(srcWithTime)}"></video>
          </div>
        `);
      }
    }
    return parts.join("");
  }

  function stopAllClueMedia() {
    document.querySelectorAll("#clue-modal audio, #clue-modal video").forEach((el) => {
      try { el.pause(); el.currentTime = 0; } catch { /* ignore */ }
    });
    const qStage = $("#q-media-stage");
    const aStage = $("#q-answer-media");
    if (qStage) { qStage.innerHTML = ""; qStage.classList.add("hidden"); }
    if (aStage) { aStage.innerHTML = ""; aStage.classList.add("hidden"); }
  }

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function uid(prefix = "id") { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }
  function pointsToSips(pts) { return Math.max(1, Math.round(Number(pts || 100) / 100)); }
  function sipLabel(n) { return `${n} ${n === 1 ? "sip" : "sips"}`; }
  function fmtPts(n) { return Number(n || 0).toLocaleString("en-US"); }

  function initials(name) {
    const clean = (name || "?").trim();
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  function randomRoomCode() {
    let code = "";
    for (let i = 0; i < 4; i++) code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
    return code;
  }

  function randomHostPin() {
    return String(1000 + Math.floor(Math.random() * 9000));
  }

  function showToast(message, type = "gold", duration = 3400) {
    const container = $("#toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(18px)";
      el.style.transition = "all 0.22s ease";
      setTimeout(() => el.remove(), 230);
    }, duration);
  }

  function downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderQRInto(el, url) {
    if (!el) return;
    if (window.location.protocol === "file:") {
      el.classList.add("qr-offline");
      el.innerHTML = `<span>Host online for QR</span>`;
      return;
    }
    if (typeof window.qrcode !== "function") {
      el.classList.add("qr-offline");
      el.innerHTML = `<span>QR offline</span>`;
      return;
    }
    try {
      el.classList.remove("qr-offline");
      const qr = window.qrcode(0, "M");
      qr.addData(url);
      qr.make();
      el.innerHTML = qr.createSvgTag(4, 2);
    } catch {
      el.classList.add("qr-offline");
      el.innerHTML = `<span>Use code</span>`;
    }
  }

  /* ==================== BOARD VALIDATION (BACKWARD COMPATIBLE) ==================== */
  function normalizeAndValidateBoard(raw) {
    if (!raw || typeof raw !== "object") throw new Error("Board must be a valid JSON object.");
    const title = String(raw.title || "").trim();
    if (!title) throw new Error('Board is missing a "title" field.');
    if (!Array.isArray(raw.categories) || raw.categories.length === 0) {
      throw new Error('Board must have a non-empty "categories" array.');
    }
    if (raw.categories.length > 8) throw new Error("Maximum 8 categories supported.");

    const categories = raw.categories.map((cat, ci) => {
      if (!cat || typeof cat !== "object") throw new Error(`Category #${ci + 1} is invalid.`);
      const name = String(cat.name || `Category ${ci + 1}`).trim();
      if (!Array.isArray(cat.questions) || cat.questions.length === 0) {
        throw new Error(`Category "${name}" needs at least 1 question.`);
      }
      const questions = cat.questions.map((q, qi) => {
        if (!q || typeof q !== "object") throw new Error(`Question #${qi + 1} in "${name}" is invalid.`);
        const questionText = String(q.question || "").trim();
        const answerText = String(q.answer || "").trim();
        if (!questionText) throw new Error(`Missing question text in "${name}" row ${qi + 1}.`);
        if (!answerText) throw new Error(`Missing answer in "${name}" row ${qi + 1}.`);

        let points;
        let sips;
        const rawPts = q.points ?? q.value;
        if (rawPts !== undefined && rawPts !== "" && Number(rawPts) > 0) {
          points = Math.max(50, Math.round(Number(rawPts)));
          sips = q.sips ? Math.max(1, Math.round(Number(q.sips))) : pointsToSips(points);
        } else if (q.sips !== undefined && q.sips !== "" && Number(q.sips) > 0) {
          sips = Math.max(1, Math.min(50, Math.round(Number(q.sips))));
          points = sips * 100;
        } else {
          sips = qi + 1;
          points = sips * 100;
        }

        const out = {
          points,
          sips,
          question: questionText,
          answer: answerText,
          dailyDouble: Boolean(q.dailyDouble)
        };
        if (q.note && String(q.note).trim()) out.note = String(q.note).trim();

        ["image", "audio", "video", "answerImage", "answerAudio", "answerVideo"].forEach((f) => {
          const safe = safeMediaUrl(q[f]);
          if (safe) out[f] = safe;
        });
        if (q.videoStart !== undefined && q.videoStart !== "") {
          const sec = parseTimestampSeconds(q.videoStart);
          if (sec !== null) out.videoStart = sec;
        }
        if (q.videoEnd !== undefined && q.videoEnd !== "") {
          const sec = parseTimestampSeconds(q.videoEnd);
          if (sec !== null) out.videoEnd = sec;
        }
        return out;
      });
      return { name, questions };
    });

    return {
      id: raw.id || uid("board"),
      source: raw.source || "custom",
      title,
      subtitle: String(raw.subtitle || "").trim(),
      categories
    };
  }

  /* ==================== APPLICATION STATE ==================== */
  const state = {
    repoBoards: [],
    customBoards: loadCustomBoards(),
    selectedBoardId: BUILTIN_BOARDS[0].id,
    menuPlayers: loadSavedPlayers(),
    ddMode: "auto",
    game: null,
    animateBoardNextRender: false,

    modal: {
      open: false,
      phase: null,
      catIdx: null,
      qIdx: null,
      tile: null,
      currentPoints: 100,
      currentSips: 1,
      ddMaxWager: 1000,
      answeringIdx: 0,
      revealed: false,
      lockedOutIds: [],
      missedLog: [],
      distMap: {},
      distWinnerId: null
    },

    builder: {
      board: null,
      activeCatIdx: 0,
      editingId: null,
      expandedRows: {}
    },

    hostRoom: {
      active: false,
      code: null,
      pin: null,
      peer: null,
      autoOpenBuzzers: true,
      clients: new Map(),
      hostConns: new Map(),
      buzzer: { status: "idle", winnerPlayerId: null, winnerName: null }
    },

    phone: {
      role: "player",
      peer: null,
      conn: null,
      roomCode: "",
      pin: "",
      name: localStorage.getItem(STORAGE_KEYS.PHONE_NAME) || "",
      drinker: localStorage.getItem(STORAGE_KEYS.PHONE_DRINKER) !== "false",
      playerId: null,
      connected: false,
      handshakeTimer: null,
      lastSnapshot: null,
      outcomeTimer: null
    }
  };

  function loadCustomBoards() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_BOARDS) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.map((b) => normalizeAndValidateBoard({ ...b, source: "custom" }));
    } catch { return []; }
  }
  function saveCustomBoards() {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_BOARDS, JSON.stringify(state.customBoards));
  }

  function loadSavedPlayers() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PLAYERS) || "null");
      if (Array.isArray(saved) && saved.length > 0) {
        return saved.map((p) => ({ ...p, drinker: p.drinker !== false }));
      }
    } catch { /* ignore */ }
    return [
      { id: uid("p"), name: "Alex", color: AVATAR_COLORS[0], drinker: true },
      { id: uid("p"), name: "Sam", color: AVATAR_COLORS[1], drinker: true },
      { id: uid("p"), name: "Jordan", color: AVATAR_COLORS[2], drinker: true }
    ];
  }
  function saveMenuPlayers() {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(state.menuPlayers));
  }

  function getAllBoards() { return [...state.customBoards, ...state.repoBoards, ...BUILTIN_BOARDS]; }
  function getSelectedBoard() { return getAllBoards().find((b) => b.id === state.selectedBoardId) || BUILTIN_BOARDS[0]; }

  function isPlayerConnectedByPhone(playerId) {
    if (!state.hostRoom.active) return false;
    for (const c of state.hostRoom.clients.values()) {
      if (c.playerId === playerId && c.conn?.open) return true;
    }
    return false;
  }

  function getRoomJoinUrl(code) {
    return `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}`;
  }

  /* ==================== WEBRTC HOST ROOM ENGINE ==================== */
  function openHostRoom(attempt = 0) {
    if (typeof window.Peer === "undefined") {
      showToast("Live rooms require an internet connection.", "danger");
      return;
    }
    if (state.hostRoom.active) return;

    const code = randomRoomCode();
    const pin = randomHostPin();
    const peerId = `${ROOM_PREFIX}${code}`;

    $("#btn-host-room").disabled = true;
    $("#btn-host-room").textContent = "Opening...";

    const peer = new window.Peer(peerId, PEER_CONFIG);

    peer.on("open", () => {
      state.hostRoom.active = true;
      state.hostRoom.code = code;
      state.hostRoom.pin = pin;
      state.hostRoom.peer = peer;
      state.hostRoom.clients.clear();
      state.hostRoom.hostConns.clear();
      state.hostRoom.buzzer = { status: "idle", winnerPlayerId: null, winnerName: null };

      $("#btn-host-room").disabled = false;
      $("#btn-host-room").textContent = "Open Room";

      updateHostRoomUI();
      showToast(`Room ${code} is live (Host PIN: ${pin}).`, "success", 4200);
    });

    // Auto-reconnect signaling socket if PeerJS cloud idles out
    peer.on("disconnected", () => {
      if (state.hostRoom.active && !peer.destroyed) {
        setTimeout(() => {
          if (state.hostRoom.active && !peer.destroyed && peer.disconnected) {
            try { peer.reconnect(); } catch { /* ignore */ }
          }
        }, 1200);
      }
    });

    peer.on("connection", (conn) => handleIncomingPhoneConn(conn));

    peer.on("error", (err) => {
      if (err.type === "unavailable-id" && attempt < 4) {
        try { peer.destroy(); } catch { /* ignore */ }
        openHostRoom(attempt + 1);
        return;
      }
      $("#btn-host-room").disabled = false;
      $("#btn-host-room").textContent = "Open Room";
      showToast(`Room connection issue: ${err.type || err.message}`, "danger");
    });
  }

  function closeHostRoom() {
    if (!state.hostRoom.active) return;
    for (const c of state.hostRoom.clients.values()) {
      try { if (c.conn?.open) c.conn.send({ type: "roomClosed" }); c.conn?.close(); } catch { /* ignore */ }
    }
    for (const h of state.hostRoom.hostConns.values()) {
      try { if (h.conn?.open) h.conn.send({ type: "roomClosed" }); h.conn?.close(); } catch { /* ignore */ }
    }
    state.hostRoom.clients.clear();
    state.hostRoom.hostConns.clear();
    try { state.hostRoom.peer?.destroy(); } catch { /* ignore */ }
    state.hostRoom.active = false;
    state.hostRoom.code = null;
    state.hostRoom.pin = null;
    state.hostRoom.peer = null;
    state.hostRoom.buzzer = { status: "idle", winnerPlayerId: null, winnerName: null };

    updateHostRoomUI();
    renderMenuPlayers();
    if (state.game) renderPlayersDock();
    updateClueBuzzerBar();
    showToast("Live room closed.", "gold");
  }

  function handleIncomingPhoneConn(conn) {
    conn.on("open", () => {
      try { conn.send({ type: "hello", roomCode: state.hostRoom.code }); } catch { /* ignore */ }
    });

    conn.on("data", (msg) => {
      if (!msg || typeof msg !== "object") return;

      if (msg.type === "ping") {
        try { conn.send({ type: "pong" }); } catch { /* ignore */ }
        return;
      }

      if (msg.type === "join") {
        const cleanName = String(msg.name || "").trim().slice(0, 20);
        if (!cleanName) {
          conn.send({ type: "error", message: "Please enter a name." });
          return;
        }
        const isDrinker = msg.drinker !== false;
        const player = registerOrMatchPhonePlayer(cleanName, isDrinker);

        for (const [oldPeerId, info] of state.hostRoom.clients.entries()) {
          if (info.playerId === player.id && oldPeerId !== conn.peer) {
            state.hostRoom.clients.delete(oldPeerId);
          }
        }
        state.hostRoom.clients.set(conn.peer, { conn, playerId: player.id, name: player.name });

        conn.send({
          type: "joined",
          role: "player",
          playerId: player.id,
          name: player.name,
          drinker: player.drinker,
          roomCode: state.hostRoom.code
        });

        SoundFX.click();
        showToast(`${player.name} joined on phone.`, "success", 2800);
        updateHostRoomUI();
        renderMenuPlayers();
        if (state.game) renderPlayersDock();
        if (state.modal.open && state.modal.phase === "question") renderPlayerPills("#q-player-pills");
        broadcastRoomState();
        return;
      }

      if (msg.type === "hostJoin") {
        const enteredPin = String(msg.pin || "").trim();
        if (enteredPin !== state.hostRoom.pin) {
          conn.send({ type: "error", message: "Incorrect Host PIN. Check the main screen." });
          return;
        }
        state.hostRoom.hostConns.set(conn.peer, { conn });
        state.hostRoom.autoOpenBuzzers = false;

        conn.send({ type: "joined", role: "host", roomCode: state.hostRoom.code });
        SoundFX.click();
        showToast("Host Remote connected — manual buzzer unlock enabled.", "success", 3600);
        updateHostRoomUI();
        broadcastRoomState();
        return;
      }

      if (state.hostRoom.hostConns.has(conn.peer)) {
        handleHostRemoteCommand(msg);
        return;
      }

      const client = state.hostRoom.clients.get(conn.peer);
      if (!client) return;

      if (msg.type === "buzz") {
        handlePhoneBuzz(client);
      } else if (msg.type === "setDrinker") {
        setPlayerDrinker(client.playerId, Boolean(msg.drinker));
      } else if (msg.type === "pickTile") {
        if (state.game && !state.modal.open) {
          const activeP = state.game.players[state.game.activePlayerIdx];
          if (activeP && activeP.id === client.playerId) {
            openClueTile(Number(msg.catIdx), Number(msg.qIdx));
          }
        }
      } else if (msg.type === "ddWager") {
        if (state.modal.open && state.modal.phase === "dd") {
          const wagerer = state.game?.players[state.modal.answeringIdx];
          if (wagerer && wagerer.id === client.playerId) applyDailyDoubleWager(Number(msg.points));
        }
      } else if (msg.type === "ddLock") {
        if (state.modal.open && state.modal.phase === "dd") {
          const wagerer = state.game?.players[state.modal.answeringIdx];
          if (wagerer && wagerer.id === client.playerId) lockDailyDoubleWager();
        }
      } else if (msg.type === "distUpdate") {
        if (state.modal.open && state.modal.phase === "distribute" && state.modal.distWinnerId === client.playerId) {
          applyExternalDistMap(msg.distMap);
        }
      } else if (msg.type === "distConfirm") {
        if (state.modal.open && state.modal.phase === "distribute" && state.modal.distWinnerId === client.playerId) {
          if (msg.distMap) applyExternalDistMap(msg.distMap);
          confirmDistribution();
        }
      }
    });

    const cleanup = () => {
      if (state.hostRoom.clients.delete(conn.peer) || state.hostRoom.hostConns.delete(conn.peer)) {
        updateHostRoomUI();
        renderMenuPlayers();
        if (state.game) renderPlayersDock();
      }
    };
    conn.on("close", cleanup);
    conn.on("error", cleanup);
  }

  function handleHostRemoteCommand(msg) {
    switch (msg.type) {
      case "hostStartGame":
        if (!state.game) startGame(getSelectedBoard());
        break;
      case "pickTile":
        if (state.game && !state.modal.open) openClueTile(Number(msg.catIdx), Number(msg.qIdx));
        break;
      case "hostSetPicker":
        if (state.game && !state.modal.open) {
          const idx = state.game.players.findIndex((p) => p.id === msg.playerId);
          if (idx !== -1) {
            state.game.activePlayerIdx = idx;
            saveActiveGame();
            renderPlayersDock();
            broadcastRoomState();
          }
        }
        break;
      case "ddWager":
        if (state.modal.open && state.modal.phase === "dd") applyDailyDoubleWager(Number(msg.points));
        break;
      case "ddLock":
        if (state.modal.open && state.modal.phase === "dd") lockDailyDoubleWager();
        break;
      case "hostPutBack":
        if (state.modal.open && (state.modal.phase === "dd" || (state.modal.phase === "question" && state.modal.missedLog.length === 0))) {
          closeClueModal(true);
        }
        break;
      case "hostBuzzerToggle":
        if (state.modal.open && state.modal.phase === "question" && !state.modal.tile?.dailyDouble && !state.modal.revealed) {
          const next = state.hostRoom.buzzer.status === "armed" ? "locked" : "armed";
          SoundFX.click();
          setHostBuzzerStatus(next);
        }
        break;
      case "hostBuzzerReset":
        if (state.modal.open && state.modal.phase === "question" && !state.modal.tile?.dailyDouble && !state.modal.revealed) {
          SoundFX.click();
          setHostBuzzerStatus("armed");
        }
        break;
      case "hostSelectAnswerer":
        if (state.modal.open && (state.modal.phase === "question" || state.modal.phase === "dd") && state.game) {
          const idx = state.game.players.findIndex((p) => p.id === msg.playerId);
          if (idx !== -1 && !state.modal.lockedOutIds.includes(msg.playerId)) {
            state.modal.answeringIdx = idx;
            renderPlayerPills(state.modal.phase === "dd" ? "#dd-player-pills" : "#q-player-pills");
            if (state.modal.phase === "question") updateJudgeButtons();
            broadcastRoomState();
          }
        }
        break;
      case "hostReveal":
        if (state.modal.open && state.modal.phase === "question") revealAnswer();
        break;
      case "hostJudgeRight":
        if (state.modal.open && state.modal.phase === "question") handleJudgeRight();
        break;
      case "hostJudgeWrong":
        if (state.modal.open && state.modal.phase === "question") handleJudgeWrong();
        break;
      case "hostJudgeSkip":
        if (state.modal.open && state.modal.phase === "question") handleJudgeSkip();
        else if (state.modal.open && state.modal.phase === "wrong") closeWrongPhase();
        break;
      case "distUpdate":
        if (state.modal.open && state.modal.phase === "distribute") applyExternalDistMap(msg.distMap);
        break;
      case "distConfirm":
        if (state.modal.open && state.modal.phase === "distribute") {
          if (msg.distMap) applyExternalDistMap(msg.distMap);
          confirmDistribution();
        }
        break;
      case "hostSkipDist":
        if (state.modal.open && state.modal.phase === "distribute") skipDistribution();
        break;
      default:
        break;
    }
  }

  function registerOrMatchPhonePlayer(name, isDrinker) {
    const lower = name.toLowerCase();

    if (state.game) {
      let existing = state.game.players.find((p) => p.name.toLowerCase() === lower);
      if (existing) {
        existing.drinker = isDrinker;
        const mMatch = state.menuPlayers.find((p) => p.id === existing.id);
        if (mMatch) { mMatch.drinker = isDrinker; saveMenuPlayers(); }
        saveActiveGame();
        return existing;
      }

      const menuMatch = state.menuPlayers.find((p) => p.name.toLowerCase() === lower);
      const color = menuMatch ? menuMatch.color : AVATAR_COLORS[state.game.players.length % AVATAR_COLORS.length];
      const id = menuMatch ? menuMatch.id : uid("p");

      const newGamePlayer = { id, name, color, drinker: isDrinker, score: 0, sipsDrunk: 0, sipsDealt: 0, correct: 0, wrong: 0 };
      state.game.players.push(newGamePlayer);
      if (!menuMatch) {
        state.menuPlayers.push({ id, name, color, drinker: isDrinker });
        saveMenuPlayers();
      } else {
        menuMatch.drinker = isDrinker;
        saveMenuPlayers();
      }
      saveActiveGame();
      return newGamePlayer;
    }

    let existingMenu = state.menuPlayers.find((p) => p.name.toLowerCase() === lower);
    if (existingMenu) {
      existingMenu.drinker = isDrinker;
      saveMenuPlayers();
      return existingMenu;
    }

    const created = {
      id: uid("p"),
      name,
      color: AVATAR_COLORS[state.menuPlayers.length % AVATAR_COLORS.length],
      drinker: isDrinker
    };
    state.menuPlayers.push(created);
    saveMenuPlayers();
    return created;
  }

  function setPlayerDrinker(playerId, isDrinker) {
    const mp = state.menuPlayers.find((p) => p.id === playerId);
    if (mp) { mp.drinker = isDrinker; saveMenuPlayers(); }
    if (state.game) {
      const gp = state.game.players.find((p) => p.id === playerId);
      if (gp) { gp.drinker = isDrinker; saveActiveGame(); renderPlayersDock(); }
    }
    renderMenuPlayers();
    broadcastRoomState();
  }

  function handlePhoneBuzz(client) {
    const hr = state.hostRoom;
    if (!hr.active || hr.buzzer.status !== "armed") return;
    if (!state.modal.open || state.modal.phase !== "question" || state.modal.revealed) return;
    if (state.modal.lockedOutIds.includes(client.playerId)) return;
    if (!state.game) return;

    const pIdx = state.game.players.findIndex((p) => p.id === client.playerId);
    if (pIdx === -1) return;

    hr.buzzer = {
      status: "buzzed",
      winnerPlayerId: client.playerId,
      winnerName: state.game.players[pIdx].name
    };

    state.modal.answeringIdx = pIdx;
    SoundFX.buzz();
    renderPlayerPills("#q-player-pills");
    updateJudgeButtons();
    updateClueBuzzerBar();
    broadcastRoomState();
  }

  function setHostBuzzerStatus(status) {
    if (!state.hostRoom.active) return;
    state.hostRoom.buzzer = { status, winnerPlayerId: null, winnerName: null };
    updateClueBuzzerBar();
    broadcastRoomState();
  }

  function broadcastRoomState(outcomeNotification = null) {
    if (!state.hostRoom.active) return;

    const g = state.game;
    const m = state.modal;
    let phase = "lobby";
    let clue = null;
    let boardMap = null;
    let dist = null;

    if (g) {
      if (m.open && m.phase === "dd") {
        phase = "dd";
        const wagerer = g.players[m.answeringIdx];
        clue = {
          category: g.board.categories[m.catIdx].name,
          points: m.currentPoints,
          sips: m.currentSips,
          maxWager: m.ddMaxWager,
          playerId: wagerer?.id || null,
          playerName: wagerer?.name || ""
        };
      } else if (m.open && m.phase === "question") {
        phase = "clue";
        clue = {
          category: g.board.categories[m.catIdx].name,
          points: m.currentPoints,
          sips: m.currentSips,
          dailyDouble: Boolean(m.tile?.dailyDouble),
          revealed: m.revealed,
          lockedOutIds: [...m.lockedOutIds]
        };
      } else if (m.open && m.phase === "distribute") {
        phase = "distribute";
        const targets = g.players
          .filter((p) => p.id !== m.distWinnerId && p.drinker)
          .map((p) => ({ id: p.id, name: p.name, color: p.color, sipsDrunk: p.sipsDrunk }));
        dist = {
          winnerId: m.distWinnerId,
          winnerName: g.players.find((p) => p.id === m.distWinnerId)?.name || "",
          points: m.currentPoints,
          totalSips: m.currentSips,
          targets,
          distMap: { ...m.distMap }
        };
      } else if (m.open && m.phase === "wrong") {
        phase = "closedClue";
      } else {
        phase = "board";
        boardMap = g.board.categories.map((cat) => ({
          name: cat.name,
          tiles: cat.questions.map((q) => ({ points: q.points, answered: Boolean(q.answered) }))
        }));
      }
    }

    const activePlayer = g ? g.players[g.activePlayerIdx] : null;
    const playerSummaries = g
      ? g.players.map((p) => ({
          id: p.id, name: p.name, color: p.color, drinker: p.drinker,
          score: p.score, sipsDrunk: p.sipsDrunk, sipsDealt: p.sipsDealt
        }))
      : state.menuPlayers.map((p) => ({
          id: p.id, name: p.name, color: p.color, drinker: p.drinker,
          score: 0, sipsDrunk: 0, sipsDealt: 0
        }));

    const basePayload = {
      type: "state",
      phase,
      boardTitle: g ? g.board.title : getSelectedBoard().title,
      activePlayerId: activePlayer ? activePlayer.id : null,
      activePlayerName: activePlayer ? activePlayer.name : "",
      players: playerSummaries,
      buzzer: state.hostRoom.buzzer,
      clue,
      boardMap,
      dist
    };

    for (const c of state.hostRoom.clients.values()) {
      if (!c.conn?.open) continue;
      try {
        c.conn.send(basePayload);
        if (outcomeNotification && outcomeNotification[c.playerId]) {
          c.conn.send({ type: "outcome", ...outcomeNotification[c.playerId] });
        }
      } catch { /* ignore */ }
    }

    if (state.hostRoom.hostConns.size > 0) {
      const hostSecret = {
        canStart: state.menuPlayers.length > 0,
        answeringPlayerId: g && m.open ? g.players[m.answeringIdx]?.id : null,
        answeringPlayerName: g && m.open ? g.players[m.answeringIdx]?.name : "",
        question: m.open && m.tile ? m.tile.question : "",
        answer: m.open && m.tile ? m.tile.answer : "",
        note: m.open && m.tile ? (m.tile.note || "") : "",
        hasMedia: Boolean(m.open && m.tile && (m.tile.image || m.tile.audio || m.tile.video)),
        lockedOutIds: [...m.lockedOutIds],
        missedLog: [...m.missedLog]
      };
      const hostPayload = { ...basePayload, hostSecret };
      for (const h of state.hostRoom.hostConns.values()) {
        if (!h.conn?.open) continue;
        try { h.conn.send(hostPayload); } catch { /* ignore */ }
      }
    }
  }

  function updateHostRoomUI() {
    const hr = state.hostRoom;
    const livePlayers = [...hr.clients.values()].filter((c) => c.conn?.open);
    const liveHosts = [...hr.hostConns.values()].filter((h) => h.conn?.open);

    $("#room-panel-off").classList.toggle("hidden", hr.active);
    $("#room-panel-on").classList.toggle("hidden", !hr.active);
    if (hr.active) {
      $("#host-room-code").textContent = hr.code;
      $("#host-room-pin").textContent = hr.pin;
      $("#host-connected-count").textContent = `${livePlayers.length} live`;
      $("#host-remote-badge").classList.toggle("hidden", liveHosts.length === 0);
      $("#toggle-auto-buzz").checked = hr.autoOpenBuzzers;
      renderQRInto($("#host-qr-box"), getRoomJoinUrl(hr.code));
    }

    $("#game-room-dot").className = `status-dot ${hr.active ? "dot-live" : "dot-muted"}`;
    $("#game-room-label").textContent = hr.active ? `${hr.code} (${livePlayers.length})` : "Room";

    $("#modal-room-off").classList.toggle("hidden", hr.active);
    $("#modal-room-on").classList.toggle("hidden", !hr.active);
    if (hr.active) {
      $("#modal-room-code").textContent = hr.code;
      $("#modal-room-pin").textContent = hr.pin;
      $("#modal-remote-badge").classList.toggle("hidden", liveHosts.length === 0);
      $("#modal-room-status").textContent = `${livePlayers.length} ${livePlayers.length === 1 ? "player" : "players"} · ${liveHosts.length} host remote`;
      $("#modal-toggle-auto-buzz").checked = hr.autoOpenBuzzers;
      renderQRInto($("#modal-qr-box"), getRoomJoinUrl(hr.code));

      const chips = [
        ...liveHosts.map((_, idx) => `<div class="player-chip"><span class="status-dot dot-amber"></span><span>Host Remote${liveHosts.length > 1 ? ` #${idx + 1}` : ""}</span></div>`),
        ...livePlayers.map((c) => `<div class="player-chip"><span class="status-dot dot-live"></span><span>${esc(c.name)}</span></div>`)
      ];
      $("#modal-room-players").innerHTML = chips.length === 0
        ? `<p class="muted small">Waiting for phones to scan or enter ${esc(hr.code)}...</p>`
        : chips.join("");
    }
  }

  function updateClueBuzzerBar() {
    const bar = $("#q-buzzer-bar");
    const hr = state.hostRoom;
    if (!hr.active || !state.modal.open || state.modal.phase !== "question" || state.modal.tile?.dailyDouble) {
      bar.classList.add("hidden");
      return;
    }

    bar.classList.remove("hidden", "armed", "buzzed");
    const dot = $("#q-buzzer-dot");
    const statusText = $("#q-buzzer-status");
    const toggleBtn = $("#btn-buzzer-toggle");
    const resetBtn = $("#btn-buzzer-reset");

    if (hr.buzzer.status === "buzzed") {
      bar.classList.add("buzzed");
      dot.className = "status-dot dot-amber";
      statusText.textContent = `${hr.buzzer.winnerName} buzzed in first`;
      toggleBtn.classList.add("hidden");
      resetBtn.classList.remove("hidden");
    } else if (hr.buzzer.status === "armed") {
      bar.classList.add("armed");
      dot.className = "status-dot dot-live";
      statusText.textContent = state.modal.lockedOutIds.length > 0
        ? "Rebound buzzers open"
        : "Buzzers open — waiting for first tap";
      toggleBtn.classList.remove("hidden");
      toggleBtn.textContent = "Lock Buzzers";
      resetBtn.classList.add("hidden");
    } else {
      dot.className = "status-dot dot-muted";
      statusText.textContent = "Buzzers locked";
      toggleBtn.classList.remove("hidden");
      toggleBtn.textContent = "Open Buzzers (B)";
      resetBtn.classList.add("hidden");
    }
  }

  /* ==================== WEBRTC PHONE CLIENT ENGINE ==================== */
  function openPhoneJoinView(prefillCode = "") {
    showView("phone");
    $("#phone-join-card").classList.remove("hidden");
    $("#phone-controller").classList.add("hidden");
    $("#host-remote-view").classList.add("hidden");
    $("#phone-join-error").classList.add("hidden");
    $("#phone-join-status").classList.add("hidden");

    if (prefillCode) {
      $("#phone-code-input").value = prefillCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    }
    if (state.phone.name) $("#phone-name-input").value = state.phone.name;
    syncPhoneRoleTabs();
    syncPhoneDrinkerTabs();

    if ($("#phone-code-input").value.length === 4 && state.phone.role === "player" && !$("#phone-name-input").value) {
      $("#phone-name-input").focus();
    } else if (!$("#phone-code-input").value) {
      $("#phone-code-input").focus();
    }
  }

  function syncPhoneRoleTabs() {
    const isHost = state.phone.role === "host";
    $("#phone-role-tabs").querySelectorAll(".role-tab").forEach((b) => b.classList.toggle("active", b.dataset.role === state.phone.role));
    $("#phone-player-fields").classList.toggle("hidden", isHost);
    $("#phone-host-fields").classList.toggle("hidden", !isHost);
    $("#phone-join-btn").textContent = isHost ? "Connect Host Remote" : "Connect as Player";
  }

  function syncPhoneDrinkerTabs() {
    $("#phone-drinker-toggle").querySelectorAll(".role-tab").forEach((b) => {
      b.classList.toggle("active", (b.dataset.drinker === "true") === state.phone.drinker);
    });
  }

  function connectPhoneToRoom() {
    if (typeof window.Peer === "undefined") {
      showPhoneJoinError("Live rooms require an internet connection.");
      return;
    }

    const cleanCode = $("#phone-code-input").value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    if (cleanCode.length !== 4) {
      showPhoneJoinError("Enter the 4-character room code shown on the main screen.");
      return;
    }

    const isHost = state.phone.role === "host";
    const cleanName = $("#phone-name-input").value.trim().slice(0, 20);
    const cleanPin = $("#phone-pin-input").value.trim();

    if (!isHost && !cleanName) {
      showPhoneJoinError("Enter your name.");
      return;
    }
    if (isHost && cleanPin.length !== 4) {
      showPhoneJoinError("Enter the 4-digit Host PIN shown on the main screen.");
      return;
    }

    state.phone.roomCode = cleanCode;
    if (!isHost) {
      state.phone.name = cleanName;
      localStorage.setItem(STORAGE_KEYS.PHONE_NAME, cleanName);
      localStorage.setItem(STORAGE_KEYS.PHONE_DRINKER, String(state.phone.drinker));
    } else {
      state.phone.pin = cleanPin;
    }

    $("#phone-join-error").classList.add("hidden");
    const statusEl = $("#phone-join-status");
    statusEl.textContent = "Connecting to signaling server...";
    statusEl.classList.remove("hidden");
    $("#phone-join-btn").disabled = true;
    $("#phone-join-btn").textContent = "Connecting...";

    disconnectPhonePeerOnly();

    const peer = new window.Peer(PEER_CONFIG);
    state.phone.peer = peer;

    const sendJoinPacket = (conn) => {
      if (!conn || !conn.open || state.phone.connected) return;
      try {
        if (isHost) conn.send({ type: "hostJoin", pin: cleanPin });
        else conn.send({ type: "join", name: cleanName, drinker: state.phone.drinker });
      } catch { /* ignore */ }
    };

    const timeout = setTimeout(() => {
      if (!state.phone.connected) {
        showPhoneJoinError(`Timed out reaching room "${cleanCode}". Make sure "Open Room" is active on the main screen.`);
        disconnectPhonePeerOnly();
      }
    }, 15000);

    peer.on("open", () => {
      statusEl.textContent = `Finding room ${cleanCode}...`;
      const conn = peer.connect(`${ROOM_PREFIX}${cleanCode}`, { reliable: true });
      state.phone.conn = conn;

      conn.on("open", () => {
        statusEl.textContent = isHost ? "Verifying Host PIN..." : `Joining as ${cleanName}...`;
        sendJoinPacket(conn);
        let tries = 0;
        clearInterval(state.phone.handshakeTimer);
        state.phone.handshakeTimer = setInterval(() => {
          tries++;
          if (state.phone.connected || tries >= 6) {
            clearInterval(state.phone.handshakeTimer);
            return;
          }
          sendJoinPacket(conn);
        }, 900);
      });

      conn.on("data", (msg) => {
        if (!msg || typeof msg !== "object") return;

        if (msg.type === "hello") {
          sendJoinPacket(conn);
          return;
        }

        if (msg.type === "joined") {
          clearTimeout(timeout);
          clearInterval(state.phone.handshakeTimer);
          state.phone.connected = true;
          $("#phone-join-btn").disabled = false;
          syncPhoneRoleTabs();
          statusEl.classList.add("hidden");
          $("#phone-join-card").classList.add("hidden");
          navigator.vibrate?.(30);

          if (msg.role === "host") {
            $("#host-remote-view").classList.remove("hidden");
            $("#host-rem-room-pill").textContent = cleanCode;
            $("#host-rem-dot").className = "status-dot dot-live";
            $("#btn-host-rem-reconnect").classList.add("hidden");
          } else {
            state.phone.playerId = msg.playerId;
            state.phone.name = msg.name;
            state.phone.drinker = msg.drinker !== false;
            $("#phone-controller").classList.remove("hidden");
            $("#phone-player-name").textContent = msg.name;
            $("#phone-room-pill").textContent = cleanCode;
            $("#phone-conn-dot").className = "status-dot dot-live";
            $("#btn-phone-reconnect").classList.add("hidden");
            updatePhoneDrinkerBtn();
          }
          return;
        }

        if (msg.type === "state") {
          state.phone.lastSnapshot = msg;
          if (state.phone.role === "host") renderHostRemote(msg);
          else renderPhonePlayerController(msg);
          return;
        }

        if (msg.type === "outcome" && state.phone.role === "player") {
          showPhoneOutcome(msg.text, msg.kind);
          if (msg.kind === "drink") navigator.vibrate?.([80, 50, 80]);
          else if (msg.kind === "win") navigator.vibrate?.([40, 40, 100]);
          return;
        }

        if (msg.type === "roomClosed") {
          if (state.phone.role === "player") showPhoneOutcome("Host closed the room.", "info");
          markPhoneDisconnected();
          return;
        }

        if (msg.type === "error") {
          clearTimeout(timeout);
          clearInterval(state.phone.handshakeTimer);
          showPhoneJoinError(msg.message || "Could not join room.");
          disconnectPhonePeerOnly();
        }
      });

      conn.on("close", () => {
        clearTimeout(timeout);
        clearInterval(state.phone.handshakeTimer);
        if (state.phone.connected) markPhoneDisconnected();
      });

      conn.on("error", () => {
        clearTimeout(timeout);
        clearInterval(state.phone.handshakeTimer);
        if (!state.phone.connected) {
          showPhoneJoinError(`Room "${cleanCode}" could not be reached.`);
          disconnectPhonePeerOnly();
        } else {
          markPhoneDisconnected();
        }
      });
    });

    peer.on("error", (err) => {
      clearTimeout(timeout);
      clearInterval(state.phone.handshakeTimer);
      if (!state.phone.connected) {
        const msg = err.type === "peer-unavailable"
          ? `Room "${cleanCode}" isn't open. Click "Open Room" on the host laptop/TV first.`
          : `Connection error (${err.type || err.message}). Check Wi-Fi/internet.`;
        showPhoneJoinError(msg);
        disconnectPhonePeerOnly();
      } else {
        markPhoneDisconnected();
      }
    });
  }

  function showPhoneJoinError(msg) {
    $("#phone-join-status").classList.add("hidden");
    const el = $("#phone-join-error");
    el.textContent = msg;
    el.classList.remove("hidden");
    $("#phone-join-btn").disabled = false;
    syncPhoneRoleTabs();
  }

  function disconnectPhonePeerOnly() {
    clearInterval(state.phone.handshakeTimer);
    try { state.phone.conn?.close(); } catch { /* ignore */ }
    try { state.phone.peer?.destroy(); } catch { /* ignore */ }
    state.phone.conn = null;
    state.phone.peer = null;
    state.phone.connected = false;
  }

  function markPhoneDisconnected() {
    state.phone.connected = false;
    if (state.phone.role === "host") {
      $("#host-rem-dot").className = "status-dot dot-danger";
      $("#btn-host-rem-reconnect").classList.remove("hidden");
      return;
    }
    $("#phone-conn-dot").className = "status-dot dot-danger";
    setPhonePlayerMode("buzz");
    $("#btn-phone-reconnect").classList.remove("hidden");
    const pad = $("#phone-buzz-btn");
    pad.disabled = true;
    pad.className = "buzz-pad state-locked";
    $("#phone-buzz-label").textContent = "OFFLINE";
    $("#phone-buzz-sub").textContent = "Tap Reconnect below";
  }

  function sendFromPhone(payload) {
    if (!state.phone.connected || !state.phone.conn?.open) return false;
    try {
      state.phone.conn.send(payload);
      return true;
    } catch {
      markPhoneDisconnected();
      return false;
    }
  }

  function updatePhoneDrinkerBtn() {
    $("#btn-phone-drinker").textContent = state.phone.drinker ? "Drinking" : "Non-Drinker";
  }

  function showPhoneOutcome(text, kind = "info") {
    const el = $("#phone-outcome-banner");
    el.textContent = text;
    el.className = `phone-outcome ${kind}`;
    el.classList.remove("hidden");
    clearTimeout(state.phone.outcomeTimer);
    state.phone.outcomeTimer = setTimeout(() => el.classList.add("hidden"), 4800);
  }

  function setPhonePlayerMode(mode) {
    ["buzz", "pick", "dd", "dist"].forEach((k) => {
      $(`#phone-mode-${k}`).classList.toggle("hidden", k !== mode);
    });
  }

  function renderMiniBoardMarkup(boardMap, interactive = true) {
    if (!Array.isArray(boardMap) || boardMap.length === 0) return "";
    const cols = boardMap.length;
    const maxRows = Math.max(...boardMap.map((c) => c.tiles.length));
    let html = `<div class="mini-board-grid" style="--mcols:${cols}">`;
    boardMap.forEach((cat) => { html += `<div class="mb-cat">${esc(cat.name)}</div>`; });
    for (let r = 0; r < maxRows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = boardMap[c].tiles[r];
        if (!t) html += `<div></div>`;
        else {
          html += `<button type="button" class="mb-tile" data-pick-cat="${c}" data-pick-q="${r}" ${t.answered || !interactive ? "disabled" : ""}>${t.answered ? "—" : t.points}</button>`;
        }
      }
    }
    html += `</div>`;
    return html;
  }

  function renderPhonePlayerController(snap) {
    const me = (snap.players || []).find((p) => p.id === state.phone.playerId);
    if (me) {
      state.phone.drinker = me.drinker !== false;
      updatePhoneDrinkerBtn();
      $("#phone-stat-score").textContent = fmtPts(me.score);
      $("#phone-stat-drunk").textContent = me.drinker ? String(me.sipsDrunk) : "—";
      $("#phone-stat-dealt").textContent = String(me.sipsDealt);
    }

    if (snap.phase === "distribute" && snap.dist && snap.dist.winnerId === state.phone.playerId) {
      setPhonePlayerMode("dist");
      renderPhoneDistributeView(snap.dist);
      return;
    }

    if (snap.phase === "dd" && snap.clue && snap.clue.playerId === state.phone.playerId) {
      setPhonePlayerMode("dd");
      $("#phone-dd-cat").textContent = snap.clue.category;
      const slider = $("#phone-dd-slider");
      const maxW = snap.clue.maxWager || 1000;
      slider.min = "100";
      slider.max = String(maxW);
      slider.step = "100";
      slider.value = String(snap.clue.points);
      $("#phone-dd-val").textContent = fmtPts(snap.clue.points);
      $("#phone-dd-sips").textContent = `${fmtPts(snap.clue.points)} PTS · ${sipLabel(pointsToSips(snap.clue.points)).toUpperCase()}`;
      const presets = [100, Math.min(maxW, Math.max(200, Math.round(maxW / 2 / 100) * 100)), maxW];
      $("#phone-dd-presets").innerHTML = [...new Set(presets)].map((v) =>
        `<button type="button" class="btn btn-secondary btn-xs" data-pdd-wager="${v}">${v}</button>`
      ).join("");
      return;
    }

    if (snap.phase === "board" && snap.activePlayerId === state.phone.playerId && snap.boardMap) {
      setPhonePlayerMode("pick");
      $("#phone-mini-board").innerHTML = renderMiniBoardMarkup(snap.boardMap, true);
      return;
    }

    setPhonePlayerMode("buzz");
    const meta = $("#phone-clue-meta");
    const pad = $("#phone-buzz-btn");
    const label = $("#phone-buzz-label");
    const sub = $("#phone-buzz-sub");

    if (snap.phase === "lobby") {
      meta.textContent = `${snap.boardTitle} · Lobby`;
      pad.disabled = true;
      pad.className = "buzz-pad state-idle";
      label.textContent = "READY";
      sub.textContent = "Waiting for host to start";
      return;
    }

    if (snap.phase === "board") {
      meta.textContent = snap.boardTitle;
      pad.disabled = true;
      pad.className = "buzz-pad state-idle";
      label.textContent = "BOARD";
      sub.textContent = `${snap.activePlayerName} is picking next`;
      return;
    }

    if (snap.phase === "dd") {
      meta.textContent = `Daily Double · ${snap.clue?.category || ""}`;
      pad.disabled = true;
      pad.className = "buzz-pad state-locked";
      label.textContent = "DAILY DOUBLE";
      sub.textContent = `${snap.clue?.playerName || "Player"} is wagering`;
      return;
    }

    if (snap.phase === "distribute" || snap.phase === "closedClue") {
      meta.textContent = snap.phase === "distribute"
        ? `${snap.dist?.winnerName || "Winner"} is dealing sips...`
        : "Watch the main screen";
      pad.disabled = true;
      pad.className = "buzz-pad state-idle";
      label.textContent = "STAND BY";
      sub.textContent = snap.phase === "distribute" ? "Brace yourself!" : "Returning to board";
      return;
    }

    meta.textContent = `${snap.clue?.category || "Clue"} · ${snap.clue?.points || 100} pts`;

    if (snap.clue?.dailyDouble) {
      pad.disabled = true;
      pad.className = "buzz-pad state-locked";
      label.textContent = "DAILY DOUBLE";
      sub.textContent = "Solo wager clue";
      return;
    }

    const lockedOut = Array.isArray(snap.clue?.lockedOutIds) && snap.clue.lockedOutIds.includes(state.phone.playerId);
    if (lockedOut) {
      pad.disabled = true;
      pad.className = "buzz-pad state-lockedout";
      label.textContent = "LOCKED OUT";
      sub.textContent = "You already guessed on this clue";
      return;
    }

    const bz = snap.buzzer || {};
    if (bz.status === "armed" && !snap.clue?.revealed) {
      pad.disabled = false;
      pad.className = "buzz-pad state-armed";
      label.textContent = (snap.clue?.lockedOutIds?.length || 0) > 0 ? "REBOUND!" : "BUZZ IN";
      sub.textContent = "Tap immediately when you know it";
    } else if (bz.status === "buzzed") {
      const iWon = bz.winnerPlayerId === state.phone.playerId;
      pad.disabled = true;
      pad.className = iWon ? "buzz-pad state-won" : "buzz-pad state-locked";
      label.textContent = iWon ? "YOU'RE UP!" : "LOCKED";
      sub.textContent = iWon ? "Give your answer now!" : `${bz.winnerName} buzzed in first`;
      if (iWon) navigator.vibrate?.([40, 30, 80]);
    } else {
      pad.disabled = true;
      pad.className = "buzz-pad state-locked";
      label.textContent = snap.clue?.revealed ? "REVEALED" : "LOCKED";
      sub.textContent = snap.clue?.revealed ? "Waiting for host to score" : "Wait for host to unlock buzzers";
    }
  }

  function renderPhoneDistributeView(dist) {
    const total = dist.totalSips;
    const assigned = Object.values(dist.distMap || {}).reduce((s, n) => s + n, 0);
    const rem = total - assigned;

    const badge = $("#phone-dist-rem");
    badge.textContent = rem === 0 ? "Ready" : `${rem} left`;
    badge.classList.toggle("done", rem === 0);
    $("#btn-phone-dist-confirm").disabled = rem !== 0;

    $("#phone-dist-list").innerHTML = dist.targets.map((t) => {
      const val = dist.distMap[t.id] || 0;
      return `
        <div class="dist-row">
          <div class="dist-player">
            <span class="avatar-dot" style="background:${esc(t.color)}">${esc(initials(t.name))}</span>
            <div>
              <strong>${esc(t.name)}</strong>
              <small>${t.sipsDrunk} drunk so far</small>
            </div>
          </div>
          <div class="dist-controls">
            <button type="button" class="stepper" data-pdist-op="dec" data-pid="${esc(t.id)}" ${val <= 0 ? "disabled" : ""}>−</button>
            <span class="dist-val">${val}</span>
            <button type="button" class="stepper" data-pdist-op="inc" data-pid="${esc(t.id)}" ${rem <= 0 ? "disabled" : ""}>+</button>
            <button type="button" class="btn btn-secondary btn-xs" data-pdist-op="all" data-pid="${esc(t.id)}">All</button>
          </div>
        </div>
      `;
    }).join("");
  }

  /* ==================== HOST REMOTE PHONE RENDERER ==================== */
  function renderHostRemote(snap) {
    const body = $("#host-rem-body");
    const secret = snap.hostSecret || {};

    if (snap.phase === "lobby") {
      body.innerHTML = `
        <div class="hr-card">
          <span class="micro-label">SELECTED BOARD</span>
          <h3 style="font-family:var(--font-display);margin-top:4px;">${esc(snap.boardTitle)}</h3>
          <p class="muted small" style="margin-top:4px;">${snap.players.length} players in lobby</p>
          <div class="player-list" style="margin-top:12px;">
            ${snap.players.map((p) => `<span class="player-chip"><span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>${esc(p.name)}</span>`).join("")}
          </div>
          <button type="button" class="btn btn-primary btn-lg btn-block" style="margin-top:16px;" data-hr-cmd="hostStartGame" ${secret.canStart ? "" : "disabled"}>Start Game on Main Screen</button>
        </div>
      `;
      return;
    }

    if (snap.phase === "board") {
      body.innerHTML = `
        <div class="hr-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <span class="micro-label">PICK NEXT CLUE</span>
            <span class="badge badge-amber">Picker: ${esc(snap.activePlayerName)}</span>
          </div>
          <div class="mini-board-scroll">${renderMiniBoardMarkup(snap.boardMap, true)}</div>
        </div>
        <div class="hr-card">
          <span class="micro-label" style="margin-bottom:8px;">TAP PLAYER TO CHANGE BOARD CONTROL</span>
          <div class="player-pills">
            ${snap.players.map((p) => `
              <button type="button" class="p-pill ${p.id === snap.activePlayerId ? "selected" : ""}" data-hr-picker="${esc(p.id)}">
                ${esc(p.name)} <span class="mono" style="color:var(--gold-bright);">${fmtPts(p.score)}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
      return;
    }

    if (snap.phase === "dd") {
      const c = snap.clue || {};
      body.innerHTML = `
        <div class="hr-card">
          <span class="badge badge-amber">DAILY DOUBLE · ${esc(c.category)}</span>
          <p class="muted small" style="margin-top:8px;">Wagering: <strong>${esc(c.playerName)}</strong></p>
          <div class="wager-panel" style="margin-top:10px;">
            <span class="wager-num" style="font-size:2.4rem;">${fmtPts(c.points)}</span>
            <span class="micro-label">${fmtPts(c.points)} PTS · ${sipLabel(pointsToSips(c.points)).toUpperCase()}</span>
            <input type="range" class="range-slider" style="margin-top:12px;" min="100" max="${c.maxWager || 1000}" step="100" value="${c.points}" data-hr-dd-slider />
          </div>
          <div class="hr-btn-grid">
            <button type="button" class="btn btn-primary btn-lg" data-hr-cmd="ddLock">Lock &amp; Show Clue</button>
            <button type="button" class="btn btn-ghost" data-hr-cmd="hostPutBack">Put Tile Back</button>
          </div>
        </div>
      `;
      return;
    }

    if (snap.phase === "clue") {
      const bz = snap.buzzer || {};
      const c = snap.clue || {};
      const lockedOut = secret.lockedOutIds || [];
      const buzzerStatusLabel = bz.status === "buzzed"
        ? `${bz.winnerName} buzzed in!`
        : bz.status === "armed"
          ? "Buzzers OPEN"
          : "Buzzers LOCKED";

      body.innerHTML = `
        <div class="hr-card hr-secret">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="micro-label" style="color:#6ee7b7;">SECRET ANSWER (HOST ONLY)</span>
            <span class="badge badge-amber">${c.points} PTS · ${sipLabel(c.sips)}</span>
          </div>
          <div class="hr-answer-text">${esc(secret.answer)}</div>
          ${secret.note ? `<p class="small" style="color:#a7f3d0;margin-top:4px;">${esc(secret.note)}</p>` : ""}
          <p class="hr-clue-text"><strong>Clue:</strong> ${esc(secret.question)}</p>
          ${secret.hasMedia ? `<span class="badge badge-neutral" style="margin-top:8px;">Media playing on main screen</span>` : ""}
        </div>

        ${!c.dailyDouble ? `
          <div class="hr-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
              <strong style="font-size:0.92rem;">${esc(buzzerStatusLabel)}</strong>
              ${bz.status === "buzzed" ? `<button type="button" class="btn btn-ghost btn-xs" data-hr-cmd="hostBuzzerReset">Reset Buzzer</button>` : ""}
            </div>
            ${bz.status !== "buzzed" && !c.revealed ? `
              <button type="button" class="btn ${bz.status === "armed" ? "btn-secondary" : "btn-primary"} btn-lg btn-block" data-hr-cmd="hostBuzzerToggle">
                ${bz.status === "armed" ? "Lock Buzzers" : (lockedOut.length > 0 ? "Open Rebound Buzzers" : "Open Buzzers")}
              </button>
            ` : ""}
          </div>
        ` : ""}

        <div class="hr-card">
          <span class="micro-label" style="margin-bottom:8px;">ANSWERING: ${esc(secret.answeringPlayerName || "Pick player")}</span>
          <div class="player-pills" style="margin-bottom:12px;">
            ${snap.players.map((p) => {
              const isOut = lockedOut.includes(p.id);
              return `
                <button type="button" class="p-pill ${p.id === secret.answeringPlayerId ? "selected" : ""} ${isOut ? "locked-out" : ""}" data-hr-answerer="${esc(p.id)}" ${isOut ? "disabled" : ""}>
                  ${esc(p.name)}
                </button>
              `;
            }).join("")}
          </div>

          <div class="hr-btn-grid">
            <button type="button" class="btn btn-success btn-lg" data-hr-cmd="hostJudgeRight">Right (+${c.points})</button>
            <button type="button" class="btn btn-danger btn-lg" data-hr-cmd="hostJudgeWrong">Wrong (−${c.points})</button>
          </div>
          <div class="hr-btn-grid" style="margin-top:8px;">
            <button type="button" class="btn btn-secondary btn-sm" data-hr-cmd="hostReveal" ${c.revealed ? "disabled" : ""}>${c.revealed ? "Shown on TV" : "Reveal on TV"}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-hr-cmd="hostJudgeSkip">Close / Skip</button>
          </div>
          ${(secret.missedLog?.length || 0) === 0 ? `
            <button type="button" class="btn btn-ghost btn-xs btn-block" style="margin-top:8px;" data-hr-cmd="hostPutBack">Put Tile Back</button>
          ` : ""}
        </div>
      `;
      return;
    }

    if (snap.phase === "distribute" && snap.dist) {
      const dist = snap.dist;
      const assigned = Object.values(dist.distMap || {}).reduce((s, n) => s + n, 0);
      const rem = dist.totalSips - assigned;
      body.innerHTML = `
        <div class="hr-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
            <div>
              <span class="micro-label">DEALING SIPS</span>
              <strong style="font-size:1rem;">${esc(dist.winnerName)} (+${dist.points})</strong>
            </div>
            <span class="remaining-badge ${rem === 0 ? "done" : ""}">${rem === 0 ? "Ready" : `${rem} left`}</span>
          </div>
          <div class="dist-list">
            ${dist.targets.map((t) => {
              const val = dist.distMap[t.id] || 0;
              return `
                <div class="dist-row">
                  <div class="dist-player"><strong>${esc(t.name)}</strong></div>
                  <div class="dist-controls">
                    <button type="button" class="stepper" data-hr-dist-op="dec" data-pid="${esc(t.id)}" ${val <= 0 ? "disabled" : ""}>−</button>
                    <span class="dist-val">${val}</span>
                    <button type="button" class="stepper" data-hr-dist-op="inc" data-pid="${esc(t.id)}" ${rem <= 0 ? "disabled" : ""}>+</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="hr-btn-grid">
            <button type="button" class="btn btn-success btn-lg" data-hr-cmd="distConfirm" ${rem !== 0 ? "disabled" : ""}>Confirm Sips</button>
            <button type="button" class="btn btn-ghost" data-hr-cmd="hostSkipDist">Skip Sips</button>
          </div>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="hr-card center-phase">
        <p class="muted">Clue complete on main screen.</p>
        <button type="button" class="btn btn-primary btn-lg" data-hr-cmd="hostJudgeSkip">Back to Board</button>
      </div>
    `;
  }

  function firePhoneBuzz() {
    const pad = $("#phone-buzz-btn");
    if (pad.disabled || !state.phone.connected) return;
    pad.disabled = true;
    navigator.vibrate?.(35);
    sendFromPhone({ type: "buzz", sentAt: Date.now() });
  }

  // Auto-reconnect phone if screen wakes from sleep
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && $("#phone-view").classList.contains("active")) {
      const joined = $("#phone-join-card").classList.contains("hidden");
      if (joined && (!state.phone.conn || !state.phone.conn.open) && state.phone.roomCode) {
        connectPhoneToRoom();
      }
    }
  });

  // Periodic keepalive heartbeat
  setInterval(() => {
    if (state.phone.connected && state.phone.conn?.open) {
      try { state.phone.conn.send({ type: "ping" }); } catch { /* ignore */ }
    }
  }, 12000);

  /* ==================== REPO BOARD AUTO-LOADER ==================== */
  async function loadRepoBoards() {
    if (window.location.protocol === "file:") return;
    try {
      const res = await fetch("./boards/manifest.json", { cache: "no-store" });
      if (!res.ok) return;
      const files = await res.json();
      if (!Array.isArray(files)) return;
      const loaded = [];
      for (const file of files) {
        if (typeof file !== "string" || !file.endsWith(".json")) continue;
        try {
          const bRes = await fetch(`./boards/${encodeURIComponent(file)}`, { cache: "no-store" });
          if (!bRes.ok) continue;
          loaded.push(normalizeAndValidateBoard({ ...(await bRes.json()), id: `repo-${file}`, source: "repo" }));
        } catch { /* skip invalid */ }
      }
      if (loaded.length > 0) {
        state.repoBoards = loaded;
        renderBoardList();
      }
    } catch { /* ignore */ }
  }

  /* ==================== MENU RENDERING ==================== */
  function updateSoundButtons() {
    const icon = SoundFX.isEnabled() ? ICONS.soundOn : ICONS.soundOff;
    $("#btn-menu-sound").innerHTML = icon;
    $("#btn-sound").innerHTML = icon;
  }

  function renderBoardList() {
    const list = $("#board-list");
    const boards = getAllBoards();
    if (!boards.some((b) => b.id === state.selectedBoardId)) state.selectedBoardId = boards[0].id;

    list.innerHTML = boards.map((b) => {
      const numCats = b.categories.length;
      const maxRows = Math.max(...b.categories.map((c) => c.questions.length));
      const allQs = b.categories.flatMap((c) => c.questions);
      const pts = allQs.map((q) => q.points);
      const minP = Math.min(...pts);
      const maxP = Math.max(...pts);
      const isSelected = b.id === state.selectedBoardId;

      const mediaIcons = [
        allQs.some((q) => q.image || q.answerImage) ? ICONS.image : "",
        allQs.some((q) => q.audio || q.answerAudio) ? ICONS.audio : "",
        allQs.some((q) => q.video || q.answerVideo) ? ICONS.video : ""
      ].filter(Boolean).join("");

      const tagClass = b.source === "custom" ? "tag-custom" : b.source === "repo" ? "tag-repo" : "";
      const tagText = b.source === "custom" ? "Custom" : b.source === "repo" ? "Repo" : "Starter";

      return `
        <div class="board-item ${isSelected ? "selected" : ""}" data-board-id="${esc(b.id)}">
          <div class="board-item-info">
            <div class="board-item-title">
              <span>${esc(b.title)}</span>
              <span class="tag ${tagClass}">${tagText}</span>
            </div>
            ${b.subtitle ? `<div class="board-item-sub">${esc(b.subtitle)}</div>` : ""}
            <div class="board-item-meta">
              <span>${numCats}×${maxRows}</span>
              <span>·</span>
              <span>${minP === maxP ? `${minP} pts` : `${minP}–${maxP} pts`}</span>
              ${mediaIcons ? `<span>·</span><span class="media-hints" title="Includes media clues">${mediaIcons}</span>` : ""}
            </div>
          </div>
          <div class="board-item-actions">
            <button type="button" class="icon-mini" data-action="edit" data-id="${esc(b.id)}" title="${b.source === "custom" ? "Edit board" : "Remix in Builder"}">${ICONS.edit}</button>
            <button type="button" class="icon-mini" data-action="export" data-id="${esc(b.id)}" title="Download JSON">${ICONS.download}</button>
            ${b.source === "custom" ? `<button type="button" class="icon-mini danger" data-action="delete" data-id="${esc(b.id)}" title="Delete board">${ICONS.trash}</button>` : ""}
          </div>
        </div>
      `;
    }).join("");
  }

  function renderMenuPlayers() {
    const container = $("#player-list");
    if (state.menuPlayers.length === 0) {
      container.innerHTML = `<p class="muted small">Add players above or have friends join via Live Room.</p>`;
    } else {
      container.innerHTML = state.menuPlayers.map((p) => {
        const live = isPlayerConnectedByPhone(p.id);
        const isDrinker = p.drinker !== false;
        return `
          <div class="player-chip">
            <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
            <span>${esc(p.name)}</span>
            ${live ? `<span class="phone-badge" title="Connected on phone">${ICONS.phone}</span>` : ""}
            <button type="button" class="drink-toggle-btn ${isDrinker ? "" : "sober"}" data-toggle-drinker="${esc(p.id)}" title="Toggle Drinker / Non-Drinker">
              ${isDrinker ? "SIP" : "0%"}
            </button>
            <button type="button" class="chip-remove" data-remove-player="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">×</button>
          </div>
        `;
      }).join("");
    }

    const startBtn = $("#btn-start-game");
    const hint = $("#start-hint");
    startBtn.disabled = state.menuPlayers.length === 0;
    if (state.menuPlayers.length === 0) hint.textContent = "Add at least one player to start.";
    else hint.textContent = `${state.menuPlayers.length} players · ${getSelectedBoard().title}`;
  }

  function checkResumeBanner() {
    const banner = $("#resume-banner");
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_GAME) || "null");
      if (saved && saved.board && Array.isArray(saved.players) && saved.answeredTiles < saved.totalTiles) {
        const left = saved.totalTiles - saved.answeredTiles;
        $("#resume-info").textContent = `${saved.board.title} · ${left} of ${saved.totalTiles} clues left`;
        banner.classList.remove("hidden");
        return;
      }
    } catch { /* ignore */ }
    banner.classList.add("hidden");
  }

  /* ==================== GAME ENGINE ==================== */
  function startGame(templateBoard) {
    if (state.menuPlayers.length === 0) {
      showToast("Add at least one player first.", "danger");
      return;
    }

    const board = deepClone(templateBoard);
    let totalTiles = 0;
    const allCoords = [];
    const nonTopCoords = [];
    let explicitDDs = 0;

    board.categories.forEach((cat, ci) => {
      cat.questions.forEach((q, qi) => {
        q.answered = false;
        q.outcome = null;
        q.outcomePlayer = null;
        totalTiles++;
        allCoords.push([ci, qi]);
        if (qi > 0) nonTopCoords.push([ci, qi]);
        if (q.dailyDouble) explicitDDs++;
      });
    });

    const clearDDs = () => allCoords.forEach(([c, q]) => { board.categories[c].questions[q].dailyDouble = false; });
    const assignRandomDDs = (count) => {
      clearDDs();
      const pool = nonTopCoords.length >= count ? [...nonTopCoords] : [...allCoords];
      for (let i = 0; i < count && pool.length > 0; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        const [c, q] = pool.splice(idx, 1)[0];
        board.categories[c].questions[q].dailyDouble = true;
      }
    };

    if (state.ddMode === "off") clearDDs();
    else if (state.ddMode === "auto") { if (explicitDDs === 0) assignRandomDDs(Math.min(2, totalTiles)); }
    else assignRandomDDs(Math.min(Number(state.ddMode) || 0, totalTiles));

    const players = state.menuPlayers.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      drinker: p.drinker !== false,
      score: 0,
      sipsDrunk: 0,
      sipsDealt: 0,
      correct: 0,
      wrong: 0
    }));

    state.game = {
      templateId: templateBoard.id,
      board,
      players,
      activePlayerIdx: 0,
      totalTiles,
      answeredTiles: 0
    };

    state.animateBoardNextRender = true;
    saveActiveGame();
    SoundFX.click();
    showView("game");
    renderGameView();
    setHostBuzzerStatus("idle");
  }

  function saveActiveGame() {
    if (!state.game) return;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_GAME, JSON.stringify(state.game));
  }
  function clearActiveGame() { localStorage.removeItem(STORAGE_KEYS.ACTIVE_GAME); }

  function showView(name) {
    $("#menu-view").classList.toggle("active", name === "menu");
    $("#game-view").classList.toggle("active", name === "game");
    $("#phone-view").classList.toggle("active", name === "phone");

    if (name === "menu") {
      checkResumeBanner();
      renderBoardList();
      renderMenuPlayers();
      updateHostRoomUI();
      broadcastRoomState();
    } else if (name === "game") {
      updateHostRoomUI();
    }
  }

  function renderGameView() {
    const g = state.game;
    if (!g) return;

    $("#game-board-title").textContent = g.board.title;
    const left = g.totalTiles - g.answeredTiles;
    $("#game-progress").textContent = `${left} / ${g.totalTiles}`;
    updateSoundButtons();
    updateHostRoomUI();

    const grid = $("#board-grid");
    const numCols = g.board.categories.length;
    const maxRows = Math.max(...g.board.categories.map((c) => c.questions.length));
    grid.style.setProperty("--cols", String(numCols));
    grid.style.setProperty("--rows", String(maxRows));

    const shouldAnim = state.animateBoardNextRender;
    state.animateBoardNextRender = false;

    let html = "";
    g.board.categories.forEach((cat) => { html += `<div class="cat-header">${esc(cat.name)}</div>`; });

    for (let r = 0; r < maxRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const q = g.board.categories[c].questions[r];
        if (!q) { html += `<div class="tile-empty"></div>`; continue; }

        if (q.answered) {
          let badge = `<span class="tile-result-badge skip">—</span>`;
          if (q.outcome === "right") badge = `<span class="tile-result-badge right">${ICONS.check} ${esc(q.outcomePlayer)}</span>`;
          else if (q.outcome === "wrong") badge = `<span class="tile-result-badge wrong">${ICONS.x} ${esc(q.outcomePlayer)}</span>`;
          html += `<button class="clue-tile answered" disabled>${badge}</button>`;
        } else {
          const delay = shouldAnim ? `style="animation-delay:${(r * numCols + c) * 18}ms"` : "";
          html += `
            <button class="clue-tile ${shouldAnim ? "tile-animate" : ""}" data-cat="${c}" data-q="${r}" ${delay}>
              <span class="tile-points-num">${q.points}</span>
              <span class="tile-sips-sub">${sipLabel(q.sips)}</span>
            </button>
          `;
        }
      }
    }
    grid.innerHTML = html;
    renderPlayersDock();
  }

  function renderPlayersDock() {
    const g = state.game;
    if (!g) return;

    $("#players-dock").innerHTML = g.players.map((p, idx) => {
      const isTurn = idx === g.activePlayerIdx;
      const live = isPlayerConnectedByPhone(p.id);
      const negClass = p.score < 0 ? "neg" : "";

      return `
        <div class="player-card ${isTurn ? "active-turn" : ""}" data-select-player="${idx}" title="Click to assign board control">
          <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
          <div class="player-card-info">
            <div class="player-name-row">
              <span class="player-card-name">${esc(p.name)}</span>
              ${isTurn ? `<span class="picking-tag">PICKING</span>` : ""}
              ${live ? `<span class="phone-badge" title="Connected on phone">${ICONS.phone}</span>` : ""}
            </div>
            <div class="player-card-sub">
              ${p.drinker
                ? `<span>${p.sipsDrunk} drunk · ${p.sipsDealt} dealt</span>`
                : `<span class="sober-mini-pill">Non-drinker</span>${p.sipsDealt > 0 ? `<span>· ${p.sipsDealt} dealt</span>` : ""}`}
            </div>
          </div>
          <div class="player-card-score">
            <span class="score-main ${negClass}">${fmtPts(p.score)}</span>
            ${p.drinker ? `
              <div class="sip-mini-controls" title="Adjust sips manually">
                <button type="button" class="sip-adj" data-adj="-1" data-pidx="${idx}">−</button>
                <button type="button" class="sip-adj" data-adj="1" data-pidx="${idx}">+</button>
              </div>
            ` : ""}
          </div>
        </div>
      `;
    }).join("");
  }

  /* ==================== CLUE MODAL, DAILY DOUBLE & REBOUND ENGINE ==================== */
  function openClueTile(catIdx, qIdx) {
    const g = state.game;
    const tile = g.board.categories[catIdx]?.questions[qIdx];
    if (!tile || tile.answered) return;

    stopAllClueMedia();

    const allPts = g.board.categories.flatMap((c) => c.questions.map((q) => q.points));
    const maxTilePts = Math.max(...allPts, 500);
    const activeScore = g.players[g.activePlayerIdx]?.score || 0;
    const ddMaxWager = Math.max(maxTilePts * 2, Math.floor(activeScore / 100) * 100, 1000);

    state.modal = {
      open: true,
      phase: tile.dailyDouble ? "dd" : "question",
      catIdx,
      qIdx,
      tile,
      currentPoints: tile.points,
      currentSips: tile.sips,
      ddMaxWager,
      answeringIdx: g.activePlayerIdx,
      revealed: false,
      lockedOutIds: [],
      missedLog: [],
      distMap: {},
      distWinnerId: null
    };

    $("#clue-modal").classList.remove("hidden");

    if (tile.dailyDouble) {
      SoundFX.dailyDouble();
      Confetti.burst(40);
      showDailyDoublePhase();
      setHostBuzzerStatus("locked");
    } else {
      SoundFX.click();
      showQuestionPhase();
      setHostBuzzerStatus(state.hostRoom.autoOpenBuzzers ? "armed" : "locked");
    }
  }

  function setModalPhase(phaseKey) {
    state.modal.phase = phaseKey;
    const map = { dd: "clue-phase-dd", question: "clue-phase-question", wrong: "clue-phase-wrong", distribute: "clue-phase-distribute" };
    Object.entries(map).forEach(([key, id]) => $(`#${id}`).classList.toggle("hidden", key !== phaseKey));
  }

  function renderPlayerPills(containerSel) {
    const g = state.game;
    const lockedOut = state.modal.lockedOutIds || [];
    $(containerSel).innerHTML = g.players.map((p, idx) => {
      const isOut = lockedOut.includes(p.id);
      return `
        <button type="button" class="p-pill ${idx === state.modal.answeringIdx ? "selected" : ""} ${isOut ? "locked-out" : ""}" data-answer-pidx="${idx}" ${isOut ? "disabled" : ""}>
          <span class="avatar-dot" style="background:${esc(p.color)};width:20px;height:20px;font-size:0.68rem;">${esc(initials(p.name))}</span>
          ${esc(p.name)}
        </button>
      `;
    }).join("");
  }

  function showDailyDoublePhase() {
    setModalPhase("dd");
    const g = state.game;
    const cat = g.board.categories[state.modal.catIdx];
    const tile = state.modal.tile;
    const maxW = state.modal.ddMaxWager;
    const defWager = Math.min(maxW, Math.max(100, tile.points * 2));

    $("#dd-category").textContent = cat.name;
    renderPlayerPills("#dd-player-pills");

    const slider = $("#dd-wager-slider");
    slider.min = "100";
    slider.max = String(maxW);
    slider.step = "100";
    applyDailyDoubleWager(defWager, false);

    const presets = [
      { label: `Safe (${tile.points})`, val: tile.points },
      { label: `Double (${Math.min(maxW, tile.points * 2)})`, val: Math.min(maxW, tile.points * 2) },
      { label: `Max (${maxW})`, val: maxW }
    ];
    $("#dd-quick-btns").innerHTML = presets.map((pr) =>
      `<button type="button" class="btn btn-secondary btn-sm" data-wager="${pr.val}">${pr.label}</button>`
    ).join("");
  }

  function applyDailyDoubleWager(rawPoints, shouldBroadcast = true) {
    const maxW = state.modal.ddMaxWager || 1000;
    const clamped = Math.max(100, Math.min(maxW, Math.round(Number(rawPoints || 100) / 100) * 100));
    state.modal.currentPoints = clamped;
    state.modal.currentSips = pointsToSips(clamped);
    $("#dd-wager-slider").value = String(clamped);
    $("#dd-wager-display").textContent = fmtPts(clamped);
    $("#dd-wager-sub").textContent = `${fmtPts(clamped)} POINTS · ${sipLabel(state.modal.currentSips).toUpperCase()}`;
    if (shouldBroadcast) broadcastRoomState();
  }

  function lockDailyDoubleWager() {
    SoundFX.click();
    showQuestionPhase();
    broadcastRoomState();
  }

  function showQuestionPhase() {
    setModalPhase("question");
    const cat = state.game.board.categories[state.modal.catIdx];
    const tile = state.modal.tile;
    const pts = state.modal.currentPoints;
    const sips = state.modal.currentSips;

    $("#q-category").textContent = cat.name;
    const badge = $("#q-sips-badge");
    badge.className = "badge badge-amber";
    badge.textContent = tile.dailyDouble
      ? `DAILY DOUBLE · ${fmtPts(pts)} PTS · ${sipLabel(sips).toUpperCase()}`
      : `${fmtPts(pts)} PTS · ${sipLabel(sips).toUpperCase()}`;

    renderPlayerPills("#q-player-pills");
    updateMissBanner();
    $("#q-text").textContent = tile.question;

    const qMediaHtml = buildMediaMarkup({
      image: tile.image, audio: tile.audio, video: tile.video,
      videoStart: tile.videoStart, videoEnd: tile.videoEnd
    });
    const qStage = $("#q-media-stage");
    if (qMediaHtml) { qStage.innerHTML = qMediaHtml; qStage.classList.remove("hidden"); }
    else { qStage.innerHTML = ""; qStage.classList.add("hidden"); }

    $("#q-reveal-wrap").classList.remove("hidden");
    $("#q-answer-wrap").classList.add("hidden");
    $("#q-answer-text").textContent = tile.answer;

    const aStage = $("#q-answer-media");
    aStage.innerHTML = "";
    aStage.classList.add("hidden");

    const noteEl = $("#q-note-text");
    if (tile.note) { noteEl.textContent = tile.note; noteEl.classList.remove("hidden"); }
    else noteEl.classList.add("hidden");

    updateJudgeButtons();
    updateClueBuzzerBar();
  }

  function updateMissBanner() {
    const el = $("#q-miss-banner");
    const log = state.modal.missedLog || [];
    if (log.length === 0) {
      el.classList.add("hidden");
      $("#btn-put-back").classList.remove("hidden");
      return;
    }
    $("#btn-put-back").classList.add("hidden");
    const parts = log.map((m) => m.sips > 0 ? `${m.name} (−${m.points}, ${sipLabel(m.sips)})` : `${m.name} (−${m.points})`);
    el.textContent = `Missed: ${parts.join(" · ")} — Rebound open!`;
    el.classList.remove("hidden");
  }

  function updateJudgeButtons() {
    const player = state.game.players[state.modal.answeringIdx];
    const pts = state.modal.currentPoints;
    const sips = state.modal.currentSips;
    const wrongSuffix = player.drinker ? `−${pts} / ${sipLabel(sips)}` : `−${pts}`;

    $("#btn-pre-right").textContent = `${player.name} Right (+${pts})`;
    $("#btn-pre-wrong").textContent = `${player.name} Wrong (${wrongSuffix})`;
    $("#btn-judge-right").textContent = `${player.name} Right (+${pts})`;
    $("#btn-judge-wrong").textContent = `${player.name} Wrong (${wrongSuffix})`;
  }

  function revealAnswer() {
    if (state.modal.revealed) return;
    state.modal.revealed = true;
    SoundFX.reveal();

    const tile = state.modal.tile;
    const aMediaHtml = buildMediaMarkup({ image: tile.answerImage, audio: tile.answerAudio, video: tile.answerVideo });
    const aStage = $("#q-answer-media");
    if (aMediaHtml) {
      document.querySelectorAll("#q-media-stage audio, #q-media-stage video").forEach((el) => { try { el.pause(); } catch { /* ignore */ } });
      aStage.innerHTML = aMediaHtml;
      aStage.classList.remove("hidden");
    }

    $("#q-reveal-wrap").classList.add("hidden");
    $("#q-answer-wrap").classList.remove("hidden");

    const eligible = state.game.players.filter((p) => !state.modal.lockedOutIds.includes(p.id));
    $("#q-judge-wrap").classList.toggle("hidden", eligible.length === 0);

    if (state.hostRoom.active && state.hostRoom.buzzer.status === "armed") setHostBuzzerStatus("locked");
    else broadcastRoomState();
  }

  function handleJudgeWrong() {
    const g = state.game;
    const player = g.players[state.modal.answeringIdx];
    if (!player || state.modal.lockedOutIds.includes(player.id)) return;

    const pts = state.modal.currentPoints;
    const sips = state.modal.currentSips;
    const sipsToDrink = player.drinker ? sips : 0;

    // Immediately apply classic Jeopardy deduction + drinking penalty!
    player.score -= pts;
    player.wrong += 1;
    if (sipsToDrink > 0) player.sipsDrunk += sipsToDrink;

    state.modal.lockedOutIds.push(player.id);
    state.modal.missedLog.push({ name: player.name, points: pts, sips: sipsToDrink });
    saveActiveGame();
    renderPlayersDock();

    SoundFX.wrong();
    const phoneAlert = {
      [player.id]: {
        kind: "drink",
        text: sipsToDrink > 0 ? `−${pts} pts · Drink ${sipLabel(sipsToDrink)}!` : `−${pts} pts!`
      }
    };

    const eligibleRemaining = g.players
      .map((p, idx) => ({ p, idx }))
      .filter(({ p }) => !state.modal.lockedOutIds.includes(p.id));

    const canRebound = !state.modal.tile.dailyDouble && !state.modal.revealed && eligibleRemaining.length > 0;

    if (canRebound) {
      // Trigger Rebound round! Keep clue open, lock out guesser, reopen buzzers for everyone else!
      state.modal.answeringIdx = eligibleRemaining[0].idx;
      renderPlayerPills("#q-player-pills");
      updateMissBanner();
      updateJudgeButtons();

      const msg = sipsToDrink > 0
        ? `${player.name} missed (−${pts} pts · drink ${sipLabel(sipsToDrink)}) — Rebound open!`
        : `${player.name} missed (−${pts} pts) — Rebound open!`;
      showToast(msg, "danger", 3800);

      if (state.hostRoom.active) {
        state.hostRoom.buzzer = {
          status: state.hostRoom.autoOpenBuzzers ? "armed" : "locked",
          winnerPlayerId: null,
          winnerName: null
        };
        updateClueBuzzerBar();
      }
      broadcastRoomState(phoneAlert);
      return;
    }

    // No rebound left (Daily Double, answer already shown, or everyone missed): finish clue!
    stopAllClueMedia();
    setModalPhase("wrong");
    const lastMissedName = player.name;
    $("#wrong-heading").textContent = state.modal.missedLog.length > 1
      ? "No one got it"
      : (sipsToDrink > 0 ? `Drink up, ${lastMissedName}` : `${lastMissedName} missed`);
    $("#wrong-sips-count").textContent = sipsToDrink > 0
      ? `−${pts} pts · Take ${sipLabel(sipsToDrink)}`
      : `−${pts} pts`;

    $("#wrong-answer-val").textContent = state.modal.tile.answer;
    $("#wrong-answer-recap").classList.remove("hidden");

    broadcastRoomState(phoneAlert);
  }

  function closeWrongPhase() {
    const lastLog = state.modal.missedLog[state.modal.missedLog.length - 1];
    finalizeTile("wrong", lastLog ? lastLog.name : "Missed", false);
  }

  function handleJudgeRight() {
    stopAllClueMedia();
    const g = state.game;
    const winnerIdx = state.modal.answeringIdx;
    const winner = g.players[winnerIdx];
    if (!winner) return;

    const pts = state.modal.currentPoints;
    const sips = state.modal.currentSips;

    winner.score += pts;
    winner.correct += 1;
    // Classic Jeopardy rule: whoever last got a question right picks next!
    g.activePlayerIdx = winnerIdx;
    saveActiveGame();
    renderPlayersDock();

    SoundFX.correct();
    Confetti.burst(70);

    const drinkTargets = g.players.filter((p) => p.id !== winner.id && p.drinker);
    if (drinkTargets.length === 0) {
      finalizeTile("right", winner.name, true, { [winner.id]: { kind: "win", text: `+${pts} pts! Your pick next.` } });
      showToast(`${winner.name} nailed it (+${pts} pts)!`, "success");
      return;
    }

    state.modal.distWinnerId = winner.id;
    state.modal.distMap = {};
    drinkTargets.forEach((p) => { state.modal.distMap[p.id] = 0; });
    if (drinkTargets.length === 1) state.modal.distMap[drinkTargets[0].id] = sips;

    setModalPhase("distribute");
    $("#dist-winner-name").textContent = winner.name;
    $("#dist-points-gain").textContent = `+${fmtPts(pts)}`;
    $("#dist-total-text").textContent = sipLabel(sips);
    $("#dist-phone-hint").classList.toggle("hidden", !isPlayerConnectedByPhone(winner.id));
    renderDistributeList();
    broadcastRoomState({ [winner.id]: { kind: "win", text: `+${pts} pts! Deal ${sipLabel(sips)}.` } });
  }

  function getDistAssignedTotal() {
    return Object.values(state.modal.distMap).reduce((sum, n) => sum + n, 0);
  }

  function applyExternalDistMap(incoming) {
    if (!incoming || typeof incoming !== "object") return;
    const total = state.modal.currentSips;
    const next = {};
    let running = 0;
    Object.keys(state.modal.distMap).forEach((pid) => {
      const val = Math.max(0, Math.floor(Number(incoming[pid]) || 0));
      const allowed = Math.min(val, Math.max(0, total - running));
      next[pid] = allowed;
      running += allowed;
    });
    state.modal.distMap = next;
    renderDistributeList();
    broadcastRoomState();
  }

  function renderDistributeList() {
    const g = state.game;
    const total = state.modal.currentSips;
    const assigned = getDistAssignedTotal();
    const remaining = total - assigned;

    const badge = $("#dist-remaining-badge");
    badge.textContent = remaining === 0 ? "All assigned" : `${remaining} left`;
    badge.classList.toggle("done", remaining === 0);
    $("#btn-dist-confirm").disabled = remaining !== 0;

    const targets = g.players.filter((p) => p.id !== state.modal.distWinnerId && p.drinker);
    $("#dist-list").innerHTML = targets.map((p) => {
      const val = state.modal.distMap[p.id] || 0;
      return `
        <div class="dist-row">
          <div class="dist-player">
            <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
            <div>
              <strong>${esc(p.name)}</strong>
              <small>${fmtPts(p.score)} pts · ${p.sipsDrunk} drunk</small>
            </div>
          </div>
          <div class="dist-controls">
            <button type="button" class="stepper" data-dist-op="dec" data-pid="${esc(p.id)}" ${val <= 0 ? "disabled" : ""}>−</button>
            <span class="dist-val">${val}</span>
            <button type="button" class="stepper" data-dist-op="inc" data-pid="${esc(p.id)}" ${remaining <= 0 ? "disabled" : ""}>+</button>
            <button type="button" class="btn btn-secondary btn-xs" data-dist-op="all" data-pid="${esc(p.id)}">All</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function splitSipsEvenly() {
    const g = state.game;
    const total = state.modal.currentSips;
    const targets = g.players.filter((p) => p.id !== state.modal.distWinnerId && p.drinker);
    if (targets.length === 0) return;

    const base = Math.floor(total / targets.length);
    const rem = total % targets.length;
    targets.forEach((p) => { state.modal.distMap[p.id] = base; });
    const soberFirst = [...targets].sort((a, b) => a.sipsDrunk - b.sipsDrunk);
    for (let i = 0; i < rem; i++) state.modal.distMap[soberFirst[i].id] += 1;

    SoundFX.click();
    renderDistributeList();
    broadcastRoomState();
  }

  function confirmDistribution() {
    const g = state.game;
    const winner = g.players.find((p) => p.id === state.modal.distWinnerId);
    const total = state.modal.currentSips;
    if (!winner || getDistAssignedTotal() !== total) return;

    const summaryParts = [];
    const phoneAlerts = {};
    g.players.forEach((p) => {
      const dealt = state.modal.distMap[p.id] || 0;
      if (dealt > 0) {
        p.sipsDrunk += dealt;
        summaryParts.push(`${p.name} (${dealt})`);
        phoneAlerts[p.id] = { kind: "drink", text: `${winner.name} dealt you ${sipLabel(dealt)}!` };
      }
    });

    winner.sipsDealt += total;
    finalizeTile("right", winner.name, true, phoneAlerts);
    showToast(`${winner.name} dealt ${sipLabel(total)} → ${summaryParts.join(", ")}`, "success", 4600);
  }

  function skipDistribution() {
    const winner = state.game?.players.find((p) => p.id === state.modal.distWinnerId);
    finalizeTile("right", winner ? winner.name : "Winner", true);
    showToast(`${winner?.name || "Winner"} took the points (+${state.modal.currentPoints}) and spared the table.`, "gold");
  }

  function handleJudgeSkip() {
    finalizeTile("skip", null, false);
    showToast("Clue closed.", "gold");
  }

  function finalizeTile(outcome, playerName, keepNewActiveIdx = true, phoneAlerts = null) {
    const g = state.game;
    const tile = g.board.categories[state.modal.catIdx].questions[state.modal.qIdx];
    tile.answered = true;
    tile.outcome = outcome;
    tile.outcomePlayer = playerName;
    g.answeredTiles += 1;

    closeClueModal(false);
    renderGameView();
    state.hostRoom.buzzer = { status: "idle", winnerPlayerId: null, winnerName: null };
    broadcastRoomState(phoneAlerts);

    if (g.answeredTiles >= g.totalTiles) {
      clearActiveGame();
      setTimeout(openSummaryModal, 420);
    } else {
      saveActiveGame();
    }
  }

  function closeClueModal(shouldBroadcast = true) {
    stopAllClueMedia();
    state.modal.open = false;
    state.modal.phase = null;
    $("#clue-modal").classList.add("hidden");
    if (shouldBroadcast) setHostBuzzerStatus("idle");
  }

  /* ==================== SUMMARY / GAME OVER ==================== */
  function openSummaryModal() {
    const g = state.game;
    if (!g) return;

    SoundFX.win();
    Confetti.burst(110);

    const byScore = [...g.players].sort((a, b) => b.score - a.score || b.correct - a.correct);
    const byDealt = [...g.players].sort((a, b) => b.sipsDealt - a.sipsDealt);
    const drinkers = g.players.filter((p) => p.drinker);
    const byDrunk = [...drinkers].sort((a, b) => b.sipsDrunk - a.sipsDrunk);
    const attempted = g.players.filter((p) => (p.correct + p.wrong) > 0);
    const byAcc = [...attempted].sort((a, b) => (b.correct / (b.correct + b.wrong)) - (a.correct / (a.correct + a.wrong)) || b.correct - a.correct);

    const awards = [];
    if (byScore[0]) awards.push({ title: "Champion", winner: byScore[0].name, stat: `${fmtPts(byScore[0].score)} pts` });
    if (byDealt[0] && byDealt[0].sipsDealt > 0) awards.push({ title: "Top Dealer", winner: byDealt[0].name, stat: `Dealt ${sipLabel(byDealt[0].sipsDealt)}` });
    if (byDrunk[0] && byDrunk[0].sipsDrunk > 0) awards.push({ title: "Heavy Pour", winner: byDrunk[0].name, stat: `Drank ${sipLabel(byDrunk[0].sipsDrunk)}` });
    if (byAcc[0]) {
      const pct = Math.round((byAcc[0].correct / (byAcc[0].correct + byAcc[0].wrong)) * 100);
      awards.push({ title: "Sharpshooter", winner: byAcc[0].name, stat: `${pct}% (${byAcc[0].correct}/${byAcc[0].correct + byAcc[0].wrong})` });
    }

    $("#summary-awards").innerHTML = awards.map((a) => `
      <div class="award-card">
        <div class="award-title">${esc(a.title)}</div>
        <div class="award-winner">${esc(a.winner)}</div>
        <div class="award-stat">${esc(a.stat)}</div>
      </div>
    `).join("");

    $("#summary-tbody").innerHTML = byScore.map((p) => {
      const totalAns = p.correct + p.wrong;
      const acc = totalAns > 0 ? `${Math.round((p.correct / totalAns) * 100)}% (${p.correct}/${totalAns})` : "—";
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
              <span>${esc(p.name)}</span>
            </div>
          </td>
          <td class="mono" style="color:${p.score < 0 ? "#fda4af" : "var(--gold-bright)"};font-weight:800;">${fmtPts(p.score)}</td>
          <td class="mono" style="color:#fda4af;">${p.drinker ? p.sipsDrunk : "0%"}</td>
          <td class="mono" style="color:#6ee7b7;">${p.sipsDealt}</td>
          <td class="mono">${acc}</td>
        </tr>
      `;
    }).join("");

    $("#summary-modal").classList.remove("hidden");
  }

  /* ==================== BOARD IMPORT / AI PROMPT ==================== */
  function saveImportedBoard(rawObj, editingId = null) {
    const board = normalizeAndValidateBoard({ ...rawObj, source: "custom" });
    if (editingId) {
      const idx = state.customBoards.findIndex((b) => b.id === editingId);
      if (idx !== -1) { board.id = editingId; state.customBoards[idx] = board; }
      else state.customBoards.unshift(board);
    } else {
      board.id = uid("custom");
      state.customBoards.unshift(board);
    }
    state.selectedBoardId = board.id;
    saveCustomBoards();
    renderBoardList();
    renderMenuPlayers();
    showToast(`Loaded "${board.title}".`, "success");
    return board;
  }

  function handleFileUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { saveImportedBoard(JSON.parse(String(reader.result))); }
      catch (err) { showToast(`Could not load file: ${err.message}`, "danger", 4800); }
    };
    reader.readAsText(file);
  }

  const AI_PROMPT_TEMPLATE = [
    "Create a fun Jeopardy-style trivia board in valid JSON ONLY (no markdown explanation before or after).",
    "Theme: [REPLACE WITH YOUR THEME]",
    "",
    "Requirements:",
    "- 5 categories, 5 questions per category (progressing from easy = 100 points to hard = 500 points; 100 pts = 1 sip).",
    "- Keep clues punchy and fun to read aloud.",
    '- Mark 2 middle/hard clues with "dailyDouble": true.',
    '- Optional media fields supported on any clue: "image", "audio", "video" (YouTube URL or .mp4/.webm), "videoStart" (seconds), "videoEnd" (seconds), "note", plus "answerImage" / "answerAudio" / "answerVideo".',
    "",
    "JSON schema:",
    "{",
    '  "title": "Board Title Here",',
    '  "subtitle": "Short description",',
    '  "categories": [',
    "    {",
    '      "name": "Category 1",',
    '      "questions": [',
    '        { "points": 100, "question": "...", "answer": "..." },',
    '        { "points": 200, "question": "...", "answer": "..." },',
    '        { "points": 300, "question": "...", "answer": "...", "dailyDouble": true },',
    '        { "points": 400, "question": "...", "answer": "..." },',
    '        { "points": 500, "question": "...", "answer": "...", "note": "Optional fun fact" }',
    "      ]",
    "    }",
    "  ]",
    "}"
  ].join("\n");

  /* ==================== VISUAL BOARD BUILDER ==================== */
  function createBlankBoard() {
    const categories = [];
    for (let c = 1; c <= 5; c++) {
      const questions = [];
      for (let q = 1; q <= 5; q++) questions.push({ points: q * 100, sips: q, question: "", answer: "", dailyDouble: false });
      categories.push({ name: `Category ${c}`, questions });
    }
    return { title: "New Custom Board", subtitle: "", categories };
  }

  function openBuilder(existingBoard = null) {
    if (existingBoard) {
      const clone = deepClone(existingBoard);
      const isCustom = existingBoard.source === "custom";
      state.builder = {
        board: { title: isCustom ? clone.title : `${clone.title} (Remix)`, subtitle: clone.subtitle || "", categories: clone.categories },
        activeCatIdx: 0,
        editingId: isCustom ? existingBoard.id : null,
        expandedRows: {}
      };
    } else {
      state.builder = { board: createBlankBoard(), activeCatIdx: 0, editingId: null, expandedRows: {} };
    }
    $("#builder-title").value = state.builder.board.title;
    $("#builder-subtitle").value = state.builder.board.subtitle;
    renderBuilder();
    $("#builder-modal").classList.remove("hidden");
  }

  function renderBuilder() {
    const b = state.builder.board;
    if (state.builder.activeCatIdx >= b.categories.length) state.builder.activeCatIdx = Math.max(0, b.categories.length - 1);

    let tabsHtml = b.categories.map((cat, idx) => `
      <button type="button" class="cat-tab ${idx === state.builder.activeCatIdx ? "active" : ""}" data-bcat="${idx}">
        ${esc(cat.name || `Category ${idx + 1}`)}
      </button>
    `).join("");
    if (b.categories.length < 7) tabsHtml += `<button type="button" class="cat-tab add-tab" data-bcat="add">+ Category</button>`;
    $("#builder-cat-tabs").innerHTML = tabsHtml;

    const cat = b.categories[state.builder.activeCatIdx];
    $("#builder-cat-name").value = cat.name;
    $("#btn-builder-del-cat").disabled = b.categories.length <= 1;

    $("#builder-questions-list").innerHTML = cat.questions.map((q, qi) => {
      const rowKey = `${state.builder.activeCatIdx}-${qi}`;
      const isOpen = Boolean(state.builder.expandedRows[rowKey]);
      const hasMedia = Boolean(q.image || q.audio || q.video || q.note);
      const ptsVal = q.points || (q.sips ? q.sips * 100 : (qi + 1) * 100);

      return `
        <div class="bq-card" data-qidx="${qi}">
          <div class="bq-main">
            <input type="number" class="input" data-field="points" min="100" max="5000" step="100" value="${ptsVal}" title="Points value (100 = 1 sip)" />
            <input type="text" class="input" data-field="question" placeholder="Question / clue..." value="${esc(q.question)}" />
            <input type="text" class="input" data-field="answer" placeholder="Answer..." value="${esc(q.answer)}" />
            <label class="dd-toggle-label" title="Daily Double">
              <input type="checkbox" data-field="dailyDouble" ${q.dailyDouble ? "checked" : ""} /> DD
            </label>
            <button type="button" class="media-btn ${hasMedia ? "has-media" : ""}" data-toggle-extras="${qi}">
              ${isOpen ? "Hide Media" : hasMedia ? "Media ●" : "+ Media"}
            </button>
            <button type="button" class="icon-mini danger" data-del-q="${qi}" title="Delete row" ${cat.questions.length <= 1 ? "disabled" : ""}>${ICONS.x}</button>
          </div>
          ${isOpen ? `
            <div class="bq-extras">
              <input type="text" class="input" data-field="image" placeholder="Image URL or ./media/pic.jpg" value="${esc(q.image || "")}" />
              <input type="text" class="input" data-field="audio" placeholder="Audio URL or ./media/clip.mp3" value="${esc(q.audio || "")}" />
              <input type="text" class="input" data-field="video" placeholder="Video / YouTube URL (supports ?t=42s)" value="${esc(q.video || "")}" />
              <input type="text" class="input" data-field="note" placeholder="Optional note / fun fact" value="${esc(q.note || "")}" />
            </div>
          ` : ""}
        </div>
      `;
    }).join("");
  }

  function getValidatedBuilderPayload() {
    const raw = deepClone(state.builder.board);
    raw.title = $("#builder-title").value.trim();
    raw.subtitle = $("#builder-subtitle").value.trim();
    return normalizeAndValidateBoard(raw);
  }

  /* ==================== EVENT WIRING ==================== */
  function bindEvents() {
    const toggleSoundHandler = () => {
      const on = SoundFX.toggle();
      updateSoundButtons();
      showToast(on ? "Sound effects on." : "Sound effects muted.", "gold", 1800);
    };
    $("#btn-menu-sound").addEventListener("click", toggleSoundHandler);
    $("#btn-sound").addEventListener("click", toggleSoundHandler);

    // Phone Join / Role Tabs / Drinker Toggle
    $("#btn-open-join").addEventListener("click", () => openPhoneJoinView(""));
    $("#btn-phone-back").addEventListener("click", () => { disconnectPhonePeerOnly(); showView("menu"); });

    $("#phone-role-tabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-role]");
      if (!tab) return;
      state.phone.role = tab.dataset.role;
      syncPhoneRoleTabs();
    });

    $("#phone-drinker-toggle").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-drinker]");
      if (!tab) return;
      state.phone.drinker = tab.dataset.drinker === "true";
      syncPhoneDrinkerTabs();
    });

    $("#phone-code-input").addEventListener("input", (e) => {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    });

    $("#phone-join-form").addEventListener("submit", (e) => {
      e.preventDefault();
      connectPhoneToRoom();
    });

    // Zero-latency mobile buzzer tap
    $("#phone-buzz-btn").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      firePhoneBuzz();
    });

    $("#btn-phone-drinker").addEventListener("click", () => {
      state.phone.drinker = !state.phone.drinker;
      localStorage.setItem(STORAGE_KEYS.PHONE_DRINKER, String(state.phone.drinker));
      updatePhoneDrinkerBtn();
      sendFromPhone({ type: "setDrinker", drinker: state.phone.drinker });
    });

    // Phone Active Player Mini-Board Pick
    $("#phone-mini-board").addEventListener("click", (e) => {
      const tile = e.target.closest("[data-pick-cat]:not(:disabled)");
      if (!tile) return;
      navigator.vibrate?.(25);
      sendFromPhone({ type: "pickTile", catIdx: Number(tile.dataset.pickCat), qIdx: Number(tile.dataset.pickQ) });
    });

    // Phone Daily Double Wager Controls
    $("#phone-dd-slider").addEventListener("input", (e) => {
      const pts = Number(e.target.value);
      $("#phone-dd-val").textContent = fmtPts(pts);
      $("#phone-dd-sips").textContent = `${fmtPts(pts)} PTS · ${sipLabel(pointsToSips(pts)).toUpperCase()}`;
      sendFromPhone({ type: "ddWager", points: pts });
    });
    $("#phone-dd-presets").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pdd-wager]");
      if (!btn) return;
      const pts = Number(btn.dataset.pddWager);
      $("#phone-dd-slider").value = String(pts);
      $("#phone-dd-val").textContent = fmtPts(pts);
      $("#phone-dd-sips").textContent = `${fmtPts(pts)} PTS · ${sipLabel(pointsToSips(pts)).toUpperCase()}`;
      sendFromPhone({ type: "ddWager", points: pts });
    });
    $("#btn-phone-dd-lock").addEventListener("click", () => sendFromPhone({ type: "ddLock" }));

    // Phone Player Sip Distributor (live synced to main screen!)
    $("#phone-dist-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pdist-op]");
      const dist = state.phone.lastSnapshot?.dist;
      if (!btn || !dist) return;
      const pid = btn.dataset.pid;
      const op = btn.dataset.pdistOp;
      const map = { ...dist.distMap };
      const assigned = Object.values(map).reduce((s, n) => s + n, 0);
      const rem = dist.totalSips - assigned;

      if (op === "inc" && rem > 0) map[pid] = (map[pid] || 0) + 1;
      else if (op === "dec" && (map[pid] || 0) > 0) map[pid] -= 1;
      else if (op === "all") {
        Object.keys(map).forEach((k) => { map[k] = 0; });
        map[pid] = dist.totalSips;
      }
      dist.distMap = map;
      navigator.vibrate?.(15);
      renderPhoneDistributeView(dist);
      sendFromPhone({ type: "distUpdate", distMap: map });
    });

    $("#btn-phone-dist-split").addEventListener("click", () => {
      const dist = state.phone.lastSnapshot?.dist;
      if (!dist || dist.targets.length === 0) return;
      const map = {};
      const base = Math.floor(dist.totalSips / dist.targets.length);
      const rem = dist.totalSips % dist.targets.length;
      dist.targets.forEach((t) => { map[t.id] = base; });
      const soberFirst = [...dist.targets].sort((a, b) => a.sipsDrunk - b.sipsDrunk);
      for (let i = 0; i < rem; i++) map[soberFirst[i].id] += 1;
      dist.distMap = map;
      renderPhoneDistributeView(dist);
      sendFromPhone({ type: "distUpdate", distMap: map });
    });

    $("#btn-phone-dist-reset").addEventListener("click", () => {
      const dist = state.phone.lastSnapshot?.dist;
      if (!dist) return;
      const map = {};
      dist.targets.forEach((t) => { map[t.id] = 0; });
      dist.distMap = map;
      renderPhoneDistributeView(dist);
      sendFromPhone({ type: "distUpdate", distMap: map });
    });

    $("#btn-phone-dist-confirm").addEventListener("click", () => {
      const dist = state.phone.lastSnapshot?.dist;
      if (!dist) return;
      sendFromPhone({ type: "distConfirm", distMap: dist.distMap });
    });

    $("#btn-phone-reconnect").addEventListener("click", connectPhoneToRoom);
    $("#btn-host-rem-reconnect").addEventListener("click", connectPhoneToRoom);
    $("#btn-phone-leave").addEventListener("click", () => { disconnectPhonePeerOnly(); openPhoneJoinView(""); });
    $("#btn-host-rem-leave").addEventListener("click", () => { disconnectPhonePeerOnly(); openPhoneJoinView(""); });

    // Host Remote Delegated Controls
    $("#host-rem-body").addEventListener("click", (e) => {
      const cmdBtn = e.target.closest("[data-hr-cmd]");
      if (cmdBtn) {
        const cmd = cmdBtn.dataset.hrCmd;
        navigator.vibrate?.(20);
        if (cmd === "distConfirm") sendFromPhone({ type: "distConfirm", distMap: state.phone.lastSnapshot?.dist?.distMap });
        else sendFromPhone({ type: cmd });
        return;
      }
      const tile = e.target.closest("[data-pick-cat]:not(:disabled)");
      if (tile) {
        navigator.vibrate?.(20);
        sendFromPhone({ type: "pickTile", catIdx: Number(tile.dataset.pickCat), qIdx: Number(tile.dataset.pickQ) });
        return;
      }
      const pickerBtn = e.target.closest("[data-hr-picker]");
      if (pickerBtn) {
        sendFromPhone({ type: "hostSetPicker", playerId: pickerBtn.dataset.hrPicker });
        return;
      }
      const ansBtn = e.target.closest("[data-hr-answerer]:not(:disabled)");
      if (ansBtn) {
        sendFromPhone({ type: "hostSelectAnswerer", playerId: ansBtn.dataset.hrAnswerer });
        return;
      }
      const distBtn = e.target.closest("[data-hr-dist-op]");
      if (distBtn && state.phone.lastSnapshot?.dist) {
        const dist = state.phone.lastSnapshot.dist;
        const pid = distBtn.dataset.pid;
        const map = { ...dist.distMap };
        const rem = dist.totalSips - Object.values(map).reduce((s, n) => s + n, 0);
        if (distBtn.dataset.hrDistOp === "inc" && rem > 0) map[pid] = (map[pid] || 0) + 1;
        else if (distBtn.dataset.hrDistOp === "dec" && (map[pid] || 0) > 0) map[pid] -= 1;
        dist.distMap = map;
        sendFromPhone({ type: "distUpdate", distMap: map });
      }
    });

    $("#host-rem-body").addEventListener("input", (e) => {
      if (e.target.matches("[data-hr-dd-slider]")) {
        sendFromPhone({ type: "ddWager", points: Number(e.target.value) });
      }
    });

    // Host Room Controls (Lobby + Modal)
    $("#btn-host-room").addEventListener("click", () => openHostRoom());
    $("#btn-modal-open-room").addEventListener("click", () => openHostRoom());
    $("#btn-close-room").addEventListener("click", closeHostRoom);
    $("#btn-modal-close-room").addEventListener("click", closeHostRoom);

    const copyLinkHandler = async () => {
      if (!state.hostRoom.code) return;
      try {
        await navigator.clipboard.writeText(getRoomJoinUrl(state.hostRoom.code));
        showToast("Room join link copied.", "success");
      } catch {
        showToast(`Room code: ${state.hostRoom.code}`, "gold");
      }
    };
    $("#btn-copy-room-link").addEventListener("click", copyLinkHandler);
    $("#btn-modal-copy-link").addEventListener("click", copyLinkHandler);

    const autoBuzzHandler = (e) => {
      state.hostRoom.autoOpenBuzzers = e.target.checked;
      $("#toggle-auto-buzz").checked = state.hostRoom.autoOpenBuzzers;
      $("#modal-toggle-auto-buzz").checked = state.hostRoom.autoOpenBuzzers;
    };
    $("#toggle-auto-buzz").addEventListener("change", autoBuzzHandler);
    $("#modal-toggle-auto-buzz").addEventListener("change", autoBuzzHandler);

    $("#btn-game-room").addEventListener("click", () => { updateHostRoomUI(); $("#room-modal").classList.remove("hidden"); });
    $("#btn-room-modal-done").addEventListener("click", () => $("#room-modal").classList.add("hidden"));

    // Board List
    $("#board-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (btn) {
        e.stopPropagation();
        const board = getAllBoards().find((b) => b.id === btn.dataset.id);
        if (!board) return;
        if (btn.dataset.action === "edit") openBuilder(board);
        else if (btn.dataset.action === "export") {
          const slug = board.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sipardy-board";
          downloadJSON({ title: board.title, subtitle: board.subtitle, categories: board.categories }, `${slug}.json`);
          showToast(`Exported ${slug}.json`, "gold");
        } else if (btn.dataset.action === "delete" && confirm(`Delete custom board "${board.title}"?`)) {
          state.customBoards = state.customBoards.filter((b) => b.id !== board.id);
          saveCustomBoards();
          renderBoardList();
          renderMenuPlayers();
          showToast("Board deleted.", "gold");
        }
        return;
      }
      const item = e.target.closest("[data-board-id]");
      if (item) {
        state.selectedBoardId = item.dataset.boardId;
        SoundFX.click();
        renderBoardList();
        renderMenuPlayers();
        broadcastRoomState();
      }
    });

    // Drag & Drop + Upload
    const boardsPanel = $("#boards-panel");
    const fileInput = $("#file-input");
    $("#btn-upload-board").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => { if (fileInput.files?.[0]) { handleFileUpload(fileInput.files[0]); fileInput.value = ""; } });

    let dragDepth = 0;
    boardsPanel.addEventListener("dragenter", (e) => { e.preventDefault(); dragDepth++; boardsPanel.classList.add("drag-over"); });
    boardsPanel.addEventListener("dragover", (e) => e.preventDefault());
    boardsPanel.addEventListener("dragleave", () => { dragDepth = Math.max(0, dragDepth - 1); if (dragDepth === 0) boardsPanel.classList.remove("drag-over"); });
    boardsPanel.addEventListener("drop", (e) => {
      e.preventDefault();
      dragDepth = 0;
      boardsPanel.classList.remove("drag-over");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFileUpload(file);
    });

    // Tools
    $("#btn-open-paste").addEventListener("click", () => {
      $("#paste-textarea").value = "";
      $("#paste-error").classList.add("hidden");
      $("#paste-modal").classList.remove("hidden");
      $("#paste-textarea").focus();
    });
    $("#btn-open-builder").addEventListener("click", () => openBuilder(null));
    $("#btn-download-template").addEventListener("click", () => {
      const sample = deepClone(BUILTIN_BOARDS[0]);
      delete sample.id;
      delete sample.source;
      downloadJSON(sample, "sipardy-template.json");
      showToast("Sample JSON downloaded.", "gold");
    });

    // Players Lobby Form & Drinker Toggle
    $("#add-player-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#player-input");
      const name = input.value.trim();
      if (!name) return;
      if (state.menuPlayers.length >= 12) { showToast("Maximum 12 players.", "danger"); return; }
      const color = AVATAR_COLORS[state.menuPlayers.length % AVATAR_COLORS.length];
      state.menuPlayers.push({ id: uid("p"), name, color, drinker: true });
      saveMenuPlayers();
      input.value = "";
      SoundFX.click();
      renderMenuPlayers();
      broadcastRoomState();
    });

    $("#player-list").addEventListener("click", (e) => {
      const drinkBtn = e.target.closest("[data-toggle-drinker]");
      if (drinkBtn) {
        const p = state.menuPlayers.find((x) => x.id === drinkBtn.dataset.toggleDrinker);
        if (p) {
          SoundFX.click();
          setPlayerDrinker(p.id, p.drinker === false);
        }
        return;
      }
      const remBtn = e.target.closest("[data-remove-player]");
      if (remBtn) {
        state.menuPlayers = state.menuPlayers.filter((p) => p.id !== remBtn.dataset.removePlayer);
        saveMenuPlayers();
        renderMenuPlayers();
        broadcastRoomState();
      }
    });

    // Daily Doubles Setting
    $("#dd-mode").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dd]");
      if (!btn) return;
      state.ddMode = btn.dataset.dd;
      $("#dd-mode").querySelectorAll(".seg-btn").forEach((el) => el.classList.toggle("active", el === btn));
      SoundFX.click();
    });

    // Start & Resume
    $("#btn-start-game").addEventListener("click", () => startGame(getSelectedBoard()));
    $("#btn-resume").addEventListener("click", () => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE_GAME) || "null");
        if (saved && saved.board) {
          state.game = saved;
          SoundFX.click();
          showView("game");
          renderGameView();
          setHostBuzzerStatus("idle");
        }
      } catch { clearActiveGame(); checkResumeBanner(); }
    });
    $("#btn-discard-save").addEventListener("click", () => { clearActiveGame(); checkResumeBanner(); showToast("Saved game discarded.", "gold"); });

    // Game Topbar
    $("#btn-fullscreen").addEventListener("click", () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    $("#btn-end-game").addEventListener("click", () => { clearActiveGame(); openSummaryModal(); });
    $("#btn-back-menu").addEventListener("click", () => { saveActiveGame(); state.game = null; showView("menu"); });

    // Board Tile Click
    $("#board-grid").addEventListener("click", (e) => {
      const tileBtn = e.target.closest(".clue-tile:not(.answered)");
      if (!tileBtn) return;
      openClueTile(Number(tileBtn.dataset.cat), Number(tileBtn.dataset.q));
    });

    // Players Dock
    $("#players-dock").addEventListener("click", (e) => {
      const adjBtn = e.target.closest("[data-adj]");
      if (adjBtn) {
        e.stopPropagation();
        const p = state.game.players[Number(adjBtn.dataset.pidx)];
        p.sipsDrunk = Math.max(0, p.sipsDrunk + Number(adjBtn.dataset.adj));
        saveActiveGame();
        renderPlayersDock();
        broadcastRoomState();
        return;
      }
      const card = e.target.closest("[data-select-player]");
      if (card) {
        state.game.activePlayerIdx = Number(card.dataset.selectPlayer);
        SoundFX.click();
        saveActiveGame();
        renderPlayersDock();
        broadcastRoomState();
      }
    });

    // Clue Modal: Buzzer, Media, Player Pills, DD, Judging
    $("#btn-buzzer-toggle").addEventListener("click", () => {
      const next = state.hostRoom.buzzer.status === "armed" ? "locked" : "armed";
      SoundFX.click();
      setHostBuzzerStatus(next);
    });
    $("#btn-buzzer-reset").addEventListener("click", () => { SoundFX.click(); setHostBuzzerStatus("armed"); });

    $("#clue-modal").addEventListener("click", (e) => {
      const zoomBtn = e.target.closest("[data-zoom-img]");
      if (zoomBtn) { $("#lightbox-img").src = zoomBtn.dataset.zoomImg; $("#lightbox-modal").classList.remove("hidden"); return; }
      const replayBtn = e.target.closest("[data-replay-audio]");
      if (replayBtn) {
        const audio = replayBtn.closest(".media-audio-card")?.querySelector("audio");
        if (audio) { audio.currentTime = 0; audio.play().catch(() => {}); }
      }
    });
    $("#btn-lightbox-close").addEventListener("click", () => $("#lightbox-modal").classList.add("hidden"));
    $("#lightbox-modal").addEventListener("click", (e) => { if (e.target === $("#lightbox-modal")) $("#lightbox-modal").classList.add("hidden"); });

    ["#dd-player-pills", "#q-player-pills"].forEach((sel) => {
      $(sel).addEventListener("click", (e) => {
        const pill = e.target.closest("[data-answer-pidx]:not(:disabled)");
        if (!pill) return;
        state.modal.answeringIdx = Number(pill.dataset.answerPidx);
        SoundFX.click();
        renderPlayerPills(sel);
        if (sel === "#q-player-pills") updateJudgeButtons();
        broadcastRoomState();
      });
    });

    $("#dd-wager-slider").addEventListener("input", (e) => applyDailyDoubleWager(Number(e.target.value)));
    $("#dd-quick-btns").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-wager]");
      if (!btn) return;
      SoundFX.click();
      applyDailyDoubleWager(Number(btn.dataset.wager));
    });
    $("#btn-dd-lock").addEventListener("click", lockDailyDoubleWager);
    $("#btn-dd-cancel").addEventListener("click", () => closeClueModal(true));
    $("#btn-put-back").addEventListener("click", () => closeClueModal(true));

    $("#btn-pre-right").addEventListener("click", handleJudgeRight);
    $("#btn-pre-wrong").addEventListener("click", handleJudgeWrong);
    $("#btn-reveal-answer").addEventListener("click", revealAnswer);
    $("#btn-judge-right").addEventListener("click", handleJudgeRight);
    $("#btn-judge-wrong").addEventListener("click", handleJudgeWrong);
    $("#btn-judge-skip").addEventListener("click", handleJudgeSkip);
    $("#btn-wrong-done").addEventListener("click", closeWrongPhase);

    // TV Distribute Sips
    $("#dist-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dist-op]");
      if (!btn) return;
      const pid = btn.dataset.pid;
      const op = btn.dataset.distOp;
      const total = state.modal.currentSips;
      const rem = total - getDistAssignedTotal();
      if (op === "inc" && rem > 0) state.modal.distMap[pid] = (state.modal.distMap[pid] || 0) + 1;
      else if (op === "dec" && (state.modal.distMap[pid] || 0) > 0) state.modal.distMap[pid] -= 1;
      else if (op === "all") {
        Object.keys(state.modal.distMap).forEach((k) => { state.modal.distMap[k] = 0; });
        state.modal.distMap[pid] = total;
      }
      SoundFX.click();
      renderDistributeList();
      broadcastRoomState();
    });
    $("#btn-dist-split").addEventListener("click", splitSipsEvenly);
    $("#btn-dist-reset").addEventListener("click", () => {
      Object.keys(state.modal.distMap).forEach((k) => { state.modal.distMap[k] = 0; });
      SoundFX.click();
      renderDistributeList();
      broadcastRoomState();
    });
    $("#btn-dist-skip").addEventListener("click", skipDistribution);
    $("#btn-dist-confirm").addEventListener("click", confirmDistribution);

    // Summary Modal
    $("#btn-play-again").addEventListener("click", () => {
      $("#summary-modal").classList.add("hidden");
      startGame(getAllBoards().find((b) => b.id === state.game?.templateId) || getSelectedBoard());
    });
    $("#btn-summary-menu").addEventListener("click", () => { $("#summary-modal").classList.add("hidden"); state.game = null; showView("menu"); });

    // Paste Modal (escaped backtick fence regex — never breaks markdown!)
    $("#btn-copy-ai-prompt").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(AI_PROMPT_TEMPLATE);
        showToast("AI prompt copied.", "success", 3600);
      } catch {
        $("#paste-textarea").value = AI_PROMPT_TEMPLATE;
        showToast("Prompt placed in box — copy it from there.", "gold");
      }
    });
    $("#btn-paste-cancel").addEventListener("click", () => $("#paste-modal").classList.add("hidden"));
    $("#btn-paste-load").addEventListener("click", () => {
      const errEl = $("#paste-error");
      try {
        const fenceStart = new RegExp("^\\x60{3}(?:json)?\\s*", "i");
        const fenceEnd = new RegExp("\\s*\\x60{3}$", "i");
        const txt = $("#paste-textarea").value.trim().replace(fenceStart, "").replace(fenceEnd, "").trim();
        saveImportedBoard(JSON.parse(txt));
        $("#paste-modal").classList.add("hidden");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
      }
    });

    // Visual Builder
    $("#btn-builder-cancel").addEventListener("click", () => $("#builder-modal").classList.add("hidden"));
    $("#builder-cat-tabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-bcat]");
      if (!tab) return;
      if (tab.dataset.bcat === "add") {
        const nextNum = state.builder.board.categories.length + 1;
        state.builder.board.categories.push({
          name: `Category ${nextNum}`,
          questions: [1, 2, 3, 4, 5].map((n) => ({ points: n * 100, sips: n, question: "", answer: "", dailyDouble: false }))
        });
        state.builder.activeCatIdx = state.builder.board.categories.length - 1;
      } else state.builder.activeCatIdx = Number(tab.dataset.bcat);
      renderBuilder();
    });
    $("#builder-cat-name").addEventListener("input", (e) => {
      const cat = state.builder.board.categories[state.builder.activeCatIdx];
      cat.name = e.target.value;
      const activeTab = $(`#builder-cat-tabs .cat-tab[data-bcat="${state.builder.activeCatIdx}"]`);
      if (activeTab) activeTab.textContent = cat.name || `Category ${state.builder.activeCatIdx + 1}`;
    });
    $("#btn-builder-del-cat").addEventListener("click", () => {
      if (state.builder.board.categories.length <= 1) return;
      state.builder.board.categories.splice(state.builder.activeCatIdx, 1);
      state.builder.activeCatIdx = Math.max(0, state.builder.activeCatIdx - 1);
      renderBuilder();
    });
    $("#builder-questions-list").addEventListener("input", (e) => {
      const card = e.target.closest(".bq-card");
      if (!card) return;
      const q = state.builder.board.categories[state.builder.activeCatIdx].questions[Number(card.dataset.qidx)];
      const field = e.target.dataset.field;
      if (!q || !field) return;
      if (field === "points") {
        q.points = Math.max(50, Number(e.target.value) || 100);
        q.sips = pointsToSips(q.points);
      } else if (field === "dailyDouble") q.dailyDouble = e.target.checked;
      else q[field] = e.target.value;
    });
    $("#builder-questions-list").addEventListener("click", (e) => {
      const toggleExtras = e.target.closest("[data-toggle-extras]");
      if (toggleExtras) {
        const key = `${state.builder.activeCatIdx}-${toggleExtras.dataset.toggleExtras}`;
        state.builder.expandedRows[key] = !state.builder.expandedRows[key];
        renderBuilder();
        return;
      }
      const del = e.target.closest("[data-del-q]");
      if (del) {
        const cat = state.builder.board.categories[state.builder.activeCatIdx];
        if (cat.questions.length <= 1) return;
        cat.questions.splice(Number(del.dataset.delQ), 1);
        renderBuilder();
      }
    });
    $("#btn-builder-add-q").addEventListener("click", () => {
      const cat = state.builder.board.categories[state.builder.activeCatIdx];
      if (cat.questions.length >= 7) { showToast("Maximum 7 rows per category.", "gold"); return; }
      const nextPts = (cat.questions[cat.questions.length - 1]?.points || 0) + 100;
      cat.questions.push({ points: nextPts, sips: pointsToSips(nextPts), question: "", answer: "", dailyDouble: false });
      renderBuilder();
    });
    $("#btn-builder-download").addEventListener("click", () => {
      try {
        const clean = getValidatedBuilderPayload();
        const slug = clean.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sipardy-board";
        downloadJSON({ title: clean.title, subtitle: clean.subtitle, categories: clean.categories }, `${slug}.json`);
        showToast(`Exported ${slug}.json`, "success");
      } catch (err) { showToast(err.message, "danger", 4500); }
    });
    $("#btn-builder-save").addEventListener("click", () => {
      try {
        saveImportedBoard(getValidatedBuilderPayload(), state.builder.editingId);
        $("#builder-modal").classList.add("hidden");
      } catch (err) { showToast(err.message, "danger", 4500); }
    });

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (!$("#lightbox-modal").classList.contains("hidden") && e.key === "Escape") { $("#lightbox-modal").classList.add("hidden"); return; }

      if (state.modal.open && state.modal.phase === "question") {
        if (e.code === "Space" && !state.modal.revealed) { e.preventDefault(); revealAnswer(); return; }
        if ((e.key === "b" || e.key === "B") && state.hostRoom.active && !state.modal.tile?.dailyDouble && !state.modal.revealed) {
          e.preventDefault();
          SoundFX.click();
          setHostBuzzerStatus(state.hostRoom.buzzer.status === "armed" ? "locked" : "armed");
          return;
        }
      }

      if (e.key === "Escape") {
        if (!$("#room-modal").classList.contains("hidden")) $("#room-modal").classList.add("hidden");
        else if (!$("#paste-modal").classList.contains("hidden")) $("#paste-modal").classList.add("hidden");
        else if (!$("#builder-modal").classList.contains("hidden")) $("#builder-modal").classList.add("hidden");
        else if (state.modal.open && !state.modal.revealed && state.modal.missedLog.length === 0) closeClueModal(true);
      }
    });
  }

  /* ==================== INIT ==================== */
  function init() {
    bindEvents();
    updateSoundButtons();
    renderBoardList();
    renderMenuPlayers();
    checkResumeBanner();
    updateHostRoomUI();
    loadRepoBoards();

    const urlRoom = new URLSearchParams(window.location.search).get("room");
    if (urlRoom) openPhoneJoinView(urlRoom);
  }

  init();
})();