import { useRouter } from 'next/router';
import { Layout } from '../../components/Layout';
import { Dashboard } from '../../components/Dashboard';
import { Loading } from '../../components/ui';
export default function PetDetail() {
  const { query } = useRouter();
  return (
    <Layout title="Ficha de mascota">
      {typeof query.petId === 'string' ? <Dashboard petId={query.petId} /> : <Loading />}
    </Layout>
  );
}
