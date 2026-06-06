import React, { useEffect } from "react";
import { useLoginWithTokenQuery } from "../store/api/authApi";
import { useAppDispatch } from "../store/hooks";
import { setCredentials, logout } from "../store/slices/authSlice";
import { Spin } from "antd";

interface AppInitializerProps {
  children: React.ReactNode;
}

const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const { data, isLoading, isError, isSuccess } = useLoginWithTokenQuery(undefined, {
    // Only run this if we think we might be authenticated (e.g. user in localStorage)
    // or just run it always to be sure. Let's run it always.
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (isSuccess && data?.success) {
      dispatch(setCredentials({ user: data.data }));
    } else if (isError) {
      dispatch(logout());
    }
  }, [isSuccess, isError, data, dispatch]);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#f8f9ff]">
        <div className="w-16 h-16 bg-[#002855] rounded-xl flex items-center justify-center mb-6 animate-pulse">
           <span className="material-symbols-outlined text-white text-3xl">school</span>
        </div>
        <Spin size="large" />
        <p className="mt-4 text-[#002855] font-lexend font-medium animate-pulse">
          Initializing Apollo English TMS...
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

export default AppInitializer;
