document.addEventListener('DOMContentLoaded', () => {
    const noteForm = document.getElementById('note-form');
    const noteTitleInput = document.getElementById('note-title');
    const noteContentInput = document.getElementById('note-content');
    const notesContainer = document.getElementById('notes-container');
    const submitBtn = document.getElementById('submit-btn');
    const cancelBtn = document.getElementById('cancel-btn');

    let notes = [];
    let editingId = null;

    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = noteTitleInput.value.trim();
        const content = noteContentInput.value.trim();

        if (!title || !content) return;

        if (editingId !== null) {
            notes = notes.map(note => 
                note.id === editingId ? { ...note, title, content } : note
            );
            editingId = null;
            submitBtn.textContent = 'Add Note';
            cancelBtn.classList.add('hidden');
        } else {
            const newNote = {
                id: Date.now(),
                title,
                content
            };
            notes.push(newNote);
        }

        noteForm.reset();
        renderNotes();
    });

    cancelBtn.addEventListener('click', () => {
        editingId = null;
        noteForm.reset();
        submitBtn.textContent = 'Add Note';
        cancelBtn.classList.add('hidden');
    });

    window.editNote = (id) => {
        const note = notes.find(n => n.id === id);
        if (!note) return;
        noteTitleInput.value = note.title;
        noteContentInput.value = note.content;
        editingId = id;
        submitBtn.textContent = 'Update Note';
        cancelBtn.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.deleteNote = (id) => {
        notes = notes.filter(n => n.id !== id);
        if (editingId === id) {
            editingId = null;
            noteForm.reset();
            submitBtn.textContent = 'Add Note';
            cancelBtn.classList.add('hidden');
        }
        renderNotes();
    };

    function renderNotes() {
        notesContainer.innerHTML = '';
        if (notes.length === 0) {
            notesContainer.innerHTML = '<p style="text-align: center; color: #888; font-size: 13px;">No notes yet.</p>';
            return;
        }

        notes.forEach(note => {
            const card = document.createElement('div');
            card.className = 'note-card';
            card.innerHTML = `
                <div class="note-title">${escapeHtml(note.title)}</div>
                <div class="note-body">${escapeHtml(note.content)}</div>
                <div class="note-actions">
                    <button class="edit-btn" onclick="editNote(${note.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteNote(${note.id})">Delete</button>
                </div>
            `;
            notesContainer.appendChild(card);
        });
    }

    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    renderNotes();
});
