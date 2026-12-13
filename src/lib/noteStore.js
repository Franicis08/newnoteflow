const GUEST_NOTES_KEY = "noteflow_guest_notes";

function readGuestNotes() {
  try {
    return JSON.parse(localStorage.getItem(GUEST_NOTES_KEY) || "[]");
  } catch {
    return [];
  }
}
function writeGuestNotes(notes) {
  localStorage.setItem(GUEST_NOTES_KEY, JSON.stringify(notes));
}
export function getGuestNotes() {
  return readGuestNotes().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}
export function getGuestNote(id) {
  return readGuestNotes().find((note) => note._id === id) || null;
}
export function createGuestNote({ title, content, category = "Other" }) {
  const now = new Date().toISOString();
  const note = {
    _id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: title.trim(),
    content: content.trim(),
    category,
    images: [],
    createdAt: now,
    updatedAt: now,
    isGuest: true,
  };
  writeGuestNotes([note, ...readGuestNotes()]);
  return note;
}
export function updateGuestNote(id, { title, content, category = "Other" }) {
  const notes = readGuestNotes();
  const index = notes.findIndex((note) => note._id === id);
  if (index < 0) throw new Error("Note not found.");
  notes[index] = { ...notes[index], title: title.trim(), content: content.trim(), category, updatedAt: new Date().toISOString() };
  writeGuestNotes(notes);
  return notes[index];
}
export function deleteGuestNote(id) {
  writeGuestNotes(readGuestNotes().filter((note) => note._id !== id));
}
