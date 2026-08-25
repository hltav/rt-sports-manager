import { AuthPageFrame } from '../../components/auth/AuthPageFrame';
import { ForgotPasswordForm } from '../../components/auth/ForgotPasswordForm';

export default function ForgotPasswordPage() {
  return (
    <AuthPageFrame
      title="Recuperar acesso"
      subtitle="Enviaremos as instrucoes para o e-mail informado."
    >
      <ForgotPasswordForm />
    </AuthPageFrame>
  );
}
