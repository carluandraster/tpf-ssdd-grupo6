import { Layout } from '../components/Layout';
import { Dashboard } from '../components/Dashboard';
export default function Preview() {
  return (
    <Layout preview title="Vista de ejemplo">
      <Dashboard preview />
    </Layout>
  );
}
