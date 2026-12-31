const API_URL = "http://localhost:5000/api/scenes";

export interface Choice {
  text: string;
  nextSceneId: string | null;
}

export interface Scene {
  _id: string;
  storyId: string;
  title: string;
  content: string;
  choices: Choice[];
  isEnding: boolean;
  createdAt: string;
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { message?: string }
      | null;
    throw new Error(body?.message || "Scene request failed");
  }
  return response.json() as Promise<T>;
}

export async function createScene(data: {
  storyId: string;
  title: string;
  content: string;
  isEnding?: boolean;
}): Promise<{ message: string; scene: Scene }> {
  const response = await fetch(API_URL, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return readResponse(response);
}

export async function getScenes(storyId: string): Promise<Scene[]> {
  return readResponse(
    await fetch(`${API_URL}/story/${storyId}`, { credentials: "include" }),
  );
}

export async function getScene(sceneId: string): Promise<Scene> {
  return readResponse(
    await fetch(`${API_URL}/${sceneId}`, { credentials: "include" }),
  );
}

export async function updateChoices(
  sceneId: string,
  choices: Choice[],
): Promise<{ message: string; scene: Scene }> {
  const response = await fetch(`${API_URL}/${sceneId}/choices`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ choices }),
  });
  return readResponse(response);
}

export async function updateScene(
  sceneId: string,
  data: {
    title: string;
    content: string;
    isEnding: boolean;
  },
): Promise<{ message: string; scene: Scene }> {
  const response = await fetch(`${API_URL}/${sceneId}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return readResponse(response);
}

export async function deleteScene(sceneId: string): Promise<void> {
  await readResponse(
    await fetch(`${API_URL}/${sceneId}`, {
      method: "DELETE",
      credentials: "include",
    }),
  );
}
