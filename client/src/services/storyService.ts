const API_URL = "http://localhost:5000/api/stories";

export interface Story {
  _id: string;
  title: string;
  description: string;
  genre: string;
  status: "draft" | "published";
  createdAt: string;
}

export async function createStory(data: {
  title: string;
  description: string;
  genre: string;
}) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create story");
  }

  return response.json();
}

export async function getStories(): Promise<Story[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch stories");
  }

  return response.json();
}
