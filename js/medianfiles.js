// Media & Files Functionality
(function () {
  const style = document.createElement("style");
  style.innerHTML = `
        /* Media Text Preview */
        .media-text-preview {
            white-space: pre-wrap;
            word-wrap: break-word;
            font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
            font-size: 12px;
            color: #ccc;
            background-color: #1e1e1e;
            padding: 10px;
            overflow: auto;
            max-height: 100%;
            box-sizing: border-box;
            border-radius: 4px;
            border: 1px solid rgba(255,255,255,0.1);
        }
    `;
  document.head.appendChild(style);

  const LocalDB = {
    dbName: "YukiMediaDB",
    version: 1,
    db: null,
    async init() {
      if (this.db) return;
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(this.dbName, this.version);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains("files")) {
            db.createObjectStore("files", {
              keyPath: "id",
              autoIncrement: true,
            });
          }
        };
        req.onsuccess = (e) => {
          this.db = e.target.result;
          resolve();
        };
        req.onerror = reject;
      });
    },
    async saveFile(file) {
      if (!this.db) await this.init();
      return new Promise((resolve, reject) => {
        const tx = this.db.transaction("files", "readwrite");
        const store = tx.objectStore("files");
        const req = store.add({
          name: file.name,
          type: file.type,
          date: new Date(),
          blob: file,
        });
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = reject;
      });
    },
    async getFile(id) {
      if (!this.db) await this.init();
      return new Promise((resolve, reject) => {
        const tx = this.db.transaction("files", "readonly");
        const req = tx.objectStore("files").get(Number(id));
        req.onsuccess = () => resolve(req.result);
        req.onerror = reject;
      });
    },
    async getAll() {
      if (!this.db) await this.init();
      return new Promise((resolve, reject) => {
        const tx = this.db.transaction("files", "readonly");
        const req = tx.objectStore("files").getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = reject;
      });
    },
    async delete(id) {
      if (!this.db) await this.init();
      return new Promise((resolve, reject) => {
        const tx = this.db.transaction("files", "readwrite");
        const req = tx.objectStore("files").delete(id);
        req.onsuccess = resolve;
        req.onerror = reject;
      });
    },
  };
  LocalDB.init().catch(console.error);
  window.LocalDB = LocalDB;
  if (window.YukiChat) {
    window.YukiChat.LocalDB = LocalDB;
  }

  window.createMediaWindow = function () {
    const winId = "mw-" + Date.now() + Math.floor(Math.random() * 1000);
    const win = document.createElement("div");
    win.id = winId;
    win.className = "media-window active-window";
    win.style.zIndex = ++window.globalZIndex;
    win.style.top = 100 + Math.random() * 50 + "px";
    win.style.left = 150 + Math.random() * 50 + "px";

    win.innerHTML = `
            <div class="mw-header">
                <div class="mw-title"><i class="bi bi-folder2-open"></i> Media & Files</div>
                <div class="mw-controls">
                    <button class="mw-btn help-btn" title="Help"><i class="bi bi-question-circle"></i></button>
                    <button class="mw-btn collapse-side" title="Toggle Sidebar"><i class="bi bi-layout-sidebar"></i></button>
                    <button class="mw-btn close" title="Close"><i class="bi bi-x-lg"></i></button>
                </div>
            </div>
            <div class="mw-body" style="position:relative;">
                <div class="mw-sidebar">
                    <div class="mw-toolbar" style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <button class="emote-btn" style="flex:1; font-size:12px; padding:6px;" id="${winId}-upload"><i class="bi bi-upload"></i> Upload PDF</button>
                        <input type="file" id="${winId}-file-input" style="display:none" multiple>
                    </div>
                    <div class="mw-file-list" id="${winId}-list"></div>
                </div>
                <div class="mw-content">
                    <div class="mw-toolbar" style="display: flex; gap: 5px; padding: 5px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <button class="emote-btn" id="${winId}-back" title="Back" style="font-size:14px; padding:4px 8px;"><i class="bi bi-arrow-left"></i></button>
                        <button class="emote-btn" id="${winId}-forward" title="Forward" style="font-size:14px; padding:4px 8px;"><i class="bi bi-arrow-right"></i></button>
                        <button class="emote-btn" id="${winId}-refresh" title="Refresh" style="font-size:14px; padding:4px 8px;"><i class="bi bi-arrow-clockwise"></i></button>
                        
                        <input type="text" id="${winId}-url-input" placeholder="URL..." style="background:rgba(0,0,0,0.3); border:1px solid #444; color:#eee; padding:5px 10px; border-radius:4px; flex:1; font-size:12px; margin-left: 5px;">
                        <button class="emote-btn" style="font-size:12px; padding:6px 12px;" id="${winId}-go">Go</button>
                    </div>
                    <div class="mw-viewer" id="${winId}-view">
                         <div class="mw-placeholder"><i class="bi bi-collection"></i>Select / Enter URL</div>
                    </div>
                </div>
                
                <div class="mw-help-overlay" style="display:none; position:absolute; top:0; left:0; width:100%; height:100%; background:rgba(20,20,20,0.95); z-index:50; flex-direction:column; padding:20px; box-sizing:border-box; color:#eee; overflow-y:auto;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; border-bottom:1px solid #444; padding-bottom:10px;">
                        <h3 style="margin:0; font-size:18px; color:#fff;">Media Viewer Help</h3>
                        <button class="mw-close-help" style="background:none; border:none; color:#aaa; cursor:pointer; font-size:20px;"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <div style="line-height:1.6; font-size:14px;">
                        <p><strong><i class="bi bi-upload"></i> Upload Files:</strong> Click 'Upload' to save files securely to your browser's local storage.</p>
                        <p><strong><i class="bi bi-eye"></i> View:</strong> Click any file in the list to view it.</p>
                        <p><strong><i class="bi bi-link-45deg"></i> URL Preview:</strong> Paste a URL (Website, YouTube, etc.) in the top bar and click 'Go'.</p>
                    </div>
                </div>
            </div>
            <div class="mw-resize-handle"></div>
        `;

    document.body.appendChild(win);

    win.addEventListener("mousedown", () => {
      document
        .querySelectorAll(".media-window")
        .forEach((w) => w.classList.remove("active-window"));
      win.classList.add("active-window");
      win.style.zIndex = ++window.globalZIndex;
    });

    win.querySelector(".mw-btn.close").onclick = () => win.remove();

    const helpOverlay = win.querySelector(".mw-help-overlay");
    win.querySelector(".mw-btn.help-btn").onclick = () => {
      helpOverlay.style.display = "flex";
    };
    win.querySelector(".mw-close-help").onclick = () => {
      helpOverlay.style.display = "none";
    };

    const sidebarEl = win.querySelector(".mw-sidebar");
    win.querySelector(".mw-btn.collapse-side").onclick = () => {
      sidebarEl.classList.toggle("collapsed");
    };

    const header = win.querySelector(".mw-header");
    window.makeDraggable(win, header);
    window.makeResizable(win, win.querySelector(".mw-resize-handle"));

    // File Logic
    const listEl = document.getElementById(`${winId}-list`);
    const viewEl = document.getElementById(`${winId}-view`);
    const fileInput = document.getElementById(`${winId}-file-input`);
    const btnUpload = document.getElementById(`${winId}-upload`);

    const refreshList = async () => {
      listEl.innerHTML = "";
      const files = await LocalDB.getAll();
      files.forEach((f) => {
        const item = document.createElement("div");
        item.className = "mw-item";
        item.innerHTML = `<i class="bi bi-file-earmark"></i> <span style="flex:1; overflow:hidden; text-overflow:ellipsis;">${f.name}</span> <span class="del-btn" style="opacity:0.5;"><i class="bi bi-x"></i></span>`;
        item.onclick = (e) => {
          if (e.target.closest(".del-btn")) return;
          listEl
            .querySelectorAll(".mw-item")
            .forEach((i) => i.classList.remove("active"));
          item.classList.add("active");
          window.renderPreview(f, viewEl);
        };
        item.querySelector(".del-btn").onclick = async () => {
          if (confirm(`Delete ${f.name}?`)) {
            await LocalDB.delete(f.id);
            window.dispatchEvent(new Event("yuki-files-changed"));
          }
        };
        listEl.appendChild(item);
      });
    };

    const onGlobalChange = () => refreshList();
    window.addEventListener("yuki-files-changed", onGlobalChange);
    const originalRemove = win.remove.bind(win);
    win.remove = () => {
      window.removeEventListener("yuki-files-changed", onGlobalChange);
      originalRemove();
    };

    btnUpload.onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      if (e.target.files.length) {
        for (let f of e.target.files) await LocalDB.saveFile(f);
        window.dispatchEvent(new Event("yuki-files-changed"));
        fileInput.value = "";
      }
    };

    const btnGo = document.getElementById(`${winId}-go`);
    const urlInput = document.getElementById(`${winId}-url-input`);

    // Grab the new buttons
    const btnBack = document.getElementById(`${winId}-back`);
    const btnForward = document.getElementById(`${winId}-forward`);
    const btnRefresh = document.getElementById(`${winId}-refresh`);

    // Helper function to get the current iframe safely
    const getCurrentIframe = () => viewEl.querySelector("iframe.media-iframe");

    btnBack.onclick = () => {
      const iframe = getCurrentIframe();
      if (iframe && iframe.contentWindow) {
        try {
          iframe.contentWindow.history.back();
        } catch (e) {
          console.warn("CORS prevented going back:", e);
        }
      }
    };

    btnForward.onclick = () => {
      const iframe = getCurrentIframe();
      if (iframe && iframe.contentWindow) {
        try {
          iframe.contentWindow.history.forward();
        } catch (e) {
          console.warn("CORS prevented going forward:", e);
        }
      }
    };

    btnRefresh.onclick = () => {
      const iframe = getCurrentIframe();
      if (iframe) {
        try {
          // Try reloading via the internal window object (best for proxied pages)
          iframe.contentWindow.location.reload();
        } catch (e) {
          // Fallback for unproxied cross-origin iframes (like YouTube direct embeds)
          iframe.src = iframe.src;
        }
      }
    };
    // Enter Key for URL
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") btnGo.click();
    });

    let isUvInitialized = false;
    async function initUV() {
      if (isUvInitialized) return;
      if ("serviceWorker" in navigator) {
        try {
          const reg = await navigator.serviceWorker.register("/js/uv/sw.js", {
            scope: __uv$config.prefix,
          });

          const sw = reg.installing || reg.waiting || reg.active;
          if (sw && sw.state !== "activated") {
            await new Promise((resolve) => {
              sw.addEventListener("statechange", (e) => {
                if (e.target.state === "activated") resolve();
              });
            });
          }

          if (window.BareMux) {
            // Pinned bare-mux to v2.1.8 for stability
            const req = await fetch(
              "https://cdn.jsdelivr.net/npm/@mercuryworkshop/bare-mux@2.1.8/dist/worker.js",
            );
            const workerCode = await req.text();

            const workerUrl = URL.createObjectURL(
              new Blob([workerCode], { type: "application/javascript" }),
            );
            const connection = new window.BareMux.BareMuxConnection(workerUrl);

            // CHANGED: Using the stable bare-as-module3@2.2.5 instead of bare-transport
            await connection.setTransport(
              "https://cdn.jsdelivr.net/npm/@mercuryworkshop/bare-as-module3@2.2.5/dist/index.mjs",
              [__uv$config.bare],
            );

            console.log("BareMux transport initialized successfully!");
          } else {
            console.warn("LỖI: Chưa tìm thấy thư viện BareMux!");
          }
          isUvInitialized = true;
        } catch (err) {
          console.error("Lỗi đăng ký UV:", err);
          throw err;
        }
      } else {
        console.error("Trình duyệt không hỗ trợ Service Worker");
      }
    }
    btnGo.onclick = async () => {
      let url = urlInput.value.trim();
      if (url) {
        if (!urlInput.value.startsWith("http://") && !urlInput.value.startsWith("https://")) {
          url = "http://" + url;
        }
        let finalUrl = url;
        let useProxy = true;
        if (
          url.includes("drive.google.com") &&
          (url.includes("/view") || url.includes("/edit"))
        ) {
          finalUrl = url
            .replace(/\/view.*$/, "/preview")
            .replace(/\/edit.*$/, "/preview");
          useProxy = false;
        }
        const ytRegex =
          /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const ytMatch = url.match(ytRegex);

        if (ytMatch && ytMatch[1]) {
          finalUrl = `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
          useProxy = false;
        }
        viewEl.innerHTML = `
                <div class="mw-placeholder" id="uv-loading-indicator">
                    Loading...
                </div>
            `;
        if (!document.getElementById("spin-style")) {
          const spinStyle = document.createElement("style");
          spinStyle.id = "spin-style";
          spinStyle.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
          document.head.appendChild(spinStyle);
        }
        const iframe = document.createElement("iframe");
        iframe.className = "media-iframe";
        iframe.style.opacity = "0";
        iframe.style.transition = "opacity 0.3s ease-in";
        if (useProxy) {
          try {
            await initUV();
            const encodedUrl = __uv$config.encodeUrl(finalUrl);
            iframe.src = __uv$config.prefix + encodedUrl;
          } catch (err) {
            viewEl.innerHTML = `<div class="mw-placeholder">Lỗi khởi tạo Proxy: ${err.message}</div>`;
            return;
          }
        } else {
          iframe.src = finalUrl;
        }
        iframe.setAttribute("allowfullscreen", "true");
        iframe.setAttribute(
          "allow",
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        );
        iframe.addEventListener("load", () => {
          const loader = document.getElementById("uv-loading-indicator");
          if (loader) loader.remove();
          iframe.style.opacity = "1";
          try {
            const currentHref = iframe.contentWindow.location.href;
            const fullPrefix = window.location.origin + __uv$config.prefix;
            if (currentHref.startsWith(fullPrefix)) {
              const encodedUrl = currentHref.slice(fullPrefix.length);
              const decodedUrl = __uv$config.decodeUrl(encodedUrl);
              urlInput.value = decodedUrl;
            } else if (!currentHref.includes("about:blank")) {
              urlInput.value = currentHref;
            }
          } catch (error) {
            console.debug("Could not read iframe URL:", error);
          }
        });
        viewEl.appendChild(iframe);
      } else return;
    };

    refreshList();
  };

  window.renderPreview = async function (fileData, container) {
    container.innerHTML = "";
    const blobUrl = URL.createObjectURL(fileData.blob);
    const type = fileData.type;
    const fileName = fileData.name || "";

    if (type.startsWith("image/")) {
      const wrapper = document.createElement("div");
      wrapper.className = "media-zoom-container";
      wrapper.style.width = "100%";
      wrapper.style.height = "100%";
      wrapper.style.overflow = "hidden";
      wrapper.style.position = "relative";
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.style.justifyContent = "center";
      wrapper.style.background = "#000";

      const img = document.createElement("img");
      img.src = blobUrl;
      img.style.maxWidth = "100%";
      img.style.maxHeight = "100%";
      img.style.transition = "transform 0.1s ease-out";
      img.style.cursor = "grab";

      let scale = 1;
      let pointX = 0;
      let pointY = 0;
      let startX = 0;
      let startY = 0;
      let isPanning = false;

      wrapper.addEventListener("wheel", (e) => {
        e.preventDefault();
        const xs =
          (e.clientX - wrapper.getBoundingClientRect().left - pointX) / scale;
        const ys =
          (e.clientY - wrapper.getBoundingClientRect().top - pointY) / scale;

        const delta = -Math.sign(e.deltaY) * 0.1;
        const newScale = Math.min(Math.max(1, scale + delta), 5);

        if (newScale !== scale) {
          pointX =
            e.clientX - wrapper.getBoundingClientRect().left - xs * newScale;
          pointY =
            e.clientY - wrapper.getBoundingClientRect().top - ys * newScale;
          scale = newScale;
          updateTransform();
        }
      });

      wrapper.addEventListener("mousedown", (e) => {
        e.preventDefault();
        startX = e.clientX - pointX;
        startY = e.clientY - pointY;
        isPanning = true;
        img.style.cursor = "grabbing";

        // Define the handlers so we can remove them later
        const onMouseMove = (moveEvent) => {
          if (!isPanning) return;
          moveEvent.preventDefault();
          pointX = moveEvent.clientX - startX;
          pointY = moveEvent.clientY - startY;
          updateTransform();
        };

        const onMouseUp = () => {
          isPanning = false;
          img.style.cursor = "grab";
          // Clean up listeners!
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
        };

        // Attach them only during the drag
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });

      document.addEventListener("mousemove", (e) => {
        if (!isPanning) return;
        e.preventDefault();
        pointX = e.clientX - startX;
        pointY = e.clientY - startY;
        updateTransform();
      });

      document.addEventListener("mouseup", () => {
        isPanning = false;
        img.style.cursor = "grab";
      });

      function updateTransform() {
        img.style.transform = `translate(${pointX}px, ${pointY}px) scale(${scale})`;
      }

      wrapper.appendChild(img);
      container.appendChild(wrapper);
    } else if (type.startsWith("video/")) {
      const vid = document.createElement("video");
      vid.src = blobUrl;
      vid.controls = true;
      vid.className = "media-video";
      container.appendChild(vid);
    } else if (type.startsWith("audio/")) {
      const aud = document.createElement("audio");
      aud.src = blobUrl;
      aud.controls = true;
      container.appendChild(aud);
    } else if (type === "application/pdf") {
      const iframe = document.createElement("iframe");
      iframe.src = blobUrl;
      iframe.className = "media-iframe";
      container.appendChild(iframe);
    } else if (
      type.startsWith("text/") ||
      type === "application/json" ||
      type === "application/xml" ||
      type === "application/javascript" ||
      /\.(txt|js|css|html|htm|php|json|xml|md|log|py|c|cpp|java|go|rb|sh|ts|jsx|tsx|vue|svelte|scss|sass|less|env|yml|yaml|toml|ini|conf)$/i.test(
        fileName,
      )
    ) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const pre = document.createElement("pre");
        pre.className = "media-text-preview";
        pre.textContent = e.target.result;
        container.appendChild(pre);
      };
      reader.onerror = () => {
        container.innerHTML = `<div class="mw-placeholder">Error reading file as text.<br><a href="${blobUrl}" download="${fileName}" style="color:#00C6FF">Download</a></div>`;
      };
      reader.readAsText(fileData.blob);
    } else {
      container.innerHTML = `<div class="mw-placeholder">Unsupported type.<br><a href="${blobUrl}" download="${fileName}" style="color:#00C6FF">Download</a></div>`;
    }
  };
})();
