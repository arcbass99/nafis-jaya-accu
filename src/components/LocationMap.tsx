"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Clock3, Copy, MapPin, Navigation } from "lucide-react";
import {
  BUSINESS_NAME,
  GOOGLE_MAPS_URL,
  SERVICE_AREA,
  STORE_COORDINATES,
  STORE_HOURS,
} from "@/lib/constants";

const LeafletMap = dynamic(() => import("@/components/LeafletMap"), {
  ssr: false,
  loading: () => <div className="map-loading">Memuat peta toko...</div>,
});

type CopyState = "idle" | "copied" | "failed";

export default function LocationMap() {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const resetTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopyCoords = async () => {
    const coordsText = `${STORE_COORDINATES.lat}, ${STORE_COORDINATES.lng}`;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    let nextState: CopyState = "copied";
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(coordsText);
    } catch {
      nextState = "failed";
    }

    if (!isMountedRef.current) return;
    setCopyState(nextState);
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      if (!isMountedRef.current) return;
      setCopyState("idle");
      resetTimerRef.current = null;
    }, 2200);
  };

  return (
    <section id="lokasi" className="section location-section" aria-labelledby="location-title">
      <div className="section-heading">
        <p className="section-kicker">
          <MapPin size={14} aria-hidden="true" />
          Lokasi toko
        </p>
        <h1 id="location-title">Lokasi Nafis Jaya Accu</h1>
        <p>
          Cek titik toko pada peta gelap, salin koordinat, atau langsung buka Google Maps untuk navigasi.
        </p>
      </div>

      <div className="location-grid phi-grid">
        <div className="map-shell">
          <LeafletMap />
        </div>

        <aside className="location-card" aria-label="Informasi lokasi toko">
          <div className="location-status">
            <span className="status-live-dot" aria-hidden="true" />
            <span>Buka Setiap Hari • {STORE_HOURS}</span>
          </div>

          <h2>{BUSINESS_NAME}</h2>
          <p>
            Melayani pembelian aki mobil &amp; motor, cek kondisi, setrum aki, tukar tambah, serta perlengkapan aki di toko.
          </p>

          <ul className="location-info" role="list">
            <li>
              <Clock3 size={16} aria-hidden="true" />
              <span>Buka {STORE_HOURS}</span>
            </li>
            <li>
              <Navigation size={16} aria-hidden="true" />
              <span>{SERVICE_AREA}</span>
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>{STORE_COORDINATES.dms}</span>
            </li>
          </ul>

          <div className="location-actions">
            <a className="btn btn-primary" href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">
              <Image src="/googleMaps.svg" alt="" width={18} height={18} aria-hidden="true" />
              Buka Google Maps
            </a>

            <button
              type="button"
              className="location-copy-btn"
              onClick={handleCopyCoords}
            >
              {copyState === "copied" ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span>Koordinat Tersalin</span>
                </>
              ) : (
                <>
                  <Copy size={15} aria-hidden="true" />
                  <span>{copyState === "failed" ? "Gagal Menyalin" : "Salin Koordinat"}</span>
                </>
              )}
            </button>
          </div>

          <span className="sr-only" aria-live="polite">
            {copyState === "copied"
              ? "Koordinat toko berhasil disalin ke papan klip."
              : copyState === "failed"
                ? "Gagal menyalin koordinat toko."
                : ""}
          </span>

          <Link className="location-secondary-link" href="/home/layanan">
            <span>Lihat layanan toko</span>
            <ChevronRight size={14} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
