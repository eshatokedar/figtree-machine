import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { ArrowLeft, BookOpen } from "lucide-react";
import { createStory } from "../services/storyService";

export default function CreateStory() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("Mystery");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await createStory({
        title,
        description,
        genre,
      });

      console.log("Created story:", result.story);

      navigate("/studio/stories");
    } catch (err) {
      console.error("Error creating story:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Couldn't save your story. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />

      <div className="max-w-3xl mx-auto px-6 py-16">
        <Link
          to="/"
          className="flex items-center gap-2 text-white/40 hover:text-white text-sm"
        >
          <ArrowLeft size={16} />
          Back to Discover
        </Link>

        <div className="mt-12 mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-[#b68a62]">
            Writer's studio
          </p>

          <h1 className="font-serif text-5xl mt-4">Begin a new story.</h1>

          <p className="text-white/40 mt-4">
            Every great story starts somewhere.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm text-white/60 mb-3">
              Story title
            </label>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your story a name..."
              required
              className="w-full bg-[#1c1b20] border border-white/10
              rounded-md px-5 py-4 outline-none focus:border-[#b68a62]
              placeholder:text-white/20"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-3">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this story about?"
              rows={5}
              required
              className="w-full bg-[#1c1b20] border border-white/10
              rounded-md px-5 py-4 outline-none focus:border-[#b68a62]
              placeholder:text-white/20 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-3">Genre</label>

            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-[#1c1b20] border border-white/10
              rounded-md px-5 py-4 outline-none focus:border-[#b68a62]"
            >
              <option>Mystery</option>
              <option>Thriller</option>
              <option>Fantasy</option>
              <option>Romance</option>
              <option>Science Fiction</option>
              <option>Drama</option>
              <option>Horror</option>
            </select>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-3 bg-[#b68a62]
            text-black px-7 py-4 text-sm font-semibold
            hover:bg-[#d0a77e] transition disabled:opacity-50"
          >
            <BookOpen size={17} />
            {loading ? "Saving..." : "Save story"}
          </button>
        </form>
      </div>
    </main>
  );
}
