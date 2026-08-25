import { Suspense } from 'react';
import { AuthPageFrame } from '../../components/auth/AuthPageFrame';
import { ConfirmEmailPanel } from '../../components/auth/ConfirmEmailPanel';

export default function ConfirmEmailPage() {
  return (
    <AuthPageFrame
      title="Confirmar e-mail"
      subtitle="Valide seu e-mail ou solicite um novo link de confirmacao."
    >
      <Suspense>
        <ConfirmEmailPanel />
      </Suspense>
    </AuthPageFrame>
  );
}
