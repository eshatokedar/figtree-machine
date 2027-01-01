import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import CharacterManager from "../components/CharacterManager";
import { Plus, BookOpen, ArrowLeft, Trash2 } from "lucide-react";
import { getMyStories, type Story } from "../services/storyService";
import type {
  Character,
  CharacterAppearance,
  CharacterAppearanceInput,
  CharacterExpression,
  CharacterPosition,
} from "../services/characterService";
import {
  createScene,
  deleteScene,
  getScenes,
  updateChoices,
  updateScene,
  type Scene,
  type Choice,
  type SceneStatus,
} from "../services/sceneService";

function getCharacterId(appearance: CharacterAppearance): string {
  return typeof appearance.characterId === "string"
    ? appearance.characterId
    : appearance.characterId._id;
}

function isCharacterExpression(value: string): value is CharacterExpression {
  return ["neutral", "happy", "sad", "angry", "surprised"].includes(value);
}

function isCharacterPosition(value: string): value is CharacterPosition {
  return ["left", "center", "right"].includes(value);
}

export default function Studio() {
  const [stories, setStories] = useState<Story[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedStory, setSelectedStory] = useState(
    () => new URLSearchParams(window.location.search).get("story") || "",
  );
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");
  const [isEnding, setIsEnding] = useState(false);
  const [status, setStatus] = useState<SceneStatus>("draft");
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [sceneCharacters, setSceneCharacters] = useState<
    CharacterAppearanceInput[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStories() {
      try {
        const data = await getMyStories();
        setStories(data);
      } catch {
        setError("Could not load stories.");
      }
    }

    loadStories();
  }, []);

  useEffect(() => {
    if (!selectedStory) return;

    async function loadScenes() {
      try {
        const data = await getScenes(selectedStory);
        setScenes(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load scenes.");
      }
    }

    loadScenes();
  }, [selectedStory]);

  async function handleCreateScene(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedStory || !title.trim() || !content.trim()) return;

    setLoading(true);
    setError("");

    try {
      if (selectedScene) {
        await updateScene(selectedScene._id, {
          title,
          content,
          backgroundImage,
          characters: sceneCharacters,
          isEnding,
          status,
        });
      } else {
        await createScene({
          storyId: selectedStory,
          title,
          content,
          backgroundImage,
          characters: sceneCharacters,
          isEnding,
          status,
        });
      }

      const updatedScenes = await getScenes(selectedStory);
      setScenes(updatedScenes);

      setSelectedScene(null);
      setTitle("");
      setContent("");
      setBackgroundImage("");
      setSceneCharacters([]);
      setChoices([]);
      setIsEnding(false);
      setStatus("draft");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save scene.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteScene(scene: Scene) {
    if (!window.confirm(`Delete "${scene.title}"?`)) return;

    setError("");
    try {
      await deleteScene(scene._id);
      setScenes(await getScenes(selectedStory));
      if (selectedScene?._id === scene._id) {
        setSelectedScene(null);
        setTitle("");
        setContent("");
        setBackgroundImage("");
        setSceneCharacters([]);
        setChoices([]);
        setIsEnding(false);
        setStatus("draft");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete scene.");
    }
  }

  return (
    <div className="min-h-screen bg-[#101012] text-[#e8e3dc]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-12">
        <Link
          to="/studio/stories"
          className="text-sm text-gray-400 hover:text-white flex items-center gap-2 mb-8"
        >
          <ArrowLeft size={16} />
          Back to stories
        </Link>

        <p className="text-[#c6a56b] text-xs tracking-[0.3em] mb-3">
          THE CREATIVE WORKSPACE
        </p>

        <h1 className="text-4xl font-serif mb-3">Story Studio</h1>

        <p className="text-gray-400 mb-10">
          Build your narrative, one scene at a time.
        </p>

        {error && <p className="text-red-400 mb-5">{error}</p>}

        <div className="mb-10">
          <label className="block text-sm mb-3">Select a story</label>

          <select
            value={selectedStory}
            onChange={(e) => {
              setSelectedStory(e.target.value);
              setScenes([]);
              setCharacters([]);
              setSelectedScene(null);
              setTitle("");
              setContent("");
              setBackgroundImage("");
              setSceneCharacters([]);
              setChoices([]);
              setIsEnding(false);
              setStatus("draft");
            }}
            className="w-full max-w-xl bg-[#1b1b20] border border-white/10 rounded-lg p-3 outline-none"
          >
            <option value="">Choose a story...</option>

            {stories.map((story) => (
              <option key={story._id} value={story._id}>
                {story.title}
              </option>
            ))}
          </select>
        </div>

        {selectedStory && (
          <>
          <CharacterManager
            storyId={selectedStory}
            characters={characters}
            onCharactersChange={setCharacters}
            onCharacterDeleted={(characterId) => {
              setSceneCharacters((current) =>
                current.filter(
                  (appearance) => appearance.characterId !== characterId,
                ),
              );
              void getScenes(selectedStory)
                .then(setScenes)
                .catch((err: unknown) => {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Could not refresh scenes after deleting character.",
                  );
                });
            }}
          />

          <div className="grid md:grid-cols-[1fr_1.5fr] gap-10">
            {/* Scene list */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-serif">Scenes</h2>

                <span className="text-xs text-gray-500">
                  {scenes.length} scenes
                </span>
              </div>

              <div className="space-y-3">
                {scenes.map((scene, index) => (
                  <button
                    key={scene._id}
                    type="button"
                    onClick={() => {
                      setSelectedScene(scene);
                      setTitle(scene.title);
                      setContent(scene.content);
                      setBackgroundImage(scene.backgroundImage || "");
                      setSceneCharacters(
                        (scene.characters || []).map((appearance) => ({
                          characterId: getCharacterId(appearance),
                          expression: appearance.expression,
                          position: appearance.position,
                        })),
                      );
                      setChoices(scene.choices || []);
                      setIsEnding(scene.isEnding);
                      setStatus(scene.status);
                    }}
                    className={`w-full text-left border rounded-lg p-4 ${
                      selectedScene?._id === scene._id
                        ? "border-[#c6a56b] bg-[#252329]"
                        : "border-white/10 bg-[#19191d]"
                    }`}
                  >
                    <p className="text-xs text-[#c6a56b] mb-2">
                      SCENE {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3>{scene.title}</h3>
                    <p className="text-xs text-gray-500 mt-2">
                      {scene.choices?.length || 0} choices
                    </p>
                    <p
                      className={`text-xs uppercase mt-2 ${
                        scene.status === "published"
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }`}
                    >
                      {scene.status}
                    </p>
                    {scene.isEnding && (
                      <p className="text-xs text-[#c6a56b] mt-2">Ending</p>
                    )}
                  </button>
                ))}

                {scenes.length === 0 && (
                  <p className="text-gray-500 text-sm">
                    No scenes yet. Create your first one.
                  </p>
                )}
              </div>
            </section>

            {/* Create scene form */}
            <section className="bg-[#19191d] border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <BookOpen className="text-[#c6a56b]" />

                  <h2 className="text-xl font-serif">
                    {selectedScene ? "Edit scene" : "Create a scene"}
                  </h2>
                </div>

                {selectedScene && (
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleDeleteScene(selectedScene)}
                      className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedScene(null);
                        setTitle("");
                        setContent("");
                        setBackgroundImage("");
                        setSceneCharacters([]);
                        setChoices([]);
                        setIsEnding(false);
                        setStatus("draft");
                      }}
                      className="text-sm text-gray-400 hover:text-white"
                    >
                      + New scene
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handleCreateScene} className="space-y-5">
                <div>
                  <label className="block text-sm mb-2">Scene title</label>

                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="The Beginning..."
                    className="w-full bg-[#101012] border border-white/10 rounded-lg p-3 outline-none focus:border-[#c6a56b]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">Narrative</label>

                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your scene here..."
                    rows={9}
                    className="w-full bg-[#101012] border border-white/10 rounded-lg p-3 outline-none focus:border-[#c6a56b] resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Scene background
                  </label>
                  <input
                    type="url"
                    value={backgroundImage}
                    onChange={(event) =>
                      setBackgroundImage(event.target.value)
                    }
                    placeholder="Paste an image URL..."
                    className="w-full bg-[#101012] border border-white/10 rounded-lg p-3 outline-none focus:border-[#c6a56b]"
                  />
                  {backgroundImage && (
                    <div className="mt-4">
                      <p className="text-xs text-gray-500 mb-2">
                        BACKGROUND PREVIEW
                      </p>
                      <img
                        key={backgroundImage}
                        src={backgroundImage}
                        alt="Scene background preview"
                        className="w-full h-48 object-cover rounded-lg border border-white/10"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-5">
                  <h3 className="mb-3 font-serif text-lg">Scene characters</h3>
                  {characters.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      Add characters to this story before placing them in a scene.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {characters.map((character) => {
                        const appearance = sceneCharacters.find(
                          (item) => item.characterId === character._id,
                        );
                        return (
                          <div
                            key={character._id}
                            className="rounded-lg border border-white/10 bg-[#101012] p-3"
                          >
                            <label className="flex items-center gap-3 text-sm">
                              <input
                                type="checkbox"
                                checked={Boolean(appearance)}
                                onChange={(event) => {
                                  setSceneCharacters((current) =>
                                    event.target.checked
                                      ? [
                                          ...current,
                                          {
                                            characterId: character._id,
                                            expression: "neutral",
                                            position: "center",
                                          },
                                        ]
                                      : current.filter(
                                          (item) =>
                                            item.characterId !== character._id,
                                        ),
                                  );
                                }}
                                className="accent-[#c6a56b]"
                              />
                              {character.name}
                            </label>
                            {appearance && (
                              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                <label className="text-xs text-gray-400">
                                  Expression
                                  <select
                                    value={appearance.expression}
                                    onChange={(event) => {
                                      const expression = event.target.value;
                                      if (isCharacterExpression(expression)) {
                                        setSceneCharacters((current) =>
                                          current.map((item) =>
                                            item.characterId === character._id
                                              ? { ...item, expression }
                                              : item,
                                          ),
                                        );
                                      }
                                    }}
                                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#19191d] p-2 text-sm text-white"
                                  >
                                    <option value="neutral">Neutral</option>
                                    <option value="happy">Happy</option>
                                    <option value="sad">Sad</option>
                                    <option value="angry">Angry</option>
                                    <option value="surprised">Surprised</option>
                                  </select>
                                </label>
                                <label className="text-xs text-gray-400">
                                  Position
                                  <select
                                    value={appearance.position}
                                    onChange={(event) => {
                                      const position = event.target.value;
                                      if (isCharacterPosition(position)) {
                                        setSceneCharacters((current) =>
                                          current.map((item) =>
                                            item.characterId === character._id
                                              ? { ...item, position }
                                              : item,
                                          ),
                                        );
                                      }
                                    }}
                                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#19191d] p-2 text-sm text-white"
                                  >
                                    <option value="left">Left</option>
                                    <option value="center">Center</option>
                                    <option value="right">Right</option>
                                  </select>
                                </label>
                                {(character.expressions?.[
                                  appearance.expression
                                ] ||
                                  character.sprite) && (
                                  <img
                                    src={
                                      character.expressions?.[
                                        appearance.expression
                                      ] || character.sprite
                                    }
                                    alt={`${character.name} ${appearance.expression} preview`}
                                    className="col-span-full h-32 w-full rounded-lg bg-black/30 object-contain"
                                    onError={(event) => {
                                      event.currentTarget.style.display = "none";
                                    }}
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <label className="flex items-center gap-3 text-sm text-gray-300">
                  <input
                    type="checkbox"
                    checked={isEnding}
                    onChange={(event) => setIsEnding(event.target.checked)}
                    className="accent-[#c6a56b]"
                  />
                  This scene is an ending
                </label>

                <label className="block text-sm text-gray-300">
                  Scene visibility
                  <select
                    value={status}
                    onChange={(event) => {
                      if (
                        event.target.value === "draft" ||
                        event.target.value === "published"
                      ) {
                        setStatus(event.target.value);
                      }
                    }}
                    className="mt-2 w-full bg-[#101012] border border-white/10 rounded-lg p-3"
                  >
                    <option value="draft">Keep as draft</option>
                    <option value="published">Publish scene</option>
                  </select>
                  <span className="block text-xs text-gray-500 mt-2">
                    Draft scenes are visible only to you.
                  </span>
                </label>

                {selectedScene && (
                  <div className="border-t border-white/10 pt-5 space-y-4">
                    <h3 className="font-serif text-lg">Choices &amp; branches</h3>

                    {choices.map((choice, index) => (
                      <div key={index} className="space-y-2">
                        <input
                          value={choice.text}
                          onChange={(e) => {
                            const updated = [...choices];
                            updated[index] = {
                              ...updated[index],
                              text: e.target.value,
                            };
                            setChoices(updated);
                          }}
                          placeholder="Choice text"
                          className="w-full bg-[#101012] border border-white/10 rounded-lg p-3"
                        />

                        <select
                          value={choice.nextSceneId || ""}
                          onChange={(e) => {
                            const updated = [...choices];
                            updated[index] = {
                              ...updated[index],
                              nextSceneId: e.target.value || null,
                            };
                            setChoices(updated);
                          }}
                          className="w-full bg-[#101012] border border-white/10 rounded-lg p-3"
                        >
                          <option value="">Choose destination scene</option>
                          {scenes
                            .filter((scene) => scene._id !== selectedScene._id)
                            .map((scene) => (
                              <option key={scene._id} value={scene._id}>
                                {scene.title}
                              </option>
                            ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setChoices(
                              choices.filter((_, i) => i !== index),
                            );
                          }}
                          className="text-xs text-red-400"
                        >
                          Remove choice
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        setChoices([
                          ...choices,
                          { text: "", nextSceneId: null },
                        ]);
                      }}
                      className="text-sm text-[#c6a56b]"
                    >
                      + Add choice
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          if (
                            choices.some(
                              (choice) =>
                                !choice.text.trim() || !choice.nextSceneId,
                            )
                          ) {
                            setError(
                              "Each choice needs text and a destination scene.",
                            );
                            return;
                          }
                          await updateChoices(selectedScene._id, choices);
                          const updatedScenes = await getScenes(selectedStory);
                          setScenes(updatedScenes);
                          setSelectedScene(
                            updatedScenes.find(
                              (scene) => scene._id === selectedScene._id,
                            ) || null,
                          );
                        } catch (err) {
                          setError(
                            err instanceof Error
                              ? err.message
                              : "Could not save choices.",
                          );
                        }
                      }}
                      className="block text-sm border border-[#c6a56b] text-[#c6a56b] px-4 py-2 rounded-lg"
                    >
                      Save choices
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#c6a56b] text-[#101012] rounded-lg py-3 font-medium flex items-center justify-center gap-2 hover:bg-[#d8b77e] disabled:opacity-50"
                >
                  <Plus size={18} />
                  {loading
                    ? "Saving..."
                    : selectedScene
                      ? "Save Changes"
                      : "Create Scene"}
                </button>
              </form>
            </section>
          </div>
          </>
        )}
      </main>
    </div>
  );
}
