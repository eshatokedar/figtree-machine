interface StoryCardProps {
  title: string;
  author: string;
  genre: string;
  image: string;
}

export default function StoryCard({
  title,
  author,
  genre,
  image,
}: StoryCardProps) {
  return (
    <article className="group cursor-pointer">
      <div className="overflow-hidden rounded-lg aspect-[3/4] bg-[#1c1b20]">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover opacity-80
            group-hover:opacity-100 group-hover:scale-105
            transition duration-500"
        />
      </div>

      <p className="text-xs uppercase tracking-[0.2em] text-[#b68a62] mt-4">
        {genre}
      </p>

      <h3 className="font-serif text-2xl mt-1">{title}</h3>

      <p className="text-sm text-white/40 mt-1">By {author}</p>
    </article>
  );
}
