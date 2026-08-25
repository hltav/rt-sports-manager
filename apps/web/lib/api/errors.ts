import { ApiError } from './client';

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return 'Sessao expirada ou invalida. Entre novamente.';
    }

    if (error.status === 403) {
      return 'Esta conta nao tem permissao para executar esta acao.';
    }

    if (error.status === 404) {
      return 'Registro nao encontrado.';
    }

    if (error.status >= 500) {
      return 'Servico indisponivel no momento.';
    }

    return error.message;
  }

  return error instanceof Error
    ? error.message
    : 'Falha ao executar a operacao.';
}
