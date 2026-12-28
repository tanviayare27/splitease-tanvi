
import { NavLink } from "react-router-dom";

function Sidebar({ logout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>SplitEasy</h2>
        <p>Expense Manager</p>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/groups">My Groups</NavLink>
        <NavLink to="/expenses">Expenses</NavLink>
        <NavLink to="/settlements">Settlements</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </nav>

      <button className="sidebar-logout" onClick={logout}>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
