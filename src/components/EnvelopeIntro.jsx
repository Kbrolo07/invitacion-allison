import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

// Sonido suave sintetizado (sin depender de archivos externos)
function reproducirSonidoApertura() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const notas = [523.25, 659.25, 783.99, 1046.5]; // Do5, Mi5, Sol5, Do6

    notas.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const inicio = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.0001, inicio);
      gain.gain.exponentialRampToValueAtTime(0.06, inicio + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(inicio);
      osc.stop(inicio + 0.8);
    });
  } catch {
    // Si el navegador bloquea audio, no interrumpe la animación
  }
}

function RamaBotanica({ flip = false }) {
  return (
    <motion.svg
      viewBox="0 0 220 220"
      animate={{ rotate: flip ? [-2, 2.5, -2] : [2, -2.5, 2] }}
      transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
      style={{
        width: 'clamp(130px, 24vw, 250px)',
        height: 'auto',
        transform: flip ? 'scaleX(-1)' : 'none',
        opacity: 0.9,
        pointerEvents: 'none',
      }}
    >
      <path
        d="M12 208 Q68 135 178 24"
        fill="none"
        stroke="#6B8263"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {[
        { cx: 52, cy: 162, rx: 22, ry: 10, rot: -38, fill: '#8FA887' },
        { cx: 82, cy: 148, rx: 20, ry: 9, rot: 22, fill: '#7B9673' },
        { cx: 96, cy: 112, rx: 22, ry: 10, rot: -42, fill: '#9AB292' },
        { cx: 128, cy: 96, rx: 19, ry: 9, rot: 18, fill: '#7B9673' },
        { cx: 142, cy: 62, rx: 18, ry: 8, rot: -35, fill: '#8FA887' },
      ].map((leaf, idx) => (
        <ellipse
          key={idx}
          cx={leaf.cx}
          cy={leaf.cy}
          rx={leaf.rx}
          ry={leaf.ry}
          fill={leaf.fill}
          transform={`rotate(${leaf.rot} ${leaf.cx} ${leaf.cy})`}
        />
      ))}
      <circle cx="176" cy="28" r="7" fill="#F4DFC8" />
      <circle cx="185" cy="35" r="6" fill="#EAD0B5" />
      <circle cx="176" cy="34" r="4" fill="#D8A46C" />
    </motion.svg>
  );
}

export default function EnvelopeIntro({ invitado, onOpen }) {
  const [abriendo, setAbriendo] = useState(false);
  const [sonidoActivo, setSonidoActivo] = useState(true);
  const audioRef = useRef(null);

  const toggleMusicaOpcional = (e) => {
    e.stopPropagation();
    const next = !sonidoActivo;
    setSonidoActivo(next);
    if (audioRef.current) {
      if (next) audioRef.current.play().catch(() => {});
      else audioRef.current.pause();
    }
  };

  const handleAbrir = () => {
    if (abriendo) return;
    setAbriendo(true);

    if (sonidoActivo) {
      reproducirSonidoApertura();
      if (audioRef.current) {
        audioRef.current.volume = 0.35;
        audioRef.current.play().catch(() => {});
      }
    }

    setTimeout(() => {
      onOpen();
    }, 1550);
  };

  const petalos = [
    { left: '12%', delay: 0, dur: 9, size: 10 },
    { left: '28%', delay: 2.5, dur: 11, size: 8 },
    { left: '54%', delay: 1.2, dur: 10, size: 11 },
    { left: '76%', delay: 3.4, dur: 12, size: 9 },
    { left: '89%', delay: 0.8, dur: 9.5, size: 8 },
  ];

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.65 } }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 4vw, 40px)',
        background:
          'radial-gradient(circle at 50% 35%, #FFF5F8 0%, #FADAE5 58%, #F2C4D4 100%)',
        fontFamily: "'Montserrat', sans-serif",
        userSelect: 'none',
      }}
    >
      <audio ref={audioRef} src="/audio/picnic.mp3" loop preload="none" />

      <button
        type="button"
        onClick={toggleMusicaOpcional}
        aria-label={sonidoActivo ? 'Silenciar sonido' : 'Activar sonido'}
        style={{
          position: 'fixed',
          top: '18px',
          right: '18px',
          zIndex: 60,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 12px',
          borderRadius: '999px',
          border: '1px solid rgba(156, 39, 86, 0.28)',
          backgroundColor: 'rgba(255, 244, 248, 0.9)',
          color: '#9C2756',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          backdropFilter: 'blur(6px)',
        }}
      >
        {sonidoActivo ? <Volume2 size={15} /> : <VolumeX size={15} />}
        <span>{sonidoActivo ? 'Sonido on' : 'Silencio'}</span>
      </button>

      <div style={{ position: 'fixed', top: '-12px', left: '-12px', zIndex: 10 }}>
        <RamaBotanica />
      </div>
      <div style={{ position: 'fixed', bottom: '-18px', right: '-14px', zIndex: 10 }}>
        <RamaBotanica flip />
      </div>

      {petalos.map((p, idx) => (
        <motion.div
          key={idx}
          initial={{ y: -30, x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: '110vh',
            x: [0, 26, -18, 12],
            rotate: 360,
            opacity: [0, 0.75, 0.75, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: p.dur,
            delay: p.delay,
            ease: 'linear',
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size * 1.35}px`,
            borderRadius: '100% 0 100% 0',
            backgroundColor: idx % 2 === 0 ? '#E89AB4' : '#F8D4DF',
            pointerEvents: 'none',
            zIndex: 12,
          }}
        />
      ))}

      <div style={{ position: 'relative', zIndex: 20, textAlign: 'center', marginBottom: '10px' }}>
        <div
          style={{
            fontSize: 'clamp(11px, 1.5vw, 13px)',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#9C2756',
            fontWeight: 600,
          }}
        >
          Picnic • Invitación Especial
        </div>

        {invitado && (
          <div
            style={{
              marginTop: '8px',
              fontSize: 'clamp(14px, 2vw, 17px)',
              color: '#5A3F4B',
              fontWeight: 500,
            }}
          >
            Para: <strong style={{ color: '#9C2756' }}>{invitado}</strong>
          </div>
        )}
      </div>

      {/* Contenedor del sobre escalable (~75% del ancho, sin recortarse en altura) */}
      <motion.div
        onClick={handleAbrir}
        whileHover={!abriendo ? { scale: 1.02, y: -3 } : undefined}
        whileTap={!abriendo ? { scale: 0.985 } : undefined}
        style={{
          position: 'relative',
          zIndex: 25,
          width: 'min(75vw, calc(56vh * 1.51))',
          minWidth: '270px',
          aspectRatio: '400 / 265',
          cursor: 'pointer',
          perspective: '1200px',
          marginTop: '10px',
        }}
      >
        <svg
          viewBox="0 0 400 265"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            borderRadius: '18px',
            boxShadow: '0 26px 54px rgba(120, 32, 68, 0.22)',
          }}
        >
          <rect x="0" y="0" width="400" height="265" rx="18" fill="#E6A6BD" />
        </svg>

        <motion.div
          initial={{ y: 0 }}
          animate={abriendo ? { y: '-48%', scale: 1.03 } : { y: 0 }}
          transition={{ duration: 0.72, delay: 0.35, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: '6%',
            right: '6%',
            top: '6%',
            bottom: '6%',
            backgroundColor: '#FAF8F5',
            borderRadius: '12px',
            boxShadow: '0 10px 24px rgba(0,0,0,0.14)',
            border: '1px solid #F3C8D7',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '14px',
            zIndex: 10,
          }}
        >
          <span
            style={{
              fontSize: 'clamp(10px, 1.4vw, 13px)',
              letterSpacing: '0.22em',
              color: '#A85576',
              textTransform: 'uppercase',
            }}
          >
            Mis 15 Años
          </span>
          <span
            style={{
              fontFamily: "'Dancing Script', cursive",
              fontSize: 'clamp(32px, 6.2vw, 58px)',
              color: '#9C2756',
              lineHeight: 1.1,
              marginTop: '4px',
            }}
          >
            Allison Carolina
          </span>
          <span style={{ fontSize: 'clamp(11px, 1.6vw, 15px)', color: '#7A3B56', marginTop: '4px' }}>
            10 • Enero • 2027 • Club La Montaña
          </span>
        </motion.div>

        <svg
          viewBox="0 0 400 265"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 20,
            borderRadius: '18px',
          }}
        >
          <polygon points="0,0 200,145 0,265" fill="#F2C2D2" />
          <polygon points="400,0 200,145 400,265" fill="#EAB2C6" />
          <polygon points="0,265 200,128 400,265" fill="#FAD8E4" />
          <polyline points="0,0 200,145 400,0" fill="none" stroke="#D188A3" strokeWidth="1.5" />
        </svg>

        <motion.svg
          viewBox="0 0 400 148"
          initial={{ rotateX: 0 }}
          animate={abriendo ? { rotateX: 180, zIndex: 5 } : { rotateX: 0 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '56%',
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            zIndex: 30,
            pointerEvents: 'none',
          }}
        >
          <polygon points="0,0 400,0 200,142" fill="#FDE4EC" stroke="#D188A3" strokeWidth="1.5" />
        </motion.svg>

        <motion.div
          initial={{ x: '-50%', y: '-50%', scale: 1, opacity: 1 }}
          animate={
            abriendo
              ? { x: '-50%', y: '-50%', scale: 0.4, opacity: 0 }
              : { x: '-50%', y: '-50%', scale: [1, 1.05, 1], opacity: 1 }
          }
          transition={
            abriendo
              ? { duration: 0.3 }
              : { repeat: Infinity, duration: 2.6, ease: 'easeInOut' }
          }
          style={{
            position: 'absolute',
            left: '50%',
            top: '55%',
            zIndex: 40,
            width: 'clamp(48px, 11vw, 62px)',
            height: 'clamp(48px, 11vw, 62px)',
            borderRadius: '999px',
            backgroundColor: '#9C2756',
            color: '#FFFFFF',
            border: '3px solid #FFF5F8',
            boxShadow: '0 8px 18px rgba(0,0,0,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 'clamp(13px, 2.2vw, 17px)',
            letterSpacing: '0.08em',
          }}
        >
          AC
        </motion.div>
      </motion.div>

      <motion.div
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ repeat: Infinity, duration: 2.1 }}
        style={{
          position: 'relative',
          zIndex: 25,
          marginTop: '26px',
          fontSize: 'clamp(13px, 2vw, 15px)',
          color: '#9C2756',
          fontWeight: 600,
          textAlign: 'center',
        }}
      >
        {abriendo ? 'Abriendo tu invitación...' : 'Toca el sobre para abrir'}
      </motion.div>
    </motion.div>
  );
}
