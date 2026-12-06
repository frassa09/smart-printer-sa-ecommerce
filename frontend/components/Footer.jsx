import { Clock } from "lucide-react";

// Rodapé: fecha a página com respiro no final (issues #69 e #74)
export const Footer = () => (
  <footer className="mt-auto border-t border-linha bg-papel">
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-texto-suave sm:flex-row sm:items-center sm:justify-between">
      <p className="text-base text-carvao">Restaurante Legal</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <span className="flex items-center gap-2">
          <Clock size={15} className="text-tijolo" />
          Sexta e sábado, 19h00 às 23h30
        </span>
        <span className="flex items-center gap-2">
          <Clock size={15} className="text-tijolo" />
          Domingo, 12h30 às 22h00
        </span>
      </div>
    </div>
  </footer>
);
