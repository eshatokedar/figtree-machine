import { BrowserRouter, Routes, Route } from "react-router-dom";
import Discover from "./pages/Discover";
import CreateStory from "./pages/CreateStory";
import MyStories from "./pages/MyStories";
import Studio from "./pages/Studio";
import StoryReader from "./pages/StoryReader";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Discover />} />
        <Route path="/studio/new" element={<CreateStory />} />
        <Route path="/studio/stories" element={<MyStories />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/stories/:storyId" element={<StoryReader />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
