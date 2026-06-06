import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

const RootRedirect: React.FC = () => {
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth,
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role === "student") return <Navigate to="/courses" replace />;
  if (user?.role === "teacher") return <Navigate to="/schedules" replace />;

  return <Navigate to="/dashboard" replace />;
};

export default RootRedirect;

