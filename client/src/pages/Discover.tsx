import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import StoryCard from "../components/StoryCard";
import { getStories, type Story } from "../services/storyService";

const stories = [
  {
    title: "The Last Light",
    author: "A. Morgan",
    genre: "Mystery",
    image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700",
  },
  {
    title: "Where We Disappear",
    author: "Elena Rose",
    genre: "Drama",
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=700",
  },
  {
    title: "A Thousand Winters",
    author: "Noah Blake",
    genre: "Fantasy",
    image: "https://images.unsplash.com/photo-1511497584788-876760111969?w=700",
  },
  {
    title: "The Other Side",
    author: "M. Carter",
    genre: "Thriller",
    image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=700",
  },
];

export default function Discover() {
  const [library, setLibrary] = useState<Story[]>([]);
  const [libraryError, setLibraryError] = useState("");

  useEffect(() => {
    getStories()
      .then(setLibrary)
      .catch((err: unknown) =>
        setLibraryError(
          err instanceof Error ? err.message : "Could not load the library.",
        ),
      );
  }, []);

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />

      <section className="px-8 md:px-16 py-16">
        <p className="text-xs uppercase tracking-[0.3em] text-[#b68a62]">
          Stories without boundaries
        </p>

        <h1 className="font-serif text-5xl md:text-7xl max-w-3xl mt-5 leading-tight">
          Every choice creates
          <span className="italic text-[#b68a62]"> another story.</span>
        </h1>

        <p className="text-white/50 mt-6 max-w-lg leading-7">
          Step into stories where you decide what happens next. Discover new
          worlds, make difficult choices and find endings that are uniquely
          yours.
        </p>

        <a
          href="#library"
          className="inline-block mt-8 bg-[#b68a62] text-black px-7 py-3
          text-sm font-semibold hover:bg-[#d0a77e] transition"
        >
          Explore stories
        </a>
      </section>

      <section className="px-8 md:px-16 pb-20">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">
              Handpicked for you
            </p>
            <h2 className="font-serif text-4xl mt-2">Featured stories</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stories.map((story) => (
            <StoryCard key={story.title} {...story} />
          ))}
        </div>
      </section>

      <section id="library" className="px-8 md:px-16 pb-20">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">
              From the studio
            </p>
            <h2 className="font-serif text-4xl mt-2">Story library</h2>
          </div>
          <Link
            to="/studio/stories"
            className="text-sm text-[#d0a77e] hover:text-white"
          >
            Manage your stories
          </Link>
        </div>

        {libraryError && <p className="text-red-400">{libraryError}</p>}
        {!libraryError && library.length === 0 && (
          <p className="text-white/50">
            No stories in the library yet.{" "}
            <Link to="/studio/new" className="text-[#d0a77e]">
              Create the first one.
            </Link>
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {library.map((story) => (
            <article
              key={story._id}
              className="border border-white/10 bg-[#1c1b20] p-6 rounded-lg"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-[#b68a62]">
                {story.genre} · {story.status}
              </p>
              <h3 className="font-serif text-2xl mt-3">{story.title}</h3>
              <p className="text-sm text-white/50 mt-3 line-clamp-3">
                {story.description}
              </p>
              <Link
                to={`/stories/${story._id}`}
                className="inline-block mt-6 text-sm text-[#d0a77e] hover:text-white"
              >
                Open story →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
