import { ApiError } from "./client";

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sessao expirada ou invalida. Entre novamente.";
    }

    if (error.status === 403) {
      return "Voce nao tem permissao para executar esta acao.";
    }

    if (error.status === 404) {
      return "Registro nao encontrado.";
    }

    if (error.status === 409) {
      return error.message || "Conflito ao executar a operacao.";
    }

    if (error.status === 422) {
      return error.message || "Dados invalidos para esta operacao.";
    }

    if (error.status >= 500) {
      return "Servico administrativo indisponivel no momento.";
    }

    return error.message;
  }

  return error instanceof Error ? error.message : "Falha ao executar a operacao.";
}
