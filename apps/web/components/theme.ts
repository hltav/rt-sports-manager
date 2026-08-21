import { createTheme } from "@mui/material";

export const navy = {
  900: "#0B0F19",
  800: "#111827",
  700: "#1F2937",
  600: "#374151",
};

export const gold = {
  400: "#FACC15",
  500: "#EAB308",
  600: "#CA8A04",
};

export const goldGradient = "linear-gradient(135deg, #FACC15 0%, #CA8A04 100%)";

export const goldText =
  "linear-gradient(135deg, #FDE047 0%, #EAB308 50%, #CA8A04 100%)";

export const glassPanel = {
  bgcolor: "rgba(17, 24, 39, 0.72)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.08)",
};

export const glassCard = {
  bgcolor: "rgba(31, 41, 55, 0.52)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255,255,255,0.06)",
};

export const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: navy[900],
      paper: navy[800],
    },
    primary: {
      main: gold[500],
    },
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  shape: {
    borderRadius: 8,
  },
});
