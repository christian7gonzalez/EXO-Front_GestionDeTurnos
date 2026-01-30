import {
  Box,
  Button,
  Avatar,
  Typography,
} from "@mui/material";

import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";

import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout";
import { useGlobalStore } from "../../stores/global";
import { colors } from "../../config/colors";
import { logout } from "../../services/usuario-service";

const Dashboard = () => {
  const navigate = useNavigate();
  const user = useGlobalStore((state) => state.user);
  const formLogin = useGlobalStore((state) => state.formLogin);
  const resetUserState = useGlobalStore((state) => state.resetUserState);
  const resetLocalModulos = useGlobalStore((state) => state.resetLocalModulos);
  
  const handleLogout = () => {
    logout();
    resetUserState();
    resetLocalModulos();
    navigate("/");
  };

  // Obtener nombre del usuario desde user o formLogin
  const userName = user?.nombre || user?.email || formLogin.username || "Usuario";

  return (
    <Layout>
        <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minHeight="80vh"
        >
            <Avatar sx={{ bgcolor: colors.cursorHoverPrimario, width: 90, height: 90, mb: 2 }}> 
                <AccountCircleIcon sx={{ fontSize: 60, color: colors.fondoPrincipal }} />
            </Avatar>
            <Typography variant="h4" gutterBottom color={colors.textPrincipal}>
                Bienvenido, {userName}!
            </Typography>
            <Button
                variant="contained"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{
                  backgroundColor: colors.cursorHoverPrimario,
                  color: "white",
                  fontWeight: 'bold',
                  mt: 2,
                }}
            >
                Cerrar Sesión
            </Button>   
        </Box>
    </Layout>
  );
};

export default Dashboard;