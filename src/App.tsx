import { Routes, Route, Navigate } from "react-router-dom";
import { useInitData } from "./hooks/useInitData";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import SkillsPage from "./pages/SkillsPage";
import AddRecordPage from "./pages/AddRecordPage";
import HistoryPage from "./pages/HistoryPage";
import SkillDetailPage from "./pages/SkillDetailPage";

export default function App() {
  const ready = useInitData();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-400">
        Loading…
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/skills/:skillId" element={<SkillDetailPage />} />
        <Route path="/add" element={<AddRecordPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
