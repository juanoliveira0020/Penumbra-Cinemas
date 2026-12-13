import { ButtonLink } from '../components/ui/Button';
import { useTitle } from '../hooks/useTitle';

export default function NotFound() {
  useTitle('Página não encontrada');
  return (
    <div className="empty wrap page-loading">
      <h1>Esta porta não leva a nenhuma sala</h1>
      <p>A página que você procura não existe ou mudou de endereço.</p>
      <ButtonLink to="/">Voltar ao início</ButtonLink>
    </div>
  );
}
