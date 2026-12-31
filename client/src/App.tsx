import { BrowserRouter, Routes, Route } from "react-router-dom";
import Discover from "./pages/Discover";
import CreateStory from "./pages/CreateStory";
import MyStories from "./pages/MyStories";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Discover />} />
        <Route path="/studio/new" element={<CreateStory />} />
        <Route path="/studio/stories" element={<MyStories />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
