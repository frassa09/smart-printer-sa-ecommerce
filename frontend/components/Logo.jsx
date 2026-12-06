import { ChefHat } from "lucide-react";
import { Link } from "react-router-dom";

// Logo do restaurante (issues #57 e #61): selo tijolo com o chapéu de chef + nome
export const Logo = () => (
  <Link to="/" className="flex items-center gap-3 rounded-lg" aria-label="Restaurante Legal — início">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tijolo text-papel shadow-[0_3px_8px_-2px_rgba(162,62,24,0.5)]">
      <ChefHat size={24} strokeWidth={1.75} />
    </span>
    <span className="flex flex-col leading-none">
      <span className="text-xl text-carvao">Restaurante Legal</span>
      <span className="mt-1 hidden text-xs text-texto-suave sm:block">Cozinha de fim de semana</span>
    </span>
  </Link>
);
