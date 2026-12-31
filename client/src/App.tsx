import { BrowserRouter, Routes, Route } from "react-router-dom";
import Discover from "./pages/Discover";
import CreateStory from "./pages/CreateStory";
import MyStories from "./pages/MyStories";
import Studio from "./pages/Studio";
import StoryReader from "./pages/StoryReader";
import AuthPage from "./pages/AuthPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthProvider";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Discover />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route
            path="/studio/new"
            element={
              <ProtectedRoute>
                <CreateStory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/studio/stories"
            element={
              <ProtectedRoute>
                <MyStories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/studio"
            element={
              <ProtectedRoute>
                <Studio />
              </ProtectedRoute>
            }
          />
          <Route path="/stories/:storyId" element={<StoryReader />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
