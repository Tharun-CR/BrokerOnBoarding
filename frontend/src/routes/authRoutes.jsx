import { Route } from 'react-router-dom';

import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';

export default function authRoutes() {
  return (
    <>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
    </>
  );
}
