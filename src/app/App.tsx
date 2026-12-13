import { HashRouter } from 'react-router';
import { Layout } from '../components/layout/Layout';
import { AppRoutes } from './routes';

export default function App() {
  return (
    <HashRouter>
      <Layout>{(location) => <AppRoutes location={location} />}</Layout>
    </HashRouter>
  );
}
