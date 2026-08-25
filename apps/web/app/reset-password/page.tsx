import { Suspense } from 'react';
import { AuthPageFrame } from '../../components/auth/AuthPageFrame';
import { ResetPasswordForm } from '../../components/auth/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <AuthPageFrame
      title="Redefinir senha"
      subtitle="Defina uma nova senha usando o token recebido por e-mail."
    >
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AuthPageFrame>
  );
}
