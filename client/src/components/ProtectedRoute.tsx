import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, error, retry } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101012] text-[#e8e3dc] grid place-items-center">
        <p className="text-white/50">Checking your session...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#101012] text-[#e8e3dc] grid place-items-center">
        <div className="text-center">
          <p className="text-red-400">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 text-[#d0a77e] hover:text-white"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
