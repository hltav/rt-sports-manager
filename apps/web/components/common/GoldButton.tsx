import { Button } from '@mui/material';
import { goldGradient, navy } from '../theme';

export function GoldButton({
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      {...props}
      sx={{
        background: goldGradient,
        color: navy[900],
        fontWeight: 900,
        borderRadius: 1.5,
        boxShadow: '0 18px 45px rgba(234,179,8,0.22)',
        textTransform: 'none',
        '&:hover': {
          opacity: 0.94,
          background: goldGradient,
          transform: 'translateY(-1px)',
        },
        ...props.sx,
      }}
    >
      {children}
    </Button>
  );
}
