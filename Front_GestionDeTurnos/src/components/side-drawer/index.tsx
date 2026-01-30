import {
  Box,
  Drawer,
  Typography,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Collapse,
} from "@mui/material";
//import DashboardIcon from "@mui/icons-material/Dashboard";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import EventNoteIcon from "@mui/icons-material/EventNote";
import EventIcon from "@mui/icons-material/Event"; 
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import BuildIcon from "@mui/icons-material/Build";
import StorefrontIcon from "@mui/icons-material/Storefront";
import MenuIcon from "@mui/icons-material/Menu";
import Tooltip from "@mui/material/Tooltip";
import PersonIcon from "@mui/icons-material/Person";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import BlockIcon from "@mui/icons-material/Block";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import { type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useGlobalStore } from "../../stores/global";
import { useState, useEffect } from "react";
import type { Modulo } from "../../models/Modulo";
import { MODULOS } from "../../models/Modulo";
import { colors } from "../../config/colors";

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return isMobile;
};

const SideDrawer = () => {
  //const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [openTurnosMenu, setOpenTurnosMenu] = useState(false);
  const usuario = useGlobalStore((state) => state.user);
  const resetUserState = useGlobalStore((state) => state.resetCargaDatosState);
  // Usar módulos hardcodeados en lugar del store
  const modulos: Modulo[] = MODULOS;
  const isMobile = useIsMobile();



  // Módulos que deben agruparse bajo "Turnos"
  const turnosSubModulos = ["Calendario", "Calendarios", "Bloqueos", "Feriados"];

  const iconMap: { [key: string]: ReactNode } = {
    Dashboard: <MenuIcon />,
    Turnos: <EventIcon  />,
    Calendario: <CalendarMonthIcon />,
    Calendarios: <CalendarMonthIcon />,
    Bloqueos: <BlockIcon />,
    Feriados: <EventBusyIcon />,
    Servicios: <BuildIcon />,
    Sucursales: <StorefrontIcon />,
    Empleados: <PersonIcon/>,
    Configuracion: <SettingsIcon />,
  };

  const toggleDrawer = (state: boolean) => () => {
    setOpen(state);
  };

  const handleLogout = () => {
    resetUserState();
    // resetLocalModulos(); // No necesario con módulos hardcodeados
    navigate("/");
  };

  const handleNavigate = (path: string) => {
    // Normalizar nombres de módulos a rutas
    // Remover barra inicial si existe
    const cleanPath = path.startsWith("/") ? path.slice(1) : path;
    
    const routeMap: { [key: string]: string } = {
      "Calendario": "/calendario",
      "Calendarios": "/calendario",
      "Bloqueos": "/bloqueos",
      "Feriados": "/feriados",
    };
    
    // Buscar en el mapa o usar el path limpio en minúsculas
    const normalizedPath = routeMap[cleanPath] || `/${cleanPath.toLowerCase()}`;
    navigate(normalizedPath);
  };

  const drawerContent = (
    <Box
      sx={{
        width: 250,
        p: 2,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: "rgba(5, 5, 5, 0.64)",
        color: colors.fondoPrincipal,
        fontWeight: "bold",
      }}
      role="presentation"
    >
      <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold"}}>
        Perfil
      </Typography>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.2)" }} />

      <Box
        sx={{
          mt: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            backgroundColor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden", // 👈 CLAVE
            mb: 1,
          }}
        >
           <img
              src="../src/assets/image.png" // ruta a tu imagen
              alt="Logo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover", // llena el círculo
              }}
            />
        </Box>
        
        <Typography variant="subtitle1" sx={{fontWeight: "bold"}}>
          {usuario ? `${usuario.nombre} ${usuario.apellido}` : "Usuario"}
        </Typography>
      </Box>

      {/* Acciones rápidas */}
      <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 2 }}>
        <Tooltip title="Ajustes">
          <IconButton sx={{ color: "white" }}>
            <SettingsIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Cerrar sesión">
          <IconButton sx={{ color: "white" }} onClick={handleLogout}>
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.2)" }} />

      <List sx={{ mt: 2 }}>
        {!usuario || (modulos.length === 0 && !!usuario) ? ( 
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              color: "white",
              py: 2,
            }}
          >
            <CircularProgress color="inherit" size={24} />
            <Typography variant="caption" sx={{ mt: 1 }}>
              Cargando módulos...
            </Typography>
          </Box>
        ) : (
          <>
            {modulos?.map((modulo: Modulo) => {
              // Verificar si este módulo es "Turnos"
              if (modulo.nombre === "Turnos") {
                // Obtener los sub-módulos relacionados con Turnos
                const subModulos = modulos.filter((m) => 
                  turnosSubModulos.includes(m.nombre)
                );
                
                return (
                  <Box key={modulo.id}>
                    <ListItem disablePadding>
                      <ListItemButton
                        onClick={() => setOpenTurnosMenu(!openTurnosMenu)}
                      >
                        <ListItemIcon sx={{ color: "white" }}>
                          {iconMap[modulo.nombre] || <EventIcon />}
                        </ListItemIcon>
                        <ListItemText
                          primary={modulo.nombre}
                          primaryTypographyProps={{ sx: { color: "white" } }}
                        />
                        <ExpandMoreIcon sx={{ color: "white" }} />
                      </ListItemButton>
                    </ListItem>
                    <Collapse in={openTurnosMenu} timeout="auto" unmountOnExit>
                      <List component="div" disablePadding>
                        {subModulos.map((subModulo) => (
                          <ListItem key={subModulo.id} disablePadding>
                            <ListItemButton
                              sx={{ pl: 4 }}
                              onClick={() => handleNavigate(subModulo.nombre)}
                            >
                              <ListItemIcon sx={{ color: "white" }}>
                                {iconMap[subModulo.nombre] || <EventNoteIcon />}
                              </ListItemIcon>
                              <ListItemText
                                primary={subModulo.nombre}
                                primaryTypographyProps={{ sx: { color: "white" } }}
                              />
                            </ListItemButton>
                          </ListItem>
                        ))}
                      </List>
                    </Collapse>
                  </Box>
                );
              }
              
              // Si el módulo es uno de los sub-módulos de Turnos, no lo mostramos aquí
              // (ya se mostrará dentro del menú desplegable de Turnos)
              if (turnosSubModulos.includes(modulo.nombre)) {
                return null;
              }
              
              // Para los demás módulos, mostrarlos normalmente
              return (
                <ListItem key={modulo.id} disablePadding>
                  <ListItemButton
                    onClick={() => handleNavigate(`/${modulo.nombre}`)}
                  >
                    <ListItemIcon sx={{ color: "white" }}>
                      {iconMap[modulo.nombre] || <EventNoteIcon />}
                    </ListItemIcon>
                    <ListItemText
                      primary={modulo.nombre}
                      primaryTypographyProps={{ sx: { color: "white" } }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
            
          
          </>
        )}
      </List>

      <Box sx={{ flexGrow: 1 }} />
  

    </Box>
  );

  if (isMobile) {
    return (
      <>
        <IconButton
          onClick={toggleDrawer(true)}
          sx={{ position: "absolute", top: 16, left: 16, color: "white" }}
        >
          <MenuIcon />
        </IconButton>
        <Drawer
          anchor="left"
          open={open}
          onClose={toggleDrawer(false)}
          PaperProps={{
            sx: {
              backgroundColor: "rgba(255,255,255,0.05)",
              backdropFilter: "blur(10px)",
              color: "white",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </>
    );
  }

  return (
    <Drawer
      variant="permanent"
      PaperProps={{
        sx: { backgroundColor: "transparent", borderRight: "none", color: "white" },
      }}
      open
    >
      {drawerContent}
    </Drawer>
  );
};

export default SideDrawer;
