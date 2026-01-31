import React, { Suspense } from 'react';
import { useRoutes, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { generateRoutes } from './routes/routesConfig';
import Loading from './components/shared/Loading'; // Assuming there's a loading component

function App() {
  const { user, loading } = useAuth();

  const routes = generateRoutes(user?.privileges, user?.type?.name);
  const element = useRoutes(routes);

  if (loading) {
    return <Loading />;
  }

  return (
    <Suspense fallback={<Loading />}>
      {element}
    </Suspense>
  );
}

export default App;
