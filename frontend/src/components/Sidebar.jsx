
import './Sidebar.css';

import {
    LayoutDashboard,
    CalendarDays,
    Timer,
    Users,
    Bot
} from 'lucide-react';

const Sidebar = ({ activePage, setActivePage }) => {

    const menuItems = [
        { name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'Study Planner', icon: <CalendarDays size={20} /> },
        // { name: 'AI Study Planner', icon: <Bot size={20} /> },
        { name: 'Focus Room', icon: <Timer size={20} /> },
        { name: 'Study Together', icon: <Users size={20} /> },
        { name: 'AI Study Partner', icon: <Bot size={20} /> },
    ];

    return (
        <aside className="sidebar">

            <div className="sidebar-brand">
                <div className="brand-icon">S</div>

                <div>
                    <img
                        src="/logo.png"
                        alt="Study With Me Logo"
                        className="brand-logo"
                    />

                    <h2>Study With Me</h2>
                    <p>Learn - Socialize - Practice</p>
                </div>
            </div>

            <div className="sidebar-section">

                <p className="section-label">EXPLORE</p>

                <nav className="sidebar-nav">

                    {menuItems.map((item) => (
                        <button
                            key={item.name}
                            className={`nav-item ${activePage === item.name ? 'active' : ''
                                }`}
                            onClick={() => setActivePage(item.name)}
                        >
                            <span className="nav-icon">
                                {item.icon}
                            </span>

                            <span>{item.name}</span>
                        </button>
                    ))}

                </nav>

            </div>

        </aside>
    );
};

export default Sidebar;
