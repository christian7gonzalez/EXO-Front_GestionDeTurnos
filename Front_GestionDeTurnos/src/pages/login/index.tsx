import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";

import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import { Avatar } from "@mui/material";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout";
import { useGlobalStore } from "../../stores/global";
import { useState } from "react";
import { getApiErrorMessage } from "../../api/utils/error-handler";
import { colors } from "../../config/colors";
import { logout } from "../../services/usuario-service";
import { loginApi } from "../../api/auth-api";

const Login = () => {
  const navigate = useNavigate();
  
  const formLogin = useGlobalStore((state) => state.formLogin);
  const setFormLogin = useGlobalStore((state) => state.setFormLogin);
  const setUser = useGlobalStore((state) => state.setUser);
  const resetUserState = useGlobalStore((state) => state.resetUserState);
  const resetLocalModulos = useGlobalStore((state) => state.resetLocalModulos);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isLoginButtonDisabled =
    loading ||
    !formLogin.username ||
    !formLogin.password ||
    !!emailError;

  const handleLogin = async () => {
    // Validar email antes de enviar
    if (!validateEmail(formLogin.username || "")) {
      setEmailError("Formato de email inválido");
      return;
    }

    // Limpiar errores previos
    setServerError(null);
    setShowError(false);
    setEmailError(null);
    setLoading(true);

    try {
      // Intentar login - convertir username a email para la API
      const response = await loginApi({
        email: formLogin.username || "",
        password: formLogin.password || "",
      });

      // Guardar token en localStorage (el servicio también lo hace, pero por si acaso)
      if (response.token) {
        localStorage.setItem("token", response.token);
      }
      
      // Set user in store
      setUser(response);
      
      // Navigate to dashboard
      navigate("/dashboard");
    } catch (err: any) {
      const errorMessage = getApiErrorMessage(err);
      setServerError(errorMessage);
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    resetUserState();
    resetLocalModulos();
    navigate("/");
  };

  return (
    <Layout maxWidth={380}>
      <>
        <Avatar
          sx={{
            bgcolor: colors.cursorHoverPrimario,
            width: 64,
            height: 64,
            mx: "auto",
            mb: 2,
          }}
        >
          <AccountCircleIcon sx={{ fontSize: 40, color: colors.fondoPrincipal }} />
        </Avatar>
        <Typography variant="h6" gutterBottom align="center" color={colors.cursorHoverPrimario} fontWeight={600}>
          INICIA SESIÓN CON TU CUENTA
        </Typography>

        <Box component="form" noValidate autoComplete="off" sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            onChange={(e) => {
              const email = e.target.value;
              setFormLogin("username", email);
              // Limpiar error del servidor cuando el usuario empieza a escribir
              if (showError) {
                setShowError(false);
                setServerError(null);
              }
              if (email === "") {
                setEmailError(null); 
              } else if (!validateEmail(email)) {
                setEmailError("Formato de email inválido");
              } else {
                setEmailError(null);
              }
            }}
            name="username"
            type="email"
            autoComplete="email"
            fullWidth
            label="Email"
            variant="filled"
            value={formLogin.username || ""}
            error={!!emailError}
            helperText={emailError}
            InputLabelProps={{
              sx: {
                color: colors.textPrincipal,
                "&.Mui-focused": {
                  color: colors.textPrincipal,
                },
              },
            }}
            InputProps={{
              style: {
                background: "rgba(255,255,255,0.2)",
                color: colors.textPrincipal,
              },
            }}
            FormHelperTextProps={{
              sx: {
                color: "rgba(255, 255, 255, 0.8)",
              },
            }}
          />
          <TextField
            fullWidth
            name="password"
            label="Contraseña"
            type="password"
            variant="filled"
            value={formLogin.password || ""}
            onChange={(e) => {
              setFormLogin("password", e.target.value);
              // Limpiar error del servidor cuando el usuario empieza a escribir
              if (showError) {
                setShowError(false);
                setServerError(null);
              }
            }}
            InputLabelProps={{
              sx: {
                color: colors.textPrincipal,
                "&.Mui-focused": {
                  color: colors.textPrincipal,
                },
              },
            }}
            InputProps={{
              style: {
                background: "rgba(255,255,255,0.2)",
                color: colors.textPrincipal,
              },
            }}
          />
          
          {/* Mensaje de error del servidor debajo del botón */}
          {showError && serverError && (
            <Box
              sx={{
                mt: 1,
                p: 1.5,
                borderRadius: 1,
                bgcolor: serverError.toLowerCase().includes("suscripción") || serverError.toLowerCase().includes("suscripcion")
                  ? "rgba(255, 152, 0, 0.2)" // Naranja para advertencia de suscripción
                  : "rgba(211, 47, 47, 0.2)", // Rojo para otros errores
                border: serverError.toLowerCase().includes("suscripción") || serverError.toLowerCase().includes("suscripcion")
                  ? "1px solid rgba(255, 152, 0, 0.5)"
                  : "1px solid rgba(211, 47, 47, 0.5)",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: serverError.toLowerCase().includes("suscripción") || serverError.toLowerCase().includes("suscripcion")
                    ? "#ffe0b2"
                    : colors.textPrincipal,
                  textAlign: "center",
                  fontWeight: 500,
                }}
              >
                {serverError}
              </Typography>
              {(serverError.toLowerCase().includes("suscripción") || serverError.toLowerCase().includes("suscripcion") || serverError.toLowerCase().includes("suspendida")) && (
                <>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#ffe0b2",
                      textAlign: "center",
                      display: "block",
                      mt: 1,
                      fontStyle: "italic",
                    }}
                  >
                    Por favor, regulariza tu situación en MercadoPago para reactivar tu cuenta.
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                      mt: 2,
                      width: "100%",
                      borderColor: "rgba(255, 255, 255, 0.5)",
                      color: colors.textPrincipal,
                      "&:hover": {
                        borderColor: "rgba(255, 255, 255, 0.8)",
                        backgroundColor: colors.cursorHoverPrimario,
                      },
                    }}
                  >
                    Cerrar Sesión
                  </Button>
                </>
              )}
            </Box>
          )}
          <Button
            fullWidth
            variant="contained"
            onClick={handleLogin}
            sx={{
              backgroundColor: colors.cursorHoverPrimario,
              color: "white",
              fontWeight: 'bold',
              borderColor: colors.cursorHoverPrimario,
            }}
            disabled={isLoginButtonDisabled}
          >
            {loading ? (
              <CircularProgress size={24} color="primary" />
            ) : (
              "Iniciar sesión"
            )}
          </Button>

          <Typography
            variant="body2" 
            gutterBottom
            align="center"
            color={colors.textPrincipal}
            sx={{ mt: 2 }}
          >
            ¿No tenés cuenta?
          </Typography>
           <Typography
            variant="subtitle2"
            gutterBottom
            align="center"
            color={colors.textPrincipal}
            sx={{ mt: 0 }}
          >
            <Button
            onClick={() => navigate("/registro")}
            fullWidth
            variant="contained"
            sx={{
              width: "50%",
              backgroundColor: colors.cursorHoverPrimario,
              color: "white",
              fontWeight: 'bold',
            }}
          >
            REGISTRATE
          </Button>
          </Typography>
        </Box>
      </>
    </Layout>
  );
};

export default Login;
