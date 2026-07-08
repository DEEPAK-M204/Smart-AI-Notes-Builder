import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateNote from './pages/CreateNote';
import NoteDetail from './pages/NoteDetail';

function App() {
  const isAuthed = !!localStorage.getItem('token');
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"      element={<Login />} />
        <Route path="/register"   element={<Register />} />
        <Route path="/dashboard"  element={isAuthed ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/create"     element={isAuthed ? <CreateNote /> : <Navigate to="/login" />} />
        <Route path="/notes/:id"  element={isAuthed ? <NoteDetail /> : <Navigate to="/login" />} />
        <Route path="/"           element={<Navigate to={isAuthed ? '/dashboard' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;