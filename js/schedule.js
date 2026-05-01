(function () {
  if (typeof window.CustomEvent !== "function") {
    function CustomEvent(event, params) {
      params = params || {
        bubbles: false,
        cancelable: false,
        detail: undefined,
      };
      var evt = document.createEvent("CustomEvent");
      evt.initCustomEvent(
        event,
        params.bubbles,
        params.cancelable,
        params.detail,
      );
      return evt;
    }
    CustomEvent.prototype = window.Event.prototype;
    window.CustomEvent = CustomEvent;
  }

  Math.easeInOutQuad = function (t, b, c, d) {
    t /= d / 2;
    if (t < 1) return (c / 2) * t * t + b;
    t--;
    return (-c / 2) * (t * (t - 2) - 1) + b;
  };

  const scheduleHTML = `<iframe src="/components/timetable/index.html" width="auto" height="auto"></iframe>`;
  window.createScheduleWindow = function () {
    // Ensure globalZIndex exists
    window.globalZIndex = window.globalZIndex || 1000;

    const winId = "sw-" + Date.now() + Math.floor(Math.random() * 1000);
    const win = document.createElement("div");
    win.id = winId;
    win.className = "media-window active-window"; // Reuse media-window styles

    win.style.zIndex = ++window.globalZIndex;
    win.style.top = 100 + Math.random() * 50 + "px";
    win.style.left = 150 + Math.random() * 50 + "px";
    // Default size for schedule
    win.style.width = "1000px";
    win.style.height = "700px";

    win.innerHTML = `
        <div class="mw-header">
            <div class="mw-title"><i class="bi bi-calendar-week"></i> Schedule</div>
            <div class="mw-controls">
                <button class="mw-btn close" title="Close"><i class="bi bi-x-lg"></i></button>
            </div>
        </div>
        <iframe class="mw-body" style="position:relative; overflow:auto; background: #fff;" src="/components/timetable/index.html">
        </iframe>
        <div class="mw-resize-handle"></div>
    `;

    document.body.appendChild(win);

    // Window Interactions
    win.addEventListener("mousedown", () => {
      document
        .querySelectorAll(".media-window")
        .forEach((w) => w.classList.remove("active-window"));
      win.classList.add("active-window");
      win.style.zIndex = ++window.globalZIndex;
    });

    win.querySelector(".mw-btn.close").onclick = () => win.remove();

    const header = win.querySelector(".mw-header");
    if (window.makeDraggable) window.makeDraggable(win, header);
    if (window.makeResizable)
      window.makeResizable(win, win.querySelector(".mw-resize-handle"));

    // Initialize Schedule
    var scheduleTemplate = win.getElementsByClassName("js-cd-schedule"),
      scheduleTemplateArray = [],
      resizing = false;

    if (scheduleTemplate.length > 0) {
      for (var i = 0; i < scheduleTemplate.length; i++) {
        (function (i) {
          scheduleTemplateArray.push(new ScheduleTemplate(scheduleTemplate[i]));
        })(i);
      }

      const onResize = function (event) {
        if (!resizing) {
          resizing = true;
          !window.requestAnimationFrame
            ? setTimeout(checkResize, 250)
            : window.requestAnimationFrame(checkResize);
        }
      };
      window.addEventListener("resize", onResize);

      const onKeyUp = function (event) {
        if (
          (event.keyCode && event.keyCode == 27) ||
          (event.key && event.key.toLowerCase() == "escape")
        ) {
          for (var i = 0; i < scheduleTemplateArray.length; i++) {
            scheduleTemplateArray[i].closeModal();
          }
        }
      };
      window.addEventListener("keyup", onKeyUp);

      // Cleanup listeners when window is closed
      const originalRemove = win.remove.bind(win);
      win.remove = () => {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("keyup", onKeyUp);
        originalRemove();
      };

      function checkResize() {
        for (var i = 0; i < scheduleTemplateArray.length; i++) {
          scheduleTemplateArray[i].scheduleReset();
        }
        resizing = false;
      }
    }
  };
})();
