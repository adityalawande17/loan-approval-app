import { useState } from 'react';
import ApplyPage from './pages/ApplyPage';
import DashboardPage from './pages/DashboardPage';
import styles from './App.module.css';

export default function App() {
  const [page, setPage] = useState('apply');

  return (
    <div className={styles.app}>
      {/* Nav */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>V</span>
            <span className={styles.logoText}>Vitto<span>Loans</span></span>
          </div>
          <div className={styles.navLinks}>
            <button
              className={styles.navBtn + (page === 'apply' ? ' ' + styles.navActive : '')}
              onClick={() => setPage('apply')}
            >
              Apply
            </button>
            <button
              className={styles.navBtn + (page === 'dashboard' ? ' ' + styles.navActive : '')}
              onClick={() => setPage('dashboard')}
            >
              Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* Page */}
      <main key={page} className="fade-up">
        {page === 'apply'
          ? <ApplyPage onGoToDashboard={() => setPage('dashboard')} />
          : <DashboardPage onGoToApply={() => setPage('apply')} />
        }
      </main>
    </div>
  );
}
