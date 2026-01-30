import { Box, Typography, Button } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useNavigate } from "react-router-dom";
import Layout from "../../../components/layout";

const ExitoRegistro = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <Box
        sx={{
          width: "90%",
          maxWidth: 600,
          backgroundColor: "rgba(255, 255, 255, 0.08)",
          backdropFilter: "blur(10px)",
          borderRadius: 3,
          p: 4,
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mb: 2,
          }}
        >
          <CheckCircleOutlineIcon sx={{ fontSize: 60, color: "white" }} />
        </Box>

        <Typography variant="h5" color="white" gutterBottom>
          ¡Operación exitosa!
        </Typography>

        <Typography variant="body1" color="white" gutterBottom>
          Se registró correctamente.
        </Typography>

        <Button
          variant="contained"
          sx={{
            mt: 3,
            backgroundColor: "transparent",
            color: "white",
            border: "1px solid white",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.2)",
            },
          }}
          onClick={() => navigate("/")}
        >
          Ir al login
        </Button>
      </Box>
    </Layout>
  );
};

export default ExitoRegistro;
