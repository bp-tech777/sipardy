/* ==========================================================================
   SIPARDY — Studio Trivia Drinking Game Engine
   Zero-build static app • Rich Media (Image / Audio / Video) • WebRTC Buzzers
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    CUSTOM_BOARDS: "sipardy_custom_boards_v1",
    PLAYERS: "sipardy_players_v1",
    ACTIVE_GAME: "sipardy_active_game_v1",
    SOUND: "sipardy_sound_v1",
    PHONE_NAME: "sipardy_phone_name_v1",
  };

  const ROOM_PREFIX = "sipardy-v2-";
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
    "#e5a93c", "#4c8df6", "#28b876", "#e56b8c",
    "#9c7cf4", "#38bdf8", "#f59e0b", "#34d399",
    "#fb7185", "#a3e635"
  ];

  /* ==================== CRISP INLINE SVG ICONS ==================== */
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
      subtitle: "Classic 5×5 trivia — smooth 1 to 5 sip scaling",
      categories: [
        {
          name: "Booze & Brews",
          questions: [
            { sips: 1, question: "What spirit is the main liquor in a classic Mojito?", answer: "White Rum" },
            { sips: 2, question: "Which country is the birthplace of Guinness stout?", answer: "Ireland" },
            { sips: 3, question: "What plant is authentic Tequila distilled from?", answer: "Blue Agave" },
            { sips: 4, question: "What three equal-part ingredients make up a classic Negroni?", answer: "Gin, Campari, and Sweet Vermouth" },
            {
              sips: 5,
              question: "True or False: By U.S. law, Bourbon whiskey must be produced in Kentucky?",
              answer: "False",
              note: "Legally it can be made anywhere in the United States, though ~95% comes from Kentucky."
            }
          ]
        },
        {
          name: "Movies & TV",
          questions: [
            { sips: 1, question: "What is the name of the coffee shop in the sitcom 'Friends'?", answer: "Central Perk" },
            { sips: 2, question: "In 'The Matrix', which color pill does Neo choose to take?", answer: "The Red Pill" },
            { sips: 3, question: "Who directed 'Inception', 'Interstellar', and 'Oppenheimer'?", answer: "Christopher Nolan" },
            { sips: 4, question: "Which 2019 South Korean thriller was the first non-English film to win Best Picture at the Oscars?", answer: "Parasite" },
            { sips: 5, question: "In 'Breaking Bad' and 'Better Call Saul', what is Saul Goodman's real birth name?", answer: "Jimmy McGill (James Morgan McGill)" }
          ]
        },
        {
          name: "Music & Lyrics",
          questions: [
            { sips: 1, question: "Finish the opening lyric: 'Is this the real life? Is this just ___?'", answer: "Fantasy", note: "Bohemian Rhapsody — Queen" },
            { sips: 2, question: "Which pop star released the albums '1989', 'Folklore', and 'Midnights'?", answer: "Taylor Swift" },
            { sips: 3, question: "Which band's 1969 album cover shows them walking across a London zebra crossing?", answer: "The Beatles (Abbey Road)" },
            { sips: 4, question: "Which 1982 Michael Jackson album remains the best-selling album of all time?", answer: "Thriller" },
            { sips: 5, question: "Name both the song and artist opening with: 'Coming out of my cage and I've been doing just fine...'", answer: "'Mr. Brightside' by The Killers" }
          ]
        },
        {
          name: "World & Geo",
          questions: [
            { sips: 1, question: "What is the capital city of Japan?", answer: "Tokyo" },
            { sips: 2, question: "Which country is home to the Great Barrier Reef?", answer: "Australia" },
            { sips: 3, question: "Which major city famously straddles both Europe and Asia?", answer: "Istanbul" },
            { sips: 4, question: "What is the smallest independent country in the world by land area?", answer: "Vatican City" },
            { sips: 5, question: "What is the only continent with land in all four hemispheres (North, South, East, West)?", answer: "Africa" }
          ]
        },
        {
          name: "Odd Facts",
          questions: [
            { sips: 1, question: "How many hearts does an octopus have?", answer: "Three (3)" },
            { sips: 2, question: "What is the two-letter chemical symbol for Gold on the periodic table?", answer: "Au" },
            { sips: 3, question: "What natural food never spoils when sealed properly, even found edible in ancient Egyptian tombs?", answer: "Honey" },
            { sips: 4, question: "On a standard pub dartboard, what number sits directly opposite the 20?", answer: "3" },
            { sips: 5, question: "What mythical creature is the official national animal of Scotland?", answer: "The Unicorn" }
          ]
        }
      ]
    },
    {
      id: "builtin-pop-chaos",
      source: "builtin",
      title: "Pop Culture & Chaos",
      subtitle: "Fast 5×4 round — heavier pours (2 to 5 sips)",
      categories: [
        {
          name: "Gaming",
          questions: [
            { sips: 2, question: "What is the name of Mario's taller, green-capped brother?", answer: "Luigi" },
            { sips: 3, question: "In 'Minecraft', what silent green mob explodes when it gets close to you?", answer: "Creeper" },
            { sips: 4, question: "What fictional California-inspired city is the main setting of 'Grand Theft Auto V'?", answer: "Los Santos" },
            { sips: 5, question: "What is the name of the playable hero in 'The Legend of Zelda' games?", answer: "Link", note: "Zelda is the princess." }
          ]
        },
        {
          name: "Food & Cures",
          questions: [
            { sips: 2, question: "Guacamole is primarily made from what mashed fruit?", answer: "Avocado" },
            { sips: 3, question: "Which famous Italian coffee dessert literally translates to 'pick me up'?", answer: "Tiramisu" },
            { sips: 4, question: "What is the world's most expensive spice by weight?", answer: "Saffron" },
            { sips: 5, question: "What spicy green paste served with sushi is usually dyed horseradish outside of Japan?", answer: "Wasabi" }
          ]
        },
        {
          name: "Memes & Web",
          questions: [
            { sips: 2, question: "What 1987 Rick Astley song plays whenever someone gets 'Rickrolled'?", answer: "Never Gonna Give You Up" },
            { sips: 3, question: "What Japanese dog breed is the star of the 'Doge' meme?", answer: "Shiba Inu" },
            { sips: 4, question: "What 6-second video app shut down in 2017 after birthing an entire generation of memes?", answer: "Vine" },
            { sips: 5, question: "In 2015, the internet argued over a striped dress. What two color combinations did people see?", answer: "Blue & Black vs. White & Gold", note: "The real dress was Blue & Black." }
          ]
        },
        {
          name: "Sports",
          questions: [
            { sips: 2, question: "How many players from one team are on the pitch at kickoff in soccer?", answer: "11" },
            { sips: 3, question: "In ten-pin bowling, what is three strikes in a row called?", answer: "A Turkey" },
            { sips: 4, question: "Which country has won the most FIFA Men's World Cup titles?", answer: "Brazil (5 titles)" },
            { sips: 5, question: "Name all five colors of the interlocking rings on the Olympic flag.", answer: "Blue, Yellow, Black, Green, and Red" }
          ]
        },
        {
          name: "Space & Sci",
          questions: [
            { sips: 2, question: "Which planet in our solar system is called the 'Red Planet'?", answer: "Mars" },
            { sips: 3, question: "What gas do plants absorb from the air during photosynthesis?", answer: "Carbon Dioxide (CO₂)" },
            { sips: 4, question: "What is the hardest naturally occurring mineral on Earth?", answer: "Diamond" },
            { sips: 5, question: "Roughly how many minutes does it take light from the Sun to reach Earth?", answer: "About 8 minutes (8 min 20 sec)" }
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
      } catch {
        return null;
      }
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
      } catch {
        // Ignore audio context restrictions
      }
    }

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        localStorage.setItem(STORAGE_KEYS.SOUND, enabled ? "on" : "off");
        if (enabled) this.click();
        return enabled;
      },
      click() {
        tone(520, 0.06, "triangle", 0, 0.09, 660);
      },
      buzz() {
        tone(880, 0.12, "triangle", 0, 0.16);
        tone(1174.66, 0.18, "sine", 0.06, 0.15);
      },
      reveal() {
        tone(523.25, 0.12, "sine", 0, 0.1);
        tone(783.99, 0.2, "triangle", 0.07, 0.11);
      },
      dailyDouble() {
        const notes = [392, 523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => tone(n, 0.2, "triangle", i * 0.07, 0.11));
      },
      correct() {
        tone(523.25, 0.15, "triangle", 0, 0.11);
        tone(659.25, 0.15, "triangle", 0.07, 0.11);
        tone(783.99, 0.17, "triangle", 0.14, 0.12);
        tone(1046.5, 0.3, "sine", 0.21, 0.13);
      },
      wrong() {
        tone(311.13, 0.2, "sawtooth", 0, 0.075, 293.66);
        tone(277.18, 0.22, "sawtooth", 0.2, 0.075, 261.63);
        tone(233.08, 0.44, "sawtooth", 0.41, 0.085, 185.0);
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

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener("resize", resize);
    resize();

    function burst(count = 75) {
      const colors = ["#e5a93c", "#f2be5c", "#28b876", "#4c8df6", "#f3f4f6"];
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
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        rafId = null;
      }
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
    // Allow safe relative repo asset paths like "./media/clip.mp3" or "assets/pic.png"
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
      if (host === "youtu.be") {
        id = u.pathname.slice(1).split("/")[0];
      } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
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
    } catch {
      return null;
    }
  }

  function buildMediaMarkup({ image, audio, video, videoStart, videoEnd }) {
    const parts = [];

    if (image) {
      parts.push(`
        <button type="button" class="media-image-btn" data-zoom-img="${esc(image)}" title="Click to enlarge">
          <img src="${esc(image)}" alt="Clue image" loading="lazy" />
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
                <iframe
                  src="${esc(yt.embedUrl)}"
                  title="Video clue"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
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
  function sipLabel(n) { return `${n} ${n === 1 ? "sip" : "sips"}`; }

  function initials(name) {
    const clean = (name || "?").trim();
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  function randomRoomCode() {
    let code = "";
    for (let i = 0; i < 4; i++) {
      code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
    }
    return code;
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

  /* ==================== BOARD VALIDATION ==================== */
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
        const sips = Math.max(1, Math.min(50, Math.round(Number(q.sips) || qi + 1)));
        const out = {
          sips,
          question: questionText,
          answer: answerText,
          dailyDouble: Boolean(q.dailyDouble)
        };
        if (q.note && String(q.note).trim()) out.note = String(q.note).trim();

        const mediaFields = ["image", "audio", "video", "answerImage", "answerAudio", "answerVideo"];
        mediaFields.forEach((f) => {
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

    modal: {
      open: false,
      phase: null,
      catIdx: null,
      qIdx: null,
      tile: null,
      currentSips: 1,
      answeringIdx: 0,
      revealed: false,
      distMap: {}
    },

    builder: {
      board: null,
      activeCatIdx: 0,
      editingId: null,
      expandedRows: {}
    },

    // Host WebRTC Room State
    hostRoom: {
      active: false,
      code: null,
      peer: null,
      autoOpenBuzzers: true,
      // Map<peerId, { conn, playerId, name }>
      clients: new Map(),
      // Active clue buzzer state
      buzzer: {
        status: "idle", // idle | locked | armed | buzzed
        winnerPlayerId: null,
        winnerName: null
      }
    },

    // Phone Client WebRTC State
    phone: {
      peer: null,
      conn: null,
      roomCode: "",
      name: localStorage.getItem(STORAGE_KEYS.PHONE_NAME) || "",
      playerId: null,
      connected: false,
      lastSnapshot: null,
      outcomeTimer: null
    }
  };

  function loadCustomBoards() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM_BOARDS) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.map((b) => ({ ...b, source: "custom" }));
    } catch {
      return [];
    }
  }
  function saveCustomBoards() {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_BOARDS, JSON.stringify(state.customBoards));
  }

  function loadSavedPlayers() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.PLAYERS) || "null");
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch { /* ignore */ }
    return [
      { id: uid("p"), name: "Alex", color: AVATAR_COLORS[0] },
      { id: uid("p"), name: "Sam", color: AVATAR_COLORS[1] },
      { id: uid("p"), name: "Jordan", color: AVATAR_COLORS[2] }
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
      if (c.playerId === playerId && c.conn && c.conn.open) return true;
    }
    return false;
  }

  function getRoomJoinUrl(code) {
    const cleanBase = window.location.origin + window.location.pathname;
    return `${cleanBase}?room=${encodeURIComponent(code)}`;
  }

  /* ==================== WEBRTC HOST ROOM ENGINE ==================== */
  function openHostRoom(attempt = 0) {
    if (typeof window.Peer === "undefined") {
      showToast("Live phone buzzers require an internet connection.", "danger");
      return;
    }
    if (state.hostRoom.active) return;

    const code = randomRoomCode();
    const peerId = `${ROOM_PREFIX}${code}`;

    $("#btn-host-room").disabled = true;
    $("#btn-host-room").textContent = "Opening...";

    const peer = new window.Peer(peerId, PEER_CONFIG);

    peer.on("open", () => {
      state.hostRoom.active = true;
      state.hostRoom.code = code;
      state.hostRoom.peer = peer;
      state.hostRoom.clients.clear();
      state.hostRoom.buzzer = { status: "idle", winnerPlayerId: null, winnerName: null };

      $("#btn-host-room").disabled = false;
      $("#btn-host-room").textContent = "Open Room";

      updateHostRoomUI();
      showToast(`Buzzer room ${code} is live.`, "success");
    });

    peer.on("connection", (conn) => {
      handleIncomingPhoneConn(conn);
    });

    peer.on("error", (err) => {
      if (err.type === "unavailable-id" && attempt < 3) {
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
      try {
        if (c.conn?.open) c.conn.send({ type: "roomClosed" });
        c.conn?.close();
      } catch { /* ignore */ }
    }
    state.hostRoom.clients.clear();
    try { state.hostRoom.peer?.destroy(); } catch { /* ignore */ }
    state.hostRoom.active = false;
    state.hostRoom.code = null;
    state.hostRoom.peer = null;
    state.hostRoom.buzzer = { status: "idle", winnerPlayerId: null, winnerName: null };

    updateHostRoomUI();
    renderMenuPlayers();
    if (state.game) renderPlayersDock();
    updateClueBuzzerBar();
    showToast("Buzzer room closed.", "gold");
  }

  function handleIncomingPhoneConn(conn) {
    conn.on("data", (msg) => {
      if (!msg || typeof msg !== "object") return;

      if (msg.type === "join") {
        const cleanName = String(msg.name || "").trim().slice(0, 20);
        if (!cleanName) {
          conn.send({ type: "error", message: "Please enter a valid name." });
          return;
        }
        const player = registerOrMatchPhonePlayer(cleanName);
        // If same player had a stale socket, drop old reference cleanly
        for (const [oldPeerId, info] of state.hostRoom.clients.entries()) {
          if (info.playerId === player.id && oldPeerId !== conn.peer) {
            state.hostRoom.clients.delete(oldPeerId);
          }
        }
        state.hostRoom.clients.set(conn.peer, { conn, playerId: player.id, name: player.name });

        conn.send({ type: "joined", playerId: player.id, name: player.name, roomCode: state.hostRoom.code });
        SoundFX.click();
        showToast(`${player.name} joined on phone.`, "success", 2600);
        updateHostRoomUI();
        renderMenuPlayers();
        if (state.game) renderPlayersDock();
        if (state.modal.open && state.modal.phase === "question") {
          renderPlayerPills("#q-player-pills");
        }
        broadcastRoomState();
      } else if (msg.type === "buzz") {
        handlePhoneBuzz(conn.peer);
      } else if (msg.type === "ping") {
        try { conn.send({ type: "pong" }); } catch { /* ignore */ }
      }
    });

    const cleanup = () => {
      const info = state.hostRoom.clients.get(conn.peer);
      if (info) {
        state.hostRoom.clients.delete(conn.peer);
        updateHostRoomUI();
        renderMenuPlayers();
        if (state.game) renderPlayersDock();
      }
    };
    conn.on("close", cleanup);
    conn.on("error", cleanup);
  }

  function registerOrMatchPhonePlayer(name) {
    const lower = name.toLowerCase();

    // 1. Check active game players first (so late/reconnecting players keep their score!)
    if (state.game) {
      let existing = state.game.players.find((p) => p.name.toLowerCase() === lower);
      if (existing) return existing;

      // Also check menuPlayers so IDs stay aligned
      let menuMatch = state.menuPlayers.find((p) => p.name.toLowerCase() === lower);
      const color = menuMatch ? menuMatch.color : AVATAR_COLORS[state.game.players.length % AVATAR_COLORS.length];
      const id = menuMatch ? menuMatch.id : uid("p");

      const newGamePlayer = { id, name, color, sipsDrunk: 0, sipsDealt: 0, correct: 0, wrong: 0 };
      state.game.players.push(newGamePlayer);
      if (!menuMatch) {
        state.menuPlayers.push({ id, name, color });
        saveMenuPlayers();
      }
      saveActiveGame();
      return newGamePlayer;
    }

    // 2. Otherwise match or add to lobby menuPlayers
    let existingMenu = state.menuPlayers.find((p) => p.name.toLowerCase() === lower);
    if (existingMenu) return existingMenu;

    const created = {
      id: uid("p"),
      name,
      color: AVATAR_COLORS[state.menuPlayers.length % AVATAR_COLORS.length]
    };
    state.menuPlayers.push(created);
    saveMenuPlayers();
    return created;
  }

  function handlePhoneBuzz(peerId) {
    const hr = state.hostRoom;
    if (!hr.active || hr.buzzer.status !== "armed") return;
    if (!state.modal.open || state.modal.phase !== "question" || state.modal.revealed) return;

    const client = hr.clients.get(peerId);
    if (!client || !state.game) return;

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

    if (g) {
      if (m.open && m.phase === "dd") {
        phase = "dd";
        clue = {
          category: g.board.categories[m.catIdx].name,
          sips: m.currentSips,
          playerName: g.players[m.answeringIdx]?.name || ""
        };
      } else if (m.open && m.phase === "question") {
        phase = "clue";
        clue = {
          category: g.board.categories[m.catIdx].name,
          sips: m.currentSips,
          dailyDouble: Boolean(m.tile?.dailyDouble),
          revealed: m.revealed
        };
      } else if (m.open && (m.phase === "wrong" || m.phase === "distribute")) {
        phase = "resolving";
      } else {
        phase = "board";
      }
    }

    const activePlayer = g ? g.players[g.activePlayerIdx] : null;
    const playerSummaries = g
      ? g.players.map((p) => ({ id: p.id, name: p.name, sipsDrunk: p.sipsDrunk, sipsDealt: p.sipsDealt }))
      : state.menuPlayers.map((p) => ({ id: p.id, name: p.name, sipsDrunk: 0, sipsDealt: 0 }));

    const payload = {
      type: "state",
      phase,
      boardTitle: g ? g.board.title : getSelectedBoard().title,
      activePlayerId: activePlayer ? activePlayer.id : null,
      activePlayerName: activePlayer ? activePlayer.name : "",
      players: playerSummaries,
      buzzer: state.hostRoom.buzzer,
      clue
    };

    for (const c of state.hostRoom.clients.values()) {
      if (!c.conn || !c.conn.open) continue;
      try {
        c.conn.send(payload);
        if (outcomeNotification && outcomeNotification[c.playerId]) {
          c.conn.send({ type: "outcome", ...outcomeNotification[c.playerId] });
        }
      } catch { /* ignore */ }
    }
  }

  function updateHostRoomUI() {
    const hr = state.hostRoom;
    const liveCount = [...hr.clients.values()].filter((c) => c.conn?.open).length;

    // Lobby room card
    $("#room-panel-off").classList.toggle("hidden", hr.active);
    $("#room-panel-on").classList.toggle("hidden", !hr.active);
    if (hr.active) {
      $("#host-room-code").textContent = hr.code;
      $("#host-connected-count").textContent = `${liveCount} live`;
      $("#toggle-auto-buzz").checked = hr.autoOpenBuzzers;
      renderQRInto($("#host-qr-box"), getRoomJoinUrl(hr.code));
    }

    // Topbar game button
    const dot = $("#game-room-dot");
    dot.className = `status-dot ${hr.active ? "dot-live" : "dot-muted"}`;
    $("#game-room-label").textContent = hr.active ? `${hr.code} (${liveCount})` : "Buzzers";

    // Mid-game Room Modal
    $("#modal-room-off").classList.toggle("hidden", hr.active);
    $("#modal-room-on").classList.toggle("hidden", !hr.active);
    if (hr.active) {
      $("#modal-room-code").textContent = hr.code;
      $("#modal-room-status").textContent = `${liveCount} ${liveCount === 1 ? "phone" : "phones"} connected`;
      $("#modal-toggle-auto-buzz").checked = hr.autoOpenBuzzers;
      renderQRInto($("#modal-qr-box"), getRoomJoinUrl(hr.code));

      const connected = [...hr.clients.values()].filter((c) => c.conn?.open);
      $("#modal-room-players").innerHTML = connected.length === 0
        ? `<p class="muted small">Waiting for phones to scan or enter ${esc(hr.code)}...</p>`
        : connected.map((c) => `
            <div class="player-chip">
              <span class="status-dot dot-live"></span>
              <span>${esc(c.name)}</span>
            </div>
          `).join("");
    }
  }

  function updateClueBuzzerBar() {
    const bar = $("#q-buzzer-bar");
    const hr = state.hostRoom;
    if (!hr.active || !state.modal.open || state.modal.phase !== "question" || state.modal.tile?.dailyDouble) {
      bar.classList.add("hidden");
      return;
    }

    bar.classList.remove("hidden");
    const dot = $("#q-buzzer-dot");
    const statusText = $("#q-buzzer-status");
    const toggleBtn = $("#btn-buzzer-toggle");
    const resetBtn = $("#btn-buzzer-reset");

    bar.classList.remove("armed", "buzzed");

    if (hr.buzzer.status === "buzzed") {
      bar.classList.add("buzzed");
      dot.className = "status-dot dot-amber";
      statusText.textContent = `${hr.buzzer.winnerName} buzzed in first`;
      toggleBtn.classList.add("hidden");
      resetBtn.classList.remove("hidden");
    } else if (hr.buzzer.status === "armed") {
      bar.classList.add("armed");
      dot.className = "status-dot dot-live";
      statusText.textContent = "Buzzers open — waiting for first tap";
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
    $("#phone-join-error").classList.add("hidden");

    if (prefillCode) {
      $("#phone-code-input").value = prefillCode.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    }
    if (state.phone.name) {
      $("#phone-name-input").value = state.phone.name;
    }

    if ($("#phone-code-input").value.length === 4 && !$("#phone-name-input").value) {
      $("#phone-name-input").focus();
    } else if (!$("#phone-code-input").value) {
      $("#phone-code-input").focus();
    }
  }

  function connectPhoneToRoom(code, name) {
    if (typeof window.Peer === "undefined") {
      showPhoneJoinError("Live rooms require an internet connection.");
      return;
    }

    const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    const cleanName = name.trim().slice(0, 20);
    if (cleanCode.length !== 4) {
      showPhoneJoinError("Enter the 4-character room code.");
      return;
    }
    if (!cleanName) {
      showPhoneJoinError("Enter your name.");
      return;
    }

    state.phone.roomCode = cleanCode;
    state.phone.name = cleanName;
    localStorage.setItem(STORAGE_KEYS.PHONE_NAME, cleanName);

    $("#phone-join-error").classList.add("hidden");
    $("#phone-join-btn").disabled = true;
    $("#phone-join-btn").textContent = "Connecting...";

    disconnectPhonePeerOnly();

    const peer = new window.Peer(PEER_CONFIG);
    state.phone.peer = peer;

    const timeout = setTimeout(() => {
      if (!state.phone.connected) {
        showPhoneJoinError(`Could not find room "${cleanCode}". Double-check the host screen.`);
        disconnectPhonePeerOnly();
      }
    }, 9000);

    peer.on("open", () => {
      const conn = peer.connect(`${ROOM_PREFIX}${cleanCode}`, { reliable: true });
      state.phone.conn = conn;

      conn.on("open", () => {
        conn.send({ type: "join", name: cleanName });
      });

      conn.on("data", (msg) => {
        if (!msg || typeof msg !== "object") return;
        if (msg.type === "joined") {
          clearTimeout(timeout);
          state.phone.connected = true;
          state.phone.playerId = msg.playerId;
          state.phone.name = msg.name;
          $("#phone-join-btn").disabled = false;
          $("#phone-join-btn").textContent = "Connect Buzzer";
          $("#phone-join-card").classList.add("hidden");
          $("#phone-controller").classList.remove("hidden");
          $("#phone-player-name").textContent = msg.name;
          $("#phone-room-pill").textContent = cleanCode;
          $("#phone-conn-dot").className = "status-dot dot-live";
          $("#btn-phone-reconnect").classList.add("hidden");
          navigator.vibrate?.(30);
        } else if (msg.type === "state") {
          state.phone.lastSnapshot = msg;
          renderPhoneController(msg);
        } else if (msg.type === "outcome") {
          showPhoneOutcome(msg.text, msg.kind);
          if (msg.kind === "drink") navigator.vibrate?.([80, 50, 80]);
          else if (msg.kind === "win") navigator.vibrate?.([40, 40, 100]);
        } else if (msg.type === "roomClosed") {
          showPhoneOutcome("Host closed the room.", "info");
          markPhoneDisconnected();
        } else if (msg.type === "error") {
          clearTimeout(timeout);
          showPhoneJoinError(msg.message || "Could not join room.");
          disconnectPhonePeerOnly();
        }
      });

      conn.on("close", () => {
        clearTimeout(timeout);
        if (state.phone.connected) markPhoneDisconnected();
      });

      conn.on("error", () => {
        clearTimeout(timeout);
        if (!state.phone.connected) {
          showPhoneJoinError(`Room "${cleanCode}" not reachable.`);
          disconnectPhonePeerOnly();
        } else {
          markPhoneDisconnected();
        }
      });
    });

    peer.on("error", (err) => {
      clearTimeout(timeout);
      if (!state.phone.connected) {
        const msg = err.type === "peer-unavailable"
          ? `Room "${cleanCode}" wasn't found. Is the host room open?`
          : `Connection error: ${err.type || err.message}`;
        showPhoneJoinError(msg);
        disconnectPhonePeerOnly();
      } else {
        markPhoneDisconnected();
      }
    });
  }

  function showPhoneJoinError(msg) {
    const el = $("#phone-join-error");
    el.textContent = msg;
    el.classList.remove("hidden");
    $("#phone-join-btn").disabled = false;
    $("#phone-join-btn").textContent = "Connect Buzzer";
  }

  function disconnectPhonePeerOnly() {
    try { state.phone.conn?.close(); } catch { /* ignore */ }
    try { state.phone.peer?.destroy(); } catch { /* ignore */ }
    state.phone.conn = null;
    state.phone.peer = null;
    state.phone.connected = false;
  }

  function markPhoneDisconnected() {
    state.phone.connected = false;
    $("#phone-conn-dot").className = "status-dot dot-danger";
    $("#btn-phone-reconnect").classList.remove("hidden");
    const pad = $("#phone-buzz-btn");
    pad.disabled = true;
    pad.className = "buzz-pad state-locked";
    $("#phone-buzz-label").textContent = "DISCONNECTED";
    $("#phone-buzz-sub").textContent = "Tap Reconnect below to rejoin";
  }

  function showPhoneOutcome(text, kind = "info") {
    const el = $("#phone-outcome-banner");
    el.textContent = text;
    el.className = `phone-outcome ${kind}`;
    el.classList.remove("hidden");
    clearTimeout(state.phone.outcomeTimer);
    state.phone.outcomeTimer = setTimeout(() => el.classList.add("hidden"), 4500);
  }

  function renderPhoneController(snap) {
    const me = (snap.players || []).find((p) => p.id === state.phone.playerId);
    if (me) {
      $("#phone-stat-drunk").textContent = String(me.sipsDrunk);
      $("#phone-stat-dealt").textContent = String(me.sipsDealt);
    }

    const meta = $("#phone-clue-meta");
    const pad = $("#phone-buzz-btn");
    const label = $("#phone-buzz-label");
    const sub = $("#phone-buzz-sub");

    if (snap.phase === "lobby") {
      meta.textContent = `${snap.boardTitle} · In Lobby`;
      pad.disabled = true;
      pad.className = "buzz-pad state-idle";
      label.textContent = "READY";
      sub.textContent = "Waiting for host to start the game";
      return;
    }

    if (snap.phase === "board") {
      const isMyPick = snap.activePlayerId === state.phone.playerId;
      meta.textContent = snap.boardTitle;
      pad.disabled = true;
      pad.className = isMyPick ? "buzz-pad state-yourturn" : "buzz-pad state-idle";
      label.textContent = isMyPick ? "YOUR PICK" : "BOARD";
      sub.textContent = isMyPick ? "Call out a category & sip value" : `${snap.activePlayerName} is picking next`;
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

    if (snap.phase === "resolving") {
      meta.textContent = "Scoring round...";
      pad.disabled = true;
      pad.className = "buzz-pad state-idle";
      label.textContent = "STAND BY";
      sub.textContent = "Watch the main screen";
      return;
    }

    // Active clue phase
    meta.textContent = `${snap.clue?.category || "Clue"} · ${sipLabel(snap.clue?.sips || 1)}`;

    if (snap.clue?.dailyDouble) {
      pad.disabled = true;
      pad.className = "buzz-pad state-locked";
      label.textContent = "DAILY DOUBLE";
      sub.textContent = "Solo wager in progress";
      return;
    }

    const bz = snap.buzzer || {};
    if (bz.status === "armed" && !snap.clue?.revealed) {
      pad.disabled = false;
      pad.className = "buzz-pad state-armed";
      label.textContent = "BUZZ IN";
      sub.textContent = "Tap immediately when you know it";
    } else if (bz.status === "buzzed") {
      const iWon = bz.winnerPlayerId === state.phone.playerId;
      pad.disabled = true;
      pad.className = iWon ? "buzz-pad state-won" : "buzz-pad state-locked";
      label.textContent = iWon ? "YOU'RE UP!" : "LOCKED";
      sub.textContent = iWon ? "Give your answer!" : `${bz.winnerName} buzzed in first`;
      if (iWon) navigator.vibrate?.([40, 30, 80]);
    } else {
      pad.disabled = true;
      pad.className = "buzz-pad state-locked";
      label.textContent = snap.clue?.revealed ? "ANSWER SHOWN" : "LOCKED";
      sub.textContent = snap.clue?.revealed ? "Waiting for host to score" : "Wait for host to open buzzers";
    }
  }

  function firePhoneBuzz() {
    const pad = $("#phone-buzz-btn");
    if (pad.disabled || !state.phone.connected || !state.phone.conn?.open) return;
    pad.disabled = true;
    navigator.vibrate?.(35);
    try {
      state.phone.conn.send({ type: "buzz", sentAt: Date.now() });
    } catch {
      markPhoneDisconnected();
    }
  }

  // Auto-reconnect phone if screen wakes up from sleep
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && $("#phone-view").classList.contains("active")) {
      const onController = !$("#phone-controller").classList.contains("hidden");
      if (onController && (!state.phone.conn || !state.phone.conn.open) && state.phone.roomCode && state.phone.name) {
        connectPhoneToRoom(state.phone.roomCode, state.phone.name);
      }
    }
  });

  // Periodic heartbeat from phone to host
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
          const json = await bRes.json();
          loaded.push(normalizeAndValidateBoard({ ...json, id: `repo-${file}`, source: "repo" }));
        } catch { /* skip invalid */ }
      }
      if (loaded.length > 0) {
        state.repoBoards = loaded;
        renderBoardList();
      }
    } catch { /* no manifest present */ }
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
    if (!boards.some((b) => b.id === state.selectedBoardId)) {
      state.selectedBoardId = boards[0].id;
    }

    list.innerHTML = boards.map((b) => {
      const numCats = b.categories.length;
      const maxRows = Math.max(...b.categories.map((c) => c.questions.length));
      const allQs = b.categories.flatMap((c) => c.questions);
      const allSips = allQs.map((q) => q.sips);
      const minSip = Math.min(...allSips);
      const maxSip = Math.max(...allSips);
      const isSelected = b.id === state.selectedBoardId;

      const hasImg = allQs.some((q) => q.image || q.answerImage);
      const hasAud = allQs.some((q) => q.audio || q.answerAudio);
      const hasVid = allQs.some((q) => q.video || q.answerVideo);

      const mediaIcons = [
        hasImg ? ICONS.image : "",
        hasAud ? ICONS.audio : "",
        hasVid ? ICONS.video : ""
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
              <span>${minSip === maxSip ? `${minSip} sip` : `${minSip}–${maxSip} sips`}</span>
              ${mediaIcons ? `<span>·</span><span class="media-hints" title="Includes media clues">${mediaIcons}</span>` : ""}
            </div>
          </div>
          <div class="board-item-actions">
            <button type="button" class="icon-mini" data-action="edit" data-id="${esc(b.id)}" title="${b.source === "custom" ? "Edit board" : "Remix in Builder"}">${ICONS.edit}</button>
            <button type="button" class="icon-mini" data-action="export" data-id="${esc(b.id)}" title="Download JSON">${ICONS.download}</button>
            ${b.source === "custom"
              ? `<button type="button" class="icon-mini danger" data-action="delete" data-id="${esc(b.id)}" title="Delete board">${ICONS.trash}</button>`
              : ""}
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
        return `
          <div class="player-chip">
            <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
            <span>${esc(p.name)}</span>
            ${live ? `<span class="phone-badge" title="Connected on phone">${ICONS.phone}</span>` : ""}
            <button type="button" class="chip-remove" data-remove-player="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">×</button>
          </div>
        `;
      }).join("");
    }

    const startBtn = $("#btn-start-game");
    const hint = $("#start-hint");
    startBtn.disabled = state.menuPlayers.length === 0;
    if (state.menuPlayers.length === 0) {
      hint.textContent = "Add at least one player to start.";
    } else if (state.menuPlayers.length === 1) {
      hint.textContent = "Solo mode — add 2+ friends to deal sips.";
    } else {
      hint.textContent = `${state.menuPlayers.length} players · ${getSelectedBoard().title}`;
    }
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
    else if (state.ddMode === "auto") {
      if (explicitDDs === 0) assignRandomDDs(Math.min(2, totalTiles));
    } else {
      assignRandomDDs(Math.min(Number(state.ddMode) || 0, totalTiles));
    }

    const players = state.menuPlayers.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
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

    let html = "";
    g.board.categories.forEach((cat) => {
      html += `<div class="cat-header">${esc(cat.name)}</div>`;
    });

    for (let r = 0; r < maxRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const q = g.board.categories[c].questions[r];
        if (!q) {
          html += `<div class="tile-empty"></div>`;
          continue;
        }
        if (q.answered) {
          let badge = `<span class="tile-result-badge skip">—</span>`;
          if (q.outcome === "right") {
            badge = `<span class="tile-result-badge right">${ICONS.check} ${esc(q.outcomePlayer)}</span>`;
          } else if (q.outcome === "wrong") {
            badge = `<span class="tile-result-badge wrong">${ICONS.x} ${esc(q.outcomePlayer)}</span>`;
          }
          html += `<button class="clue-tile answered" disabled>${badge}</button>`;
        } else {
          html += `
            <button class="clue-tile" data-cat="${c}" data-q="${r}">
              <span class="tile-sips-num">${q.sips}</span>
              <span class="tile-sips-label">${q.sips === 1 ? "SIP" : "SIPS"}</span>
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
      return `
        <div class="player-card ${isTurn ? "active-turn" : ""}" data-select-player="${idx}" title="Click to set as active picker">
          <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
          <div class="player-card-info">
            <div class="player-name-row">
              <span class="player-card-name">${esc(p.name)}</span>
              ${isTurn ? `<span class="picking-tag">PICKING</span>` : ""}
              ${live ? `<span class="phone-badge" title="Buzzer connected">${ICONS.phone}</span>` : ""}
            </div>
            <div class="player-card-sub">
              <span>${p.sipsDealt} dealt</span>
            </div>
          </div>
          <div class="player-card-sips">
            <button type="button" class="sip-adj" data-adj="-1" data-pidx="${idx}" title="Subtract 1 sip">−</button>
            <span class="sip-count-pill" title="Total sips drunk">${p.sipsDrunk}</span>
            <button type="button" class="sip-adj" data-adj="1" data-pidx="${idx}" title="Add penalty sip">+</button>
          </div>
        </div>
      `;
    }).join("");
  }

  /* ==================== CLUE MODAL FLOW ==================== */
  function openClueTile(catIdx, qIdx) {
    const g = state.game;
    const tile = g.board.categories[catIdx].questions[qIdx];
    if (!tile || tile.answered) return;

    stopAllClueMedia();

    state.modal = {
      open: true,
      phase: tile.dailyDouble ? "dd" : "question",
      catIdx,
      qIdx,
      tile,
      currentSips: tile.sips,
      answeringIdx: g.activePlayerIdx,
      revealed: false,
      distMap: {}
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
    const map = {
      dd: "clue-phase-dd",
      question: "clue-phase-question",
      wrong: "clue-phase-wrong",
      distribute: "clue-phase-distribute"
    };
    Object.entries(map).forEach(([key, id]) => {
      $(`#${id}`).classList.toggle("hidden", key !== phaseKey);
    });
  }

  function renderPlayerPills(containerSel) {
    const g = state.game;
    $(containerSel).innerHTML = g.players.map((p, idx) => `
      <button type="button" class="p-pill ${idx === state.modal.answeringIdx ? "selected" : ""}" data-answer-pidx="${idx}">
        <span class="avatar-dot" style="background:${esc(p.color)};width:20px;height:20px;font-size:0.68rem;">${esc(initials(p.name))}</span>
        ${esc(p.name)}
      </button>
    `).join("");
  }

  function showDailyDoublePhase() {
    setModalPhase("dd");
    const g = state.game;
    const cat = g.board.categories[state.modal.catIdx];
    const tile = state.modal.tile;

    $("#dd-category").textContent = cat.name;
    renderPlayerPills("#dd-player-pills");

    const allSips = g.board.categories.flatMap((c) => c.questions.map((q) => q.sips));
    const maxTile = Math.max(...allSips, 5);
    const maxWager = Math.min(20, Math.max(10, maxTile * 2));
    const defaultWager = Math.min(maxWager, Math.max(2, tile.sips * 2));

    const slider = $("#dd-wager-slider");
    slider.min = "1";
    slider.max = String(maxWager);
    slider.value = String(defaultWager);
    state.modal.currentSips = defaultWager;
    $("#dd-wager-display").textContent = String(defaultWager);

    const presets = [
      { label: `Safe (${tile.sips})`, val: tile.sips },
      { label: `Double (${Math.min(maxWager, tile.sips * 2)})`, val: Math.min(maxWager, tile.sips * 2) },
      { label: `Max (${maxWager})`, val: maxWager }
    ];
    $("#dd-quick-btns").innerHTML = presets.map((pr) =>
      `<button type="button" class="btn btn-secondary btn-sm" data-wager="${pr.val}">${pr.label}</button>`
    ).join("");
  }

  function showQuestionPhase() {
    setModalPhase("question");
    const cat = state.game.board.categories[state.modal.catIdx];
    const tile = state.modal.tile;
    const sips = state.modal.currentSips;

    $("#q-category").textContent = cat.name;
    const badge = $("#q-sips-badge");
    badge.className = "badge badge-amber";
    badge.textContent = tile.dailyDouble
      ? `DAILY DOUBLE · ${sipLabel(sips).toUpperCase()}`
      : sipLabel(sips).toUpperCase();

    renderPlayerPills("#q-player-pills");
    $("#q-text").textContent = tile.question;

    // Render Rich Media for Clue (Image / Audio / Video)
    const qMediaHtml = buildMediaMarkup({
      image: tile.image,
      audio: tile.audio,
      video: tile.video,
      videoStart: tile.videoStart,
      videoEnd: tile.videoEnd
    });
    const qStage = $("#q-media-stage");
    if (qMediaHtml) {
      qStage.innerHTML = qMediaHtml;
      qStage.classList.remove("hidden");
    } else {
      qStage.innerHTML = "";
      qStage.classList.add("hidden");
    }

    $("#q-reveal-wrap").classList.remove("hidden");
    $("#q-answer-wrap").classList.add("hidden");
    $("#q-answer-text").textContent = tile.answer;

    // Pre-clear answer media until revealed
    const aStage = $("#q-answer-media");
    aStage.innerHTML = "";
    aStage.classList.add("hidden");

    const noteEl = $("#q-note-text");
    if (tile.note) {
      noteEl.textContent = tile.note;
      noteEl.classList.remove("hidden");
    } else {
      noteEl.classList.add("hidden");
    }

    updateJudgeButtons();
    updateClueBuzzerBar();
  }

  function updateJudgeButtons() {
    const player = state.game.players[state.modal.answeringIdx];
    const sips = state.modal.currentSips;
    $("#btn-judge-right").textContent = `${player.name} Right — Deal ${sipLabel(sips)}`;
    $("#btn-judge-wrong").textContent = `${player.name} Wrong — Drink ${sipLabel(sips)}`;
  }

  function revealAnswer() {
    if (state.modal.revealed) return;
    state.modal.revealed = true;
    SoundFX.reveal();

    // Pause clue audio/video if answer has its own media
    const tile = state.modal.tile;
    const aMediaHtml = buildMediaMarkup({
      image: tile.answerImage,
      audio: tile.answerAudio,
      video: tile.answerVideo
    });
    const aStage = $("#q-answer-media");
    if (aMediaHtml) {
      document.querySelectorAll("#q-media-stage audio, #q-media-stage video").forEach((el) => {
        try { el.pause(); } catch { /* ignore */ }
      });
      aStage.innerHTML = aMediaHtml;
      aStage.classList.remove("hidden");
    }

    $("#q-reveal-wrap").classList.add("hidden");
    $("#q-answer-wrap").classList.remove("hidden");

    if (state.hostRoom.active && state.hostRoom.buzzer.status === "armed") {
      setHostBuzzerStatus("locked");
    } else {
      broadcastRoomState();
    }
  }

  function handleJudgeWrong() {
    stopAllClueMedia();
    const player = state.game.players[state.modal.answeringIdx];
    const sips = state.modal.currentSips;

    SoundFX.wrong();
    setModalPhase("wrong");
    $("#wrong-player-name").textContent = player.name;
    $("#wrong-sips-count").textContent = `Take ${sipLabel(sips)}`;
    broadcastRoomState({ [player.id]: { kind: "drink", text: `Drink ${sipLabel(sips)}!` } });
  }

  function confirmWrongAndClose() {
    const g = state.game;
    const player = g.players[state.modal.answeringIdx];
    const sips = state.modal.currentSips;

    player.sipsDrunk += sips;
    player.wrong += 1;
    finalizeTile("wrong", player.name);
    showToast(`${player.name} drinks ${sipLabel(sips)}.`, "danger");
  }

  function handleJudgeRight() {
    stopAllClueMedia();
    const g = state.game;
    const winner = g.players[state.modal.answeringIdx];
    const sips = state.modal.currentSips;
    const others = g.players.filter((_, idx) => idx !== state.modal.answeringIdx);

    SoundFX.correct();
    Confetti.burst(70);

    if (others.length === 0) {
      winner.correct += 1;
      finalizeTile("right", winner.name);
      showToast(`${winner.name} got it right.`, "success");
      return;
    }

    state.modal.distMap = {};
    others.forEach((p) => { state.modal.distMap[p.id] = 0; });
    if (others.length === 1) state.modal.distMap[others[0].id] = sips;

    setModalPhase("distribute");
    $("#dist-winner-name").textContent = winner.name;
    $("#dist-total-text").textContent = sipLabel(sips);
    renderDistributeList();
    broadcastRoomState({ [winner.id]: { kind: "win", text: `Nailed it! Dealing ${sipLabel(sips)}.` } });
  }

  function getDistAssignedTotal() {
    return Object.values(state.modal.distMap).reduce((sum, n) => sum + n, 0);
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

    const others = g.players.filter((_, idx) => idx !== state.modal.answeringIdx);
    $("#dist-list").innerHTML = others.map((p) => {
      const val = state.modal.distMap[p.id] || 0;
      return `
        <div class="dist-row">
          <div class="dist-player">
            <span class="avatar-dot" style="background:${esc(p.color)}">${esc(initials(p.name))}</span>
            <div>
              <strong>${esc(p.name)}</strong>
              <small>${p.sipsDrunk} drunk so far</small>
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
    const others = g.players.filter((_, idx) => idx !== state.modal.answeringIdx);
    if (others.length === 0) return;

    const base = Math.floor(total / others.length);
    const rem = total % others.length;
    others.forEach((p) => { state.modal.distMap[p.id] = base; });

    const soberFirst = [...others].sort((a, b) => a.sipsDrunk - b.sipsDrunk);
    for (let i = 0; i < rem; i++) {
      state.modal.distMap[soberFirst[i].id] += 1;
    }
    SoundFX.click();
    renderDistributeList();
  }

  function confirmDistribution() {
    const g = state.game;
    const winner = g.players[state.modal.answeringIdx];
    const total = state.modal.currentSips;
    if (getDistAssignedTotal() !== total) return;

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
    winner.correct += 1;

    finalizeTile("right", winner.name, phoneAlerts);
    showToast(`${winner.name} dealt sips → ${summaryParts.join(", ")}`, "success", 4200);
  }

  function handleJudgeSkip() {
    finalizeTile("skip", null);
    showToast("Tile skipped.", "gold");
  }

  function finalizeTile(outcome, playerName, phoneAlerts = null) {
    const g = state.game;
    const tile = g.board.categories[state.modal.catIdx].questions[state.modal.qIdx];
    tile.answered = true;
    tile.outcome = outcome;
    tile.outcomePlayer = playerName;
    g.answeredTiles += 1;
    g.activePlayerIdx = (g.activePlayerIdx + 1) % g.players.length;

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

    const byDealt = [...g.players].sort((a, b) => b.sipsDealt - a.sipsDealt || b.correct - a.correct);
    const byDrunk = [...g.players].sort((a, b) => b.sipsDrunk - a.sipsDrunk);
    const attempted = g.players.filter((p) => (p.correct + p.wrong) > 0);
    const byAcc = [...attempted].sort((a, b) => {
      const accA = a.correct / (a.correct + a.wrong);
      const accB = b.correct / (b.correct + b.wrong);
      return accB - accA || b.correct - a.correct;
    });

    const awards = [];
    if (byDealt[0]) awards.push({ title: "Top Dealer", winner: byDealt[0].name, stat: `Dealt ${sipLabel(byDealt[0].sipsDealt)}` });
    if (byDrunk[0]) awards.push({ title: "Heavy Pour", winner: byDrunk[0].name, stat: `Drank ${sipLabel(byDrunk[0].sipsDrunk)}` });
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

    const sortedRows = [...g.players].sort((a, b) => b.sipsDealt - a.sipsDealt || a.sipsDrunk - b.sipsDrunk);
    $("#summary-tbody").innerHTML = sortedRows.map((p) => {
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
          <td class="mono" style="color:#fda4af;">${p.sipsDrunk}</td>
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
      if (idx !== -1) {
        board.id = editingId;
        state.customBoards[idx] = board;
      } else {
        state.customBoards.unshift(board);
      }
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
      try {
        saveImportedBoard(JSON.parse(String(reader.result)));
      } catch (err) {
        showToast(`Could not load file: ${err.message}`, "danger", 4800);
      }
    };
    reader.readAsText(file);
  }

  const AI_PROMPT_TEMPLATE = `Create a fun Jeopardy-style drinking game trivia board in valid JSON ONLY (no markdown explanation before or after).
Theme: [REPLACE WITH YOUR THEME]

Requirements:
- 5 categories, 5 questions per category (progressing from easy = 1 sip to hard = 5 sips).
- Keep questions punchy and easy to read aloud.
- Mark 2 middle/hard questions with "dailyDouble": true.
- Optional media fields supported on any question: "image", "audio", "video" (YouTube URL or direct .mp4/.webm), "videoStart" (seconds), "videoEnd" (seconds), "note" (fun fact shown after answer), plus "answerImage" / "answerAudio" / "answerVideo".

JSON schema:
{
  "title": "Board Title Here",
  "subtitle": "Short description",
  "categories": [
    {
      "name": "Category 1",
      "questions": [
        { "sips": 1, "question": "...", "answer": "..." },
        { "sips": 2, "question": "...", "answer": "..." },
        { "sips": 3, "question": "...", "answer": "...", "dailyDouble": true },
        { "sips": 4, "question": "...", "answer": "..." },
        { "sips": 5, "question": "...", "answer": "...", "note": "Optional fun fact" }
      ]
    }
  ]
}`;

  /* ==================== VISUAL BOARD BUILDER ==================== */
  function createBlankBoard() {
    const categories = [];
    for (let c = 1; c <= 5; c++) {
      const questions = [];
      for (let q = 1; q <= 5; q++) {
        questions.push({ sips: q, question: "", answer: "", dailyDouble: false });
      }
      categories.push({ name: `Category ${c}`, questions });
    }
    return { title: "New Custom Board", subtitle: "", categories };
  }

  function openBuilder(existingBoard = null) {
    if (existingBoard) {
      const clone = deepClone(existingBoard);
      const isCustom = existingBoard.source === "custom";
      state.builder = {
        board: {
          title: isCustom ? clone.title : `${clone.title} (Remix)`,
          subtitle: clone.subtitle || "",
          categories: clone.categories
        },
        activeCatIdx: 0,
        editingId: isCustom ? existingBoard.id : null,
        expandedRows: {}
      };
    } else {
      state.builder = {
        board: createBlankBoard(),
        activeCatIdx: 0,
        editingId: null,
        expandedRows: {}
      };
    }

    $("#builder-title").value = state.builder.board.title;
    $("#builder-subtitle").value = state.builder.board.subtitle;
    renderBuilder();
    $("#builder-modal").classList.remove("hidden");
  }

  function renderBuilder() {
    const b = state.builder.board;
    if (state.builder.activeCatIdx >= b.categories.length) {
      state.builder.activeCatIdx = Math.max(0, b.categories.length - 1);
    }

    let tabsHtml = b.categories.map((cat, idx) => `
      <button type="button" class="cat-tab ${idx === state.builder.activeCatIdx ? "active" : ""}" data-bcat="${idx}">
        ${esc(cat.name || `Category ${idx + 1}`)}
      </button>
    `).join("");

    if (b.categories.length < 7) {
      tabsHtml += `<button type="button" class="cat-tab add-tab" data-bcat="add">+ Category</button>`;
    }
    $("#builder-cat-tabs").innerHTML = tabsHtml;

    const cat = b.categories[state.builder.activeCatIdx];
    $("#builder-cat-name").value = cat.name;
    $("#btn-builder-del-cat").disabled = b.categories.length <= 1;

    $("#builder-questions-list").innerHTML = cat.questions.map((q, qi) => {
      const rowKey = `${state.builder.activeCatIdx}-${qi}`;
      const isOpen = Boolean(state.builder.expandedRows[rowKey]);
      const hasMedia = Boolean(q.image || q.audio || q.video || q.note);

      return `
        <div class="bq-card" data-qidx="${qi}">
          <div class="bq-main">
            <input type="number" class="input" data-field="sips" min="1" max="20" value="${q.sips}" title="Sips value" />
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
              <input type="text" class="input" data-field="note" placeholder="Optional note / fun fact shown on reveal" value="${esc(q.note || "")}" />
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
    // Sound toggles
    const toggleSoundHandler = () => {
      const on = SoundFX.toggle();
      updateSoundButtons();
      showToast(on ? "Sound effects on." : "Sound effects muted.", "gold", 1800);
    };
    $("#btn-menu-sound").addEventListener("click", toggleSoundHandler);
    $("#btn-sound").addEventListener("click", toggleSoundHandler);

    // Join on Phone button
    $("#btn-open-join").addEventListener("click", () => openPhoneJoinView(""));
    $("#btn-phone-back").addEventListener("click", () => {
      disconnectPhonePeerOnly();
      showView("menu");
    });

    // Phone join form & buzzer pad
    $("#phone-code-input").addEventListener("input", (e) => {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    });

    $("#phone-join-form").addEventListener("submit", (e) => {
      e.preventDefault();
      connectPhoneToRoom($("#phone-code-input").value, $("#phone-name-input").value);
    });

    // pointerdown = zero-latency mobile tap!
    $("#phone-buzz-btn").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      firePhoneBuzz();
    });

    $("#btn-phone-reconnect").addEventListener("click", () => {
      connectPhoneToRoom(state.phone.roomCode, state.phone.name);
    });

    $("#btn-phone-leave").addEventListener("click", () => {
      disconnectPhonePeerOnly();
      openPhoneJoinView("");
    });

    // Host Room controls (Lobby + Game Modal)
    $("#btn-host-room").addEventListener("click", () => openHostRoom());
    $("#btn-modal-open-room").addEventListener("click", () => openHostRoom());
    $("#btn-close-room").addEventListener("click", closeHostRoom);
    $("#btn-modal-close-room").addEventListener("click", closeHostRoom);

    const copyLinkHandler = async () => {
      if (!state.hostRoom.code) return;
      const link = getRoomJoinUrl(state.hostRoom.code);
      try {
        await navigator.clipboard.writeText(link);
        showToast("Room join link copied to clipboard.", "success");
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

    $("#btn-game-room").addEventListener("click", () => {
      updateHostRoomUI();
      $("#room-modal").classList.remove("hidden");
    });
    $("#btn-room-modal-done").addEventListener("click", () => $("#room-modal").classList.add("hidden"));

    // Board list actions
    $("#board-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (btn) {
        e.stopPropagation();
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const board = getAllBoards().find((b) => b.id === id);
        if (!board) return;

        if (action === "edit") openBuilder(board);
        else if (action === "export") {
          const clean = { title: board.title, subtitle: board.subtitle, categories: board.categories };
          const slug = board.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sipardy-board";
          downloadJSON(clean, `${slug}.json`);
          showToast(`Exported ${slug}.json`, "gold");
        } else if (action === "delete") {
          if (confirm(`Delete custom board "${board.title}"?`)) {
            state.customBoards = state.customBoards.filter((b) => b.id !== id);
            saveCustomBoards();
            renderBoardList();
            renderMenuPlayers();
            showToast("Board deleted.", "gold");
          }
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

    // Drag & Drop over whole Boards panel + Upload button
    const boardsPanel = $("#boards-panel");
    const fileInput = $("#file-input");

    $("#btn-upload-board").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
      if (fileInput.files?.[0]) {
        handleFileUpload(fileInput.files[0]);
        fileInput.value = "";
      }
    });

    let dragDepth = 0;
    boardsPanel.addEventListener("dragenter", (e) => {
      e.preventDefault();
      dragDepth++;
      boardsPanel.classList.add("drag-over");
    });
    boardsPanel.addEventListener("dragover", (e) => e.preventDefault());
    boardsPanel.addEventListener("dragleave", () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) boardsPanel.classList.remove("drag-over");
    });
    boardsPanel.addEventListener("drop", (e) => {
      e.preventDefault();
      dragDepth = 0;
      boardsPanel.classList.remove("drag-over");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFileUpload(file);
    });

    // Board Tools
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

    // Players
    $("#add-player-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#player-input");
      const name = input.value.trim();
      if (!name) return;
      if (state.menuPlayers.length >= 12) {
        showToast("Maximum 12 players.", "danger");
        return;
      }
      const color = AVATAR_COLORS[state.menuPlayers.length % AVATAR_COLORS.length];
      state.menuPlayers.push({ id: uid("p"), name, color });
      saveMenuPlayers();
      input.value = "";
      SoundFX.click();
      renderMenuPlayers();
      broadcastRoomState();
    });

    $("#player-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-player]");
      if (!btn) return;
      state.menuPlayers = state.menuPlayers.filter((p) => p.id !== btn.dataset.removePlayer);
      saveMenuPlayers();
      renderMenuPlayers();
      broadcastRoomState();
    });

    // Daily Double Segmented Control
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
      } catch {
        clearActiveGame();
        checkResumeBanner();
      }
    });

    $("#btn-discard-save").addEventListener("click", () => {
      clearActiveGame();
      checkResumeBanner();
      showToast("Saved game discarded.", "gold");
    });

    // Game Topbar
    $("#btn-fullscreen").addEventListener("click", () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    $("#btn-end-game").addEventListener("click", () => {
      clearActiveGame();
      openSummaryModal();
    });
    $("#btn-back-menu").addEventListener("click", () => {
      saveActiveGame();
      state.game = null;
      showView("menu");
    });

    // Board Tile Click
    $("#board-grid").addEventListener("click", (e) => {
      const tileBtn = e.target.closest(".clue-tile:not(.answered)");
      if (!tileBtn) return;
      openClueTile(Number(tileBtn.dataset.cat), Number(tileBtn.dataset.q));
    });

    // Players Dock Clicks
    $("#players-dock").addEventListener("click", (e) => {
      const adjBtn = e.target.closest("[data-adj]");
      if (adjBtn) {
        e.stopPropagation();
        const pidx = Number(adjBtn.dataset.pidx);
        const delta = Number(adjBtn.dataset.adj);
        const p = state.game.players[pidx];
        p.sipsDrunk = Math.max(0, p.sipsDrunk + delta);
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

    // Clue Modal: Buzzer Controls
    $("#btn-buzzer-toggle").addEventListener("click", () => {
      const next = state.hostRoom.buzzer.status === "armed" ? "locked" : "armed";
      SoundFX.click();
      setHostBuzzerStatus(next);
    });
    $("#btn-buzzer-reset").addEventListener("click", () => {
      SoundFX.click();
      setHostBuzzerStatus("armed");
    });

    // Clue Modal: Media interactions (Zoom image + Replay audio)
    $("#clue-modal").addEventListener("click", (e) => {
      const zoomBtn = e.target.closest("[data-zoom-img]");
      if (zoomBtn) {
        $("#lightbox-img").src = zoomBtn.dataset.zoomImg;
        $("#lightbox-modal").classList.remove("hidden");
        return;
      }
      const replayBtn = e.target.closest("[data-replay-audio]");
      if (replayBtn) {
        const audio = replayBtn.closest(".media-audio-card")?.querySelector("audio");
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      }
    });

    $("#btn-lightbox-close").addEventListener("click", () => $("#lightbox-modal").classList.add("hidden"));
    $("#lightbox-modal").addEventListener("click", (e) => {
      if (e.target === $("#lightbox-modal")) $("#lightbox-modal").classList.add("hidden");
    });

    // Clue Modal: Player Pill Switching
    ["#dd-player-pills", "#q-player-pills"].forEach((sel) => {
      $(sel).addEventListener("click", (e) => {
        const pill = e.target.closest("[data-answer-pidx]");
        if (!pill) return;
        state.modal.answeringIdx = Number(pill.dataset.answerPidx);
        SoundFX.click();
        renderPlayerPills(sel);
        if (sel === "#q-player-pills") updateJudgeButtons();
        if (sel === "#dd-player-pills") broadcastRoomState();
      });
    });

    // Daily Double Wager
    $("#dd-wager-slider").addEventListener("input", (e) => {
      state.modal.currentSips = Number(e.target.value);
      $("#dd-wager-display").textContent = String(state.modal.currentSips);
    });
    $("#dd-quick-btns").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-wager]");
      if (!btn) return;
      const val = Number(btn.dataset.wager);
      state.modal.currentSips = val;
      $("#dd-wager-slider").value = String(val);
      $("#dd-wager-display").textContent = String(val);
      SoundFX.click();
    });
    $("#btn-dd-lock").addEventListener("click", () => {
      SoundFX.click();
      showQuestionPhase();
      broadcastRoomState();
    });
    $("#btn-dd-cancel").addEventListener("click", () => closeClueModal(true));
    $("#btn-put-back").addEventListener("click", () => closeClueModal(true));

    // Judging
    $("#btn-reveal-answer").addEventListener("click", revealAnswer);
    $("#btn-judge-right").addEventListener("click", handleJudgeRight);
    $("#btn-judge-wrong").addEventListener("click", handleJudgeWrong);
    $("#btn-judge-skip").addEventListener("click", handleJudgeSkip);
    $("#btn-wrong-done").addEventListener("click", confirmWrongAndClose);

    // Distribute Sips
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
    });

    $("#btn-dist-split").addEventListener("click", splitSipsEvenly);
    $("#btn-dist-reset").addEventListener("click", () => {
      Object.keys(state.modal.distMap).forEach((k) => { state.modal.distMap[k] = 0; });
      SoundFX.click();
      renderDistributeList();
    });
    $("#btn-dist-confirm").addEventListener("click", confirmDistribution);

    // Summary Modal
    $("#btn-play-again").addEventListener("click", () => {
      $("#summary-modal").classList.add("hidden");
      const boardTemplate = getAllBoards().find((b) => b.id === state.game?.templateId) || getSelectedBoard();
      startGame(boardTemplate);
    });
    $("#btn-summary-menu").addEventListener("click", () => {
      $("#summary-modal").classList.add("hidden");
      state.game = null;
      showView("menu");
    });

    // Paste Modal
    $("#btn-copy-ai-prompt").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(AI_PROMPT_TEMPLATE);
        showToast("AI prompt copied. Paste into any AI, pick your theme, and paste the JSON back.", "success", 4600);
      } catch {
        $("#paste-textarea").value = AI_PROMPT_TEMPLATE;
        showToast("Prompt inserted in text box — copy it from there.", "gold");
      }
    });
    $("#btn-paste-cancel").addEventListener("click", () => $("#paste-modal").classList.add("hidden"));
    $("#btn-paste-load").addEventListener("click", () => {
      const errEl = $("#paste-error");
      try {
        let txt = $("#paste-textarea").value.trim();
        txt = txt.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
        saveImportedBoard(JSON.parse(txt));
        $("#paste-modal").classList.add("hidden");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
      }
    });

    // Builder Modal
    $("#btn-builder-cancel").addEventListener("click", () => $("#builder-modal").classList.add("hidden"));

    $("#builder-cat-tabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-bcat]");
      if (!tab) return;
      const val = tab.dataset.bcat;
      if (val === "add") {
        const nextNum = state.builder.board.categories.length + 1;
        state.builder.board.categories.push({
          name: `Category ${nextNum}`,
          questions: [1, 2, 3, 4, 5].map((s) => ({ sips: s, question: "", answer: "", dailyDouble: false }))
        });
        state.builder.activeCatIdx = state.builder.board.categories.length - 1;
      } else {
        state.builder.activeCatIdx = Number(val);
      }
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
      const qi = Number(card.dataset.qidx);
      const field = e.target.dataset.field;
      const q = state.builder.board.categories[state.builder.activeCatIdx].questions[qi];
      if (!q || !field) return;

      if (field === "sips") q.sips = Math.max(1, Number(e.target.value) || 1);
      else if (field === "dailyDouble") q.dailyDouble = e.target.checked;
      else q[field] = e.target.value;
    });

    $("#builder-questions-list").addEventListener("click", (e) => {
      const toggleExtras = e.target.closest("[data-toggle-extras]");
      if (toggleExtras) {
        const qi = Number(toggleExtras.dataset.toggleExtras);
        const key = `${state.builder.activeCatIdx}-${qi}`;
        state.builder.expandedRows[key] = !state.builder.expandedRows[key];
        renderBuilder();
        return;
      }

      const del = e.target.closest("[data-del-q]");
      if (!del) return;
      const cat = state.builder.board.categories[state.builder.activeCatIdx];
      if (cat.questions.length <= 1) return;
      cat.questions.splice(Number(del.dataset.delQ), 1);
      renderBuilder();
    });

    $("#btn-builder-add-q").addEventListener("click", () => {
      const cat = state.builder.board.categories[state.builder.activeCatIdx];
      if (cat.questions.length >= 7) {
        showToast("Maximum 7 rows per category.", "gold");
        return;
      }
      const nextSips = (cat.questions[cat.questions.length - 1]?.sips || 0) + 1;
      cat.questions.push({ sips: nextSips, question: "", answer: "", dailyDouble: false });
      renderBuilder();
    });

    $("#btn-builder-download").addEventListener("click", () => {
      try {
        const clean = getValidatedBuilderPayload();
        const exportObj = { title: clean.title, subtitle: clean.subtitle, categories: clean.categories };
        const slug = clean.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sipardy-board";
        downloadJSON(exportObj, `${slug}.json`);
        showToast(`Exported ${slug}.json`, "success");
      } catch (err) {
        showToast(err.message, "danger", 4500);
      }
    });

    $("#btn-builder-save").addEventListener("click", () => {
      try {
        const clean = getValidatedBuilderPayload();
        saveImportedBoard(clean, state.builder.editingId);
        $("#builder-modal").classList.add("hidden");
      } catch (err) {
        showToast(err.message, "danger", 4500);
      }
    });

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (!$("#lightbox-modal").classList.contains("hidden") && e.key === "Escape") {
        $("#lightbox-modal").classList.add("hidden");
        return;
      }

      if (state.modal.open && state.modal.phase === "question") {
        if (e.code === "Space" && !state.modal.revealed) {
          e.preventDefault();
          revealAnswer();
          return;
        }
        if ((e.key === "b" || e.key === "B") && state.hostRoom.active && !state.modal.tile?.dailyDouble && !state.modal.revealed) {
          e.preventDefault();
          const next = state.hostRoom.buzzer.status === "armed" ? "locked" : "armed";
          SoundFX.click();
          setHostBuzzerStatus(next);
          return;
        }
      }

      if (e.key === "Escape") {
        if (!$("#room-modal").classList.contains("hidden")) $("#room-modal").classList.add("hidden");
        else if (!$("#paste-modal").classList.contains("hidden")) $("#paste-modal").classList.add("hidden");
        else if (!$("#builder-modal").classList.contains("hidden")) $("#builder-modal").classList.add("hidden");
        else if (state.modal.open && !state.modal.revealed) closeClueModal(true);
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

    // Check for ?room=XXXX QR code direct link
    const urlRoom = new URLSearchParams(window.location.search).get("room");
    if (urlRoom) {
      openPhoneJoinView(urlRoom);
    }
  }

  init();
})();