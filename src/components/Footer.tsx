import { Link } from "react-router-dom";
import { STORE_ADDRESS, STORE_HOURS, WHATSAPP_DISPLAY, whatsappUrl } from "@/lib/store";

const Footer = () => (
  <footer className="border-t-2 border-secondary bg-muted">
    <div className="container mx-auto grid grid-cols-1 gap-8 px-4 py-10 text-[15px] leading-relaxed text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <img src="/logo-electroinsumos.png" alt="Electroinsumos" className="mb-2 h-16 object-contain" />
        <p>Insumos eléctricos e industriales para el rebobinado de motores. Quito, Ecuador.</p>
      </div>
      <div>
        <h4 className="font-display font-extrabold text-foreground">Local</h4>
        <p>{STORE_ADDRESS}</p>
        <Link to="/ubicacion" className="font-semibold text-primary hover:underline">Ver mapa</Link>
      </div>
      <div>
        <h4 className="font-display font-extrabold text-foreground">Horario</h4>
        <p>{STORE_HOURS}</p>
      </div>
      <div>
        <h4 className="font-display font-extrabold text-foreground">Pedidos y consultas</h4>
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
          WhatsApp {WHATSAPP_DISPLAY}
        </a>
        <p>Envíos a provincia</p>
      </div>
    </div>
    <div className="border-t border-border">
      <div className="container mx-auto flex flex-col items-center justify-between gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row">
        <span>© {new Date().getFullYear()} Electroinsumos</span>
        <Link to="/admin" className="hover:text-foreground">Acceso administrativo</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
