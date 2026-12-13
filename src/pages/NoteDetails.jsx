import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  FiArrowLeft,
  FiEdit2,
  FiTrash2,
  FiFileText,
  FiCalendar,
  FiX,
} from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { getGuestNote, deleteGuestNote } from "../lib/noteStore";
import { useAuth } from "../context/AuthContext";

export default function NoteDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const found = user
          ? (await apiRequest(`/notes/${id}`)).note
          : getGuestNote(id);
        if (!found) throw new Error("Note not found.");
        setNote(found);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [id, user]);

  const remove = async () => {
    setDeleting(true);
    try {
      if (user) await apiRequest(`/notes/${id}`, { method: "DELETE" });
      else deleteGuestNote(id);
      navigate(user ? "/recycle-bin" : "/notes", { state: { toast: user ? "Note moved to your Recycle Bin. It will be kept for 10 days." : "Note deleted successfully." } });
    } catch (err) {
      setError(err.message);
      setShowDeleteDialog(false);
    } finally {
      setDeleting(false);
    }
  };

  if (!note)
    return (
      <main className="min-h-screen bg-gray-50 p-12 text-center">
        <p className="text-gray-500">{error || "Loading note..."}</p>
        <Link to="/notes" className="mt-4 inline-block text-purple-700">
          Back to notes
        </Link>
      </main>
    );

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 md:px-10">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/notes"
          className="mb-8 inline-flex items-center gap-2 text-gray-500 hover:text-purple-700"
        >
          <FiArrowLeft /> Back to Notes
        </Link>
        <article className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-xl bg-purple-100 text-2xl text-purple-600">
                <FiFileText />
              </div>
              <div>
                <p className="text-sm font-medium text-purple-600">
                  {user ? "My Note" : "Guest Note"}
                </p>
                <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                  {note.title}
                </h1>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                to={`/notes/${id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg bg-purple-100 px-4 py-2 text-purple-700"
              >
                <FiEdit2 /> Edit
              </Link>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-red-100 px-4 py-2 text-red-600"
              >
                <FiTrash2 /> Delete
              </button>
            </div>
          </div>
          {error && <p className="mt-5 text-sm text-red-600">{error}</p>}
          <div className="mb-8 mt-7 flex items-center gap-2 border-b border-gray-100 pb-6 text-sm text-gray-400">
            <FiCalendar />
            {new Date(note.updatedAt || note.createdAt).toLocaleString()}
          </div>
          <p className="mb-5 inline-flex rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">{note.category || "Other"}</p>
          <h2 className="mb-4 text-lg font-semibold text-gray-800">
            Note Content
          </h2>
          <p className="whitespace-pre-wrap break-words leading-8 text-gray-600">
            {note.content}
          </p>
          {note.images?.length > 0 && (
            <div className="mt-8 border-t border-gray-100 pt-7">
              <h2 className="mb-4 font-semibold text-gray-800">
                Attached Images ({note.images.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {note.images.map((img) => (
                  <button
                    key={img.publicId || img.url}
                    onClick={() => setSelectedImage(img.url)}
                  >
                    <img
                      src={img.url}
                      alt="Note attachment"
                      className="h-48 w-full rounded-xl object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-5xl"
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-10 right-0 text-white"
            >
              <FiX size={22} />
            </button>
            <img
              src={selectedImage}
              alt="Enlarged attachment"
              className="max-h-[85vh] max-w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
      {showDeleteDialog && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => !deleting && setShowDeleteDialog(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-note-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
              <FiTrash2 size={24} />
            </div>
            <h2
              id="delete-note-title"
              className="mt-4 text-center text-xl font-bold text-gray-900"
            >
              Delete this note?
            </h2>
            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-700">{note.title}</span>?
              {user ? "You can restore this note from your Recycle Bin within 10 days." : "This will remove the note from this browser."}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteDialog(false)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                No, keep it
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={remove}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
