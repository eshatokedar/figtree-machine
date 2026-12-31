import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { getStories, type Story } from "../services/storyService";

export default function MyStories() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getStories()
      .then(setStories)
      .catch(() => setError("Could not load stories"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />

      <section className="max-w-6xl mx-auto px-8 py-16">
        <p className="text-xs tracking-[0.3em] uppercase text-[#b68a62]">
          Writer's studio
        </p>

        <h1 className="font-serif text-5xl mt-4">Your stories.</h1>

        {loading && <p className="mt-10 text-white/50">Loading...</p>}

        {error && <p className="mt-10 text-red-400">{error}</p>}

        {!loading && !error && stories.length === 0 && (
          <p className="mt-10 text-white/50">
            No stories yet. Start writing your first one.
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          {stories.map((story) => (
            <article
              key={story._id}
              className="border border-white/10 bg-[#1c1b20] p-6 rounded-lg"
            >
              <p className="text-xs uppercase tracking-widest text-[#b68a62]">
                {story.genre}
              </p>

              <h2 className="font-serif text-2xl mt-3">{story.title}</h2>

              <p className="text-white/50 text-sm mt-3">{story.description}</p>

              <p className="text-xs text-white/30 mt-5">{story.status}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
