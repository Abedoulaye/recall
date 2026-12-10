import { Link, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();

  const onLogout = async () => {
    // logout() sets user to null, ProtectedRoute redirects automatically.
    await logout();
  };

  return (
    <div className="shell">
      <nav className="nav">
        <Link to="/" className="brand">Recall</Link>
        <div className="nav-right">
          <Link to="/review">Review</Link>
          <span className="muted">{user?.username}</span>
          <button onClick={onLogout}>Log out</button>
        </div>
      </nav>
      <Outlet />
    </div>
  );
}