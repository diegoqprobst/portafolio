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

          <p className="sheets-note">
            <span data-en="">
              Portfolio samples under the Lumen Studio name. Not products for sale.
            </span>
            <span data-es="">
              Muestras de portafolio con el nombre Lumen Studio. No son productos en venta.
            </span>
          </p>
        </div>
      </section>

      <hr className="divider-line" />
    </>
  );
}
