// Utility Functions
(function() {
    const style = document.createElement('style');
    style.innerHTML = `
        .mw-resize-handle {
            background: linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.4) 50%);
            border-bottom-right-radius: 8px;
            position: absolute;
            bottom: 0;
            right: 0;
            width: 15px;
            height: 15px;
            cursor: nwse-resize;
            z-index: 20;
        }
    `;
    document.head.appendChild(style);
})();

window.globalZIndex = window.globalZIndex || 10000;

window.makeDraggable = function(el, handle) {
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;
    handle.addEventListener('mousedown', (e) => {
        if (e.target.closest('button, input')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialLeft = el.offsetLeft;
        initialTop = el.offsetTop;
        document.body.style.userSelect = 'none';
        document.addEventListener('mousemove', onDrag);
        document.addEventListener('mouseup', stopDrag);
    });

    function onDrag(e) {
        if (!isDragging) return;
        el.style.left = (initialLeft + (e.clientX - startX)) + 'px';
        el.style.top = (initialTop + (e.clientY - startY)) + 'px';
    }

    function stopDrag() {
        isDragging = false;
        document.body.style.userSelect = '';
        document.removeEventListener('mousemove', onDrag);
        document.removeEventListener('mouseup', stopDrag);
    }
};

window.makeResizable = function(el, handle) {
    let isResizing = false;
    let rStartX, rStartY, startW, startH;
    handle.addEventListener('mousedown', (e) => {
        isResizing = true;
        rStartX = e.clientX;
        rStartY = e.clientY;
        startW = parseInt(document.defaultView.getComputedStyle(el).width, 10);
        startH = parseInt(document.defaultView.getComputedStyle(el).height, 10);
        document.addEventListener('mousemove', onResize);
        document.addEventListener('mouseup', stopResize);
        e.stopPropagation();
    });

    function onResize(e) {
        if (!isResizing) return;
        const w = startW + (e.clientX - rStartX);
        const h = startH + (e.clientY - rStartY);
        const minW = parseInt(el.dataset.minWidth) || 200;
        const minH = parseInt(el.dataset.minHeight) || 150;
        if (w > minW) el.style.width = w + 'px';
        if (h > minH) el.style.height = h + 'px';
    }

    function stopResize() {
        isResizing = false;
        document.removeEventListener('mousemove', onResize);
        document.removeEventListener('mouseup', stopResize);
    }
};
