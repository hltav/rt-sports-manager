import { AuthPageFrame } from '../../components/auth/AuthPageFrame';
import { RegisterForm } from '../../components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <AuthPageFrame
      title="Criar conta"
      subtitle="Informe seus dados para ativar uma conta de usuario."
    >
      <RegisterForm />
    </AuthPageFrame>
  );
}
