import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import PayoutPage from './pages/PayoutPage';
import ExpensesPage from './pages/ExpensesPage';
import SavingsPage from './pages/SavingsPage';
import CalendarPage from './pages/CalendarPage';
import WalletPage from './pages/WalletPage';
import DisputePage from './pages/DisputePage';
import AwarenessPage from './pages/AwarenessPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="decoder" element={<PayoutPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="savings" element={<SavingsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="dispute" element={<DisputePage />} />
          <Route path="awareness" element={<AwarenessPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
