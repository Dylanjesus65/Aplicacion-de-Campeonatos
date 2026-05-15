import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/ui/Sidebar.jsx';
import Home from './pages/Home.jsx';
import CreateTournament from './pages/CreateTournament.jsx';
import TournamentDetail from './pages/TournamentDetail/index.jsx';

export default function App() {
  return (
    <div className="app-layout">
      <div className="bg-pattern" />
      <Sidebar />
      <main className="app-main app-main--with-sidebar">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateTournament />} />
          <Route path="/tournament/:id" element={<TournamentDetail />} />
        </Routes>
      </main>
    </div>
  );
}
