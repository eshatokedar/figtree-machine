import Navbar from "../components/Navbar";
import StoryCard from "../components/StoryCard";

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

        <button
          className="mt-8 bg-[#b68a62] text-black px-7 py-3
          text-sm font-semibold hover:bg-[#d0a77e] transition"
        >
          Explore stories
        </button>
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
    </main>
  );
}
