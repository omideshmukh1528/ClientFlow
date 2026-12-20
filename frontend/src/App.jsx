import { useCallback, useEffect, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import AuthPage from "./pages/AuthPage";
import api, {
  setAccessToken,
  setSessionExpiredHandler
} from "./services/api";
import Workspace from "./workspace/Workspace";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      toast.error("Session expired. Please sign in again.");
    });

    return () => setSessionExpiredHandler(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout", null, {
        skipSessionExpiry: true
      });
    } catch {
      toast.error(
        "Signed out locally, but the server could not revoke this session."
      );
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  return (
    <>
      <Toaster position="top-right" />
      {user
        ? <Workspace key={user.id} user={user} logout={logout} />
        : <AuthPage onLogin={setUser} />}
    </>
  );
}
