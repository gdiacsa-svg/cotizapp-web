import Folio from "@/components/ui/Folio";
import TicketCard from "@/components/ui/TicketCard";
import CotizacionShowcase from "@/components/showcases/CotizacionShowcase";
import PdfShareShowcase from "@/components/showcases/PdfShareShowcase";
import ClientesShowcase from "@/components/showcases/ClientesShowcase";
import CobrosShowcase from "@/components/showcases/CobrosShowcase";

const FEATURES = [
  {
    folio: "104",
    media: <CotizacionShowcase />,
    title: "Cotiza sin señal",
    description: "Arma tu cotización en la obra, aun sin internet.",
    rotate: "md:-rotate-1",
  },
  {
    folio: "105",
    media: <PdfShareShowcase />,
    title: "PDF con tu logo",
    description: "Mándala por WhatsApp o correo en segundos.",
    rotate: "",
  },
  {
    folio: "106",
    media: <ClientesShowcase />,
    title: "Tus clientes a la mano",
    description: "Guárdalos o impórtalos de tus contactos.",
    rotate: "md:rotate-1",
  },
  {
    folio: "107",
    media: <CobrosShowcase />,
    title: "Cuentas claras",
    description: "Registra abonos y ve cuánto te deben.",
    rotate: "md:-rotate-1",
  },
];

export default function Features() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Folio number="003" />
        <h2 className="mt-4 max-w-2xl font-heading text-3xl font-extrabold uppercase leading-tight tracking-tight text-ink sm:text-4xl">
          Todo lo que necesitas para cotizar
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {FEATURES.map((feature, i) => (
            <TicketCard
              key={feature.folio}
              folio={feature.folio}
              title={feature.title}
              description={feature.description}
              rotateClass={feature.rotate}
              tone="white"
              delay={i * 0.08}
              media={feature.media}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
