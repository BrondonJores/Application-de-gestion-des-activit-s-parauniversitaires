import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth, RequireRole } from './auth/RequireAuth';
import { Layout } from './components/Layout';
import { NotificationsProvider } from './notifications/NotificationsContext';
import { Toasts } from './notifications/Toasts';
import { useNotifications } from './notifications/useNotifications';
import { PreferencesProvider } from './preferences/PreferencesContext';
import { Accueil } from './pages/Accueil';
import { ActiviteDetail } from './pages/ActiviteDetail';
import { Activites } from './pages/Activites';
import { Calendrier } from './pages/Calendrier';
import { ClubDetail } from './pages/club/ClubDetail';
import { Clubs } from './pages/Clubs';
import { Documents } from './pages/Documents';
import { Historique } from './pages/Historique';
import { Login } from './pages/Login';
import { NonTrouve } from './pages/NonTrouve';
import { Notifications } from './pages/Notifications';
import { NouvelleActivite } from './pages/NouvelleActivite';
import { TableauDeBord } from './pages/TableauDeBord';
import { ParrainDetail } from './pages/ParrainDetail';
import { Parametres } from './pages/Parametres';
import { Parrains } from './pages/Parrains';
import { ReservationDetail } from './pages/ReservationDetail';
import { Reservations } from './pages/Reservations';
import { SalleDetail } from './pages/SalleDetail';
import { Salles } from './pages/Salles';
import { Validations } from './pages/Validations';

function RemonterHaut() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function VeilleurReseau() {
  const { notifier } = useNotifications();

  useEffect(() => {
    const horsLigne = () => notifier({ ton: 'alerte', titre: 'Connexion perdue.', duree: null });
    const enLigne = () => notifier({ ton: 'succes', titre: 'Connexion rétablie.' });
    window.addEventListener('offline', horsLigne);
    window.addEventListener('online', enLigne);
    return () => {
      window.removeEventListener('offline', horsLigne);
      window.removeEventListener('online', enLigne);
    };
  }, [notifier]);

  return null;
}

function App() {
  return (
    <PreferencesProvider>
      <BrowserRouter>
        <RemonterHaut />
        <AuthProvider>
          <NotificationsProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<RequireAuth />}>
                <Route element={<Layout />}>
                  <Route index element={<Accueil />} />
                  <Route path="clubs" element={<Clubs />} />
                  <Route path="clubs/:id" element={<ClubDetail />} />
                  <Route path="parrains" element={<Parrains />} />
                  <Route path="parrains/:id" element={<ParrainDetail />} />
                  <Route path="activites" element={<Activites />} />
                  <Route path="activites/nouvelle" element={<NouvelleActivite />} />
                  <Route path="activites/:id" element={<ActiviteDetail />} />
                  <Route path="calendrier" element={<Calendrier />} />
                  <Route path="salles" element={<Salles />} />
                  <Route path="salles/:id" element={<SalleDetail />} />
                  <Route path="reservations" element={<Reservations />} />
                  <Route path="reservations/:id" element={<ReservationDetail />} />
                  <Route path="documents" element={<Documents />} />
                  <Route path="parametres" element={<Parametres />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route
                    path="dashboard"
                    element={
                      <RequireRole roles={['ADE', 'RESP_VE']}>
                        <TableauDeBord />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="historique"
                    element={
                      <RequireRole roles={['ADE', 'RESP_VE']}>
                        <Historique />
                      </RequireRole>
                    }
                  />
                  <Route
                    path="validations"
                    element={
                      <RequireRole roles={['RESP_VE']}>
                        <Validations />
                      </RequireRole>
                    }
                  />
                  <Route path="*" element={<NonTrouve />} />
                </Route>
              </Route>
            </Routes>
            <VeilleurReseau />
            <Toasts />
          </NotificationsProvider>
        </AuthProvider>
      </BrowserRouter>
    </PreferencesProvider>
  );
}

export default App;
