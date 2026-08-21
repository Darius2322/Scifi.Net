import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { FeedbackProvider } from '@/context/FeedbackContext';
import { RequireAuth } from '@/pages/RequireAuth';
import { AppRoutes } from '@/routes';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FeedbackProvider>
          <RequireAuth>
            <AppRoutes />
          </RequireAuth>
        </FeedbackProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
