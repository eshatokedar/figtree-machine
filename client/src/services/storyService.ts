const API_URL = "http://localhost:5000/api/stories";

export interface Story {
  _id: string;
  title: string;
  description: string;
  genre: string;
  status: "draft" | "published";
  coverImage: string;
  startingSceneId: string | null;
  creator?: string;
  createdAt: string;
}

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { message?: string }
      | null;
    throw new Error(body?.message || "Story request failed");
  }
  return response.json() as Promise<T>;
}

export async function createStory(data: {
  title: string;
  description: string;
  genre: string;
}): Promise<{ message: string; story: Story }> {
  const response = await fetch(API_URL, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return readResponse(response);
}

export async function getStories(): Promise<Story[]> {
  return readResponse(await fetch(API_URL, { credentials: "include" }));
}

export async function getMyStories(): Promise<Story[]> {
  return readResponse(
    await fetch(`${API_URL}/mine`, { credentials: "include" }),
  );
}

export async function getStory(storyId: string): Promise<Story> {
  return readResponse(
    await fetch(`${API_URL}/${storyId}`, { credentials: "include" }),
  );
}

export async function updateStory(
  storyId: string,
  data: Partial<Pick<Story, "title" | "description" | "genre" | "status">>,
): Promise<{ message: string; story: Story }> {
  const response = await fetch(`${API_URL}/${storyId}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return readResponse(response);
}

export async function deleteStory(storyId: string): Promise<void> {
  await readResponse(
    await fetch(`${API_URL}/${storyId}`, {
      method: "DELETE",
      credentials: "include",
    }),
  );
}
