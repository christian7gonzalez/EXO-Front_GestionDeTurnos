import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout";
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Avatar,
  Alert,
  CircularProgress,
} from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useGlobalStore } from "../../stores/global";
import PaymentForm from "./payment-form";
import api from "../../api/utils/axios";
import { getApiErrorMessage } from "../../api/utils/error-handler";


const Registro = () => {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const resetCargaDatosState = useGlobalStore(
    (state) => state.resetCargaDatosState
  );
  const formData = useGlobalStore((state) => state.formData);
  const setFormField = useGlobalStore((state) => state.setFormField);
  const showPaymentForm = false;

  useEffect(() => {
    resetCargaDatosState();
  }, [resetCargaDatosState]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "telefono" || name === "dni") {
      setFormField(name, value === "" ? null : Number(value));
    } else {
      setFormField(name, value);
    }
  };

  const isDemoFormInvalid = useMemo(() => {
    if (showPaymentForm) return false;
    return (
      !formData.nombre ||
      !formData.apellido ||
      !formData.nombreFantasia ||
      !formData.dni ||
      !formData.email ||
      !formData.telefono ||
      !formData.pass
    );
  }, [formData, showPaymentForm]);

  return (
    <Layout maxWidth={600}>
      <>
        <Avatar
          sx={{
            bgcolor: "rgba(255,255,255,0.2)",
            width: 64,
            height: 64,
            mx: "auto",
            mb: 2,
          }}
        >
          <AccountCircleIcon sx={{ fontSize: 40, color: "white" }} />
        </Avatar>
        <Typography variant="h5" gutterBottom align="center" color="white">
          Registro de Usuario
        </Typography>

        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMessage(null)}>
            {errorMessage}
          </Alert>
        )}

        <Box component="div">
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="nombre"
                label="Nombre"
                variant="filled"
                value={formData.nombre}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                name="apellido"
                label="Apellido"
                variant="filled"
                value={formData.apellido}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="nombreFantasia"
                label="Nombre de Fantasia"
                variant="filled"
                value={formData.nombreFantasia}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                name="dni"
                label="DNI"
                type="number"
                variant="filled"
                value={formData.dni || ""}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                name="email"
                label="Email"
                type="email"
                variant="filled"
                value={formData.email}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                name="telefono"
                label="Teléfono"
                type="tel"
                variant="filled"
                value={formData.telefono || ""}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                name="pass"
                label="Contraseña"
                type="password"
                variant="filled"
                value={formData.pass}
                onChange={handleChange}
                InputLabelProps={{
                  sx: { color: "white", "&.Mui-focused": { color: "white" } },
                }}
                InputProps={{
                  style: {
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                  },
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ flex: 1, height: "1px", bgcolor: "rgba(255, 255, 255, 0.3)" }} />
                <Typography variant="body2" color="rgba(255, 255, 255, 0.7)" sx={{ px: 1 }}>
                  O regístrate con
                </Typography>
                <Box sx={{ flex: 1, height: "1px", bgcolor: "rgba(255, 255, 255, 0.3)" }} />
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ mt: 2, mb: 2, display: "flex", alignItems: "center", gap: 1 }}>
                <Box sx={{ flex: 1, height: "1px", bgcolor: "rgba(255, 255, 255, 0.3)" }} />
                <Typography variant="body2" color="rgba(255, 255, 255, 0.7)" sx={{ px: 1 }}>
                  O completa el formulario
                </Typography>
                <Box sx={{ flex: 1, height: "1px", bgcolor: "rgba(255, 255, 255, 0.3)" }} />
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" color="white" gutterBottom>
                Seleccioná una suscripción:
              </Typography>
              <Grid container spacing={2}>

                  <Grid item xs={12}>
                    <Typography variant="body2" color="white" align="center">
                      No hay planes disponibles
                    </Typography>
                  </Grid>
                
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              sx={{ display: showPaymentForm ? "block" : "none" }}
            >
              <PaymentForm />
            </Grid>

            <Grid
              item
              xs={12}
              sx={{ display: showPaymentForm ? "none" : "block", paddingBottom: 2 }}
            >
              <Button
                onClick={async () => {
                  // Para planes Demo, asegurar que no se envíe cardTokenId
                  const datosRegistro = { ...formData };
                  if (!showPaymentForm) {
                    // Es plan Demo, no enviar cardTokenId
                    datosRegistro.cardTokenId = "";
                  }
                  
                  setLoading(true);
                  setErrorMessage(null);
                  
                  try {
                    const response = await api.post("/v1/Usuario/Registro", datosRegistro);
                    // Si el registro es exitoso, redirigir a la página de éxito
                    navigate("/registro/exito");
                  } catch (err: any) {
                    const errorMsg = getApiErrorMessage(err);
                    setErrorMessage(errorMsg);
                  } finally {
                    setLoading(false);
                  }
                }}
                fullWidth
                variant="contained"
                sx={{
                  backgroundColor: "transparent",
                  color: "white",
                  border: "none",
                  transition: "all 0.3s ease",
                  "&:hover": { backgroundColor: "rgba(24, 13, 13, 0.2)" },
                }}
                disabled={loading || isDemoFormInvalid}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : "REGISTRARSE"}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </>
    </Layout>
  );
}; 

export default Registro;
