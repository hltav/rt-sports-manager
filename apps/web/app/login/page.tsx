import { Suspense } from 'react';
import { AuthPageFrame } from '../../components/auth/AuthPageFrame';
import { LoginForm } from '../../components/auth/LoginForm';

export default function LoginPage() {
  return (
    <AuthPageFrame
      title="Entrar"
      subtitle="Acesse sua area para acompanhar banca, eventos e desempenho."
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthPageFrame>
  );
}
