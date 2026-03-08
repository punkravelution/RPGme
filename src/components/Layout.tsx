import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Home", icon: "⌂" },
  { to: "/skills", label: "Skills", icon: "⚔" },
  { to: "/add", label: "Add", icon: "＋" },
  { to: "/history", label: "History", icon: "☰" },
];

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 p-4 pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 flex items-center justify-around border-t border-slate-700 bg-slate-800 py-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? "text-indigo-400"
                  : "text-slate-500 hover:text-slate-300"
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
