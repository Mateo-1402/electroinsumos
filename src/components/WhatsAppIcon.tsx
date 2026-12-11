interface WhatsAppIconProps {
  size?: number;
  className?: string;
}

/** Globo de chat en trazo, coherente con los íconos lucide del sitio. */
const WhatsAppIcon = ({ size = 20, className }: WhatsAppIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12Z" />
  </svg>
);

export default WhatsAppIcon;
