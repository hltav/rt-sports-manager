import { Grid, TextField } from "@mui/material";

export function SimInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <Grid size={{ xs: 12, md: 4 }}>
      <TextField
        label={label}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        fullWidth
      />
    </Grid>
  );
}
