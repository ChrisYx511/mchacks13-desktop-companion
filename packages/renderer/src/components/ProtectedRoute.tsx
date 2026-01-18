import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  userID: string;
  userName: string;
}

function ProtectedRoute({ children, userID, userName }: ProtectedRouteProps) {
  if (!userID || !userName) {
    return <Navigate to="/log-in" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;