import type { ReactNode } from "react";

// Nota técnica sobre el cifrado de formularios ODK/Kobo, en inglés y español.
// Las dos rutas (/notes/odk-rsa y /notas/odk-rsa) pintan este mismo contenido
// con NoteView; si un dato cambia, cambia en los dos idiomas aquí.

export const SITE = "https://diegoquinde.com";
export const PATHS = { en: "/notes/odk-rsa", es: "/notas/odk-rsa" } as const;
export type Lang = keyof typeof PATHS;

const KPI = "https://github.com/kobotoolbox/kpi";
const SPEC = "https://getodk.github.io/xforms-spec/encryption";
const DOCS = "https://docs.getodk.org/encrypted-forms/";

const CODE_TODAY = `<submission action="https://my-server/submission"
            base64RsaPublicKey="MIIBIjANB..."/>`;

const CODE_STEP1 = `<submission action="https://my-server/submission"
            keyWrapAlgorithm="RSA-OAEP-SHA256"
            base64RsaPublicKey="MIIBIjANB..."/>`;

const CODE_STEP2 = `<submission action="https://my-server/submission"
            keyWrapAlgorithm="RSA-OAEP-SHA256+ML-KEM-768"
            base64RsaPublicKey="MIIBIjANB..."
            base64MlKemPublicKey="..."/>`;

const CODE_ENVELOPE = `<data xmlns="http://www.opendatakit.org/xforms/encrypted"
      id="mysurvey" encrypted="yes"
      keyWrapAlgorithm="RSA-OAEP-SHA256+ML-KEM-768">
  <base64EncryptedKey>...</base64EncryptedKey>
  <base64KemCiphertext>...</base64KemCiphertext>
  <encryptedXmlFile>submission.xml.enc</encryptedXmlFile>
  <meta xmlns="http://openrosa.org/xforms">
    <instanceID>uuid:...</instanceID>
  </meta>
</data>`;

export type Note = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  lede: string;
  draft: string;
  otherLang: { label: string; href: string };
  back: string;
  reviewed: { h: string; items: ReactNode[]; after: string };
  how: { h: string; cols: [string, string, string]; rows: [string, string, string][]; after: string };
  evidence: { h: string; items: ReactNode[] };
  why: { h: string; items: ReactNode[] };
  notClaimed: { h: string; items: ReactNode[] };
  proposal: { h: string; items: ReactNode[]; after: string };
  syntax: {
    h: string;
    intro: string;
    steps: { label: string; code: string }[];
    xlsform: ReactNode;
    openH: string;
    open: ReactNode[];
  };
  contact: { h: string; body: ReactNode };
};

export const notes: Record<Lang, Note> = {
  en: {
    metaTitle: "Technical note: RSA-2048 in ODK and KoboToolbox encrypted forms · Diego Quinde",
    metaDescription:
      "ODK encrypted forms, which KoboToolbox supports, wrap each submission's key with RSA and the spec has no way to declare another algorithm. An independent reading of the spec and the Kobo code, with a proposal for hybrid ML-KEM key wrapping.",
    eyebrow: "Technical note · 7 December 2026 · Diego Quinde",
    title: "RSA-2048 in ODK and KoboToolbox encrypted forms",
    lede: "ODK encrypted forms, which KoboToolbox supports, wrap each submission's key with RSA. Anyone who stores those submissions today could decrypt them once a quantum computer can break RSA-2048. This is a long-term design question, not a vulnerability that can be exploited today.",
    draft: "Draft: an independent analysis, not yet reviewed by the ODK or Kobo maintainers.",
    otherLang: { label: "Leer en español", href: PATHS.es },
    back: "← diegoquinde.com",
    reviewed: {
      h: "What was reviewed",
      items: [
        <>
          The <a href={KPI}>kobotoolbox/kpi</a> repository at commit <code>6c8aea7</code>, dated 7
          December 2026.
        </>,
        <>
          The <a href={SPEC}>ODK XForms encryption specification</a> and the{" "}
          <a href={DOCS}>encrypted forms documentation</a>.
        </>,
      ],
      after: "No production deployment was tested and no data was decrypted.",
    },
    how: {
      h: "How the encryption works",
      cols: ["Part", "What it uses", "Post-quantum reading"],
      rows: [
        [
          "Key wrapping",
          "RSA with OAEP padding and SHA-256; the documentation generates 2048-bit keys",
          "Vulnerable to Shor's algorithm",
        ],
        ["Content and attachments", "256-bit AES in CFB mode, a new key for each submission", "Resistant"],
        [
          "Initialization vector",
          "Derived with MD5 from the submission ID and the AES key",
          "A classical point, not a quantum one",
        ],
        [
          "Integrity signature",
          "An MD5 digest encrypted with the same RSA key; optional",
          "Inherits the RSA weakness",
        ],
      ],
      after:
        "Encryption happens on the device that collects the data. The server stores the submission without being able to read it, and only the private key holder can decrypt it.",
    },
    evidence: {
      h: "Evidence in KoboToolbox",
      items: [
        <>
          A form is flagged as encrypted when it carries a public key and a submission URL (
          <code>kobo/apps/openrosa/apps/logger/models/xform.py</code>, method{" "}
          <code>_set_encrypted_field</code>).
        </>,
        <>
          The server stores the <code>submission.xml.enc</code> file next to an XML envelope that
          holds the <code>base64EncryptedKey</code> field.
        </>,
        "In the repository's test submission, that field decodes to 256 bytes, which is a 2048-bit RSA key.",
        "The Python code imports no cryptographic library for this: Kobo transports and stores, it does not encrypt.",
      ],
    },
    why: {
      h: "Why it matters",
      items: [
        "Organizations turn on encryption for their most sensitive forms: health, protection, violence, displaced people.",
        "Those encrypted submissions stay on servers, in backups and in exports for years.",
        "A copy taken today can still be decrypted later if RSA-2048 falls. This is the “harvest now, decrypt later” scenario.",
        "The specification describes only RSA and does not say how to change the algorithm.",
      ],
    },
    notClaimed: {
      h: "What this note does not claim",
      items: [
        "There is no known way to decrypt these submissions today without the private key.",
        "256-bit AES is not in question.",
        "Whether web forms (Enketo) produce encrypted submissions against Kobo was not verified.",
        "How many organizations use encrypted forms is not known.",
      ],
    },
    proposal: {
      h: "Proposal for discussion",
      items: [
        "Add a way for the ODK specification to declare the key-wrapping algorithm, so it can change without breaking existing forms.",
        "Define a hybrid wrapping that combines RSA with ML-KEM, the NIST post-quantum standard (FIPS 203).",
        "Publish guidance for organizations: how long their data must stay confidential, where encrypted copies end up, and how to keep the private key.",
      ],
      after: "All three are the author's proposals, not positions of ODK or Kobo.",
    },
    syntax: {
      h: "Syntax example",
      intro:
        "The proposal adds an attribute that declares the key-wrapping algorithm; when it is absent, the form behaves as it does today. The names are illustrative.",
      steps: [
        {
          label:
            "Today, the form declares only the RSA public key, and no field carries an algorithm or a scheme version:",
          code: CODE_TODAY,
        },
        { label: "Step 1, declare the algorithm without changing the encryption:", code: CODE_STEP1 },
        { label: "Step 2, hybrid wrapping with a second public key:", code: CODE_STEP2 },
        {
          label:
            "The encrypted submission envelope repeats the algorithm and carries the ML-KEM ciphertext next to the RSA-wrapped key:",
          code: CODE_ENVELOPE,
        },
      ],
      xlsform: (
        <>
          In XLSForm this would be two new columns on the <code>settings</code> sheet, next to{" "}
          <code>public_key</code>: <code>key_wrap_algorithm</code> and <code>mlkem_public_key</code>.
        </>
      ),
      openH: "Open questions for reviewers",
      open: [
        "How the two secrets combine into the AES key; someone with cryptography experience should define that.",
        "What an older client that does not know the attribute does: if it ignores it and encrypts with RSA only, protection drops silently.",
        "Whether the server should reject submissions whose algorithm does not match the form's.",
      ],
    },
    contact: {
      h: "Corrections",
      body: (
        <>
          If something here is wrong or out of date, write to{" "}
          <a href="mailto:diego@diegoquinde.com">diego@diegoquinde.com</a> and it will be corrected
          with a dated note.
        </>
      ),
    },
  },

  es: {
    metaTitle: "Nota técnica: RSA-2048 en los formularios cifrados de ODK y KoboToolbox · Diego Quinde",
    metaDescription:
      "Los formularios cifrados de ODK, que KoboToolbox soporta, envuelven la clave de cada envío con RSA y la especificación no permite declarar otro algoritmo. Lectura independiente de la especificación y del código de Kobo, con una propuesta de envoltura híbrida con ML-KEM.",
    eyebrow: "Nota técnica · 7 de diciembre de 2026 · Diego Quinde",
    title: "RSA-2048 en los formularios cifrados de ODK y KoboToolbox",
    lede: "Los formularios cifrados de ODK, que KoboToolbox soporta, envuelven la clave de cada envío con RSA. Quien guarde hoy esos envíos podrá descifrarlos cuando exista un computador cuántico capaz de romper RSA-2048. Es un tema de diseño a futuro, no una vulnerabilidad explotable hoy.",
    draft: "Borrador: análisis independiente, pendiente de revisión por los mantenedores de ODK y Kobo.",
    otherLang: { label: "Read in English", href: PATHS.en },
    back: "← diegoquinde.com",
    reviewed: {
      h: "Qué se revisó",
      items: [
        <>
          El repositorio <a href={KPI}>kobotoolbox/kpi</a> en su commit <code>6c8aea7</code> del 7 de
          diciembre de 2026.
        </>,
        <>
          La <a href={SPEC}>especificación de cifrado de ODK XForms</a> y la{" "}
          <a href={DOCS}>documentación de formularios cifrados</a>.
        </>,
      ],
      after: "No se probó ninguna instalación en producción ni se descifró ningún dato.",
    },
    how: {
      h: "Cómo funciona el cifrado",
      cols: ["Pieza", "Qué usa", "Lectura postcuántica"],
      rows: [
        [
          "Envoltura de la clave",
          "RSA con relleno OAEP y SHA-256; la documentación genera claves de 2048 bits",
          "Vulnerable al algoritmo de Shor",
        ],
        ["Contenido y adjuntos", "AES de 256 bits en modo CFB, una clave nueva por envío", "Resistente"],
        [
          "Vector inicial",
          "Derivado con MD5 del identificador del envío y la clave AES",
          "Punto clásico, no cuántico",
        ],
        [
          "Firma de integridad",
          "Resumen MD5 cifrado con la misma clave RSA; es opcional",
          "Hereda la debilidad de RSA",
        ],
      ],
      after:
        "El cifrado ocurre en el dispositivo que recoge los datos. El servidor guarda el envío sin poder leerlo, y solo quien tiene la clave privada lo descifra.",
    },
    evidence: {
      h: "Evidencia en KoboToolbox",
      items: [
        <>
          Un formulario se marca como cifrado cuando trae una clave pública y una URL de envío (
          <code>kobo/apps/openrosa/apps/logger/models/xform.py</code>, método{" "}
          <code>_set_encrypted_field</code>).
        </>,
        <>
          El servidor almacena el archivo <code>submission.xml.enc</code> junto a un sobre XML con el
          campo <code>base64EncryptedKey</code>.
        </>,
        "En el envío de prueba del repositorio, ese campo decodifica a 256 bytes, es decir, una clave RSA de 2048 bits.",
        "El código Python no importa ninguna librería criptográfica para esto: Kobo transporta y guarda, no cifra.",
      ],
    },
    why: {
      h: "Por qué importa",
      items: [
        "Las organizaciones activan el cifrado justo en sus formularios más sensibles: salud, protección, violencia, personas desplazadas.",
        "Esos envíos cifrados quedan guardados durante años en servidores, respaldos y exportaciones.",
        "Una copia obtenida hoy sigue siendo descifrable en el futuro si RSA-2048 cae. Es el escenario «cosechar ahora, descifrar después».",
        "La especificación solo describe RSA y no menciona cómo cambiar de algoritmo.",
      ],
    },
    notClaimed: {
      h: "Qué no afirma esta nota",
      items: [
        "No hay forma conocida de descifrar estos envíos hoy sin la clave privada.",
        "AES de 256 bits no está en cuestión.",
        "No se verificó si los formularios web (Enketo) generan envíos cifrados contra Kobo.",
        "No se sabe cuántas organizaciones usan formularios cifrados.",
      ],
    },
    proposal: {
      h: "Propuesta para discusión",
      items: [
        "Añadir a la especificación de ODK una forma de declarar el algoritmo de envoltura, para poder cambiarlo sin romper formularios existentes.",
        "Definir una envoltura híbrida que combine RSA con ML-KEM, el estándar postcuántico de NIST (FIPS 203).",
        "Publicar una guía para organizaciones: cuánto tiempo deben seguir confidenciales sus datos, dónde quedan copias cifradas y cómo custodiar la clave privada.",
      ],
      after: "Las tres son propuestas del autor, no posiciones de ODK ni de Kobo.",
    },
    syntax: {
      h: "Ejemplo de sintaxis",
      intro:
        "La propuesta añade un atributo que declara el algoritmo de envoltura; si falta, el formulario se comporta como hoy. Los nombres son ilustrativos.",
      steps: [
        {
          label:
            "Hoy, el formulario declara solo la clave pública RSA y no hay ningún campo de algoritmo ni de versión del esquema:",
          code: CODE_TODAY,
        },
        { label: "Paso 1, declarar el algoritmo sin cambiar el cifrado:", code: CODE_STEP1 },
        { label: "Paso 2, envoltura híbrida con una segunda clave pública:", code: CODE_STEP2 },
        {
          label:
            "El sobre del envío cifrado repite el algoritmo y lleva el texto cifrado de ML-KEM junto a la clave envuelta con RSA:",
          code: CODE_ENVELOPE,
        },
      ],
      xlsform: (
        <>
          En XLSForm serían dos columnas nuevas en la hoja <code>settings</code>, junto a{" "}
          <code>public_key</code>: <code>key_wrap_algorithm</code> y <code>mlkem_public_key</code>.
        </>
      ),
      openH: "Preguntas abiertas para quien revise",
      open: [
        "Cómo se combinan los dos secretos para obtener la clave AES; eso lo debe definir alguien con experiencia en criptografía.",
        "Qué hace un cliente antiguo que no conoce el atributo: si lo ignora y cifra solo con RSA, la protección baja sin aviso.",
        "Si el servidor debe rechazar envíos cuyo algoritmo no coincide con el del formulario.",
      ],
    },
    contact: {
      h: "Correcciones",
      body: (
        <>
          Si algo aquí está mal o desactualizado, escribe a{" "}
          <a href="mailto:diego@diegoquinde.com">diego@diegoquinde.com</a> y se corregirá con una
          nota fechada.
        </>
      ),
    },
  },
};
