import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Gateway         from '@/pages/Gateway';
import Dashboard       from '@/pages/Dashboard';
import AthleteHome     from '@/pages/AthleteHome';
import AthleteTerminal from '@/pages/AthleteTerminal';
import WorkoutForge    from '@/pages/WorkoutForge';
import Forge           from '@/pages/Forge';
import Students        from '@/pages/Students';
import StudentProfile  from '@/pages/StudentProfile';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"                  element={<Gateway />} />
        <Route path="/dashboard"         element={<Dashboard />} />
        <Route path="/athlete"           element={<AthleteTerminal />} />
        <Route path="/athlete-v1"        element={<AthleteHome />} />
        <Route path="/forge"             element={<WorkoutForge />} />
        <Route path="/forge-builder"     element={<Forge />} />
        <Route path="/students"          element={<Students />} />
        <Route path="/students/:id"      element={<StudentProfile />} />
        <Route path="*"                  element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
