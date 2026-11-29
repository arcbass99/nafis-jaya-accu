import Link from "next/link";
import {
  BatteryCharging,
  ChevronRight,
  Clock3,
  MapPin,
  RefreshCcw,
  SearchCheck,
  Wrench,
  Zap,
} from "lucide-react";
import { services } from "@/data/services";
import { SERVICE_AREA, STORE_HOURS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const iconMap = {
  battery: BatteryCharging,
  zap: Zap,
  refresh: RefreshCcw,
  wrench: Wrench,
} as const;

const serviceFacts = [
  { label: `Buka ${STORE_HOURS}`, icon: Clock3 },
  { label: SERVICE_AREA, icon: MapPin },
  { label: "Cek & pasang di toko", icon: SearchCheck },
] as const;

export default function ServicesSection() {
  return (
    <section id="layanan" className="section services-section" aria-labelledby="services-title">
      <div className="section-heading">
        <p className="section-kicker">
          <Wrench size={14} aria-hidden="true" />
          Layanan toko
        </p>
        <h1 id="services-title">Layanan Aki Nafis Jaya Accu</h1>
        <p>
          Jual aki mobil dan motor, cek dan pasang di toko, setrum/cas aki, tukar tambah, serta perlengkapan aki.
        </p>
      </div>

      <ul className="service-facts" role="list" aria-label="Ringkasan operasional layanan">
        {serviceFacts.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <Icon size={15} aria-hidden="true" />
              <span>{item.label}</span>
            </li>
          );
        })}
      </ul>

      <div className="services-grid">
        {services.map((service) => {
          const Icon = iconMap[service.icon];
          return (
            <article className={cn("service-card", service.accent)} key={service.title}>
              <div className="service-card-top">
                <span className="service-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="service-badge">{service.badge}</span>
              </div>

              <h2>{service.title}</h2>
              <p>{service.description}</p>

              <div className="service-card-footer">
                <Link className="service-cta" href={service.ctaHref}>
                  <span>{service.ctaLabel}</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="service-note">
        <p>
          Untuk layanan antar atau pasang di lokasi, konfirmasi stok, jarak, dan estimasi langsung ke admin.
        </p>
        <Link className="text-link" href="/home/lokasi">
          Lihat lokasi toko
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
