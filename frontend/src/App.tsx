import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth, RequireRole } from './auth/RequireAuth';
import { Layout } from './components/Layout';
import { Accueil } from './pages/Accueil';
import { ActiviteDetail } from './pages/ActiviteDetail';
import { Activites } from './pages/Activites';
import { Calendrier } from './pages/Calendrier';
import { ClubDetail } from './pages/club/ClubDetail';
import { Clubs } from './pages/Clubs';
import { Login } from './pages/Login';
import { Parrains } from './pages/Parrains';
import { Validations } from './pages/Validations';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route index element={<Accueil />} />
              <Route path="clubs" element={<Clubs />} />
              <Route path="clubs/:id" element={<ClubDetail />} />
              <Route path="parrains" element={<Parrains />} />
              <Route path="activites" element={<Activites />} />
              <Route path="activites/:id" element={<ActiviteDetail />} />
              <Route path="calendrier" element={<Calendrier />} />
              <Route
                path="validations"
                element={
                  <RequireRole roles={['RESP_VE']}>
                    <Validations />
                  </RequireRole>
                }
              />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
