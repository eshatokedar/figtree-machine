import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, List, X } from "lucide-react";
import { useAuth } from "../context/useAuth";
import type {
  CharacterAppearance,
} from "../services/characterService";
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
  const [isPathOpen, setIsPathOpen] = useState(false);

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
  const characterSprite = (appearance: CharacterAppearance) => {
    if (typeof appearance.characterId === "string") return null;
    const character = appearance.characterId;
    return (
      character.expressions[appearance.expression] ||
      character.sprite ||
      character.expressions.neutral
    );
  };

  async function followChoice(sceneId: string) {
    if (!currentScene) return;
    setFollowingChoice(true);
    setChoiceError("");
    try {
      const nextScene = await getSceneAfterChoice(sceneId, currentScene._id);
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
    setPath((currentPath) => [...currentPath.slice(0, nextIndex), scene]);
    setCurrentPathIndex(nextIndex);
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#101012] text-[#e8e3dc]">
      {currentScene?.backgroundImage && (
        <img
          key={currentScene._id}
          src={currentScene.backgroundImage}
          alt=""
          aria-hidden="true"
          className="fixed inset-0 z-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
      <div className="fixed inset-0 z-[1] bg-gradient-to-b from-black/40 via-black/20 to-black/80" />

      <header className="relative z-10 flex items-start justify-between gap-4 px-4 py-5 md:px-8">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2 text-sm text-white/80 hover:text-white"
        >
          <ArrowLeft size={18} />
          <span className="hidden sm:inline">Exit story</span>
        </Link>

        <div className="min-w-0 text-center">
          {story ? (
            <>
              <h1 className="truncate font-serif text-xl md:text-2xl">
                {story.title}
              </h1>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/60">
                {story.genre}
                {isOwner && ` · ${story.status}`}
              </p>
            </>
          ) : (
            <h1 className="font-serif text-xl">Story Machine</h1>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isOwner && story && (
            <Link
              to={`/studio?story=${story._id}`}
              className="hidden rounded-lg border border-white/20 px-3 py-2 text-sm text-white/80 hover:bg-white/10 sm:block"
            >
              Edit
            </Link>
          )}
          {path.length > 0 && (
            <button
              type="button"
              onClick={() => setIsPathOpen(true)}
              aria-label="Open visited scenes"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/25 px-3 py-2 text-sm text-white/80 hover:bg-white/10"
            >
              <List size={18} />
              <span className="hidden sm:inline">Path</span>
            </button>
          )}
        </div>
      </header>

      {!storyId && (
        <p className="relative z-10 p-8 text-center text-red-300">
          Story not found.
        </p>
      )}
      {loading && storyId && (
        <p className="relative z-10 p-8 text-center text-white/70">
          Loading story...
        </p>
      )}
      {error && (
        <p role="alert" className="relative z-10 p-8 text-center text-red-300">
          {error}
        </p>
      )}

      {!loading && !error && story && (
        <main className="relative z-10 flex min-h-[calc(100vh-80px)] items-end justify-center p-4 pt-8 md:p-10">
          {currentScene.characters?.length > 0 && (
            <div
              aria-label="Scene characters"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[65vh] overflow-hidden"
            >
              {currentScene.characters.map((appearance, index) => {
                if (typeof appearance.characterId === "string") return null;
                const character = appearance.characterId;
                const sprite = characterSprite(appearance);
                if (!sprite) return null;
                const positionClass = {
                  left: "left-[5%]",
                  center: "left-1/2 -translate-x-1/2",
                  right: "right-[5%]",
                }[appearance.position];
                return (
                  <img
                    key={`${character._id}-${index}`}
                    src={sprite}
                    alt={character.name}
                    className={`absolute bottom-0 h-[60vh] max-h-[680px] max-w-[42vw] object-contain object-bottom drop-shadow-2xl ${positionClass}`}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                );
              })}
            </div>
          )}
          {!currentScene ? (
            <section className="mb-8 w-full max-w-3xl rounded-xl border border-white/15 bg-black/65 p-6 shadow-2xl backdrop-blur-md md:p-10">
              <p className="text-white/80">
                {isOwner
                  ? "This story has no scenes yet."
                  : "No scenes have been published yet."}
              </p>
              {isOwner && (
                <Link
                  to={`/studio?story=${story._id}`}
                  className="mt-5 inline-block text-[#e2bd82] hover:text-white"
                >
                  Create the first scene
                </Link>
              )}
            </section>
          ) : (
            <section className="relative z-10 mb-2 max-h-[calc(100vh-8rem)] w-full max-w-5xl overflow-y-auto rounded-xl border border-white/15 bg-black/65 p-5 shadow-2xl backdrop-blur-md md:mb-4 md:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-[0.25em] text-[#e2bd82]">
                  Step {currentPathIndex + 1}
                </p>
                <div className="flex items-center gap-3">
                  {isOwner && currentScene.status === "draft" && (
                    <span className="rounded-full border border-amber-300/30 px-3 py-1 text-xs uppercase tracking-wider text-amber-200">
                      Draft preview
                    </span>
                  )}
                  {currentScene.isEnding && (
                    <span className="rounded-full border border-[#d0a77e]/40 px-3 py-1 text-xs uppercase tracking-wider text-[#e2bd82]">
                      Ending
                    </span>
                  )}
                </div>
              </div>

              <h2 className="mt-4 font-serif text-2xl md:text-4xl">
                {currentScene.title}
              </h2>
              <div className="mt-5 whitespace-pre-wrap leading-7 text-white/90 md:mt-7 md:leading-8">
                {currentScene.content}
              </div>

              {(currentScene.choices || []).length > 0 ? (
                <div className="mt-7 border-t border-white/15 pt-5 md:mt-9 md:pt-7">
                  <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-white/55">
                    Choose your next move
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
                        className="group flex w-full items-center gap-4 rounded-lg border border-white/20 bg-white/5 px-4 py-4 text-left transition hover:border-[#d0a77e]/70 hover:bg-[#b68a62]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e2bd82] disabled:cursor-not-allowed disabled:opacity-50 md:px-5"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d0a77e]/50 text-xs text-[#e2bd82] group-hover:bg-[#d0a77e]/20">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>
                          {choice.text}
                          {!choice.nextSceneId && (
                            <span className="mt-1 block text-xs text-white/45">
                              This choice has no destination yet.
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : currentScene.isEnding ? (
                <p className="mt-7 border-t border-white/15 pt-5 font-serif text-lg text-[#e2bd82]">
                  The End
                </p>
              ) : (
                <div className="mt-7 border-t border-white/15 pt-5">
                  <button
                    type="button"
                    disabled={followingChoice}
                    onClick={() => void continueToNextScene()}
                    className="rounded-lg border border-[#d0a77e]/60 bg-[#b68a62]/20 px-5 py-3 text-sm text-white transition hover:bg-[#b68a62]/35 disabled:opacity-50"
                  >
                    {followingChoice ? "Loading..." : "Continue →"}
                  </button>
                </div>
              )}

              {choiceError && (
                <p role="alert" className="mt-4 text-sm text-amber-200">
                  {choiceError}
                </p>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                <button
                  type="button"
                  disabled={currentPathIndex <= 0}
                  onClick={() => {
                    setCurrentPathIndex((index) => index - 1);
                    setChoiceError("");
                  }}
                  className="text-sm text-white/70 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  ← Previous
                </button>
                <span className="text-xs text-white/45">
                  {currentScene.choices.length > 0
                    ? "Choose a path"
                    : currentScene.isEnding
                      ? "End of this path"
                      : "Continue in sequence"}
                </span>
              </div>
            </section>
          )}
        </main>
      )}

      {isPathOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsPathOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Visited scenes"
            onClick={(event) => event.stopPropagation()}
            className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col border-l border-white/15 bg-[#111115]/95 p-5 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-serif text-2xl">Your path</h2>
                <p className="mt-1 text-xs text-white/45">
                  Scenes you have reached
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPathOpen(false)}
                aria-label="Close visited scenes"
                className="rounded p-2 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <nav aria-label="Visited scenes" className="mt-4 space-y-2 overflow-y-auto">
              {path.slice(0, currentPathIndex + 1).map((scene, index) => (
                <button
                  key={`${scene._id}-${index}`}
                  type="button"
                  aria-current={index === currentPathIndex ? "page" : undefined}
                  onClick={() => {
                    setCurrentPathIndex(index);
                    setChoiceError("");
                    setIsPathOpen(false);
                  }}
                  className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                    index === currentPathIndex
                      ? "border-[#d0a77e]/50 bg-[#b68a62]/15 text-[#e2bd82]"
                      : "border-white/10 text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="block text-[11px] uppercase tracking-widest opacity-60">
                    Step {String(index + 1).padStart(2, "0")}
                    {isOwner && scene.status === "draft" && " · Draft"}
                  </span>
                  <span className="mt-1 block">{scene.title}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </div>
  );
}
