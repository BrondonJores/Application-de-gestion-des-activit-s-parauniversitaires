import { useEffect } from 'react';
import {
  Outlet,
  RouterProvider,
  ScrollRestoration,
  createBrowserRouter,
} from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth, RequireRole } from './auth/RequireAuth';
import { Layout } from './components/Layout';
import { NotificationsProvider } from './notifications/NotificationsContext';
import { Toasts } from './notifications/Toasts';
import { PreferencesProvider } from './preferences/PreferencesContext';
import { useNotifications } from './notifications/useNotifications';
import { Accueil } from './pages/Accueil';
import { ActiviteDetail } from './pages/ActiviteDetail';
import { Activites } from './pages/Activites';
import { Calendrier } from './pages/Calendrier';
import { ClubDetail } from './pages/club/ClubDetail';
import { ClubMembres } from './pages/club/ClubMembres';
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
import { RolesPage } from './resources/roles/RolesPage';
import { UsersPage } from './resources/users/UsersPage';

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

function Racine() {
  return (
    <NotificationsProvider>
      <ScrollRestoration />
      <VeilleurReseau />
      <Outlet />
      <Toasts />
    </NotificationsProvider>
  );
}

const routeur = createBrowserRouter([
  {
    element: <Racine />,
    children: [
      { path: '/login', element: <Login /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <Layout />,
            children: [
              { index: true, element: <Accueil /> },
              { path: 'clubs', element: <Clubs /> },
              { path: 'clubs/:id', element: <ClubDetail /> },
              { path: 'clubs/:id/membres', element: <ClubMembres /> },
              { path: 'parrains', element: <Parrains /> },
              { path: 'parrains/:id', element: <ParrainDetail /> },
              { path: 'activites', element: <Activites /> },
              { path: 'activites/nouvelle', element: <NouvelleActivite /> },
              { path: 'activites/:id', element: <ActiviteDetail /> },
              { path: 'calendrier', element: <Calendrier /> },
              { path: 'salles', element: <Salles /> },
              { path: 'salles/:id', element: <SalleDetail /> },
              { path: 'reservations', element: <Reservations /> },
              { path: 'reservations/:id', element: <ReservationDetail /> },
              { path: 'documents', element: <Documents /> },
              { path: 'parametres', element: <Parametres /> },
              {
                path: 'utilisateurs',
                element: (
                  <RequireRole roles={['ADE']}>
                    <UsersPage />
                  </RequireRole>
                ),
              },
              {
                path: 'roles',
                element: (
                  <RequireRole roles={['ADE']}>
                    <RolesPage />
                  </RequireRole>
                ),
              },
              { path: 'notifications', element: <Notifications /> },
              {
                path: 'dashboard',
                element: (
                  <RequireRole roles={['ADE', 'RESP_VE']}>
                    <TableauDeBord />
                  </RequireRole>
                ),
              },
              {
                path: 'historique',
                element: (
                  <RequireRole roles={['ADE', 'RESP_VE']}>
                    <Historique />
                  </RequireRole>
                ),
              },
              {
                path: 'validations',
                element: (
                  <RequireRole roles={['RESP_VE']}>
                    <Validations />
                  </RequireRole>
                ),
              },
              { path: '*', element: <NonTrouve /> },
            ],
          },
        ],
      },
    ],
  },
]);

function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <RouterProvider router={routeur} />
      </AuthProvider>
    </PreferencesProvider>
  );
}

export default App;
