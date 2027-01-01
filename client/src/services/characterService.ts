const API_URL = "http://localhost:5000/api/characters";

export type CharacterExpression =
  | "neutral"
  | "happy"
  | "sad"
  | "angry"
  | "surprised";

export type CharacterPosition = "left" | "center" | "right";

export interface CharacterExpressions {
  neutral: string;
  happy: string;
  sad: string;
  angry: string;
  surprised: string;
}

export interface Character {
  _id: string;
  storyId: string;
  name: string;
  description: string;
  portrait: string;
  sprite: string;
  expressions: CharacterExpressions;
  createdAt: string;
}

export interface CharacterAppearance {
  characterId: string | Character;
  expression: CharacterExpression;
  position: CharacterPosition;
}

export interface CharacterAppearanceInput {
  characterId: string;
  expression: CharacterExpression;
  position: CharacterPosition;
}

export interface CharacterData {
  name: string;
  description: string;
  portrait: string;
  sprite: string;
  expressions: CharacterExpressions;
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { message?: string }
      | null;
    throw new Error(body?.message || "Character request failed");
  }
  return response.json() as Promise<T>;
}

export async function getCharacters(storyId: string): Promise<Character[]> {
  return readResponse(
    await fetch(`${API_URL}/story/${storyId}`, { credentials: "include" }),
  );
}

export async function createCharacter(
  storyId: string,
  data: CharacterData,
): Promise<{ message: string; character: Character }> {
  return readResponse(
    await fetch(API_URL, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, storyId }),
    }),
  );
}

export async function updateCharacter(
  characterId: string,
  data: CharacterData,
): Promise<{ message: string; character: Character }> {
  return readResponse(
    await fetch(`${API_URL}/${characterId}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
}

export async function deleteCharacter(characterId: string): Promise<void> {
  await readResponse(
    await fetch(`${API_URL}/${characterId}`, {
      method: "DELETE",
      credentials: "include",
    }),
  );
}
