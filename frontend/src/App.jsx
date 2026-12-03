
import { useState } from 'react';

import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import DailyTasks from './components/DailyTasks';
import WeeklyProgress from './components/WeeklyProgress';
import StudyPlanner from './components/StudyPlanner';
import AIPlanner from './components/AIPlanner';
import FocusRoom from './components/FocusRoom';
import AIStudyPartner from './components/AIStudyPartner';
import StudyTogether from './components/StudyTogether';

import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={`app-layout ${darkMode ? 'dark-mode' : ''}`}>

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        <header className="top-header">
          <div>
            <h1>{activePage}</h1>
            <p>Welcome back! Ready to make today productive?</p>
          </div>

          <div className="header-profile">
            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? '☀ Light Mode' : '☾ Dark Mode'}
            </button>

            <div className="profile-avatar">M</div>
          </div>
        </header>

        {activePage === 'Dashboard' ? (

          <section className="dashboard-content">

            <div className="welcome-section">
              <h2>Welcome to your workspace!</h2>
              <p>Here's an overview of your learning progress.</p>
            </div>

            <div className="stats-grid">

              <StatCard
                title="Total Study Hours"
                value="24.5h"
                icon="◷"
                color="#2563EB"
                subtitle="12% more than last week"
              />

              <StatCard
                title="Daily Goal"
                value="8/10"
                icon="◎"
                color="#8B5CF6"
                subtitle="2 hours remaining"
              />

              <StatCard
                title="Current Streak"
                value="7 days"
                icon="♨"
                color="#EA580C"
                subtitle="Keep the consistency!"
              />

              <StatCard
                title="Tasks Completed"
                value="18"
                icon="✓"
                color="#16A34A"
                subtitle="This week"
              />

            </div>

            <div className="dashboard-lower">
              <DailyTasks />
              <WeeklyProgress />
            </div>

          </section>

        ) : activePage === 'Study Planner' ? (

          <StudyPlanner />

        ) : activePage === 'AI Study Planner' ? (

          <AIPlanner />

        ) : activePage === 'Focus Room' ? (

          null

        ) : activePage === 'AI Study Partner' ? (

          <AIStudyPartner />

        ) : activePage === 'Study Together' ? (

          <StudyTogether />

        ) : (


          <h2>{activePage} page coming soon!</h2>

        )}



        {/* Keep Focus Room mounted so its timer doesn't reset */}
        <div
          style={{
            display: activePage === 'Focus Room' ? 'block' : 'none'
          }}
        >
          <FocusRoom />
        </div>

      </main>

    </div >
  );
}

export default App;
