/**
 * Yuki Chat Session Manager
 * Handles logic for multiple chat sessions and rendering logic updates.
 * Updated to support Notes and Chat separation.
 */

window.YukiChat = {
    sessions: [],
    currentSessionId: null,

    init: function () {
        // Load sessions list
        this.sessions = JSON.parse(localStorage.getItem('yuki_sessions')) || [];

        // Migrate old sessions to have a type 'chat' if missing
        this.sessions.forEach(s => {
            if (!s.type) s.type = 'chat';
        });

        // Load last active session or create new one
        const lastSessionId = localStorage.getItem('yuki_current_session_id');
        const lastSession = this.sessions.find(s => s.id === lastSessionId);

        // Only auto-load if it's a chat session. If it was a note, ignore and start new chat.
        if (lastSession && lastSession.type === 'chat') {
            this.loadSession(lastSessionId);
        } else {
            this.newSession();
        }
    },

    // --- CHAT LOGIC ---

    newSession: function () {
        const newId = 'session_' + Date.now();
        const newSession = {
            id: newId,
            title: 'New Chat',
            timestamp: Date.now(),
            type: 'chat'
        };
        this.sessions.unshift(newSession); // Add to top
        this.saveSessions();
        this.loadSession(newId);
    },

    loadSession: function (sessionId) {
        const session = this.sessions.find(s => s.id === sessionId);
        if (!session) return;

        // If it's a note, we don't "switch" the main view, we just open the note window
        if (session.type === 'note') {
            window.dispatchEvent(new CustomEvent('yuki-open-note', { detail: { id: sessionId } }));
            return;
        }

        // It is a chat
        this.currentSessionId = sessionId;
        localStorage.setItem('yuki_current_session_id', sessionId);

        // Dispatch event for sidebar to update active state
        window.dispatchEvent(new CustomEvent('yuki-session-changed', { detail: { id: sessionId } }));

        // Trigger chatbox UI reload
        if (window.reloadChatUI) {
            window.reloadChatUI(sessionId);
        }
    },

    // --- NOTE LOGIC ---

    newNote: function () {
        const newId = 'note_' + Date.now();
        const newNote = {
            id: newId,
            title: 'Untitled Note',
            timestamp: Date.now(),
            type: 'note'
        };
        this.sessions.unshift(newNote);
        this.saveSessions();

        // Save empty content
        localStorage.setItem('yuki_note_content_' + newId, '');

        // Open it immediately
        window.dispatchEvent(new CustomEvent('yuki-open-note', { detail: { id: newId } }));
    },

    saveNoteContent: function (noteId, content) {
        localStorage.setItem('yuki_note_content_' + noteId, content);
    },

    getNoteContent: function (noteId) {
        return localStorage.getItem('yuki_note_content_' + noteId) || '';
    },

    // --- SHARED LOGIC ---

    saveMessage: function (role, text) {
        // Only works for the currently active CHAT session
        if (!this.currentSessionId) return;

        let history = this.getHistory(this.currentSessionId);
        history.push({ role: role, parts: [{ text: text }] });
        localStorage.setItem('yuki_history_' + this.currentSessionId, JSON.stringify(history));

        // Update Title if it's the first user message
        if (role === 'user' && history.length <= 2) {
            const session = this.sessions.find(s => s.id === this.currentSessionId);
            if (session && session.title === 'New Chat') {
                this.renameSession(this.currentSessionId, text.substring(0, 30) + (text.length > 30 ? '...' : ''));
            }
        }
    },

    renameSession: function (sessionId, newTitle) {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
            session.title = newTitle;
            this.saveSessions();
        }
    },

    getSession: function (sessionId) {
        return this.sessions.find(s => s.id === sessionId);
    },

    getHistory: function (sessionId) {
        return JSON.parse(localStorage.getItem('yuki_history_' + sessionId)) || [];
    },

    saveSessions: function () {
        localStorage.setItem('yuki_sessions', JSON.stringify(this.sessions));
        window.dispatchEvent(new CustomEvent('yuki-sessions-updated'));
    },

    deleteSession: function (sessionId) {
        const session = this.sessions.find(s => s.id === sessionId);
        if (!session) return;

        this.sessions = this.sessions.filter(s => s.id !== sessionId);
        this.saveSessions();

        // Cleanup data based on type
        if (session.type === 'note') {
            localStorage.removeItem('yuki_note_content_' + sessionId);
        } else {
            localStorage.removeItem('yuki_history_' + sessionId);
        }

        // If we deleted the active chat, start a new one
        if (this.currentSessionId === sessionId) {
            this.newSession();
        } else {
            // Just update sidebar
            window.dispatchEvent(new CustomEvent('yuki-sessions-updated'));
        }
    }
};