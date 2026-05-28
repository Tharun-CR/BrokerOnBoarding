import { Route } from 'react-router-dom';

import OnboardStartPage from '../pages/public/OnboardStartPage';

export default function publicRoutes() {
  return (
    <>
      <Route path="/onboard/start" element={<OnboardStartPage />} />
    </>
  );
}
