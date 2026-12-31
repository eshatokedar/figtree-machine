import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  deleteStory,
  getMyStories,
  updateStory,
  type Story,
} from "../services/storyService";

type StoryDetails = Pick<Story, "title" | "description" | "genre" | "status">;

export default function MyStories() {
  const [stories, setStories] = useState<Story[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [details, setDetails] = useState<StoryDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyStories()
      .then(setStories)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load stories"),
      )
      .finally(() => setLoading(false));
  }, []);

  function startEditing(story: Story) {
    setEditingId(story._id);
    setDetails({
      title: story.title,
      description: story.description,
      genre: story.genre,
      status: story.status,
    });
    setError("");
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingId || !details) return;

    setSaving(true);
    setError("");
    try {
      const result = await updateStory(editingId, details);
      setStories((current) =>
        current.map((story) =>
          story._id === editingId ? result.story : story,
        ),
      );
      setEditingId(null);
      setDetails(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update story");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishToggle(story: Story) {
    const status = story.status === "published" ? "draft" : "published";
    setSaving(true);
    setError("");
    try {
      const result = await updateStory(story._id, { status });
      setStories((current) =>
        current.map((item) => (item._id === story._id ? result.story : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update story");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(story: Story) {
    if (
      !window.confirm(
        `Delete "${story.title}" and all of its scenes? This cannot be undone.`,
      )
    ) {
      return;
    }

    setError("");
    try {
      await deleteStory(story._id);
      setStories((current) =>
        current.filter((item) => item._id !== story._id),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete story");
    }
  }

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />

      <section className="max-w-6xl mx-auto px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#b68a62]">
              Writer's studio
            </p>
            <h1 className="font-serif text-5xl mt-4">Your stories.</h1>
          </div>
          <Link
            to="/studio/new"
            className="bg-[#b68a62] text-black px-5 py-3 text-sm font-semibold hover:bg-[#d0a77e]"
          >
            Create a story
          </Link>
        </div>

        {loading && <p className="mt-10 text-white/50">Loading...</p>}
        {error && <p className="mt-6 text-red-400">{error}</p>}

        {!loading && stories.length === 0 && (
          <p className="mt-10 text-white/50">
            No stories yet. Start writing your first one.
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-10">
          {stories.map((story) => (
            <article
              key={story._id}
              className="border border-white/10 bg-[#1c1b20] p-6 rounded-lg"
            >
              {editingId === story._id && details ? (
                <form onSubmit={handleSave} className="space-y-4">
                  <label className="block text-sm">
                    Title
                    <input
                      value={details.title}
                      onChange={(event) =>
                        setDetails({ ...details, title: event.target.value })
                      }
                      required
                      className="mt-2 w-full bg-[#101012] border border-white/10 rounded p-3"
                    />
                  </label>
                  <label className="block text-sm">
                    Description
                    <textarea
                      value={details.description}
                      onChange={(event) =>
                        setDetails({
                          ...details,
                          description: event.target.value,
                        })
                      }
                      required
                      rows={3}
                      className="mt-2 w-full bg-[#101012] border border-white/10 rounded p-3"
                    />
                  </label>
                  <label className="block text-sm">
                    Genre
                    <input
                      value={details.genre}
                      onChange={(event) =>
                        setDetails({ ...details, genre: event.target.value })
                      }
                      required
                      className="mt-2 w-full bg-[#101012] border border-white/10 rounded p-3"
                    />
                  </label>
                  <label className="block text-sm">
                    Status
                    <select
                      value={details.status}
                      onChange={(event) => {
                        const status = event.target.value;
                        if (status === "draft" || status === "published") {
                          setDetails({ ...details, status });
                        }
                      }}
                      className="mt-2 w-full bg-[#101012] border border-white/10 rounded p-3"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-[#b68a62] text-black px-4 py-2 rounded disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save details"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setDetails(null);
                      }}
                      className="text-white/60"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="text-xs uppercase tracking-widest text-[#b68a62]">
                    {story.genre}
                  </p>
                  <h2 className="font-serif text-2xl mt-3">{story.title}</h2>
                  <p className="text-white/50 text-sm mt-3">
                    {story.description}
                  </p>
                  <p className="text-xs uppercase text-white/30 mt-5">
                    {story.status}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-5 text-sm">
                    <Link
                      to={`/stories/${story._id}`}
                      className="text-[#d0a77e] hover:text-white"
                    >
                      Read story
                    </Link>
                    <Link
                      to={`/studio?story=${story._id}`}
                      className="text-white/60 hover:text-white"
                    >
                      Open Studio
                    </Link>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handlePublishToggle(story)}
                      className="text-[#d0a77e] hover:text-white disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : story.status === "published"
                          ? "Unpublish"
                          : "Publish story"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(story)}
                      className="text-white/60 hover:text-white"
                    >
                      Edit details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(story)}
                      className="text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
