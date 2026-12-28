import { useMemo } from 'react';
import { motion } from 'framer-motion';

function generarPetalos(cantidad = 32) {
  return Array.from({ length: cantidad }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const profundidad = i % 3; // 0 = fondo suave, 1 = medio, 2 = primer plano

    return {
      id: i,
      left: `${((i * 17.3 + r * 19) % 98).toFixed(1)}%`,
      delay: ((i * 0.42) % 9).toFixed(2),
      duration: (profundidad === 2 ? 7.2 : profundidad === 1 ? 10.2 : 13.5) + (r * 2.2),
      size: profundidad === 2 ? 15 + r * 5 : profundidad === 1 ? 10 + r * 4 : 7 + r * 3,
      drift: (profundidad === 2 ? 52 : 30) * (i % 2 === 0 ? 1 : -1),
      rotateStart: (i * 37) % 360,
      opacity: profundidad === 2 ? 0.92 : profundidad === 1 ? 0.72 : 0.45,
      blur: profundidad === 0 ? 'blur(1.2px)' : 'none',
      zIndex: profundidad === 2 ? 14 : profundidad === 1 ? 7 : 3,
      gradiente:
        i % 3 === 0
          ? 'linear-gradient(135deg, #FFE8F0 0%, #F48FB1 65%, #D85A8A 100%)'
          : i % 3 === 1
          ? 'linear-gradient(135deg, #FFF2F6 0%, #F9B8CE 75%, #E784A8 100%)'
          : 'linear-gradient(135deg, #FFE4EC 0%, #F7A1BE 60%, #F3D19E 135%)',
    };
  });
}

export default function SakuraTreeOverlay() {
  const petalos = useMemo(() => generarPetalos(32), []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 5,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Resplandor rosado-dorado detrás de la copa */}
      <div
        style={{
          position: 'fixed',
          top: '-80px',
          right: '-60px',
          width: 'min(62vw, 680px)',
          height: 'min(52vw, 520px)',
          borderRadius: '999px',
          background:
            'radial-gradient(circle, rgba(244, 143, 177, 0.34) 0%, rgba(255, 214, 228, 0.16) 48%, rgba(255,255,255,0) 75%)',
          filter: 'blur(18px)',
        }}
      />

      {/* Árbol de cerezo frondoso (copa en capas + ramas principales) */}
      <motion.svg
        viewBox="0 0 640 460"
        animate={{ rotate: [-1.1, 1.4, -1.1], y: [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 8.5, ease: 'easeInOut' }}
        style={{
          position: 'fixed',
          top: '-24px',
          right: '-36px',
          width: 'clamp(280px, 52vw, 640px)',
          height: 'auto',
          transformOrigin: 'top right',
          filter: 'drop-shadow(0 14px 28px rgba(156, 39, 86, 0.18))',
        }}
      >
        <defs>
          <radialGradient id="copaOscura" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#E6739F" />
            <stop offset="65%" stopColor="#C84B7D" />
            <stop offset="100%" stopColor="#9C2756" />
          </radialGradient>
          <radialGradient id="copaMedia" cx="40%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFC8DA" />
            <stop offset="60%" stopColor="#F48FB1" />
            <stop offset="100%" stopColor="#D65D8D" />
          </radialGradient>
          <radialGradient id="copaLuz" cx="40%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFF5F8" />
            <stop offset="65%" stopColor="#FFD3E2" />
            <stop offset="100%" stopColor="#F7A6C2" />
          </radialGradient>
          <linearGradient id="corteza" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5C3A3B" />
            <stop offset="100%" stopColor="#8A5A5C" />
          </linearGradient>
        </defs>

        {/* Capa trasera de follaje sakura */}
        <g opacity="0.92">
          <circle cx="560" cy="70" r="92" fill="url(#copaOscura)" />
          <circle cx="465" cy="52" r="84" fill="url(#copaOscura)" />
          <circle cx="370" cy="86" r="74" fill="url(#copaOscura)" />
          <circle cx="515" cy="155" r="78" fill="url(#copaOscura)" />
          <circle cx="290" cy="128" r="62" fill="url(#copaOscura)" />
        </g>

        {/* Tronco y ramificaciones orgánicas */}
        <path
          d="M655 0 C570 58, 495 92, 412 136 C332 178, 255 232, 178 318"
          fill="none"
          stroke="url(#corteza)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M500 84 C450 48, 395 36, 330 28"
          fill="none"
          stroke="url(#corteza)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M412 136 C392 204, 362 254, 315 304"
          fill="none"
          stroke="url(#corteza)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M312 195 C255 186, 208 202, 162 232"
          fill="none"
          stroke="url(#corteza)"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Capa media de nubes de flores */}
        <g>
          <circle cx="585" cy="118" r="68" fill="url(#copaMedia)" />
          <circle cx="495" cy="96" r="76" fill="url(#copaMedia)" />
          <circle cx="408" cy="64" r="68" fill="url(#copaMedia)" />
          <circle cx="332" cy="114" r="60" fill="url(#copaMedia)" />
          <circle cx="445" cy="168" r="62" fill="url(#copaMedia)" />
          <circle cx="246" cy="164" r="52" fill="url(#copaMedia)" />
          <circle cx="352" cy="212" r="46" fill="url(#copaMedia)" />
        </g>

        {/* Capa frontal luminosa + flores detalladas */}
        <g>
          <circle cx="545" cy="58" r="52" fill="url(#copaLuz)" />
          <circle cx="452" cy="116" r="48" fill="url(#copaLuz)" />
          <circle cx="368" cy="88" r="44" fill="url(#copaLuz)" />
          <circle cx="282" cy="144" r="38" fill="url(#copaLuz)" />
          <circle cx="212" cy="206" r="34" fill="url(#copaLuz)" />
        </g>

        {/* Flores de cerezo en primer plano */}
        {[
          [520, 74, 1.15], [435, 92, 1.0], [348, 124, 1.1], [264, 168, 0.95],
          [476, 152, 1.05], [388, 186, 0.9], [206, 224, 0.85], [585, 148, 1.0],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x}, ${y}) scale(${s})`}>
            {[0, 72, 144, 216, 288].map((ang) => (
              <ellipse
                key={ang}
                cx="0"
                cy="-9"
                rx="6"
                ry="10"
                fill="#FFF6F9"
                stroke="#E884A9"
                strokeWidth="0.8"
                transform={`rotate(${ang})`}
              />
            ))}
            <circle cx="0" cy="0" r="3.4" fill="#D4AF37" />
          </g>
        ))}
      </motion.svg>

      {/* Lluvia densa de pétalos de cerezo con profundidad */}
      {petalos.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: '-12vh', x: 0, rotate: p.rotateStart, opacity: 0 }}
          animate={{
            y: '112vh',
            x: [0, p.drift, -p.drift * 0.65, p.drift * 0.45],
            rotate: p.rotateStart + (p.id % 2 === 0 ? 420 : -420),
            opacity: [0, p.opacity, p.opacity, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: p.duration,
            delay: Number(p.delay),
            ease: 'linear',
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: p.left,
            width: `${p.size * 1.35}px`,
            height: `${p.size * 0.88}px`,
            borderRadius: '85% 12% 85% 35%',
            background: p.gradiente,
            filter: p.blur,
            zIndex: p.zIndex,
            boxShadow: '0 3px 10px rgba(156, 39, 86, 0.16)',
          }}
        />
      ))}
    </div>
  );
}
