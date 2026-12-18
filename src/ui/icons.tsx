import type { ReactNode } from "react";
import type { ProfileId } from "@/lib/profiles";

/** Iconos SVG en linea (sin fuente de iconos ni CDN). Decorativos: el texto siempre acompana. */
function Svg({ children, size = 28 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export type IconName = ProfileId | "persona" | "reloj" | "info" | "alerta" | "libro" | "balanza" | "flecha" | "menu" | "cerrar" | "lupa" | "si" | "no" | "calculo" | "cartera" | "columnas" | "impacto" | "correo" | "documento" | "microfono" | "voto" | "compartir" | "idea" | "usuarios" | "externo";

export function Icon({ name, size }: { name: IconName; size?: number }) {
  switch (name) {
    case "trabajador":
      return <Svg size={size}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /><path d="M3 13h18" /></Svg>;
    case "independiente":
      return <Svg size={size}><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 20h20" /></Svg>;
    case "empresa":
      return <Svg size={size}><path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" /><path d="M14 10h5a1 1 0 0 1 1 1v10" /><path d="M8 8h2M8 12h2M8 16h2M2 21h20" /></Svg>;
    case "afiliado-caja":
      return <Svg size={size}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></Svg>;
    case "servidor-publico":
      return <Svg size={size}><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" /><path d="M3 21h18" /></Svg>;
    case "hogar":
      return <Svg size={size}><path d="M3 11 12 3l9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></Svg>;
    case "pensionado":
      return <Svg size={size}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg>;
    case "ciudadano":
    case "persona":
      return <Svg size={size}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg>;
    case "reloj":
      return <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
    case "info":
      return <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></Svg>;
    case "alerta":
      return <Svg size={size}><path d="M12 3 2 20h20L12 3z" /><path d="M12 10v5M12 17.5v.5" /></Svg>;
    case "libro":
      return <Svg size={size}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z" /><path d="M4 21h15" /></Svg>;
    case "balanza":
      return <Svg size={size}><path d="M12 3v18M6 21h12M5 7h14" /><path d="M5 7 2 14a3 3 0 0 0 6 0L5 7zM19 7l-3 7a3 3 0 0 0 6 0l-3-7z" /></Svg>;
    case "flecha":
      return <Svg size={size}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
    case "menu":
      return <Svg size={size}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>;
    case "cerrar":
      return <Svg size={size}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
    case "lupa":
      return <Svg size={size}><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></Svg>;
    case "si":
      return <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="m8 12.5 3 3 5-6" /></Svg>;
    case "no":
      return <Svg size={size}><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></Svg>;
    case "cartera":
      return <Svg size={size}><path d="M4 7a2 2 0 0 1 2-2h11v4" /><path d="M4 7v11a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2z" /><circle cx="16" cy="14.5" r="1.2" /></Svg>;
    case "columnas":
      return <Svg size={size}><path d="M3 9 12 3l9 6" /><path d="M3 9h18" /><path d="M5.5 9v8M10 9v8M14 9v8M18.5 9v8" /><path d="M3 21h18M4 17.5h16" /></Svg>;
    case "impacto":
      return <Svg size={size}><path d="M4 20V13M10 20V8M16 20V4" /><path d="M20 20h-18" /></Svg>;
    case "correo":
      return <Svg size={size}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Svg>;
    case "documento":
      return <Svg size={size}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></Svg>;
    case "microfono":
      return <Svg size={size}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" /></Svg>;
    case "voto":
      return <Svg size={size}><path d="M4 14h16v6H4z" /><path d="m8 14 4-9 4 4-4 5" /></Svg>;
    case "compartir":
      return <Svg size={size}><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" /></Svg>;
    case "idea":
      return <Svg size={size}><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></Svg>;
    case "usuarios":
      return <Svg size={size}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></Svg>;
    case "externo":
      return <Svg size={size}><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Svg>;
    case "calculo":
      return <Svg size={size}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0" /></Svg>;
  }
}

/** Escoge el icono de una persona de ejemplo segun su descripcion. */
export function iconForPersona(persona: string): IconName {
  const p = persona.toLowerCase();
  if (/independiente|contratista|prestaci[oó]n de servicios/.test(p)) return "independiente";
  if (/empresa|empleador|pyme|sociedad|negocio/.test(p)) return "empresa";
  if (/pensionad|jubilad|mesada/.test(p)) return "pensionado";
  if (/caja|afiliad|subsidio/.test(p)) return "afiliado-caja";
  if (/servidor|funcionari|entidad p[uú]blica/.test(p)) return "servidor-publico";
  if (/hogar|familia|consumidor/.test(p)) return "hogar";
  if (/trabajador|empleado|asalariad|salario/.test(p)) return "trabajador";
  return "persona";
}
