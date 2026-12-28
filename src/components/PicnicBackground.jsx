import { motion } from 'framer-motion';

const PETALOS = [
  { left: '8%', delay: 0, dur: 10, size: 10, color: '#9BB293' },
  { left: '22%', delay: 2.2, dur: 12, size: 8, color: '#F2D7BD' },
  { left: '39%', delay: 4.1, dur: 11, size: 11, color: '#A8BEA0' },
  { left: '58%', delay: 1.4, dur: 13, size: 9, color: '#E9C8A8' },
  { left: '74%', delay: 3.5, dur: 10.5, size: 10, color: '#9BB293' },
  { left: '88%', delay: 0.7, dur: 12.5, size: 8, color: '#F2D7BD' },
];

export default function PicnicBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background:
          'linear-gradient(180deg, #FBF9F4 0%, #EFF4EC 55%, #E3ECE0 100%)',
      }}
    >
      {/* Rayos de sol cálidos respirando (breathing glow) en el centro */}
      <motion.div
        animate={{
          scale: [1, 1.14, 1],
          opacity: [0.45, 0.78, 0.45],
        }}
        transition={{
          repeat: Infinity,
          duration: 6.5,
          ease: 'easeInOut',
        }}
        style={{
          position: 'absolute',
          top: '38%',
          left: '50%',
          width: 'clamp(280px, 68vw, 760px)',
          height: 'clamp(280px, 68vw, 760px)',
          transform: 'translate(-50%, -50%)',
          borderRadius: '999px',
          background:
            'radial-gradient(circle, rgba(255, 241, 214, 0.92) 0%, rgba(244, 224, 190, 0.35) 45%, rgba(250, 248, 245, 0) 72%)',
          filter: 'blur(12px)',
        }}
      />

      {/* Pétalos y hojas cayendo suavemente */}
      {PETALOS.map((p, idx) => (
        <motion.div
          key={idx}
          initial={{ y: '-8vh', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: '108vh',
            x: [0, 24, -18, 14],
            rotate: 360,
            opacity: [0, 0.72, 0.72, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: p.dur,
            delay: p.delay,
            ease: 'linear',
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.35}px`,
            borderRadius: '100% 0 100% 0',
            backgroundColor: p.color,
          }}
        />
      ))}

      {/* Mantelito / borde sutil de cuadros verde salvia y crema abajo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 'clamp(44px, 7vh, 72px)',
          backgroundImage: `
            linear-gradient(45deg, rgba(111, 136, 103, 0.16) 25%, transparent 25%),
            linear-gradient(-45deg, rgba(111, 136, 103, 0.16) 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, rgba(111, 136, 103, 0.16) 75%),
            linear-gradient(-45deg, transparent 75%, rgba(111, 136, 103, 0.16) 75%)
          `,
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0',
          backgroundColor: 'rgba(250, 248, 245, 0.72)',
          borderTop: '1px solid rgba(111, 136, 103, 0.22)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0) 100%)',
        }}
      />
    </div>
  );
}
