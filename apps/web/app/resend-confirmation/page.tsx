import { Suspense } from 'react';
import { AuthPageFrame } from '../../components/auth/AuthPageFrame';
import { ConfirmEmailPanel } from '../../components/auth/ConfirmEmailPanel';

export default function ResendConfirmationPage() {
  return (
    <AuthPageFrame
      title="Reenviar confirmacao"
      subtitle="Solicite um novo link para validar sua conta."
    >
      <Suspense>
        <ConfirmEmailPanel />
      </Suspense>
    </AuthPageFrame>
  );
}
