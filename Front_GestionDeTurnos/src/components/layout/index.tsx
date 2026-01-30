import { Box, Paper, GlobalStyles } from "@mui/material";
import type { ReactNode } from "react";
import SideDrawer from "../side-drawer";
import { useLocation } from "react-router-dom";
import { colors } from "../../config/colors";

type Props = {
  children: ReactNode;
  paddingTop?: number;
  paddingBottom?: number;
  maxWidth?: number | string;
  sx?: any;
};

const Layout = ({
  children,
  maxWidth = 500,
  sx = {},
}: Props) => {
  const location = useLocation();
  // const isMobile = useIsMobile();
  const hiddenRoutes = ["/", "/registro", "/forgotPass","/error"];
  const subscriptionPaymentRoute = "/subscription/payment";

    // añadí aquí las rutas relativas que deben ocultar el menú
  const relativeHideList = [
    "/newPassword",
    //"/otraRuta",
    // agrega más rutas aquí...
  ];

  const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hashPath = location.hash ? location.hash.replace(/^#/, "") : "";
  const pathToCheck = `${location.pathname}${hashPath}${location.search || ""}`;

  // crea una regex que detecta cualquiera de las rutas como segmento (soporta subrutas)
  const pattern = new RegExp(
    `(^|/)(${relativeHideList.map(r => escapeRegExp(r.replace(/^\//, ""))).join("|")})(/|$)`,
    "i"
  );
  const hideMenuUrlRelativas = pattern.test(pathToCheck);

  const shouldShowDrawer = !hiddenRoutes.includes(location.pathname) && !hideMenuUrlRelativas && !location.pathname.startsWith(subscriptionPaymentRoute);

 
  return (
    <>
      <GlobalStyles styles={{ body: { margin: 0 } }} />
      <Box
        sx={{
          //backgroundImage: `url(${fondo})`,
          background: colors.fondoPrincipal,
          backgroundSize: "cover",
          backgroundAttachment: "fixed",
          minHeight: "100vh",
          overflowY: "auto",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "stretch",
          height: "auto",
          textAlign: "center",
        }}
      >
      {shouldShowDrawer  && <SideDrawer />}
      <Box
        component="main"
        sx={{
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          p: { xs: 2, sm: 4 },
          pl: { md: shouldShowDrawer && !hideMenuUrlRelativas? `calc(250px + 32px)` : 4 },
          pt: { xs: 8, sm: 10, md: 3 },
        }}
      >
        <Paper
          elevation={6}
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            maxWidth: maxWidth,
            width: "100%",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(12px)",
            borderRadius: 3,
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
            color: "white",
            ...sx,
          }}
        >
          {
            children
        }
        </Paper>
      </Box>
      </Box>
    </>
  );
};

export default Layout;
