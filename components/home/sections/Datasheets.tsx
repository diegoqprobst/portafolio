import Image from "next/image";

// Fichas de muestra de Lumen Studio: piezas de portafolio, no productos en venta.
// Los PDF viven en /public/datasheets y las portadas (página 1) en /public/assets/datasheets.
const SHEETS = [
  {
    slug: "high-bay",
    pdf: "/datasheets/Lumen-Studio_LED-High-Bay_Datasheet.pdf",
    title: { en: "UFO LED High Bay", es: "Campana LED UFO" },
    pages: { en: "2 pages", es: "2 páginas" },
    text: {
      en: "Selectable power and CCT, dimensions and light distribution on two pages.",
      es: "Potencia y CCT seleccionables, dimensiones y distribución de luz en dos páginas.",
    },
    alt: "First page of the UFO LED High Bay sample datasheet",
  },
  {
    slug: "neon-flex",
    pdf: "/datasheets/Lumen-Studio_LED-Neon-Flex_Datasheet.pdf",
    title: { en: "LED Neon Flex", es: "Neón LED flexible" },
    pages: { en: "1 page", es: "1 página" },
    text: {
      en: "Cut interval, connection diagram and load by run length on one page.",
      es: "Medida de corte, diagrama de conexión y consumo según el largo en una página.",
    },
    alt: "LED Neon Flex sample datasheet",
  },
  {
    slug: "dome-pendant",
    pdf: "/datasheets/Lumen-Studio_Dome-Pendant_Datasheet.pdf",
    title: { en: "Dome Pendant 360", es: "Colgante Dome 360" },
    pages: { en: "1 page", es: "1 página" },
    text: {
      en: "Dimensioned drawing, finish and ordering details on one page.",
      es: "Dibujo acotado, acabado y datos de pedido en una página.",
    },
    alt: "Dome Pendant 360 sample datasheet",
  },
];

export default function Datasheets() {
  return (
    <>
      {/* ══════════ SAMPLE DATASHEETS ═══════════════════════════ */}
      <section id="datasheets">
        <div className="section">
          <div className="section-header reveal">
            <div className="section-label">
              <span data-en="">Sample datasheets</span>
              <span data-es="">Fichas de muestra</span>
            </div>
            <h2 className="section-title">
              <span data-en="">Three products, one datasheet template</span>
              <span data-es="">Tres productos, una sola plantilla de ficha</span>
            </h2>
            <p className="section-sub">
              <span data-en="">
                The key figures come first, the drawings carry their dimensions, and
                every value traces back to the source catalog. Open any sheet to read
                the full PDF.
              </span>
              <span data-es="">
                Los datos clave van primero, los dibujos llevan sus medidas y cada
                valor sale del catálogo de origen. Abre cualquier ficha para leer el
                PDF completo, en inglés.
              </span>
            </p>
          </div>

          <ul className="sheets">
            {SHEETS.map((s) => (
              <li key={s.slug}>
                <a className="sheet" href={s.pdf} target="_blank" rel="noopener noreferrer">
                  <span className="sheet-page">
                    <Image
                      src={`/assets/datasheets/${s.slug}.webp`}
                      alt={s.alt}
                      width={1400}
                      height={1812}
                      sizes="(max-width: 760px) calc(100vw - 48px), 350px"
                    />
                  </span>
                  <h3 className="sheet-title">
                    <span data-en="">{s.title.en}</span>
                    <span data-es="">{s.title.es}</span>
                  </h3>
                  <p className="sheet-text">
                    <span data-en="">{s.text.en}</span>
                    <span data-es="">{s.text.es}</span>
                  </p>
                  <span className="sheet-open">
                    <span data-en="">Open PDF, {s.pages.en}</span>
                    <span data-es="">Abrir PDF, {s.pages.es}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <a
            className="catalog-feature reveal"
            href="/datasheets/Lumen-Studio_LED-Profile-Catalog.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="catalog-feature-media">
              <Image
                src="/assets/datasheets/profile-catalog.webp"
                alt="Four pages of the LED profile catalog: cover, profile index, a profile page and a wallpanel page"
                width={1920}
                height={1080}
                sizes="(max-width: 760px) calc(100vw - 48px), 640px"
              />
            </span>
            <div className="catalog-feature-body">
              <span className="catalog-feature-kicker">
                <span data-en="">Client work · Revem, Ecuador</span>
                <span data-es="">Trabajo para cliente · Revem, Ecuador</span>
              </span>
              <h3 className="catalog-feature-title">
                <span data-en="">A 37-page profile catalog, built from one spreadsheet</span>
                <span data-es="">Un catálogo de perfiles de 37 páginas, armado desde una hoja de cálculo</span>
              </h3>
              <span className="catalog-feature-text">
                <span data-en="">
                  32 aluminum LED profiles under 53 codes. Sections traced from the
                  manufacturer&rsquo;s CAD at a stated scale, compatible strips worked out
                  from each channel&rsquo;s inner width, and InDesign rebuilding every page
                  in about five minutes when the data changes.
                </span>
                <span data-es="">
                  32 perfiles de aluminio para cinta LED, con 53 códigos. Cortes tomados
                  del CAD del fabricante a escala indicada, cintas compatibles calculadas
                  según el ancho interior de cada perfil, e InDesign rearmando todas las
                  páginas en unos cinco minutos cuando cambian los datos.
                </span>
              </span>
              <span className="sheet-open">
                <span data-en="">Open PDF, 37 pages</span>
                <span data-es="">Abrir PDF, 37 páginas</span>
              </span>
            </div>
          </a>

          <p className="sheets-note">
            <span data-en="">
              The three datasheets are portfolio samples under the Lumen Studio name,
              not products for sale. Catalog product data and codes © Revem; ambient
              images are illustrative.
            </span>
            <span data-es="">
              Las tres fichas son muestras de portafolio con el nombre Lumen Studio, no
              productos en venta. Datos y códigos del catálogo © Revem; las fotos de
              ambiente son ilustrativas.
            </span>
          </p>
        </div>
      </section>

      <hr className="divider-line" />
    </>
  );
}
