(async function () {
  // 1. Inject Styles (Bao gồm CSS gốc và CSS mới cho Dock/Player)
  const style = document.createElement("style");
  style.innerHTML = await fetch("/css/sidebar.css").then((res) => res.text());

  // --- THÊM: CSS ĐỘNG TỪ ADU.JS (Phần bị thiếu) ---
  //  Inject Styles (Updated for Dock, Notes, and Player Controls)
  style.innerHTML += `
        /* Floating Dock */
        #floating-dock {
            position: fixed;
            bottom: 20px;
            left: 80px; /* Right of collapsed sidebar */
            display: flex;
            gap: 10px;
            z-index: 9999;
            align-items: flex-end;
            transition: left 0.3s ease;
        }
        .dock-btn {
            width: 45px;
            height: 45px;
            border-radius: 12px;
            background: rgba(20, 20, 20, 0.85);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #fff;
            font-size: 20px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            position: relative;
        }
        .dock-btn:hover {
            transform: translateY(-3px);
            background: rgba(40, 40, 40, 0.95);
            border-color: #00C6FF;
            color: #00C6FF;
        }
        
        /* Music Player Enhancements */
        .player-controls-row {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            margin: 10px 0;
        }
        .volume-container {
            display: flex;
            align-items: center;
            gap: 5px;
            width: 100%;
            padding: 0 10px;
            margin-top: 5px;
        }
        .volume-slider {
            flex: 1;
            -webkit-appearance: none;
            height: 4px;
            background: rgba(255,255,255,0.2);
            border-radius: 2px;
            outline: none;
        }
        .volume-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #fff;
            cursor: pointer;
        }
        .mini-btn {
            position: absolute;
            top: 10px;
            right: 10px;
            background: none;
            border: none;
            color: #aaa;
            cursor: pointer;
        }
        .mini-btn:hover { color: #fff; }
        
        /* Animation */
        @keyframes floatUp { from { transform: translateY(20px); opacity:0; } to { transform: translateY(0); opacity:1; } }
        .dock-btn.music-minimized {
            border-color: #2ecc71;
            color: #2ecc71;
            animation: floatUp 0.3s ease;
        }
    `;
  document.head.appendChild(style);

  // 2. Sidebar Base
  const sidebar = document.createElement("div");
  sidebar.id = "app-sidebar";
  sidebar.innerHTML = await fetch("/components/sidebar.html").then((res) =>
    res.text(),
  );
  document.body.appendChild(sidebar);

  // 3. Settings Modal
  const modal = document.createElement("div");
  modal.className = "modal-overlay";
  modal.innerHTML = await fetch("/components/settings.html").then((res) =>
    res.text(),
  );
  document.body.appendChild(modal);

  // 4. Emote bar
  const emoteBar = document.createElement("div");
  emoteBar.id = "emote-bar";
  document.body.appendChild(emoteBar);

  // 5. Floating clock
  const clockDiv = document.createElement("div");
  clockDiv.id = "floating-clock-container";
  clockDiv.innerHTML = await fetch("/components/clock.html").then((res) =>
    res.text(),
  );
  document.body.appendChild(clockDiv);

  // 6. Floating Dock (Di chuyển từ cuối file lên đây)
  const dock = document.createElement("div");
  dock.id = "floating-dock";
  dock.innerHTML = `
        <button class="dock-btn" id="dock-app-store" title="App Store" style="display:none"><i class="bi bi-bag-dash-fill"></i></button>
        <button class="dock-btn" id="dock-btn-media" title="Files & Media"><i class="bi bi-folder2-open"></i></button>
        <button class="dock-btn" id="dock-btn-schedule" title="Schedule"><i class="bi bi-calendar-week"></i></button>
        <button class="dock-btn" id="dock-btn-notes" title="New Note"><i class="bi bi-sticky"></i></button>
        <button class="dock-btn" id="dock_btn_emotes" title="Emotions" style="display:none"><i class="bi bi-emoji-smile"></i></button>
        <button class="dock-btn music-minimized" id="dock-btn-music" style="display:none;" title="Music Player">
            <i class="bi bi-music-note-beamed"></i>
        </button>
    `;
  document.body.appendChild(dock);

  function adjustDock() {
    const isCollapsed = sidebar.classList.contains("collapsed");
    dock.style.left = isCollapsed ? "90px" : "280px";
  }
  window.addEventListener("resize", adjustDock);
  document.getElementById("dock-btn-notes").onclick = () => {
    if (window.YukiChat && window.YukiChat.newNote) {
      window.YukiChat.newNote();
    } else {
      console.warn("YukiChat.newNote not available");
    }
  };
  document.getElementById("dock-btn-media").onclick = () =>
    window.createMediaWindow();
  document.getElementById("dock-btn-schedule").onclick = () => {
    if (window.createScheduleWindow) window.createScheduleWindow();
    else console.error("Schedule function not found!");
  };
  // document.getElementById('dock-btn-emotes').onclick = () => {
  //     const bar = document.getElementById('emote-bar');
  //     bar.classList.toggle('visible');
  // };
  document.getElementById("dock-btn-music").onclick = () => {
    musicPlayer.toggleMinimize(false);
  };

  function renderSessionList() {
    const navContainer = document.querySelector(".sidebar-nav");
    if (!navContainer) return;
    navContainer.innerHTML = '<div class="nav-label">Recent</div>';

    const sessions = window.YukiChat ? window.YukiChat.sessions : [];
    const currentId = window.YukiChat ? window.YukiChat.currentSessionId : null;

    sessions.forEach((session) => {
      const isNote = session.type === "note";
      const isActive = session.id === currentId && !isNote;

      const item = document.createElement("div");
      item.className = `nav-item ${isActive ? "active" : ""}`;
      const icon = isNote ? "bi-sticky" : "bi-chat-dots-fill";

      item.innerHTML = `
                <span><i class="bi ${icon}"></i></span>
                <span style="flex-grow: 1; overflow: hidden; text-overflow: ellipsis;">${session.title}</span>
                <button class="delete-chat-btn" style="background:none; border:none; color:#666; cursor:pointer; font-size:12px; display:none;">
                    <i class="bi bi-trash"></i>
                </button>
            `;
      item.addEventListener("mouseenter", () => {
        const delBtn = item.querySelector(".delete-chat-btn");
        if (delBtn) delBtn.style.display = "block";
      });
      item.addEventListener("mouseleave", () => {
        const delBtn = item.querySelector(".delete-chat-btn");
        if (delBtn) delBtn.style.display = "none";
      });
      item.addEventListener("click", (e) => {
        if (e.target.closest(".delete-chat-btn")) {
          e.stopPropagation();
          if (confirm(`Delete this ${isNote ? "note" : "chat"}?`)) {
            window.YukiChat.deleteSession(session.id);
            const openWin = document.getElementById("note-win-" + session.id);
            if (openWin) openWin.remove();
          }
          return;
        }
        window.YukiChat.loadSession(session.id);
      });

      navContainer.appendChild(item);
    });
  }

  window.addEventListener("yuki-sessions-updated", renderSessionList);
  window.addEventListener("yuki-session-changed", renderSessionList);
  setTimeout(renderSessionList, 100);
  setTimeout(adjustDock, 200);
  const catBtns = document.querySelectorAll(".settings-cat-btn");
  const sections = document.querySelectorAll(".settings-section");
  catBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      catBtns.forEach((b) => b.classList.remove("active"));
      sections.forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.target).classList.add("active");
    });
  });

  function loadSettings() {
    if (localStorage.getItem("yuki_sidebar_collapsed") === null)
      localStorage.setItem("yuki_sidebar_collapsed", true);
    const isCollapsed =
      localStorage.getItem("yuki_sidebar_collapsed") === "true";
    if (isCollapsed) {
      toggleSidebar(true);
    }
    const savedBgType = localStorage.getItem("yuki_bg_type");
    const savedBg = localStorage.getItem("yuki_bg_color");
    if (savedBgType == "static" || !savedBgType) {
      const bgVideo = document.getElementById("bg-video");
      if (bgVideo) bgVideo.style.display = "none";
      if (savedBg) {
        document.body.style.background = savedBg;
        document.body.style.backgroundSize = "cover";
      } else {
        document.body.style.background = 'url("./assets/bg1.jpg")';
        document.body.style.backgroundSize = "cover";
      }
    } else {
      document.body.style.background = "transparent";
      const bgVideo = document.getElementById("bg-video");
      const liveBg = document.getElementById("livebg");
      if (bgVideo && liveBg) {
        bgVideo.style.display = "block";
        liveBg.src = savedBg || "./assets/live.mp4";
        bgVideo.load();
        bgVideo.play().catch(e => console.error("Video autoplay prevented:", e));
      }
    }
    const isClockEnabled =
      localStorage.getItem("yuki_clock_enabled") !== "false";
    const toggleClock = document.getElementById("toggle-clock-widget");
    const clock = document.getElementById("floating-clock-container");
    const panel = document.getElementById("widget-settings-panel");
    if (toggleClock) toggleClock.checked = isClockEnabled;
    if (panel) {
      if (isClockEnabled) {
        panel.style.opacity = "1";
        panel.style.pointerEvents = "auto";
      } else {
        panel.style.opacity = "0.5";
        panel.style.pointerEvents = "none";
      }
    }
    if (clock) {
      if (!isClockEnabled) clock.classList.add("hidden");
      else clock.classList.remove("hidden");
    }
    const savedFont = localStorage.getItem("yuki_clock_font");
    const fontSel = document.getElementById("clock-font-select");
    if (savedFont && fontSel) fontSel.value = savedFont;
    const savedShowTime = localStorage.getItem("yuki_show_time") !== "false";
    const savedShowCal = localStorage.getItem("yuki_show_cal") !== "false";
    const togTime = document.getElementById("toggle-clock-time");
    const togCal = document.getElementById("toggle-clock-cal");
    if (togTime) togTime.checked = savedShowTime;
    if (togCal) togCal.checked = savedShowCal;

    const savedFmt = localStorage.getItem("yuki_time_format");
    if (savedFmt) {
      const rad = document.querySelector(
        `input[name="clock-fmt"][value="${savedFmt}"]`,
      );
      if (rad) rad.checked = true;
    }

    applyWidgetSettings();
  }
  const collapseBtn = document.getElementById("sidebar-collapse-btn");

  function toggleSidebar(forceCollapse = null) {
    const isCollapsed =
      forceCollapse !== null
        ? forceCollapse
        : !sidebar.classList.contains("collapsed");

    if (isCollapsed) {
      sidebar.classList.add("collapsed");
      if (collapseBtn)
        collapseBtn.innerHTML = '<i class="bi bi-chevron-right"></i>';
    } else {
      sidebar.classList.remove("collapsed");
      if (collapseBtn)
        collapseBtn.innerHTML = '<i class="bi bi-chevron-left"></i>';
    }

    localStorage.setItem("yuki_sidebar_collapsed", isCollapsed);
    window.dispatchEvent(new Event("resize"));
    adjustDock();
  }

  if (collapseBtn) collapseBtn.addEventListener("click", () => toggleSidebar());
  const btnSettings = document.getElementById("btn-settings");
  const btnCloseModal = modal.querySelector(".modal-close");

  if (btnSettings)
    btnSettings.addEventListener("click", () => modal.classList.add("open"));
  if (btnCloseModal)
    btnCloseModal.addEventListener("click", () =>
      modal.classList.remove("open"),
    );
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  // Backgrounds
  const backgrounds = [
    { source: 'url("./assets/bg1.jpg")', name: "Sakura", type: "static" },
    { source: "#1a1a1a", name: "Dark", type: "static" },
    { source: "#f0f0f0", name: "Light", type: "static" },
    { source: "https://assets.auroramusicvietnam.net/live2.mp4", name: "LiveBG_1", type: "video" },
    {
      source: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      name: "Gradient 1",
      type: "static",
    },
    {
      source: "linear-gradient(to top, #30cfd0 0%, #330867 100%)",
      name: "Gradient 2",
      type: "static",
    },
  ];
  const bgGrid = document.getElementById("bg-options-grid");
  const currentSavedBg = localStorage.getItem("yuki_bg_color");
  const currentTypeBg = localStorage.getItem("yuki_bg_type");
  const activeBg = currentSavedBg || 'url("./assets/bg1.jpg")';

  if (bgGrid) {
    backgrounds.forEach((bg) => {
      const div = document.createElement("div");
      div.className = "bg-option";
      div.style.background = bg.source;
      div.title = bg.name;
      if (bg.source === activeBg) div.classList.add("selected");

      div.onclick = () => {
        const bgVideo = document.getElementById("bg-video");
        const liveBg = document.getElementById("livebg");
        if (bg.type == "static") {
          if (bgVideo) bgVideo.style.display = "none";
          document.body.style.background = bg.source;
          document.body.style.backgroundSize = "cover";
        } else if (bg.type == "video") {
          document.body.style.background = "transparent";
          if (bgVideo && liveBg) {
            bgVideo.style.display = "block";
            liveBg.src = bg.source;
            bgVideo.load();
            bgVideo.play().catch(e => console.error("Video autoplay prevented:", e));
          }
        }
        document
          .querySelectorAll(".bg-option")
          .forEach((el) => el.classList.remove("selected"));
        div.classList.add("selected");
        localStorage.setItem("yuki_bg_color", bg.source);
        localStorage.setItem("yuki_bg_type", bg.type);
      };
      bgGrid.appendChild(div);
    });
  }

  // Custom Background
  const btnCustomBg = document.getElementById("btn-custom-bg");
  const inputCustomBg = document.getElementById("custom-bg-input");
  if (btnCustomBg) {
    btnCustomBg.addEventListener("click", () => {
      const url = inputCustomBg.value.trim();
      if (url) {
        const bgVideo = document.getElementById("bg-video");
        const liveBg = document.getElementById("livebg");
        let isVideo = url.toLowerCase().endsWith(".mp4") || url.toLowerCase().endsWith(".webm");
        
        if (isVideo) {
          document.body.style.background = "transparent";
          if (bgVideo && liveBg) {
            bgVideo.style.display = "block";
            liveBg.src = url;
            bgVideo.load();
            bgVideo.play().catch(e => console.error("Video autoplay prevented:", e));
          }
          localStorage.setItem("yuki_bg_color", url);
          localStorage.setItem("yuki_bg_type", "video");
        } else {
          const bgValue = (url.startsWith("http") || url.startsWith("data:") || url.startsWith("./") || url.startsWith("/")) ? `url("${url}")` : url;
          if (bgVideo) bgVideo.style.display = "none";
          document.body.style.background = bgValue;
          document.body.style.backgroundSize = "cover";
          localStorage.setItem("yuki_bg_color", bgValue);
          localStorage.setItem("yuki_bg_type", "static");
        }
        document
          .querySelectorAll(".bg-option")
          .forEach((el) => el.classList.remove("selected"));
      }
    });
  }

  // Emotes Logic (Sidebar Button)
  const btnEmotes = document.getElementById("btn-emotes");
  let emoteTimeout;
  if (btnEmotes) {
    btnEmotes.addEventListener("click", () => {
      const bar = document.getElementById("emote-bar");
      bar.classList.toggle("visible");
      clearTimeout(emoteTimeout);
      if (bar.classList.contains("visible")) {
        emoteTimeout = setTimeout(() => {
          bar.classList.remove("visible");
        }, 8000);
      }
    });
  }

  // Fullscreen
  const btnFullscreen = document.getElementById("btn-fullscreen");
  if (btnFullscreen) {
    btnFullscreen.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((err) => {
          console.error(`Error: ${err.message}`);
        });
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
      }
    });
  }
  const btnMedia = document.getElementById("btn-media");

  if (btnMedia) {
    btnMedia.addEventListener("click", () => window.createMediaWindow());
  }

  // Emotions Data
  const emotions_ = [
    { name: "Reset", file: null },
    { name: "Cry", file: "哭" },
    { name: "Shy", file: "害羞" },
    { name: "Panic", file: "慌张" },
    { name: "Roll Eyes", file: "白眼" },
    { name: "Dark Face", file: "黑脸" },
    { name: "Close Umbrella", file: "伞关闭" },
  ];
  const emotions = [];

  emotions.forEach((emo) => {
    const btn = document.createElement("button");
    btn.className = "emote-btn";
    btn.innerText = emo.name;
    btn.onclick = () => {
      triggerExpression(emo.file);
    };
    emoteBar.appendChild(btn);
  });

  function triggerExpression(expName) {
    if (!window.model4) {
      console.warn("Model not loaded yet");
      return;
    }
    try {
      if (expName === null) {
        window.model4.internalModel.motionManager.expressionManager.setExpression(
          0,
        );
      } else {
        window.model4.expression(expName);
      }
    } catch (e) {
      console.error("Expression Error:", e);
    }
  }

  // --- Clock & Weather Logic ---
  function updateClock() {
    const now = new Date();
    const is12H = localStorage.getItem("yuki_time_format") === "12";
    const timeOptions = {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: is12H,
    };
    const timeStr = now.toLocaleTimeString([], timeOptions);
    const dateStr = now.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

    const timeEl = document.getElementById("clock-time");
    const dateEl = document.getElementById("clock-date");

    if (timeEl) timeEl.innerText = timeStr;
    if (dateEl) dateEl.innerText = dateStr;

    if (!window.lastCalDate || window.lastCalDate !== now.getDate()) {
      renderCalendar(now);
      window.lastCalDate = now.getDate();
    }
  }

  function renderCalendar(date) {
    const cal = document.getElementById("mini-calendar");
    if (!cal) return;

    const year = date.getFullYear();
    const month = date.getMonth();
    const today = date.getDate();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    let html = "";
    const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    days.forEach((d) => (html += `<div class="cal-header">${d}</div>`));

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="cal-day empty"></div>`;
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const isToday = i === today ? "today" : "";
      html += `<div class="cal-day ${isToday}">${i}</div>`;
    }
    cal.innerHTML = html;
  }

  function applyWidgetSettings() {
    const container = document.getElementById("floating-clock-container");
    if (!container) return;

    const font =
      localStorage.getItem("yuki_clock_font") || "'Inter', sans-serif";
    container.style.fontFamily = font;
    const timeEl = document.getElementById("clock-time");
    if (timeEl) timeEl.style.fontFamily = font;

    const showTime = localStorage.getItem("yuki_show_time") !== "false";
    const showCal = localStorage.getItem("yuki_show_cal") !== "false";

    if (showTime) container.classList.remove("hide-time");
    else container.classList.add("hide-time");

    if (showCal) container.classList.remove("hide-cal");
    else container.classList.add("hide-cal");
  }

  setInterval(updateClock, 1000);
  updateClock();

  async function fetchWeather() {
    const weatherEl = document.getElementById("clock-weather");
    if (!weatherEl) return;
    const updateUI = async (lat, lon) => {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
        );
        const data = await res.json();
        if (data.current_weather) {
          const temp = Math.round(data.current_weather.temperature);
          const code = data.current_weather.weathercode;
          let icon = "bi-cloud";
          if (code <= 1) icon = "bi-sun";
          else if (code <= 3) icon = "bi-cloud-sun";
          else if (code <= 67) icon = "bi-cloud-rain";
          else if (code <= 99) icon = "bi-cloud-lightning-rain";
          weatherEl.innerHTML = `<i class="bi ${icon}"></i> ${temp}°C`;
        }
      } catch (e) {
        console.error("Weather error", e);
      }
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) =>
          updateUI(position.coords.latitude, position.coords.longitude),
        () => updateUI(10.8231, 106.6297),
      );
    } else {
      updateUI(10.8231, 106.6297);
    }
  }
  setTimeout(fetchWeather, 1000);
  setInterval(fetchWeather, 30 * 60 * 1000);

  // Event listeners for Clock Widget Settings
  const toggleClock = document.getElementById("toggle-clock-widget");
  if (toggleClock) {
    toggleClock.addEventListener("change", (e) => {
      const isChecked = e.target.checked;
      const clock = document.getElementById("floating-clock-container");
      const panel = document.getElementById("widget-settings-panel");
      if (clock) {
        if (isChecked) {
          clock.classList.remove("hidden");
          if (panel) {
            panel.style.opacity = "1";
            panel.style.pointerEvents = "auto";
          }
        } else {
          clock.classList.add("hidden");
          if (panel) {
            panel.style.opacity = "0.5";
            panel.style.pointerEvents = "none";
          }
        }
      }
      localStorage.setItem("yuki_clock_enabled", isChecked);
    });
  }
  const fontSelect = document.getElementById("clock-font-select");
  if (fontSelect) {
    fontSelect.addEventListener("change", (e) => {
      localStorage.setItem("yuki_clock_font", e.target.value);
      applyWidgetSettings();
    });
  }
  const toggleTime = document.getElementById("toggle-clock-time");
  if (toggleTime) {
    toggleTime.addEventListener("change", (e) => {
      localStorage.setItem("yuki_show_time", e.target.checked);
      applyWidgetSettings();
    });
  }
  const toggleCal = document.getElementById("toggle-clock-cal");
  if (toggleCal) {
    toggleCal.addEventListener("change", (e) => {
      localStorage.setItem("yuki_show_cal", e.target.checked);
      applyWidgetSettings();
    });
  }
  const formatRadios = document.querySelectorAll('input[name="clock-fmt"]');
  formatRadios.forEach((r) => {
    r.addEventListener("change", (e) => {
      if (e.target.checked) {
        localStorage.setItem("yuki_time_format", e.target.value);
        updateClock();
      }
    });
  });

  // Global actions
  window.triggerExpression = triggerExpression;
  window.clearChat = function () {
    if (confirm("Start a new chat? This will clear current history.")) {
      localStorage.removeItem("yuki_chat_history");
      location.reload();
    }
  };
  window.getSidebarWidth = function () {
    return sidebar.classList.contains("collapsed") ? 70 : 260;
  };

  // --- Music Player Logic (YouTube Integration) ---
  const BACKEND_API_URL = "https://yukibackend.onrender.com/api/playlist";

  if (!document.getElementById("yt-api-script")) {
    const tag = document.createElement("script");
    tag.id = "yt-api-script";
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName("script")[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
  }

  window.onYouTubeIframeAPIReady = function () {
    musicPlayer.initYouTube();
  };

  const musicPlayer = {
    currentId:
      localStorage.getItem("yuki_yt_id") ||
      "PLOzDu-MXXLlg5384VEAWMzgXSdU8HFwbS",
    currentType: localStorage.getItem("yuki_yt_type") || "playlist",
    ytPlayer: null,
    updateTimer: null,
    isPlaying: false,
    isLooping: false,
    isShuffling: false,
    isMinimized: false,
    volume: 50,
    tracks: [],

    elements: {
      get title() {
        return document.getElementById("player-title");
      },
      get artist() {
        return document.getElementById("player-artist");
      },
      get playBtn() {
        return document.getElementById("btn-play");
      },
      get prevBtn() {
        return document.getElementById("btn-prev");
      },
      get nextBtn() {
        return document.getElementById("btn-next");
      },
      get shuffleBtn() {
        return document.getElementById("btn-shuffle");
      },
      get loopBtn() {
        return document.getElementById("btn-loop");
      },
      get playlistContainer() {
        return document.getElementById("player-playlist");
      },
      get currTime() {
        return document.getElementById("curr-time");
      },
      get totalTime() {
        return document.getElementById("total-time");
      },
      get progressFill() {
        return document.getElementById("progress-fill");
      },
      get progressBarBg() {
        return document.querySelector(".progress-bar-bg");
      },
      get volumeSlider() {
        return document.getElementById("player-volume");
      },
      get minimizeBtn() {
        return document.getElementById("btn-minimize-player");
      },
      get container() {
        return document.getElementById("custom-music-player");
      },
    },

    init() {
      const titleRow = document.querySelector(".player-info");
      if (titleRow && !document.getElementById("btn-minimize-player")) {
        const minBtn = document.createElement("button");
        minBtn.id = "btn-minimize-player";
        minBtn.className = "mini-btn";
        minBtn.innerHTML = '<i class="bi bi-box-arrow-down-left"></i>';
        minBtn.title = "Minimize to Dock";
        titleRow.style.position = "relative";
        titleRow.appendChild(minBtn);
      }

      const controlsRow = document.querySelector(".player-controls");
      if (controlsRow && !document.getElementById("player-volume")) {
        const volContainer = document.createElement("div");
        volContainer.className = "volume-container";
        volContainer.innerHTML = `
                    <i class="bi bi-volume-down" style="font-size:12px; color:#aaa;"></i>
                    <input type="range" id="player-volume" class="volume-slider" min="0" max="100" value="50">
                    <i class="bi bi-volume-up" style="font-size:12px; color:#aaa;"></i>
                `;
        controlsRow.parentNode.insertBefore(
          volContainer,
          controlsRow.nextSibling,
        );
      }

      const input = document.getElementById("yt-playlist-input");
      if (input) input.value = this.currentId;

      if (!document.getElementById("yt-player-hidden")) {
        const playerDiv = document.createElement("div");
        playerDiv.id = "yt-player-hidden";
        playerDiv.style.display = "none";
        document.body.appendChild(playerDiv);
      }

      if (this.elements.playBtn)
        this.elements.playBtn.onclick = () => this.togglePlay();
      if (this.elements.prevBtn)
        this.elements.prevBtn.onclick = () => this.prevTrack();
      if (this.elements.nextBtn)
        this.elements.nextBtn.onclick = () => this.nextTrack();
      if (this.elements.shuffleBtn)
        this.elements.shuffleBtn.onclick = () => this.toggleShuffle();
      if (this.elements.loopBtn)
        this.elements.loopBtn.onclick = () => this.toggleLoop();
      if (this.elements.volumeSlider) {
        this.elements.volumeSlider.oninput = (e) => {
          this.volume = e.target.value;
          if (this.ytPlayer && this.ytPlayer.setVolume) {
            this.ytPlayer.setVolume(this.volume);
          }
        };
      }
      if (this.elements.minimizeBtn) {
        this.elements.minimizeBtn.onclick = () => this.toggleMinimize(true);
      }
      if (this.elements.progressBarBg) {
        this.elements.progressBarBg.addEventListener("click", (e) => {
          if (!this.ytPlayer || !this.ytPlayer.seekTo) return;
          const rect = this.elements.progressBarBg.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const width = rect.width;
          const percentage = clickX / width;
          const duration = this.ytPlayer.getDuration();
          if (duration) {
            this.ytPlayer.seekTo(duration * percentage, true);
          }
        });
      }

      const loadBtn = document.getElementById("btn-load-yt");
      if (loadBtn) {
        loadBtn.onclick = async () => {
          const inputVal = document
            .getElementById("yt-playlist-input")
            .value.trim();
          if (inputVal) {
            const result = this.extractInputData(inputVal);
            if (result) {
              if (result.id !== this.currentId) {
                this.currentId = result.id;
                this.currentType = result.type;
                localStorage.setItem("yuki_yt_id", result.id);
                localStorage.setItem("yuki_yt_type", result.type);
                await this.loadMedia(result.id, result.type);
                alert(
                  `YouTube ${result.type === "playlist" ? "Playlist" : "Video"} loaded!`,
                );
              } else {
                alert("Media is already loaded.");
              }
            } else {
              alert("Please enter a valid YouTube Playlist/Video URL or ID.");
            }
          }
        };
      }

      const inputYtPlaylist = document.getElementById("yt-playlist-input");
      let debounceTimer;
      if (inputYtPlaylist) {
        inputYtPlaylist.addEventListener("input", () => {
          clearTimeout(debounceTimer);
          debounceTimer = setTimeout(async () => {
            const inputValue = inputYtPlaylist.value.trim();
            if (inputValue) {
              const result = this.extractInputData(inputValue);
              if (result && result.id !== this.currentId) {
                console.log(`Auto-loading new ${result.type}:`, result.id);
                this.currentId = result.id;
                this.currentType = result.type;
                localStorage.setItem("yuki_yt_id", result.id);
                localStorage.setItem("yuki_yt_type", result.type);
                await this.loadMedia(result.id, result.type);
              }
            }
          }, 2000);
        });
      }

      if (window.YT && window.YT.Player) {
        this.initYouTube();
      }
    },

    toggleMinimize(minimize) {
      this.isMinimized = minimize;
      const container = this.elements.container;
      const dockBtn = document.getElementById("dock-btn-music");

      if (minimize) {
        if (container) container.style.display = "none";
        if (dockBtn) {
          dockBtn.style.display = "flex";
          if (this.isPlaying) {
            dockBtn.style.animation = "floatUp 0.3s ease, pulse 2s infinite";
            dockBtn.classList.add("music-minimized");
          } else {
            dockBtn.style.animation = "floatUp 0.3s ease";
            dockBtn.classList.remove("music-minimized");
          }
        }
      } else {
        if (container) container.style.display = "block";
        if (dockBtn) {
          dockBtn.style.display = "none";
          dockBtn.style.animation = "";
        }
      }
    },

    initYouTube() {
      if (!this.ytPlayer && window.YT && window.YT.Player) {
        this.ytPlayer = new YT.Player("yt-player-hidden", {
          height: "0",
          width: "0",
          playerVars: {
            playsinline: 1,
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
          },
          events: {
            onReady: (event) => {
              this.onPlayerReady(event);
              this.loadMedia(this.currentId, this.currentType);
            },
            onStateChange: (event) => this.onPlayerStateChange(event),
            onError: (event) => console.error("YT Error:", event.data),
          },
        });
      } else if (this.ytPlayer) {
        this.loadMedia(this.currentId, this.currentType);
      }
    },

    async loadMedia(id, type) {
      this.elements.playlistContainer.innerHTML = `
                <div class="playlist-item">
                    <div class="pi-info">
                        <span class="pi-title">Loading...</span>
                        <span class="pi-artist">Please wait</span>
                    </div>
                </div>
            `;
      this.tracks = [];

      if (type === "playlist") {
        try {
          const response = await fetch(`${BACKEND_API_URL}?id=${id}`);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          this.tracks = data.tracks;
          if (data.title) {
            const lbl = document.getElementById("playlist-header-label");
            if (lbl) lbl.innerText = "Playing: " + data.title;
          }
          this.renderPlaylist();

          if (this.ytPlayer && this.ytPlayer.loadPlaylist) {
            const videoIds = this.tracks.map((t) => t.id);
            this.ytPlayer.loadPlaylist({ playlist: videoIds });
          }
        } catch (error) {
          console.error("Error fetching playlist:", error);
          this.renderError(error.message);
        }
      } else {
        this.tracks = [
          {
            id: id,
            title: "Loading Video...",
            artist: "YouTube",
            duration: 0,
          },
        ];
        this.renderPlaylist();
        if (this.ytPlayer && this.ytPlayer.loadVideoById) {
          this.ytPlayer.loadVideoById(id);
        }
      }
    },

    renderError(msg) {
      this.elements.playlistContainer.innerHTML = `
                <div class="playlist-item">
                    <div class="pi-info">
                        <span class="pi-title">Error</span>
                        <span class="pi-artist">${msg}</span>
                    </div>
                </div>
            `;
    },

    onPlayerReady(event) {
      event.target.setVolume(50);
      event.target.playVideo();
    },

    onPlayerStateChange(event) {
      const dockBtn = document.getElementById("dock-btn-music");
      if (event.data === YT.PlayerState.PLAYING) {
        this.isPlaying = true;
        this.updatePlayBtn();
        this.startProgressTimer();
        this.updateTrackInfo();
        this.renderPlaylist();
        if (this.isMinimized && dockBtn)
          dockBtn.style.animation = "pulse 2s infinite";
      } else if (event.data === YT.PlayerState.PAUSED) {
        this.isPlaying = false;
        this.updatePlayBtn();
        this.stopProgressTimer();
        if (this.isMinimized && dockBtn) dockBtn.style.animation = "";
      } else if (event.data === YT.PlayerState.ENDED) {
        if (this.isLooping) {
          if (
            this.currentType === "playlist" &&
            this.ytPlayer.getPlaylistIndex() === this.tracks.length - 1
          ) {
            this.ytPlayer.playVideoAt(0);
          } else if (this.currentType === "video") {
            this.ytPlayer.playVideo();
          }
        } else {
          if (
            this.currentType === "video" ||
            (this.currentType === "playlist" &&
              this.ytPlayer.getPlaylistIndex() === this.tracks.length - 1)
          ) {
            this.isPlaying = false;
            this.updatePlayBtn();
            this.stopProgressTimer();
            this.ytPlayer.stopVideo();
            this.updateTrackInfo();
          }
        }
      } else if (
        event.data === YT.PlayerState.BUFFERING ||
        event.data === YT.PlayerState.CUED
      ) {
        this.updateTrackInfo();
        this.renderPlaylist();
      }
    },

    updateTrackInfo() {
      if (!this.ytPlayer || !this.ytPlayer.getVideoData) return;
      const data = this.ytPlayer.getVideoData();
      let trackIndex = 0;

      if (this.currentType === "playlist") {
        trackIndex = this.ytPlayer.getPlaylistIndex();
      }

      if (this.tracks[trackIndex]) {
        if (
          data.title &&
          (this.tracks[trackIndex].title === "Loading Video..." ||
            this.tracks[trackIndex].title !== data.title)
        ) {
          this.tracks[trackIndex].title = data.title;
          this.tracks[trackIndex].artist = data.author || "YouTube";
        }
        const dur = this.ytPlayer.getDuration();
        if (dur) this.tracks[trackIndex].duration = dur;
      }

      const track = this.tracks[trackIndex];
      if (track) {
        if (this.elements.title) this.elements.title.innerText = track.title;
        if (this.elements.artist) this.elements.artist.innerText = track.artist;
      } else if (data.title) {
        if (this.elements.title) this.elements.title.innerText = data.title;
        if (this.elements.artist) this.elements.artist.innerText = data.author;
      }

      const thumbEl = document.getElementById("player-thumbnail");
      if (thumbEl && data.video_id) {
        const thumbUrl = `https://img.youtube.com/vi/${data.video_id}/mqdefault.jpg`;
        if (thumbEl.src !== thumbUrl) thumbEl.src = thumbUrl;
        if (this.isPlaying) thumbEl.classList.add("playing");
        else thumbEl.classList.remove("playing");
      }

      if (this.elements.title) {
        const titleEl = this.elements.title;
        titleEl.classList.remove("scrolling");
        const containerWidth = titleEl.parentElement
          ? titleEl.parentElement.clientWidth
          : 0;
        if (titleEl.scrollWidth > containerWidth) {
          titleEl.classList.add("scrolling");
        }
      }

      const duration = this.ytPlayer.getDuration();
      if (this.elements.totalTime && duration)
        this.elements.totalTime.innerText = this.formatTime(duration);
    },

    loadPlaylist(id) {
      this.loadMedia(id, "playlist");
    },

    togglePlay() {
      if (!this.ytPlayer || !this.ytPlayer.getPlayerState) return;
      const state = this.ytPlayer.getPlayerState();
      if (state === YT.PlayerState.PLAYING) this.ytPlayer.pauseVideo();
      else this.ytPlayer.playVideo();
    },

    nextTrack() {
      if (!this.ytPlayer) return;
      if (this.currentType === "playlist") this.ytPlayer.nextVideo();
      else {
        this.ytPlayer.seekTo(0);
        this.ytPlayer.playVideo();
      }
    },

    prevTrack() {
      if (!this.ytPlayer) return;
      if (this.currentType === "playlist") this.ytPlayer.previousVideo();
      else {
        this.ytPlayer.seekTo(0);
        this.ytPlayer.playVideo();
      }
    },

    toggleShuffle() {
      this.isShuffling = !this.isShuffling;
      if (this.elements.shuffleBtn) {
        if (this.isShuffling) this.elements.shuffleBtn.classList.add("active");
        else this.elements.shuffleBtn.classList.remove("active");
      }
      if (this.ytPlayer && this.ytPlayer.setShuffle)
        this.ytPlayer.setShuffle(this.isShuffling);
    },

    toggleLoop() {
      this.isLooping = !this.isLooping;
      if (this.elements.loopBtn) {
        if (this.isLooping) this.elements.loopBtn.classList.add("active");
        else this.elements.loopBtn.classList.remove("active");
      }
      if (this.ytPlayer && this.ytPlayer.setLoop)
        this.ytPlayer.setLoop(this.isLooping);
    },

    updatePlayBtn() {
      if (this.elements.playBtn) {
        this.elements.playBtn.innerHTML = this.isPlaying
          ? '<i class="bi bi-pause-fill"></i>'
          : '<i class="bi bi-play-fill"></i>';
      }
    },

    startProgressTimer() {
      this.stopProgressTimer();
      this.updateProgress();
      this.updateTimer = setInterval(() => this.updateProgress(), 500);
    },

    stopProgressTimer() {
      if (this.updateTimer) clearInterval(this.updateTimer);
    },

    updateProgress() {
      if (!this.ytPlayer || !this.ytPlayer.getCurrentTime) return;
      const current = this.ytPlayer.getCurrentTime();
      const duration = this.ytPlayer.getDuration();

      if (this.elements.currTime)
        this.elements.currTime.innerText = this.formatTime(current);
      if (this.elements.totalTime && duration)
        this.elements.totalTime.innerText = this.formatTime(duration);

      if (this.elements.progressFill && duration > 0) {
        const percent = (current / duration) * 100;
        this.elements.progressFill.style.width = `${percent}%`;
      }
    },

    formatTime(seconds) {
      if (isNaN(seconds) || seconds === 0) return "0:00";
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return `${m}:${s < 10 ? "0" : ""}${s}`;
    },

    renderPlaylist() {
      if (!this.elements.playlistContainer) return;
      this.elements.playlistContainer.innerHTML = "";

      if (this.tracks.length === 0) {
        this.elements.playlistContainer.innerHTML = `
                    <div class="playlist-item">
                        <div class="pi-info">
                            <span class="pi-title">No playlist loaded.</span>
                            <span class="pi-artist">Enter a YouTube Playlist URL or ID in settings.</span>
                        </div>
                    </div>
                `;
        return;
      }

      let currentPlaylistIndex = -1;
      try {
        if (
          this.ytPlayer &&
          typeof this.ytPlayer.getPlaylistIndex === "function"
        ) {
          currentPlaylistIndex = this.ytPlayer.getPlaylistIndex();
        }
      } catch (e) {
        /* Ignore */
      }

      this.tracks.forEach((track, index) => {
        const el = document.createElement("div");
        el.className = `playlist-item ${index === currentPlaylistIndex ? "active" : ""}`;
        el.setAttribute("data-index", index);
        el.innerHTML = `
                    <img src="https://img.youtube.com/vi/${track.id}/default.jpg" class="pi-thumb" loading="lazy">
                    <div class="pi-info">
                        <span class="pi-title">${track.title}</span>
                        <span class="pi-artist">${track.artist}</span>
                    </div>
                    <span class="pi-duration">${this.formatTime(track.duration)}</span>
                `;
        el.onclick = () => {
          if (this.ytPlayer) {
            if (this.currentType === "playlist") {
              this.ytPlayer.playVideoAt(index);
            } else {
              this.ytPlayer.playVideo();
            }
            this.play();
          }
        };
        this.elements.playlistContainer.appendChild(el);
      });
    },

    extractInputData(input) {
      try {
        const url = new URL(input);
        if (url.searchParams.has("list"))
          return { id: url.searchParams.get("list"), type: "playlist" };
        if (url.hostname === "youtu.be")
          return { id: url.pathname.slice(1), type: "video" };
        if (url.searchParams.has("v"))
          return { id: url.searchParams.get("v"), type: "video" };
        if (url.pathname.startsWith("/embed/"))
          return { id: url.pathname.split("/")[2], type: "video" };
      } catch (e) {}
      if (/^(PL|FL|RD|UL|OL)[a-zA-Z0-9_-]+$/.test(input))
        return { id: input, type: "playlist" };
      if (/^[a-zA-Z0-9_-]{11}$/.test(input))
        return { id: input, type: "video" };
      return null;
    },
  };

  setTimeout(() => musicPlayer.init(), 100);
  loadSettings();

  function changedh() {
    if (document.getElementById("btn-voice").getAttribute("value") == "true") {
      document.getElementById("btn-voice").setAttribute("value", "false");
      document.getElementById("stautss").classList.add("bi-volume-mute-fill");
      document.getElementById("stautss").classList.remove("bi-volume-up-fill");
      document.getElementById("txttxt").innerText = "Bật Giọng nói";
    } else {
      document.getElementById("btn-voice").setAttribute("value", "true");
      document.getElementById("stautss").classList.add("bi-volume-up-fill");
      document
        .getElementById("stautss")
        .classList.remove("bi-volume-mute-fill");
      document.getElementById("txttxt").innerText = "Tắt Giọng nói";
    }
    console.log("[TTS] TTS Mode changed");
  }
  document.getElementById("btn-voice").addEventListener("click", changedh);
})();
