// Note Functionality
(function() {
    // Inject Note Styles
    const style = document.createElement('style');
    style.innerHTML = `
        /* Note Window */
        .note-window {
            position: fixed;
            width: 300px;
            height: 250px;
            background: rgba(30, 30, 30, 0.95);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 8px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            transition: box-shadow 0.2s;
        }
        .note-window.active-window {
            border-color: rgba(0, 198, 255, 0.3);
            box-shadow: 0 15px 50px rgba(0, 0, 0, 0.6);
        }
        .nw-header {
            padding: 8px 10px;
            background: rgba(0,0,0,0.3);
            border-bottom: 1px solid rgba(255,255,255,0.05);
            display: flex;
            align-items: center;
            cursor: move;
            user-select: none;
        }
        .nw-title-input {
            background: transparent;
            border: none;
            color: #eee;
            font-size: 13px;
            font-weight: 600;
            flex: 1;
            outline: none;
        }
        .nw-content {
            flex: 1;
            width: 100%;
            background: transparent;
            border: none;
            color: #ddd;
            padding: 10px;
            resize: none;
            outline: none;
            font-family: 'Segoe UI', sans-serif;
            font-size: 14px;
            line-height: 1.5;
        }
        .nw-controls button {
            background: none;
            border: none;
            color: #aaa;
            cursor: pointer;
            margin-left: 5px;
            font-size: 14px;
        }
        .nw-controls button:hover { color: #fff; }

        /* Editor Area */
        .ProseMirror {
            outline: none;
            height: 100%;
            overflow-y: auto;
            color: #ddd;
            font-family: 'Segoe UI', sans-serif;
            font-size: 14px;
            line-height: 1.6;
            white-space: pre-wrap;
            padding: 10px;
        }
        .ProseMirror p { margin: 0.5em 0; }
        .ProseMirror p.is-editor-empty:first-child::before {
            color: #555;
            content: attr(data-placeholder);
            float: left;
            height: 0;
            pointer-events: none;
        }
        .nw-editor {
            flex: 1;
            width: 100%;
            background: transparent;
            overflow: hidden;
            display: flex;
            flex-direction: column;
        }
        
        /* Toolbar */
        .nw-toolbar {
            display: flex;
            flex-wrap: wrap;
            gap: 4px;
            padding: 6px 8px;
            background: rgba(30, 30, 30, 0.9);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .nw-toolbar button {
            background: transparent;
            border: 1px solid transparent;
            color: #bbb;
            border-radius: 4px;
            cursor: pointer;
            width: 26px;
            height: 26px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            transition: all 0.2s;
        }
        .nw-toolbar button:hover {
            background: rgba(255, 255, 255, 0.1);
            color: #fff;
        }
        .nw-toolbar button.is-active {
            background: rgba(0, 198, 255, 0.15);
            color: #00C6FF;
            border-color: rgba(0, 198, 255, 0.3);
        }
        .nw-toolbar .divider {
            width: 1px;
            height: 18px;
            background: rgba(255, 255, 255, 0.15);
            margin: 4px 2px;
        }
        
        /* Typography overrides within Editor */
        .ProseMirror h1 { font-size: 1.8em; margin-bottom: 0.5em; color: #fff; }
        .ProseMirror h2 { font-size: 1.5em; margin-bottom: 0.5em; color: #eee; }
        .ProseMirror h3 { font-size: 1.2em; margin-bottom: 0.5em; color: #ddd; }
        .ProseMirror code { background: rgba(255,255,255,0.1); padding: 2px 4px; border-radius: 4px; font-family: monospace; color: #ff79c6; }
        .ProseMirror pre { background: #282a36; padding: 10px; border-radius: 6px; color: #f8f8f2; font-family: monospace; overflow-x: auto; }
        .ProseMirror pre code { color: inherit; background: none; padding: 0; }
        .ProseMirror blockquote { border-left: 3px solid #00C6FF; margin-left: 0; padding-left: 10px; color: #aaa; font-style: italic; }
        .ProseMirror ul, .ProseMirror ol { padding-left: 20px; }

        /* Resizable Image Container */
        .image-resizer {
            display: inline-block;
            position: relative;
            line-height: 0;
            margin: 0.5em 0;
        }
        .image-resizer img {
            display: block;
            max-width: 100%;
            height: auto;
            border-radius: 4px;
        }
        .image-resizer.is-selected img {
            outline: 2px solid #00C6FF;
        }
        .resize-handle {
            position: absolute;
            width: 10px;
            height: 10px;
            background-color: #00C6FF;
            border: 1px solid #fff;
            border-radius: 50%;
            bottom: -5px;
            right: -5px;
            cursor: nwse-resize;
            display: none;
        }
        .image-resizer.is-selected .resize-handle {
            display: block;
        }
        math-field::part(content) {
            color: white;
        }
        math-field:focus-within {
            outline: none;
            background: rgba(255,255,255,0.1);
        }
    `;
    document.head.appendChild(style);

    // Tiptap Imports & Setup
    let Tiptap = null;
    let TiptapStarterKit = null;
    let TiptapPlaceholder = null;
    let TiptapUnderline = null;
    let TiptapTextAlign = null;
    let TiptapImage = null;

    async function loadTiptap() {
        if (Tiptap) return;
        try {
            // Load MathLive
            if (!document.getElementById('mathlive-script')) {
                const script = document.createElement('script');
                script.id = 'mathlive-script';
                script.src = 'https://unpkg.com/mathlive?module';
                document.head.appendChild(script);
            }

            // Load Mammoth (Import DOCX)
            if (!window.mammoth) {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
                document.head.appendChild(script);
            }

            if (!window.htmlDocx) {
                const script = document.createElement('script');
                script.src = 'https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.min.js';
                document.head.appendChild(script);
            }

            const [core, starterKit, placeholder, underline, textAlign, image] = await Promise.all([
                import ('https://esm.sh/@tiptap/core'),
                import ('https://esm.sh/@tiptap/starter-kit'),
                import ('https://esm.sh/@tiptap/extension-placeholder'),
                import ('https://esm.sh/@tiptap/extension-underline'),
                import ('https://esm.sh/@tiptap/extension-text-align'),
                import ('https://esm.sh/@tiptap/extension-image')
            ]);
            Tiptap = core;
            TiptapStarterKit = starterKit.default;
            TiptapPlaceholder = placeholder.default;
            TiptapUnderline = underline.default;
            TiptapTextAlign = textAlign.default;
            TiptapImage = image.default;
            console.log("Tiptap Loaded");
        } catch (e) {
            console.error("Failed to load Tiptap:", e);
        }
    }

    // Custom MathLive Extension
    function createMathExtension(Editor, Node, mergeAttributes, nodeInputRule) {
        return Node.create({
            name: 'math',
            group: 'inline',
            inline: true,
            atom: true,

            addAttributes() {
                return {
                    latex: {
                        default: 'x',
                    },
                }
            },

            parseHTML() {
                return [{
                        tag: 'math-field',
                    },
                    {
                        tag: 'span[data-type="math"]',
                    },
                ]
            },

            renderHTML({ HTMLAttributes }) {
                return ['math-field', mergeAttributes(HTMLAttributes), HTMLAttributes.latex]
            },

            addNodeView() {
                return ({ node, getPos, editor }) => {
                    const dom = document.createElement('math-field');
                    dom.style.display = 'inline-block';
                    dom.style.minWidth = '20px';
                    dom.style.color = '#fff';
                    dom.style.background = 'rgba(255,255,255,0.05)';
                    dom.style.borderRadius = '4px';
                    dom.style.padding = '2px 4px';
                    dom.value = node.attrs.latex;

                    dom.addEventListener('input', (e) => {
                        if (typeof getPos === 'function') {
                            editor.commands.updateAttributes(getPos(), { latex: e.target.value });
                        }
                    });

                    dom.addEventListener('click', (e) => {
                        // e.stopPropagation(); 
                    });

                    return {
                        dom,
                        ignoreMutation: (mutation) => {
                            return mutation.target === dom || dom.contains(mutation.target);
                        }
                    }
                }
            },

            addInputRules() {
                return [
                    nodeInputRule({
                        find: /\$\$(.+)\$\$/,
                        type: this.type,
                        getAttributes: match => {
                            return { latex: match[1] }
                        },
                    }),
                ]
            },
        })
    }

    window.createNoteWindow = async function(sessionId) {
        await loadTiptap();

        const existing = document.getElementById('note-win-' + sessionId);
        if (existing) {
            existing.classList.add('active-window');
            existing.style.zIndex = ++window.globalZIndex;
            return;
        }

        const session = window.YukiChat.getSession(sessionId);
        if (!session) return;
        let initialContent = window.YukiChat.getNoteContent(sessionId);

        // Pre-process Content: Restore Images from IDB
        const tempElement = document.createElement('div');
        tempElement.innerHTML = initialContent;
        const images = tempElement.querySelectorAll('img[src^="idb://"]');
        for (let img of images) {
            const id = img.getAttribute('src').replace('idb://', '');
            try {
                const fileRecord = await window.LocalDB.getFile(id);
                if (fileRecord && fileRecord.blob) {
                    img.src = URL.createObjectURL(fileRecord.blob);
                    img.setAttribute('data-idb-id', id);
                } else {
                    img.src = '';
                    img.alt = '[Image not found]';
                }
            } catch (e) {
                console.error("Failed to load image", id, e);
            }
        }
        initialContent = tempElement.innerHTML;


        const win = document.createElement('div');
        win.id = 'note-win-' + sessionId;
        win.className = 'note-window active-window';
        win.style.zIndex = ++window.globalZIndex;
        win.style.top = (150 + Math.random() * 50) + 'px';
        win.style.left = (350 + Math.random() * 50) + 'px';
        win.style.width = '550px';
        win.style.height = '400px';

        win.innerHTML = `
            <div class="nw-header">
                <i class="bi bi-sticky" style="margin-right:8px; color:#F4D03F;"></i>
                <input type="text" class="nw-title-input" value="${session.title}" placeholder="Note Title...">
                <div class="nw-controls">
                    <button class="close-note"><i class="bi bi-x-lg"></i></button>
                </div>
            </div>
            
            <div class="nw-toolbar">
                <button id="bold-${sessionId}" title="Bold"><i class="bi bi-type-bold"></i></button>
                <button id="italic-${sessionId}" title="Italic"><i class="bi bi-type-italic"></i></button>
                <button id="underline-${sessionId}" title="Underline"><i class="bi bi-type-underline"></i></button>
                <button id="strike-${sessionId}" title="Strike"><i class="bi bi-type-strikethrough"></i></button>
                <button id="code-${sessionId}" title="Code"><i class="bi bi-code"></i></button>
                
                <div class="divider"></div>
                
                <button id="h1-${sessionId}" title="Heading 1"><i class="bi bi-type-h1"></i></button>
                <button id="h2-${sessionId}" title="Heading 2"><i class="bi bi-type-h2"></i></button>
                
                <div class="divider"></div>
                
                <button id="ul-${sessionId}" title="Bullet List"><i class="bi bi-list-ul"></i></button>
                <button id="ol-${sessionId}" title="Ordered List"><i class="bi bi-list-ol"></i></button>
                
                <div class="divider"></div>
                
                <button id="align-left-${sessionId}" title="Align Left"><i class="bi bi-text-left"></i></button>
                <button id="align-center-${sessionId}" title="Align Center"><i class="bi bi-text-center"></i></button>
                <button id="align-right-${sessionId}" title="Align Right"><i class="bi bi-text-right"></i></button>
                <button id="align-justify-${sessionId}" title="Justify"><i class="bi bi-justify"></i></button>

                <div class="divider"></div>

                <button id="undo-${sessionId}" title="Undo"><i class="bi bi-arrow-counterclockwise"></i></button>
                <button id="redo-${sessionId}" title="Redo"><i class="bi bi-arrow-clockwise"></i></button>

                <div class="divider"></div>

                <button id="import-docx-${sessionId}" title="Import .docx"><i class="bi bi-file-earmark-arrow-up"></i></button>
                <button id="export-docx-${sessionId}" title="Export .docx"><i class="bi bi-file-earmark-arrow-down"></i></button>
                <input type="file" id="file-import-${sessionId}" accept=".docx" style="display:none;">
            </div>
            <div class="nw-editor" id="editor-${sessionId}"></div>
            <div class="mw-resize-handle"></div>
        `;

        document.body.appendChild(win);

        const titleInput = win.querySelector('.nw-title-input');
        const closeBtn = win.querySelector('.close-note');
        const editorEl = win.querySelector(`#editor-${sessionId}`);

        // Initialize Tiptap
        let editor;
        if (Tiptap && TiptapStarterKit) {
            const MathExtension = createMathExtension(Tiptap.Editor, Tiptap.Node, Tiptap.mergeAttributes, Tiptap.nodeInputRule);

            const ResizableImage = TiptapImage.extend({
                addAttributes() {
                    return {
                        ...this.parent ?.(),
                        width : { default: null },
                        height: { default: null },
                        'data-idb-id': { default: null }
                    }
                },
                addNodeView() {
                    return ({ node, editor, getPos }) => {
                        const container = document.createElement('div');
                        container.classList.add('image-resizer');

                        const img = document.createElement('img');
                        img.src = node.attrs.src;
                        if (node.attrs.width) img.style.width = node.attrs.width;
                        container.appendChild(img);

                        const handle = document.createElement('div');
                        handle.classList.add('resize-handle');
                        container.appendChild(handle);

                        container.addEventListener('click', (e) => {
                            if (typeof getPos === 'function') {
                                document.querySelectorAll('.image-resizer').forEach(el => el.classList.remove('is-selected'));
                                container.classList.add('is-selected');
                            }
                        });

                        document.addEventListener('click', (e) => {
                            if (!container.contains(e.target)) {
                                container.classList.remove('is-selected');
                            }
                        });

                        let isResizing = false;
                        let startX, startW;

                        handle.addEventListener('mousedown', (e) => {
                            e.preventDefault();
                            isResizing = true;
                            startX = e.clientX;
                            startW = img.offsetWidth;
                            document.addEventListener('mousemove', onResize);
                            document.addEventListener('mouseup', stopResize);
                        });

                        const onResize = (e) => {
                            if (!isResizing) return;
                            const currentW = startW + (e.clientX - startX);
                            if (currentW > 50) {
                                img.style.width = currentW + 'px';
                            }
                        };

                        const stopResize = () => {
                            isResizing = false;
                            document.removeEventListener('mousemove', onResize);
                            document.removeEventListener('mouseup', stopResize);
                            if (typeof getPos === 'function') {
                                editor.commands.updateAttributes(getPos(), { width: img.style.width });
                            }
                        };

                        return {
                            dom: container,
                        }
                    }
                }
            });

            editor = new Tiptap.Editor({
                element: editorEl,
                extensions: [
                    TiptapStarterKit,
                    TiptapPlaceholder.configure({
                        placeholder: 'Type something... (Use $$latex$$ for Math)',
                    }),
                    TiptapUnderline,
                    TiptapTextAlign.configure({
                        types: ['heading', 'paragraph'],
                    }),
                    MathExtension,
                    ResizableImage
                ],
                content: initialContent,
                editorProps: {
                    handlePaste: (view, event, slice) => {
                        const items = (event.clipboardData || event.originalEvent.clipboardData).items;
                        for (const item of items) {
                            if (item.type.indexOf('image') === 0) {
                                const file = item.getAsFile();
                                if (file) {
                                    (async() => {
                                        const id = await window.LocalDB.saveFile(file);
                                        const blobUrl = URL.createObjectURL(file);
                                        editor.chain().focus().setImage({ src: blobUrl, 'data-idb-id': id }).run();
                                    })();
                                    return true;
                                }
                            }
                        }
                        return false;
                    },
                    handleDrop: (view, event, slice, moved) => {
                        if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length > 0) {
                            const file = event.dataTransfer.files[0];
                            if (file.type.indexOf('image') === 0) {
                                (async() => {
                                    const id = await window.LocalDB.saveFile(file);
                                    const blobUrl = URL.createObjectURL(file);
                                    editor.chain().focus().setImage({ src: blobUrl, 'data-idb-id': id }).run();
                                })();
                                return true;
                            }
                        }
                        return false;
                    }
                },
                onUpdate: ({ editor }) => {
                    let html = editor.getHTML();
                    const tmp = document.createElement('div');
                    tmp.innerHTML = html;
                    const imgs = tmp.querySelectorAll('img[data-idb-id]');
                    let changed = false;

                    imgs.forEach(img => {
                        const id = img.getAttribute('data-idb-id');
                        if (id) {
                            if (img.src.startsWith('blob:')) {
                                img.src = `idb://${id}`;
                                changed = true;
                            }
                        }
                    });

                    if (changed) {
                        window.YukiChat.saveNoteContent(sessionId, tmp.innerHTML);
                    } else {
                        window.YukiChat.saveNoteContent(sessionId, html);
                    }

                    updateToolbar(editor);
                },
                onSelectionUpdate: ({ editor }) => {
                    updateToolbar(editor);
                },
                onTransaction: ({ editor }) => {
                    updateToolbar(editor);
                }
            });

            const bind = (id, command) => {
                const btn = document.getElementById(`${id}-${sessionId}`);
                if (btn) btn.onclick = () => {
                    command();
                    editor.view.focus();
                };
            };

            bind('bold', () => editor.chain().focus().toggleBold().run());
            bind('italic', () => editor.chain().focus().toggleItalic().run());
            bind('underline', () => editor.chain().focus().toggleUnderline().run());
            bind('strike', () => editor.chain().focus().toggleStrike().run());
            bind('code', () => editor.chain().focus().toggleCode().run());

            bind('h1', () => editor.chain().focus().toggleHeading({ level: 1 }).run());
            bind('h2', () => editor.chain().focus().toggleHeading({ level: 2 }).run());

            bind('ul', () => editor.chain().focus().toggleBulletList().run());
            bind('ol', () => editor.chain().focus().toggleOrderedList().run());

            bind('align-left', () => editor.chain().focus().setTextAlign('left').run());
            bind('align-center', () => editor.chain().focus().setTextAlign('center').run());
            bind('align-right', () => editor.chain().focus().setTextAlign('right').run());
            bind('align-justify', () => editor.chain().focus().setTextAlign('justify').run());

            bind('undo', () => editor.chain().focus().undo().run());
            bind('redo', () => editor.chain().focus().redo().run());

            const btnImport = document.getElementById(`import-docx-${sessionId}`);
            const btnExport = document.getElementById(`export-docx-${sessionId}`);
            const fileInput = document.getElementById(`file-import-${sessionId}`);

            if (btnImport) btnImport.onclick = () => fileInput.click();
            if (fileInput) fileInput.onchange = (e) => {
                if (e.target.files.length && window.mammoth) {
                    const file = e.target.files[0];
                    const reader = new FileReader();
                    reader.onload = function(event) {
                        const arrayBuffer = event.target.result;
                        window.mammoth.convertToHtml({ arrayBuffer: arrayBuffer })
                            .then(function(result) {
                                editor.commands.setContent(result.value);
                            })
                            .catch(function(err) {
                                console.error(err);
                                alert("Failed to import .docx");
                            });
                    };
                    reader.readAsArrayBuffer(file);
                }
            };

            if (btnExport) btnExport.onclick = () => {
                if (window.htmlDocx) {
                    const content = editor.getHTML();
                    const fullHtml = `<!DOCTYPE html><html><head><style>body { font-family: sans-serif; }</style></head><body>${content}</body></html>`;
                    const blob = window.htmlDocx.asBlob(fullHtml);
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Note-${session.title}.docx`;
                    a.click();
                    URL.revokeObjectURL(url);
                } else {
                    alert("Export library not loaded.");
                }
            };

            function updateToolbar(editor) {
                const setActive = (id, isActive) => {
                    const btn = document.getElementById(`${id}-${sessionId}`);
                    if (btn) {
                        if (isActive) btn.classList.add('is-active');
                        else btn.classList.remove('is-active');
                    }
                };

                setActive('bold', editor.isActive('bold'));
                setActive('italic', editor.isActive('italic'));
                setActive('underline', editor.isActive('underline'));
                setActive('strike', editor.isActive('strike'));
                setActive('code', editor.isActive('code'));
                setActive('h1', editor.isActive('heading', { level: 1 }));
                setActive('h2', editor.isActive('heading', { level: 2 }));
                setActive('ul', editor.isActive('bulletList'));
                setActive('ol', editor.isActive('orderedList'));
                setActive('align-left', editor.isActive({ textAlign: 'left' }));
                setActive('align-center', editor.isActive({ textAlign: 'center' }));
                setActive('align-right', editor.isActive({ textAlign: 'right' }));
                setActive('align-justify', editor.isActive({ textAlign: 'justify' }));
            }

        } else {
            editorEl.innerHTML = "Error loading editor.";
        }

        closeBtn.onclick = () => {
            if (editor) editor.destroy();
            win.remove();
        }

        win.onmousedown = () => {
            document.querySelectorAll('.note-window, .media-window').forEach(w => w.classList.remove('active-window'));
            win.classList.add('active-window');
            win.style.zIndex = ++window.globalZIndex;
        };

        titleInput.oninput = () => {
            window.YukiChat.renameSession(sessionId, titleInput.value);
        };

        window.makeDraggable(win, win.querySelector('.nw-header'));
        window.makeResizable(win, win.querySelector('.mw-resize-handle'));
    };

    window.addEventListener('yuki-open-note', (e) => {
        window.createNoteWindow(e.detail.id);
    });
})();
