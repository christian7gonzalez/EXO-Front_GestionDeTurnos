import { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Grid,
  Button,
  Typography,
  CircularProgress,
  TextField,
  FormLabel,
  Alert,
} from "@mui/material";
import { useGlobalStore } from "../../../stores/global";
import api from "../../../api/utils/axios";
import { getApiErrorMessage } from "../../../api/utils/error-handler";

type PaymentFormProps = {
  mode?: "register" | "payment";
  buttonText?: string;
  idSuscripcion?: string;
};

const PaymentForm = ({ 
  mode = "register", 
  buttonText,
  idSuscripcion 
}: PaymentFormProps) => {
  const KEY_MP = import.meta.env.VITE_KEY_MP;
  const navigate = useNavigate();
  const [registerLoading, setRegisterLoading] = useState(false);


  // Detectar si estamos en localhost
  const isLocalhost = useMemo(() => {
    const gatewayUrl = import.meta.env.VITE_GATEWAY_URL || "";
    return gatewayUrl.includes("localhost") || gatewayUrl.includes("127.0.0.1");
  }, []);

  const [loading, setLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const setFormField = useGlobalStore((state) => state.setFormField);
  const priceSuscription = useGlobalStore((state) => state.priceSuscription);
  const formData = useGlobalStore((state) => state.formData);

  const [cardholderName, setCardholderName] = useState("");
  const [cardholderEmail, setCardholderEmail] = useState("");
  const [identificationNumber, setIdentificationNumber] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const cardFormRef = useRef<any>(null);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  const formStateRef = useRef({
    formData,
    priceSuscription,
    setFormField,
  });

  useEffect(() => {
    formStateRef.current.formData = formData;
    formStateRef.current.priceSuscription = priceSuscription;
    formStateRef.current.setFormField = setFormField;
  }, [formData, priceSuscription, setFormField]);

  useEffect(() => {
    // Verificar si el script ya está cargado
    if ((window as any).MercadoPago) {
      console.log("MercadoPago SDK ya está cargado");
      setIsScriptLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://sdk.mercadopago.com/js/v2";
    script.async = true;
    
    script.onload = () => {
      console.log("Script de MercadoPago cargado correctamente");
      if ((window as any).MercadoPago) {
        setIsScriptLoaded(true);
      } else {
        console.error("MercadoPago SDK no está disponible después de cargar el script");
      }
    };
    
    script.onerror = (error) => {
      console.error("Error al cargar el script de MercadoPago:", error);
      alert("Error al cargar el SDK de MercadoPago. Verifica tu conexión a internet.");
    };

    document.body.appendChild(script);

    return () => {
      // Solo remover si el script fue agregado exitosamente
      if (script.parentNode) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    // Se espera a que el script esté cargado y que se haya seleccionado un plan de pago.
    if (isScriptLoaded && Number(priceSuscription) > 0) {
      // Verificar que MercadoPago esté disponible
      if (!(window as any).MercadoPago) {
        console.error("MercadoPago no está disponible");
        return;
      }

      // Verificar que la clave esté disponible
      if (!KEY_MP) {
        console.error("VITE_KEY_MP no está definida");
        alert("Error de configuración: La clave de MercadoPago no está disponible");
        return;
      }

      console.log("Inicializando MercadoPago...");
      console.log("Entorno:", import.meta.env.MODE);
      console.log("Gateway URL:", import.meta.env.VITE_GATEWAY_URL);
      console.log("Es localhost:", isLocalhost);
      console.log("Precio de suscripción:", priceSuscription);
      
      // Función para inicializar el formulario
      const initializeForm = () => {
        // Verificar que los elementos DOM existan antes de inicializar
        const formElement = document.getElementById("form-checkout");
        const cardNumberElement = document.getElementById("form-checkout__cardNumber");
        
        if (!formElement || !cardNumberElement) {
          console.warn("Elementos del formulario no encontrados aún. Reintentando...");
          return false;
        }

        try {
          const mp = new (window as any).MercadoPago(KEY_MP);
          console.log("Instancia de MercadoPago creada correctamente");

          // Convertir el precio a número para el amount
          const amountValue = Number(priceSuscription);
          if (isNaN(amountValue) || amountValue <= 0) {
            console.error("Precio de suscripción inválido:", priceSuscription);
            return false;
          }

          // Configuración del formulario de tarjeta
          const cardFormConfig: any = {
            amount: amountValue.toString(),
            iframe: true,
            form: {
              id: "form-checkout",
              cardNumber: { 
                id: "form-checkout__cardNumber",
                placeholder: "Número de tarjeta"
              },
              expirationDate: { 
                id: "form-checkout__expirationDate",
                placeholder: "MM/AA"
              },
              securityCode: { 
                id: "form-checkout__securityCode",
                placeholder: "CVV"
              },
              cardholderName: { id: "form-checkout__cardholderName" },
              issuer: { id: "form-checkout__issuer" },
              installments: { id: "form-checkout__installments" },
              identificationType: { id: "form-checkout__identificationType" },
              identificationNumber: { id: "form-checkout__identificationNumber" },
              cardholderEmail: { id: "form-checkout__cardholderEmail" },
            },
          customization: {
            base: {
              color: "#000000",
              fontSize: "16px",
              fontFamily: "Roboto, sans-serif",
              "::placeholder": {
                color: "#999999",
                opacity: 1,
              },
            },
            error: {
              color: "#d32f2f",
            },
            focus: {
              color: "#1976d2",
            },
          },
          callbacks: {
            onFormMounted: (error: any) => {
              if (error) {
                console.error("Error al montar formulario de MercadoPago:", error);
                console.error("Detalles:", JSON.stringify(error, null, 2));
                alert(`Error al cargar el formulario de pago: ${error.message || "Error desconocido"}`);
                return;
              }
              console.log("Formulario de pago montado correctamente.");
              console.log("Precio configurado:", priceSuscription);
              
              // Marcar como listo inmediatamente cuando el formulario se monta
              setIsReady(true);
              
              // Verificar que los elementos existan y tengan iframes
              // Esperar un poco más para asegurar que los iframes se rendericen
              setTimeout(() => {
                const cardNumberDiv = document.getElementById("form-checkout__cardNumber");
                const expirationDiv = document.getElementById("form-checkout__expirationDate");
                const securityDiv = document.getElementById("form-checkout__securityCode");
                
                console.log("Verificando elementos del DOM:", {
                  cardNumber: {
                    exists: !!cardNumberDiv,
                    hasIframe: cardNumberDiv?.querySelector("iframe") !== null,
                    iframe: cardNumberDiv?.querySelector("iframe"),
                    children: cardNumberDiv?.children.length || 0,
                    innerHTML: cardNumberDiv?.innerHTML.substring(0, 100),
                  },
                  expirationDate: {
                    exists: !!expirationDiv,
                    hasIframe: expirationDiv?.querySelector("iframe") !== null,
                    children: expirationDiv?.children.length || 0,
                  },
                  securityCode: {
                    exists: !!securityDiv,
                    hasIframe: securityDiv?.querySelector("iframe") !== null,
                    children: securityDiv?.children.length || 0,
                  },
                });
                
                // Verificar estilos de los contenedores y iframes
                if (cardNumberDiv) {
                  const styles = window.getComputedStyle(cardNumberDiv);
                  const iframe = cardNumberDiv.querySelector("iframe");
                  
                  console.log("Estilos del contenedor cardNumber:", {
                    display: styles.display,
                    position: styles.position,
                    zIndex: styles.zIndex,
                    pointerEvents: styles.pointerEvents,
                    overflow: styles.overflow,
                    width: styles.width,
                    height: styles.height,
                  });
                  
                  if (iframe) {
                    const iframeStyles = window.getComputedStyle(iframe);
                    console.log("Estilos del iframe cardNumber:", {
                      display: iframeStyles.display,
                      position: iframeStyles.position,
                      zIndex: iframeStyles.zIndex,
                      pointerEvents: iframeStyles.pointerEvents,
                      width: iframeStyles.width,
                      height: iframeStyles.height,
                      opacity: iframeStyles.opacity,
                    });
                    
                    // Forzar estilos en el iframe si es necesario
                    (iframe as HTMLElement).style.pointerEvents = "auto";
                    (iframe as HTMLElement).style.zIndex = "10";
                  } else {
                    console.warn("⚠️ No se encontró iframe en cardNumber después de 500ms");
                  }
                }
                
                // Verificar si hay elementos superpuestos
                if (cardNumberDiv) {
                  const rect = cardNumberDiv.getBoundingClientRect();
                  const elementAtPoint = document.elementFromPoint(
                    rect.left + rect.width / 2,
                    rect.top + rect.height / 2
                  );
                  console.log("Elemento en el centro del contenedor:", {
                    element: elementAtPoint,
                    tagName: elementAtPoint?.tagName,
                    id: elementAtPoint?.id,
                    className: elementAtPoint?.className,
                  });
                }
                
                // Verificar que al menos un iframe esté presente
                const hasAnyIframe = cardNumberDiv?.querySelector("iframe") || 
                                    expirationDiv?.querySelector("iframe") || 
                                    securityDiv?.querySelector("iframe");
                
                if (!hasAnyIframe) {
                  console.error("⚠️ ADVERTENCIA: No se encontraron iframes de MercadoPago después de 1.5 segundos.");
                  console.error("Esto puede indicar un problema con la carga del SDK de MercadoPago.");
                } else {
                  console.log("✓ Iframes de MercadoPago detectados correctamente");
                  
                  // Asegurar que los iframes sean visibles con estilos mejorados
                  [cardNumberDiv, expirationDiv, securityDiv].forEach((div) => {
                    if (div) {
                      const iframe = div.querySelector("iframe");
                      if (iframe) {
                        // Forzar visibilidad y estilos del iframe
                        const iframeEl = iframe as HTMLElement;
                        iframeEl.style.display = "block";
                        iframeEl.style.visibility = "visible";
                        iframeEl.style.opacity = "1";
                        iframeEl.style.width = "100%";
                        iframeEl.style.height = "40px";
                        iframeEl.style.minHeight = "40px";
                        iframeEl.style.border = "none";
                        iframeEl.style.background = "#ffffff";
                        iframeEl.style.color = "#000000";
                        iframeEl.style.margin = "0";
                        iframeEl.style.padding = "0";
                      }
                      // Asegurar que el contenedor sea visible con estilos mejorados
                      const divEl = div as HTMLElement;
                      divEl.style.display = "block";
                      divEl.style.visibility = "visible";
                      divEl.style.opacity = "1";
                      divEl.style.background = "#ffffff";
                      divEl.style.border = "2px solid rgba(25, 118, 210, 0.5)";
                      divEl.style.borderRadius = "4px";
                      divEl.style.padding = "8px 12px";
                      divEl.style.marginBottom = "16px";
                      divEl.style.minHeight = "56px";
                      divEl.style.height = "56px";
                      divEl.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                      divEl.style.overflow = "visible";
                    }
                  });
                }
              }, 1500); // Aumentado a 1.5 segundos para dar más tiempo
              
              setIsReady(true);
            },
            onSubmit: () => {
              console.log("onSubmit del CardForm de MercadoPago llamado");
              // NO prevenir el comportamiento por defecto
              // MercadoPago manejará la generación del token
            },
          onCardTokenReceived: async (error: any, token: any) => {
            setLoading(false);
            setServerError(null); // Limpiar errores anteriores
            console.log('Token recibido:', token);
            
            if (error) {
              console.error("Error al obtener el token:", error);
              const errorMessage = Array.isArray(error) 
                ? error.map((e: any) => e.message).join(", ")
                : (error.message || "Por favor, revisa los datos de tu tarjeta.");
              setServerError(errorMessage);
              return;
            }
            
            // Verificar que el token tenga la estructura correcta
            if (!token || !token.token) {
              console.error("Token inválido recibido:", token);
              setServerError("Error al generar el token de la tarjeta. Por favor, intenta nuevamente.");
              return;
            }
            
            // Si llegamos aquí, el token fue generado exitosamente
            // Nota: getCardFormData() no devuelve el CVV por seguridad, pero el token ya lo incluye
            const cardFormData = cardFormRef.current?.getCardFormData?.() || {};
            
            console.log("Datos del formulario de tarjeta:", {
              hasCardholderName: !!cardFormData.cardholderName,
              hasSecurityCode: !!cardFormData.securityCode,
              securityCodeLength: cardFormData.securityCode?.length || 0,
              hasIdentificationNumber: !!cardFormData.identificationNumber,
              tokenId: token?.token?.substring(0, 20) + "...",
              tokenComplete: !!token.token
            });

            // Si estamos en modo payment, usar el endpoint de pago de suscripción
            if ((mode as string) === "payment" && idSuscripcion) {
              const dni = cardFormData.identificationNumber
                ? Number(cardFormData.identificationNumber)
                : null;
              
              console.log("Procesando pago de suscripción pendiente:", {
                idSuscripcion,
                dni,
                tokenId: token?.token?.substring(0, 20) + "..."
              });
              
              setLoading(true); // Mostrar loading mientras se procesa
       
              return;
            }

            const finalFormData = {
              ...formStateRef.current.formData, 
              cardTokenId: token.token, 
              dni: cardFormData.identificationNumber
                ? Number(cardFormData.identificationNumber)
                : null,
              cardholderEmail: cardholderEmail || formStateRef.current.formData.email, // Usar email del titular o del usuario
            };

            console.log("Enviando datos finales:", finalFormData);

            setRegisterLoading(true);
            setLoading(true);
            setServerError(null);
            
            try {
              const response = await api.post("/v1/Usuario/Registro", finalFormData);
              setShowSuccess(true);
              setServerError(null);
              // Redirigir al dashboard después del registro exitoso
              setTimeout(() => {
                navigate("/dashboard");
              }, 1500);
            } catch (err: any) {
              const errorMsg = getApiErrorMessage(err);
              setServerError(errorMsg);
              setShowSuccess(false);
            } finally {
              setRegisterLoading(false);
              setLoading(false);
            }
          },
          onFetching: (resource: any) => {
            setLoading(true);
            console.log("Buscando recurso...", resource);
            return () => {
              setLoading(false);
            };
          },
          onReady: () => {
            console.log("CardForm está listo y listo para recibir datos");
            setLoading(false);
          },
          },
        };

        // Si estamos en localhost, mostrar advertencia
        if (isLocalhost) {
          console.warn("⚠️ Modo localhost detectado. Los iframes de MercadoPago pueden tener restricciones de seguridad del navegador.");
          console.warn("Si los campos no son interactivos, verifica la consola del navegador para errores de CORS o CSP.");
        }

          // Crear el CardForm
          cardFormRef.current = mp.cardForm(cardFormConfig);

          console.log("CardForm configurado correctamente");
          
          // Esperar un momento para que el CardForm se monte completamente
          setTimeout(() => {
            // Verificar que los iframes se hayan creado
            const cardNumberIframe = document.querySelector("#form-checkout__cardNumber iframe");
            const expirationIframe = document.querySelector("#form-checkout__expirationDate iframe");
            const securityIframe = document.querySelector("#form-checkout__securityCode iframe");
            
            if (cardNumberIframe || expirationIframe || securityIframe) {
              console.log("Iframes de MercadoPago detectados correctamente");
              setIsReady(true);
            } else {
              console.warn("Iframes de MercadoPago no detectados, pero el formulario puede estar inicializado");
              setIsReady(true);
            }
          }, 500);
          
          return true;
        } catch (error) {
          console.error("Error al crear CardForm de MercadoPago:", error);
          alert("Error al inicializar el formulario de pago. Por favor, recarga la página.");
          return false;
        }
      };

      // Esperar a que el componente esté completamente renderizado antes de inicializar
      // Usar requestAnimationFrame para asegurar que el DOM esté listo
      const initTimeout = setTimeout(() => {
        // Intentar inicializar el formulario con reintentos
        let attempts = 0;
        const maxAttempts = 10;
        
        const tryInitialize = () => {
          attempts++;
          if (initializeForm()) {
            return; // Éxito
          }
          
          if (attempts < maxAttempts) {
            console.log(`Reintentando inicialización... Intento ${attempts}/${maxAttempts}`);
            setTimeout(tryInitialize, 500); // Aumentar el tiempo entre intentos
          } else {
            console.error("Error: No se pudo inicializar el formulario después de múltiples intentos");
            alert("Error: No se pudo cargar el formulario de pago. Por favor, recarga la página.");
          }
        };
        
        tryInitialize();
      }, 100); // Pequeño delay para asegurar que el DOM esté listo

      return () => {
        clearTimeout(initTimeout);
      };
    }

    return () => {
      if (cardFormRef.current) {
        try {
          cardFormRef.current?.unmount();
          console.log("CardForm desmontado correctamente");
        } catch (error) {
          console.warn("Error al desmontar CardForm:", error);
        }
      }
    };
  }, [isScriptLoaded, priceSuscription, KEY_MP, isLocalhost, mode, idSuscripcion]);

  const isFormInvalid = useMemo(() => {
    // Validación básica de campos requeridos (texto)
    const paymentFieldsInvalid = !cardholderName || !cardholderEmail || !identificationNumber;

    // En modo payment, solo validar campos de texto
    // Los campos de tarjeta se validarán cuando se intente enviar
    if (mode === "payment") {
      return paymentFieldsInvalid || !isReady;
    }

    // En modo registro, validar campos de texto y registro
    const registrationFieldsInvalid =
      !formData.nombre || !formData.apellido || !formData.email || !formData.pass;

    return paymentFieldsInvalid || registrationFieldsInvalid || !isReady;
  }, [cardholderName, cardholderEmail, identificationNumber, formData, mode, isReady]);


  const commonInputStyles = {
    style: { background: "rgba(255,255,255,0.2)", color: "white" },
  };
  const commonLabelStyles = {
    sx: { color: "white", "&.Mui-focused": { color: "white" } },
  };
  const mpFieldContainerStyle: React.CSSProperties = {
    height: "56px",
    minHeight: "56px",
    width: "100%",
    background: "#ffffff",
    borderRadius: "4px",
    padding: "8px 12px",
    margin: "0 0 16px 0",
    boxSizing: "border-box",
    // Configuración crítica para que los iframes de MercadoPago funcionen
    position: "relative",
    zIndex: 10,
    // Asegurar que los iframes puedan recibir eventos
    pointerEvents: "auto",
    // NO usar display: flex porque interfiere con los iframes de MercadoPago
    // Los iframes necesitan que el contenedor sea un bloque normal
    display: "block",
    visibility: "visible",
    opacity: "1",
    // Permitir que los iframes se rendericen pero sin cortarlos
    overflow: "visible",
    // Asegurar que los iframes hijos sean interactivos
    isolation: "isolate",
    // Borde más visible
    border: "2px solid rgba(25, 118, 210, 0.5)",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  };

  const mpSelectStyle: React.CSSProperties = {
    height: "56px",
    width: "100%",
    background: "#ffffff",
    color: "#000000",
    border: "2px solid rgba(25, 118, 210, 0.5)",
    borderRadius: "4px",
    padding: "0 14px",
    fontSize: "16px",
    appearance: "none",
    cursor: "pointer",
    marginBottom: "16px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    fontWeight: 400,
  };

  return (
    <Box 
      component="form" 
      id="form-checkout"
      onSubmit={(e) => {
        console.log("Submit del form HTML nativo llamado");
        // NO prevenir el comportamiento por defecto - MercadoPago necesita el submit nativo
        // Solo prevenimos si el botón está deshabilitado
        if (!isReady || loading || registerLoading || isFormInvalid) {
          e.preventDefault();
          console.log("Form submit bloqueado - campos no válidos o no listos");
          return;
        }
        // Dejar que MercadoPago maneje el submit normalmente
      }}
      sx={{
        position: "relative",
        zIndex: 1,
        // Asegurar que los iframes de MercadoPago sean interactivos y visibles
        "& #form-checkout__cardNumber iframe, & #form-checkout__expirationDate iframe, & #form-checkout__securityCode iframe": {
          pointerEvents: "auto !important",
          zIndex: "10 !important",
          display: "block !important",
          visibility: "visible !important",
          opacity: "1 !important",
          width: "100% !important",
          height: "40px !important",
          minHeight: "40px !important",
          border: "none !important",
          background: "#ffffff !important",
          color: "#000 !important",
          margin: "0 !important",
          padding: "0 !important",
        },
        // Estilos para los contenedores de iframe
        "& #form-checkout__cardNumber, & #form-checkout__expirationDate, & #form-checkout__securityCode": {
          display: "block !important",
          visibility: "visible !important",
          opacity: "1 !important",
          background: "#ffffff !important",
          border: "2px solid rgba(25, 118, 210, 0.5) !important",
          borderRadius: "4px !important",
          padding: "8px 12px !important",
          marginBottom: "16px !important",
          minHeight: "56px !important",
          height: "56px !important",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1) !important",
        },
        // Estilos para los selects
        "& #form-checkout__issuer, & #form-checkout__identificationType, & #form-checkout__installments": {
          color: "#000000 !important",
          "& option": {
            color: "#000000 !important",
            background: "#ffffff !important",
          },
        },
      }}
    >
      <Typography variant="h6" color="white" gutterBottom>
        Datos de la Tarjeta
      </Typography>
      {isLocalhost && (
        <Typography 
          variant="body2" 
          color="rgba(255, 255, 255, 0.8)" 
          sx={{ mb: 2, fontStyle: "italic" }}
        >
          ⚠️ Modo desarrollo local: Si los campos no responden, verifica la consola del navegador.
        </Typography>
      )}

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <FormLabel sx={{ color: "white", mb: 1, display: "block", fontWeight: 500 }}>
            Número de Tarjeta
          </FormLabel>
          <div
            id="form-checkout__cardNumber"
            style={mpFieldContainerStyle}
          ></div>
        </Grid>
        <Grid item xs={6}>
          <FormLabel sx={{ color: "white", mb: 1, display: "block", fontWeight: 500 }}>
            Fecha de vencimiento
          </FormLabel>
          <div
            id="form-checkout__expirationDate"
            style={mpFieldContainerStyle}
          ></div>
        </Grid>
        <Grid item xs={6}>
          <FormLabel sx={{ color: "white", mb: 1, display: "block", fontWeight: 500 }}>
            Código de seguridad
          </FormLabel>
          <div
            id="form-checkout__securityCode"
            style={mpFieldContainerStyle}
          ></div>
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            id="form-checkout__cardholderName"
            label="Nombre del titular"
            placeholder={cardholderName ? "" : "Ej: Juan Pérez"}
            variant="filled"
            value={cardholderName}
            onChange={(e) => setCardholderName(e.target.value)}
            InputLabelProps={commonLabelStyles}
            InputProps={{
              ...commonInputStyles,
            }}
            FormHelperTextProps={{
              sx: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            id="form-checkout__cardholderEmail"
            label="Email del titular"
            placeholder={cardholderEmail ? "" : "ejemplo@correo.com"}
            type="email"
            variant="filled"
            value={cardholderEmail}
            onChange={(e) => setCardholderEmail(e.target.value)}
            InputLabelProps={commonLabelStyles}
            InputProps={{
              ...commonInputStyles,
            }}
            FormHelperTextProps={{
              sx: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            }}
          />
        </Grid>
        <Grid item xs={12} sm={12}>
          <FormLabel sx={{ color: "white", mb: 1, display: "block", fontWeight: 500 }}>
            Tarjeta
          </FormLabel>
          <select 
            id="form-checkout__issuer" 
            style={mpSelectStyle}
            defaultValue=""
          >
            <option value="" disabled hidden>Seleccione el banco emisor</option>
          </select>
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormLabel sx={{ color: "white", mb: 1, display: "block", fontWeight: 500 }}>
            Tipo de documento
          </FormLabel>
          <select
            id="form-checkout__identificationType"
            style={mpSelectStyle}
            defaultValue=""
          >
            <option value="" disabled hidden>Seleccione tipo</option>
          </select>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="form-checkout__identificationNumber"
            label="Documento"
            placeholder={identificationNumber ? "" : "Ej: 12345678"}
            variant="filled"
            value={identificationNumber}
            onChange={(e) => {
              const numericValue = e.target.value.replace(/[^0-9]/g, "");
              setIdentificationNumber(numericValue);
            }}
            InputLabelProps={commonLabelStyles}
            InputProps={{
              ...commonInputStyles,
            }}
            FormHelperTextProps={{
              sx: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            }}
          />
        </Grid>
        <Grid item xs={12}>
          <FormLabel sx={{ color: "white", mb: 1, display: "block", fontWeight: 500 }}>
            Cuotas
          </FormLabel>
          <select
            id="form-checkout__installments"
            style={mpSelectStyle}
            defaultValue=""
          >
            <option value="" disabled hidden>Seleccione cantidad de cuotas</option>
          </select>
        </Grid>

        {serverError && (
          <Grid item xs={12}>
            <Alert severity="error" sx={{ mt: 2 }}>
              {serverError}
            </Alert>
          </Grid>
        )}

        {showSuccess && (
          <Grid item xs={12}>
            <Alert severity="success" sx={{ mt: 2 }}>
              {mode === "payment" 
                ? "Pago procesado exitosamente. Redirigiendo..."
                : "Registro exitoso. Redirigiendo..."}
            </Alert>
          </Grid>
        )}

        <Grid item xs={12}>
          <Button
            type="submit"
            id="form-checkout__submit"
            fullWidth
            variant="contained"
            disabled={!isReady || loading || registerLoading || isFormInvalid}
            sx={{
              mt: 2,
              py: 1.5,
              fontSize: "1rem",
              fontWeight: 600,
              backgroundColor: isReady && !isFormInvalid ? "#1976d2" : "rgba(255,255,255,0.3)",
              "&:hover": {
                backgroundColor: isReady && !isFormInvalid ? "#1565c0" : "rgba(255,255,255,0.3)",
              },
              "&:disabled": {
                backgroundColor: "rgba(255,255,255,0.3)",
                color: "rgba(255,255,255,0.5)",
              },
            }}
          >
            {loading || registerLoading
              ? <CircularProgress size={24} color="inherit" /> 
              : buttonText || (mode === "payment" ? "Pagar Suscripción" : "Registrarse")}
          </Button>
        </Grid>
      </Grid>

    </Box>
  );
};

export default PaymentForm;
