import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createCharacter,
  deleteCharacter,
  getCharacters,
  updateCharacter,
  type Character,
  type CharacterData,
  type CharacterExpressions,
} from "../services/characterService";

const emptyExpressions = (): CharacterExpressions => ({
  neutral: "",
  happy: "",
  sad: "",
  angry: "",
  surprised: "",
});

const emptyCharacter = (): CharacterData => ({
  name: "",
  description: "",
  portrait: "",
  sprite: "",
  expressions: emptyExpressions(),
});

const expressionLabels: Array<keyof CharacterExpressions> = [
  "neutral",
  "happy",
  "sad",
  "angry",
  "surprised",
];

interface CharacterManagerProps {
  storyId: string;
  characters: Character[];
  onCharactersChange: (characters: Character[]) => void;
  onCharacterDeleted: (characterId: string) => void;
}

export default function CharacterManager({
  storyId,
  characters,
  onCharactersChange,
  onCharacterDeleted,
}: CharacterManagerProps) {
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(
    null,
  );
  const [form, setForm] = useState<CharacterData>(emptyCharacter);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCharacters(storyId)
      .then((data) => {
        if (active) onCharactersChange(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load characters.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [storyId, onCharactersChange]);

  function resetForm() {
    setEditingCharacter(null);
    setForm(emptyCharacter());
  }

  async function reloadCharacters() {
    const updated = await getCharacters(storyId);
    onCharactersChange(updated);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name.trim()) return;

    setLoading(true);
    setError("");
    try {
      if (editingCharacter) {
        await updateCharacter(editingCharacter._id, form);
      } else {
        await createCharacter(storyId, form);
      }
      await reloadCharacters();
      resetForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save character.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(character: Character) {
    if (!window.confirm(`Delete ${character.name} from this story?`)) return;

    setError("");
    try {
      await deleteCharacter(character._id);
      await reloadCharacters();
      onCharacterDeleted(character._id);
      if (editingCharacter?._id === character._id) resetForm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete character.",
      );
    }
  }

  function editCharacter(character: Character) {
    setEditingCharacter(character);
    setForm({
      name: character.name,
      description: character.description || "",
      portrait: character.portrait || "",
      sprite: character.sprite || "",
      expressions: {
        ...emptyExpressions(),
        ...character.expressions,
      },
    });
    setError("");
  }

  function setField<K extends keyof CharacterData>(
    field: K,
    value: CharacterData[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="mb-10 rounded-xl border border-white/10 bg-[#19191d] p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif">Characters</h2>
          <p className="mt-1 text-sm text-gray-500">
            Build a reusable cast for this story.
          </p>
        </div>
        <span className="text-xs text-gray-500">
          {characters.length} characters
        </span>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-3">
          {characters.map((character) => (
            <article
              key={character._id}
              className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#101012] p-3"
            >
              {character.portrait || character.sprite ? (
                <img
                  src={character.portrait || character.sprite}
                  alt=""
                  className="h-14 w-14 rounded-md object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="h-14 w-14 rounded-md bg-white/5" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-medium">{character.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                  {character.description || "No description"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => editCharacter(character)}
                aria-label={`Edit ${character.name}`}
                className="rounded p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <Pencil size={16} />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(character)}
                aria-label={`Delete ${character.name}`}
                className="rounded p-2 text-red-400 hover:bg-red-400/10"
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))}
          {characters.length === 0 && (
            <p className="rounded-lg border border-dashed border-white/10 p-5 text-sm text-gray-500">
              No characters yet. Add the first member of your cast.
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg">
              {editingCharacter ? "Edit character" : "Add a character"}
            </h3>
            {editingCharacter && (
              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
            )}
          </div>

          <label className="block text-sm">
            Name
            <input
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              required
              maxLength={120}
              className="mt-2 w-full rounded-lg border border-white/10 bg-[#101012] p-3 outline-none focus:border-[#c6a56b]"
            />
          </label>

          <label className="block text-sm">
            Description / personality
            <textarea
              value={form.description}
              onChange={(event) => setField("description", event.target.value)}
              rows={3}
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[#101012] p-3 outline-none focus:border-[#c6a56b]"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["portrait", "Main portrait"],
                ["sprite", "Default full-body sprite"],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="block text-sm">
                {label} URL
                <input
                  type="url"
                  value={form[field]}
                  onChange={(event) => setField(field, event.target.value)}
                  placeholder="https://..."
                  className="mt-2 w-full rounded-lg border border-white/10 bg-[#101012] p-3 outline-none focus:border-[#c6a56b]"
                />
              </label>
            ))}
          </div>

          <div>
            <h4 className="mb-3 text-sm">Expression artwork URLs</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {expressionLabels.map((expression) => (
                <label key={expression} className="block text-xs capitalize">
                  {expression}
                  <input
                    type="url"
                    value={form.expressions[expression]}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        expressions: {
                          ...current.expressions,
                          [expression]: event.target.value,
                        },
                      }))
                    }
                    placeholder="Optional expression sprite URL"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#101012] p-3 text-sm outline-none focus:border-[#c6a56b]"
                  />
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">
              A scene uses its expression artwork, then falls back to the
              default sprite.
            </p>
          </div>

          {(form.portrait || form.sprite) && (
            <div className="flex gap-4">
              {form.portrait && (
                <div>
                  <p className="mb-2 text-xs uppercase text-gray-500">
                    Portrait preview
                  </p>
                  <img
                    src={form.portrait}
                    alt={`${form.name || "Character"} portrait preview`}
                    className="h-28 w-28 rounded-lg border border-white/10 object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
              {form.sprite && (
                <div>
                  <p className="mb-2 text-xs uppercase text-gray-500">
                    Sprite preview
                  </p>
                  <img
                    src={form.sprite}
                    alt={`${form.name || "Character"} sprite preview`}
                    className="h-28 w-28 rounded-lg border border-white/10 bg-black/30 object-contain"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          )}
          {expressionLabels.some(
            (expression) => form.expressions[expression],
          ) && (
            <div>
              <p className="mb-2 text-xs uppercase text-gray-500">
                Expression preview
              </p>
              <div className="flex flex-wrap gap-3">
                {expressionLabels.map(
                  (expression) =>
                    form.expressions[expression] && (
                      <div key={expression} className="text-center">
                        <img
                          src={form.expressions[expression]}
                          alt={`${form.name || "Character"} ${expression} expression`}
                          className="h-20 w-20 rounded-lg border border-white/10 bg-black/30 object-contain"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                        <span className="mt-1 block text-[10px] capitalize text-gray-500">
                          {expression}
                        </span>
                      </div>
                    ),
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#c6a56b] px-4 py-3 text-sm font-medium text-[#101012] hover:bg-[#d8b77e] disabled:opacity-50"
          >
            <Plus size={16} />
            {loading
              ? "Saving..."
              : editingCharacter
                ? "Save character"
                : "Add character"}
          </button>
        </form>
      </div>
    </section>
  );
}
