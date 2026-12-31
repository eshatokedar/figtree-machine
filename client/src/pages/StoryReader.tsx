import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getScenes, type Scene } from "../services/sceneService";
import { getStory, type Story } from "../services/storyService";

export default function StoryReader() {
  const { storyId } = useParams<{ storyId: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [currentSceneId, setCurrentSceneId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!storyId) return;
    const requestedStoryId = storyId;

    async function loadStory() {
      try {
        const [storyData, sceneData] = await Promise.all([
          getStory(requestedStoryId),
          getScenes(requestedStoryId),
        ]);
        setStory(storyData);
        setScenes(sceneData);
        const startScene = sceneData.find(
          (scene) => scene._id === storyData.startingSceneId,
        );
        setCurrentSceneId(startScene?._id || sceneData[0]?._id || null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load story.");
      } finally {
        setLoading(false);
      }
    }

    loadStory();
  }, [storyId]);

  const currentScene = scenes.find((scene) => scene._id === currentSceneId);

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />
      <section className="max-w-3xl mx-auto px-6 py-12">
        <Link
          to="/"
          className="text-sm text-white/50 hover:text-white"
        >
          ← Back to Discover
        </Link>

        {!storyId && (
          <p className="mt-10 text-red-400">Story not found.</p>
        )}
        {loading && storyId && (
          <p className="mt-10 text-white/50">Loading story...</p>
        )}
        {error && <p className="mt-10 text-red-400">{error}</p>}

        {!loading && !error && story && (
          <>
            <header className="mt-12 mb-10">
              <p className="text-xs uppercase tracking-[0.3em] text-[#b68a62]">
                {story.genre} · {story.status}
              </p>
              <h1 className="font-serif text-5xl mt-4">{story.title}</h1>
              <p className="text-white/50 mt-4 leading-7">
                {story.description}
              </p>
            </header>

            {scenes.length === 0 ? (
              <div className="border border-white/10 rounded-lg p-6">
                <p className="text-white/60">
                  This story does not have any scenes yet.
                </p>
                <Link
                  to={`/studio?story=${story._id}`}
                  className="inline-block mt-5 text-[#d0a77e]"
                >
                  Add scenes in Studio
                </Link>
              </div>
            ) : (
              <>
                <label className="block text-sm text-white/50 mb-3">
                  Jump to a scene
                  <select
                    value={currentSceneId || ""}
                    onChange={(event) => setCurrentSceneId(event.target.value)}
                    className="mt-2 w-full bg-[#1c1b20] border border-white/10 rounded-lg p-3 text-white"
                  >
                    {scenes.map((scene, index) => (
                      <option key={scene._id} value={scene._id}>
                        {index + 1}. {scene.title}
                      </option>
                    ))}
                  </select>
                </label>

                {currentScene && (
                  <article className="mt-8 border border-white/10 bg-[#1c1b20] rounded-xl p-6 md:p-10">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#b68a62]">
                      {currentScene.isEnding ? "Ending" : "Scene"}
                    </p>
                    <h2 className="font-serif text-3xl mt-3">
                      {currentScene.title}
                    </h2>
                    <div className="mt-8 whitespace-pre-wrap leading-8 text-white/80">
                      {currentScene.content}
                    </div>

                    {currentScene.choices.length > 0 ? (
                      <div className="mt-10 border-t border-white/10 pt-6">
                        <h3 className="font-serif text-xl mb-4">
                          What will you do?
                        </h3>
                        <div className="space-y-3">
                          {currentScene.choices.map((choice, index) => {
                            const destination = scenes.find(
                              (scene) => scene._id === choice.nextSceneId,
                            );
                            return (
                              <button
                                key={`${choice.text}-${index}`}
                                type="button"
                                disabled={!destination}
                                onClick={() =>
                                  destination &&
                                  setCurrentSceneId(destination._id)
                                }
                                className="block w-full text-left border border-[#b68a62]/40 rounded-lg px-5 py-4 hover:bg-[#b68a62]/10 disabled:opacity-50"
                              >
                                {choice.text}
                                {!destination && (
                                  <span className="block text-xs text-white/40 mt-1">
                                    This choice has no destination yet.
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : currentScene.isEnding ? (
                      <p className="mt-10 border-t border-white/10 pt-6 text-[#d0a77e]">
                        The End
                      </p>
                    ) : (
                      <p className="mt-10 border-t border-white/10 pt-6 text-white/40">
                        No choices have been added to this scene yet.
                      </p>
                    )}
                  </article>
                )}
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
