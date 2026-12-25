import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";

export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  if (user === undefined) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "var(--color-muted)" }}>
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/authority/login" replace />;
  }

  return children;
}