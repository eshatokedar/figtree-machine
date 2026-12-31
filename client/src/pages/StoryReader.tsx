import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/useAuth";
import {
  getSceneAfterChoice,
  getNextScene,
  getStartingScene,
  SceneRequestError,
  type Scene,
} from "../services/sceneService";
import { getStory, type Story } from "../services/storyService";

export default function StoryReader() {
  const { storyId } = useParams<{ storyId: string }>();
  const { user } = useAuth();
  const [story, setStory] = useState<Story | null>(null);
  const [path, setPath] = useState<Scene[]>([]);
  const [currentPathIndex, setCurrentPathIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [followingChoice, setFollowingChoice] = useState(false);
  const [error, setError] = useState("");
  const [choiceError, setChoiceError] = useState("");

  useEffect(() => {
    if (!storyId) return;
    const requestedStoryId = storyId;

    async function loadStory() {
      try {
        const [storyData, startingScene] = await Promise.all([
          getStory(requestedStoryId),
          getStartingScene(requestedStoryId),
        ]);
        setStory(storyData);
        setPath(startingScene ? [startingScene] : []);
        setCurrentPathIndex(0);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load story.");
      } finally {
        setLoading(false);
      }
    }

    loadStory();
  }, [storyId]);

  const currentScene = path[currentPathIndex];
  const isOwner = Boolean(user && story?.creator === user._id);

  async function followChoice(sceneId: string) {
    if (!currentScene) return;
    setFollowingChoice(true);
    setChoiceError("");
    try {
      const nextScene = await getSceneAfterChoice(
        sceneId,
        currentScene._id,
      );
      appendToPath(nextScene);
    } catch (err) {
      setChoiceError(
        err instanceof SceneRequestError && err.status === 404
          ? "That scene isn't published yet or this path is unavailable."
          : err instanceof Error
            ? err.message
            : "Could not follow that choice.",
      );
    } finally {
      setFollowingChoice(false);
    }
  }

  async function continueToNextScene() {
    if (!currentScene) return;
    setFollowingChoice(true);
    setChoiceError("");
    try {
      const nextScene = await getNextScene(currentScene._id);
      if (nextScene) {
        appendToPath(nextScene);
      } else {
        setChoiceError(
          isOwner
            ? "There are no later scenes yet."
            : "You've reached the end of the published scenes.",
        );
      }
    } catch (err) {
      setChoiceError(
        err instanceof Error ? err.message : "Could not load the next scene.",
      );
    } finally {
      setFollowingChoice(false);
    }
  }

  function appendToPath(scene: Scene) {
    const nextIndex = currentPathIndex + 1;
    setPath((currentPath) => [
      ...currentPath.slice(0, nextIndex),
      scene,
    ]);
    setCurrentPathIndex(nextIndex);
  }

  return (
    <main className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />
      <section className="max-w-7xl mx-auto px-6 py-10 md:py-14">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <Link to="/" className="text-sm text-white/50 hover:text-white">
            ← Discover
          </Link>
          {isOwner && story && (
            <Link
              to={`/studio?story=${story._id}`}
              className="text-sm text-[#d0a77e] hover:text-white"
            >
              Edit in Studio
            </Link>
          )}
        </div>

        {!storyId && <p className="mt-10 text-red-400">Story not found.</p>}
        {loading && storyId && (
          <p className="mt-10 text-white/50">Loading story...</p>
        )}
        {error && (
          <p role="alert" className="mt-10 text-red-400">
            {error}
          </p>
        )}

        {!loading && !error && story && (
          <>
            <header className="max-w-3xl mt-10 mb-10">
              <p className="text-xs uppercase tracking-[0.3em] text-[#b68a62]">
                {story.genre}
                {isOwner && ` · ${story.status}`}
              </p>
              <h1 className="font-serif text-4xl md:text-5xl mt-3">
                {story.title}
              </h1>
              <p className="text-white/50 mt-4 leading-7">
                {story.description}
              </p>
            </header>

            {!currentScene ? (
              <div className="max-w-3xl border border-white/10 rounded-xl p-6">
                <p className="text-white/60">
                  {isOwner
                    ? "This story has no scenes yet."
                    : "No scenes have been published yet."}
                </p>
                {isOwner && story && (
                  <Link
                    to={`/studio?story=${story._id}`}
                    className="inline-block mt-5 text-[#d0a77e]"
                  >
                    Create the first scene
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid lg:grid-cols-[250px_minmax(0,1fr)] gap-8 items-start">
                <aside className="lg:sticky lg:top-6 border border-white/10 bg-[#17171b] rounded-xl p-4">
                  <div className="flex items-center justify-between px-2 mb-3">
                    <h2 className="font-serif text-xl">Your path</h2>
                    <span className="text-xs text-white/40">
                      Step {currentPathIndex + 1}
                    </span>
                  </div>
                  <nav aria-label="Visited scenes" className="space-y-1">
                    {path.slice(0, currentPathIndex + 1).map((scene, index) => (
                      <button
                        key={`${scene._id}-${index}`}
                        type="button"
                        aria-current={
                          index === currentPathIndex ? "page" : undefined
                        }
                        onClick={() => {
                          setCurrentPathIndex(index);
                          setChoiceError("");
                        }}
                        className={`w-full text-left rounded-lg px-3 py-3 transition ${
                          index === currentPathIndex
                            ? "bg-[#b68a62]/15 text-[#e4c18c]"
                            : "text-white/60 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="block text-[11px] uppercase tracking-widest opacity-60">
                          Step {String(index + 1).padStart(2, "0")}
                          {isOwner && scene.status === "draft" && " · Draft"}
                        </span>
                        <span className="block mt-1">{scene.title}</span>
                      </button>
                    ))}
                  </nav>
                </aside>

                <article className="min-w-0 border border-white/10 bg-[#1c1b20] rounded-xl p-6 md:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#b68a62]">
                      Step {currentPathIndex + 1} · {story.genre}
                    </p>
                    <div className="flex items-center gap-3">
                      {isOwner && currentScene.status === "draft" && (
                        <span className="text-xs uppercase tracking-wider text-amber-300 border border-amber-300/30 rounded-full px-3 py-1">
                          Draft preview
                        </span>
                      )}
                      {currentScene.isEnding && (
                        <span className="text-xs uppercase tracking-wider text-[#d0a77e] border border-[#d0a77e]/30 rounded-full px-3 py-1">
                          Ending
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="font-serif text-3xl md:text-4xl mt-5">
                    {currentScene.title}
                  </h2>
                  <div className="mt-8 whitespace-pre-wrap leading-8 text-white/80">
                    {currentScene.content}
                  </div>

                  {(currentScene.choices || []).length > 0 ? (
                    <div className="mt-10 border-t border-white/10 pt-6">
                      <h3 className="font-serif text-xl mb-4">
                        What will you do?
                      </h3>
                      <div className="space-y-3">
                        {currentScene.choices.map((choice, index) => (
                          <button
                            key={`${choice.text}-${index}`}
                            type="button"
                            disabled={followingChoice || !choice.nextSceneId}
                            onClick={() => {
                              if (choice.nextSceneId) {
                                void followChoice(choice.nextSceneId);
                              }
                            }}
                            className="block w-full text-left border border-[#b68a62]/40 rounded-lg px-5 py-4 hover:bg-[#b68a62]/10 disabled:opacity-50"
                          >
                            {choice.text}
                            {!choice.nextSceneId && (
                              <span className="block text-xs text-white/40 mt-1">
                                This choice has no destination yet.
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      {choiceError && (
                        <p role="alert" className="text-sm text-amber-300 mt-4">
                          {choiceError}
                        </p>
                      )}
                    </div>
                  ) : currentScene.isEnding ? (
                    <p className="mt-10 border-t border-white/10 pt-6 text-[#d0a77e]">
                      The End
                    </p>
                  ) : (
                    <div className="mt-10 border-t border-white/10 pt-6">
                      <p className="text-white/50 mb-4">
                        Continue to the next scene.
                      </p>
                      <button
                        type="button"
                        disabled={followingChoice}
                        onClick={() => void continueToNextScene()}
                        className="bg-[#b68a62] text-black px-5 py-3 rounded hover:bg-[#d0a77e] disabled:opacity-50"
                      >
                        {followingChoice ? "Loading..." : "Next scene →"}
                      </button>
                      {choiceError && (
                        <p role="alert" className="text-sm text-amber-300 mt-4">
                          {choiceError}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4 mt-10 border-t border-white/10 pt-6">
                    <button
                      type="button"
                      disabled={currentPathIndex <= 0}
                      onClick={() => {
                        setCurrentPathIndex((index) => index - 1);
                        setChoiceError("");
                      }}
                      className="text-sm text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      ← Previous scene
                    </button>
                    <span className="text-xs text-white/40">
                      {currentScene.choices.length > 0
                        ? "Continue by choosing a path"
                        : currentScene.isEnding
                          ? "End of this path"
                          : "Continue in sequence"}
                    </span>
                  </div>
                </article>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
