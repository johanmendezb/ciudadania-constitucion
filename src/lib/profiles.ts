export const PROFILE_IDS = [
  "ciudadano",
  "trabajador",
  "independiente",
  "empresa",
  "afiliado-caja",
  "servidor-publico",
  "hogar",
  "pensionado",
] as const;
export type ProfileId = (typeof PROFILE_IDS)[number];

export type Profile = {
  id: ProfileId;
  /** Texto de la tarjeta, en primera persona. */
  label: string;
  /** Una linea para la tarjeta. */
  hint: string;
  /** Titulo de la pagina del perfil. */
  title: string;
  intro: string;
  /** Palabras que sugieren que un ejemplo (persona) corresponde a este perfil. */
  keywords: string[];
};

export const PROFILES: Profile[] = [
  {
    id: "ciudadano",
    label: "Ciudadano o ciudadana",
    hint: "Todas las personas: cambios al Estado, tus derechos y el poder del Presidente",
    title: "Si eres ciudadano o ciudadana",
    intro: "Aquí ves los temas del proyecto que tocan a todas las personas: los poderes del Presidente, la organización del Estado y tus derechos.",
    keywords: ["ciudadano", "ciudadana", "persona", "usuario", "usuaria"],
  },
  {
    id: "trabajador",
    label: "Soy trabajador o trabajadora",
    hint: "Tengo un empleo con contrato y salario.",
    title: "Si eres trabajador o trabajadora",
    intro: "Aquí ves los temas del proyecto que podrían tocar tu salario, tus aportes o tu empleo, con ejemplos de personas como tú.",
    keywords: ["trabajador", "trabajadora", "empleado", "empleada", "asalariad", "salario"],
  },
  {
    id: "independiente",
    label: "Soy independiente o contratista",
    hint: "Trabajo por mi cuenta o con contrato de prestación de servicios.",
    title: "Si eres independiente o contratista",
    intro: "Aquí ves los temas del proyecto que podrían cambiar lo que declaras, cotizas o pagas cuando trabajas por tu cuenta.",
    keywords: ["independiente", "contratista", "prestación de servicios", "freelance", "cuenta propia"],
  },
  {
    id: "empresa",
    label: "Tengo una empresa",
    hint: "Soy empleador o dueño de un negocio, pequeño o grande.",
    title: "Si tienes una empresa",
    intro: "Aquí ves los temas del proyecto que podrían cambiar los impuestos, los aportes o los costos de nómina de un negocio.",
    keywords: ["empresa", "empleador", "pyme", "microempresa", "sociedad", "negocio", "empresaria", "empresario"],
  },
  {
    id: "afiliado-caja",
    label: "Estoy afiliado a una caja de compensación",
    hint: "Recibo subsidios, cuota monetaria, recreación o crédito de una caja.",
    title: "Si estás afiliado a una caja de compensación",
    intro: "Aquí ves los temas del proyecto que podrían cambiar los servicios y subsidios que recibes de tu caja de compensación.",
    keywords: ["caja", "afiliado", "afiliada", "subsidio", "cuota monetaria", "beneficiario"],
  },
  {
    id: "servidor-publico",
    label: "Soy servidor público",
    hint: "Trabajo para el Estado o tengo contrato con una entidad pública.",
    title: "Si eres servidor público",
    intro: "Aquí ves los temas del proyecto que podrían tocar la organización del Estado y a quienes trabajan en él.",
    keywords: ["servidor", "servidora", "funcionario", "funcionaria", "empleado público", "entidad pública", "Estado"],
  },
  {
    id: "hogar",
    label: "Pienso en mi hogar y mis compras",
    hint: "Quiero saber si cambian los precios o los gastos de mi familia.",
    title: "Si piensas en tu hogar y tus compras",
    intro: "Aquí ves los temas del proyecto que podrían tocar los gastos de una familia, como impuestos al consumo o servicios.",
    keywords: ["hogar", "familia", "consumidor", "consumidora", "compras"],
  },
  {
    id: "pensionado",
    label: "Soy pensionado o pensionada",
    hint: "Recibo una pensión o cotizo para tenerla.",
    title: "Si eres pensionado o pensionada",
    intro: "Aquí ves los temas del proyecto que podrían tocar tu mesada, tu aporte a salud o tus impuestos.",
    keywords: ["pensionado", "pensionada", "pensión", "mesada", "jubilado"],
  },
];

export function getProfile(id: string): Profile | undefined {
  return PROFILES.find((p) => p.id === id);
}
