"use client";

import { FormEvent, useState } from "react";
import { Dialog, DialogContent, IconButton, Stack, TextField, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { GoldButton } from "../common/GoldButton";
import { glassPanel } from "../theme";

export function AuthDialog({
  open,
  mode,
  onClose,
}: {
  open: boolean;
  mode: "login" | "register";
  onClose: () => void;
}) {
  const [authDone, setAuthDone] = useState(false);

  const submitAuth = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthDone(true);
    window.setTimeout(onClose, 1800);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { ...glassPanel, borderRadius: 2, p: 1 } }}
    >
      <DialogContent sx={{ p: 3.5, position: "relative" }}>
        <IconButton onClick={onClose} sx={{ position: "absolute", right: 12, top: 12 }} aria-label="Fechar">
          <CloseIcon />
        </IconButton>
        <Typography variant="h5" sx={{ fontWeight: 900, color: "#fff", mb: 1 }}>
          {mode === "login" ? "Entrar na Plataforma" : "Criar sua Conta Pro"}
        </Typography>
        <Typography sx={{ color: "#9CA3AF", fontSize: 13, mb: 3 }}>
          Insira seus dados para comecar a gerenciar sua banca imediatamente.
        </Typography>
        <Stack component="form" spacing={2} onSubmit={submitAuth}>
          <TextField label="E-mail Profissional" type="email" required fullWidth />
          <TextField label="Senha" type="password" required fullWidth />
          <GoldButton type="submit" sx={{ py: 1.4 }}>
            Acessar Plataforma
          </GoldButton>
        </Stack>
        {authDone && (
          <Typography sx={{ mt: 2, color: "#34D399", textAlign: "center", fontSize: 13 }}>
            Conta criada com sucesso! Redirecionando para o dashboard...
          </Typography>
        )}
      </DialogContent>
    </Dialog>
  );
}
