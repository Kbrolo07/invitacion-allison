import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  MapPin,
  Shirt,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import EnvelopeIntro from './components/EnvelopeIntro';
import PicnicBackground from './components/PicnicBackground';
import SakuraTreeOverlay from './components/SakuraTreeOverlay';

// Agrega más objetos aquí (ej. /fotos/5.jpeg) conforme tengas más imágenes en public/fotos/
const FOTOS = [
  { src: '/fotos/1.jpeg', caption: 'Allison Carolina' },
  { src: '/fotos/2.jpeg', caption: 'Recuerdos especiales' },
  { src: '/fotos/3.jpeg', caption: 'Camino a los XV' },
  { src: '/fotos/4.jpeg', caption: 'Celebrando la vida' },
  { src: '/fotos/5.jpeg', caption: 'Tomando un cafecito, riquito riquito' },
  { src: '/fotos/6.jpeg', caption: 'Recuerdo de viaje' },
  { src: '/fotos/7.jpeg', caption: 'Tiempo con papi' },
  { src: '/fotos/8.jpeg', caption: 'De viaje' },
  { src: '/fotos/10.jpeg', caption: 'Primitas' },
  { src: '/fotos/11.jpeg', caption: 'Con mami' },
  { src: '/fotos/12.jpeg', caption: 'Playa' },
  { src: '/fotos/13.jpeg', caption: 'Allison Bebe 1' },
  { src: '/fotos/14.jpeg', caption: 'Allison Bebe 2' },
  { src: '/fotos/15.jpeg', caption: 'Allison Bebe 3' },
];

function crearLoopPicnic(audioCtxRef, gainRef, timerRef) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.03;
  masterGain.connect(ctx.destination);

  audioCtxRef.current = ctx;
  gainRef.current = masterGain;

  const notas = [
    523.25, 659.25, 783.99, 659.25,
    440.00, 523.25, 659.25, 523.25,
    349.23, 440.00, 523.25, 440.00,
    392.00, 493.88, 587.33, 493.88,
  ];

  let paso = 0;
  const tocarNota = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
    const now = audioCtxRef.current.currentTime;
    const osc = audioCtxRef.current.createOscillator();
    const env = audioCtxRef.current.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(notas[paso % notas.length], now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.7, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc.connect(env);
    env.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.95);
    paso += 1;
  };

  tocarNota();
  timerRef.current = setInterval(tocarNota, 520);
}

function calcularTiempoRestante() {
  const objetivo = new Date('2027-01-10T11:00:00-06:00').getTime();
  const diff = Math.max(0, objetivo - Date.now());
  return {
    dias: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0'),
    horas: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0'),
    minutos: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0'),
    segundos: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
  };
}

export default function App() {
  const [abierto, setAbierto] = useState(false);
  const [musicaActiva, setMusicaActiva] = useState(false);
  const [usarMp3, setUsarMp3] = useState(false);
  const [tiempo, setTiempo] = useState(calcularTiempoRestante);
  const [indiceCarrusel, setIndiceCarrusel] = useState(0);
  const [fotoActiva, setFotoActiva] = useState(null);

  const [form, setForm] = useState({
    nombre: '',
    asistencia: 'Sí',
    cantidad: 1,
    acompanantes: '',
  });
  const [estadoEnvio, setEstadoEnvio] = useState('');

  const audioMp3Ref = useRef(null);
  const audioCtxRef = useRef(null);
  const gainRef = useRef(null);
  const timerRef = useRef(null);
  const galeriaRef = useRef(null);

  const params = new URLSearchParams(window.location.search);
  const invitado = params.get('invitado');

  const iniciarMusica = async () => {
    if (audioMp3Ref.current) {
      try {
        audioMp3Ref.current.volume = 0.3;
        await audioMp3Ref.current.play();
        setUsarMp3(true);
        setMusicaActiva(true);
        return;
      } catch {
        setUsarMp3(false);
      }
    }

    if (!audioCtxRef.current) {
      crearLoopPicnic(audioCtxRef, gainRef, timerRef);
    } else if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    setMusicaActiva(true);
  };

  const pausarMusica = () => {
    if (usarMp3 && audioMp3Ref.current) audioMp3Ref.current.pause();
    if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      audioCtxRef.current.suspend();
    }
    setMusicaActiva(false);
  };

  const toggleMusica = () => (musicaActiva ? pausarMusica() : iniciarMusica());

  const handleAbrirInvitacion = () => {
    iniciarMusica();
    setAbierto(true);
  };

  useEffect(() => {
    const id = setInterval(() => setTiempo(calcularTiempoRestante()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

    useEffect(() => {
    if (!abierto || fotoActiva || FOTOS.length <= 1) return;

    const id = setInterval(() => {
      setIndiceCarrusel((prev) => (prev + 1) % FOTOS.length);
    }, 20000);

    return () => clearInterval(id);
  }, [abierto, fotoActiva, indiceCarrusel]);

  const fotoActual = FOTOS[indiceCarrusel % FOTOS.length];
  const anteriorFoto = () =>
    setIndiceCarrusel((prev) => (prev - 1 + FOTOS.length) % FOTOS.length);
  const siguienteFoto = () =>
    setIndiceCarrusel((prev) => (prev + 1) % FOTOS.length);

    const handleSubmit = async (e) => {
    e.preventDefault();
    setEstadoEnvio('Enviando confirmación...');

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: form.nombre,
          asistencia: form.asistencia,
          cantidad: form.cantidad,
          acompanantes: form.acompanantes,
          invitadoUrl: invitado || '',
        }),
      });

      if (!res.ok) throw new Error('Error al guardar');

      setEstadoEnvio('¡Confirmación registrada! Gracias por acompañarnos.');
      setForm({ nombre: '', asistencia: 'Sí', cantidad: 1, acompanantes: '' });
    } catch {
      setEstadoEnvio('No se pudo enviar en este momento. Intenta de nuevo.');
    }
  };


  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        fontFamily: "'Montserrat', sans-serif",
        color: '#4A3640',
        background: 'linear-gradient(180deg, #FFF0F5 0%, #FADAE5 45%, #EBF2E8 100%)',
      }}
    >
      {/* Fondo de picnic + árbol y pétalos de cerezo japonés */}
      <PicnicBackground />
      <SakuraTreeOverlay />

      <audio ref={audioMp3Ref} src="/audio/picnic.mp3" loop preload="none" />

      {abierto && (
        <button
          type="button"
          onClick={toggleMusica}
          style={{
            position: 'fixed',
            right: '18px',
            bottom: '18px',
            zIndex: 40,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            borderRadius: '999px',
            border: '1px solid rgba(158, 58, 99, 0.25)',
            backgroundColor: 'rgba(255, 248, 251, 0.94)',
            color: '#8E2D56',
            fontWeight: 600,
            fontSize: '12px',
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(80, 35, 55, 0.14)',
          }}
        >
          {musicaActiva ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{musicaActiva ? 'Música on' : 'Música off'}</span>
        </button>
      )}

      <AnimatePresence>
        {!abierto && <EnvelopeIntro invitado={invitado} onOpen={handleAbrirInvitacion} />}
      </AnimatePresence>

      {abierto && (
        <main
          style={{
            position: 'relative',
            zIndex: 10,
            width: 'clamp(280px, 80vw, 1080px)',
            margin: '0 auto',
            padding: 'clamp(24px, 4vw, 48px) 0 120px',
          }}
        >
          {/* Tarjeta principal con más presencia de rosa */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            style={{
              background:
                'linear-gradient(160deg, rgba(255, 240, 246, 0.96) 0%, rgba(253, 224, 235, 0.94) 62%, rgba(235, 244, 236, 0.92) 100%)',
              borderRadius: '28px',
              padding: 'clamp(24px, 5vw, 52px)',
              border: '2px solid rgba(196, 69, 118, 0.38)',
              boxShadow: '0 26px 64px rgba(156, 39, 86, 0.18)',
              textAlign: 'center',
            }}
          >
            {invitado && (
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#5E7356', marginBottom: '8px' }}>
                Invitación especial para {invitado}
              </p>
            )}

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#B5894C',
                fontSize: '12px',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              <Sparkles size={17} />
              <span>Mis XV Años</span>
              <Sparkles size={17} />
            </div>

            <h1
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(46px, 7vw, 82px)',
                color: '#9C2756',
                lineHeight: 1.05,
                margin: '10px 0 8px',
              }}
            >
              Allison Carolina Brolo García
            </h1>

            <p style={{ fontSize: 'clamp(14px, 1.8vw, 18px)', color: '#5A3F4B', maxWidth: '640px', margin: '0 auto 28px' }}>
              Acompáñame a celebrar este día tan especial en mi vida.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '28px',
                alignItems: 'center',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <img
                  src="/fotos/9.jpeg"
                  alt="Allison Carolina Brolo García"
                  onClick={() => setFotoActiva(FOTOS[0])}
                  style={{
                    width: 'clamp(210px, 28vw, 310px)',
                    aspectRatio: '3 / 4',
                    objectFit: 'cover',
                    borderRadius: '22px',
                    border: '4px solid #F7E8EC',
                    boxShadow: '0 16px 34px rgba(156, 39, 86, 0.18)',
                    cursor: 'pointer',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gap: '14px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Calendar color="#B83B6B" size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div><strong>Fecha:</strong> 10 de enero 2027</div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Clock color="#B83B6B" size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div><strong>Hora:</strong> 11:00 horas</div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <MapPin color="#B83B6B" size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div>
                    <strong>Lugar:</strong> Club Campestre La Montaña — Km. 18.5 Carretera a San Juan
                    Sacatepequez, Zona 6, Mixco.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Shirt color="#5E7356" size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div><strong>Vestuario:</strong> como te sientas cómodo</div>
                </div>
                 <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <Sparkles color="#9C2756" size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div><strong>Nota:</strong> A los mayores de edad favor presentar DPI.</div>
                </div>
                <div
                  style={{
                    marginTop: '6px',
                    padding: '14px 16px',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.82)',
                    border: '1px dashed #C78FA6',
                    fontSize: '22px',
                    color: '#7A2548',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 500 }}>
                    Favor confirmar asistencia con el formulario abajo <strong>antes del 1 de enero 2027</strong> para reservar el
                    espacio.
                  </h3>
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(60px, 1fr))',
                gap: '10px',
                maxWidth: '520px',
                margin: '30px auto 0',
              }}
            >
              {[
                ['Días', tiempo.dias],
                ['Horas', tiempo.horas],
                ['Min', tiempo.minutos],
                ['Seg', tiempo.segundos],
              ].map(([label, val]) => (
                <div
                  key={label}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.88)',
                    borderRadius: '14px',
                    padding: '12px 8px',
                    border: '1px solid rgba(181, 137, 76, 0.35)',
                  }}
                >
                  <div style={{ fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 700, color: '#9C2756' }}>
                    {val}
                  </div>
                  <div style={{ fontSize: '11px', color: '#5E7356', textTransform: 'uppercase' }}>{label}</div>
                </div>
              ))}
            </div>

            {/* Indicador claro de que hay más secciones abajo */}
            <button
              type="button"
              onClick={() => galeriaRef.current?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                marginTop: '24px',
                background: 'rgba(255,255,255,0.75)',
                border: '1px solid rgba(94, 115, 86, 0.35)',
                borderRadius: '999px',
                padding: '8px 16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: '#4E6347',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span>Ver galería y confirmar asistencia</span>
              <ChevronDown size={15} />
            </button>
          </motion.section>

          {/* Carrusel editorial con swipe y miniaturas */}
          <section
            ref={galeriaRef}
            style={{
              marginTop: '36px',
              background: 'linear-gradient(180deg, rgba(255, 243, 248, 0.96) 0%, rgba(250, 226, 236, 0.94) 100%)',
              borderRadius: '28px',
              padding: 'clamp(20px, 4vw, 40px)',
              border: '2px solid rgba(196, 69, 118, 0.32)',
              boxShadow: '0 20px 44px rgba(156, 39, 86, 0.14)',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(38px, 5.5vw, 58px)',
                color: '#9C2756',
                marginBottom: '18px',
              }}
            >
              Momentos de Allison
            </h2>

                        <div
              style={{
                position: 'relative',
                width: '100%',
                height: 'clamp(320px, 58vh, 560px)',
                borderRadius: '24px',
                overflow: 'hidden',
                border: '3px solid #F7C6D7',
                backgroundColor: '#2B141E',
                boxShadow: '0 18px 38px rgba(120, 32, 68, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Fondo difuminado para rellenar los laterales sin cortar la foto */}
              <img
                src={fotoActual.src}
                alt=""
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: '-16px',
                  width: 'calc(100% + 32px)',
                  height: 'calc(100% + 32px)',
                  objectFit: 'cover',
                  filter: 'blur(22px) brightness(0.62) saturate(1.15)',
                  pointerEvents: 'none',
                }}
              />

              <AnimatePresence mode="wait">
                <motion.img
                  key={fotoActual.src}
                  src={fotoActual.src}
                  alt={fotoActual.caption}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) siguienteFoto();
                    if (info.offset.x > 60) anteriorFoto();
                  }}
                  initial={{ opacity: 0.25, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setFotoActiva(fotoActual)}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: '100%',
                    maxHeight: '100%',
                    width: 'auto',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: '14px',
                    boxShadow: '0 12px 28px rgba(0,0,0,0.35)',
                    cursor: 'grab',
                  }}
                />
              </AnimatePresence>


              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: '28px 20px 16px',
                  background: 'linear-gradient(to top, rgba(43, 16, 30, 0.78), rgba(43, 16, 30, 0))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  pointerEvents: 'none',
                }}
              >
                <span style={{ color: '#FFEBF2', fontSize: '14px', fontWeight: 500 }}>
                  {fotoActual.caption} · {indiceCarrusel + 1}/{FOTOS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setFotoActiva(fotoActual)}
                  style={{
                    pointerEvents: 'auto',
                    borderRadius: '999px',
                    border: '1px solid rgba(255,255,255,0.45)',
                    padding: '8px 14px',
                    backgroundColor: 'rgba(156, 39, 86, 0.85)',
                    color: '#FFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <Expand size={14} />
                  <span>Ver completa</span>
                </button>
              </div>

              <button
                type="button"
                onClick={anteriorFoto}
                aria-label="Foto anterior"
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.6)',
                  backgroundColor: 'rgba(255, 240, 246, 0.92)',
                  color: '#9C2756',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={22} />
              </button>

              <button
                type="button"
                onClick={siguienteFoto}
                aria-label="Siguiente foto"
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.6)',
                  backgroundColor: 'rgba(255, 240, 246, 0.92)',
                  color: '#9C2756',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ChevronRight size={22} />
              </button>
            </div>

            {/* Tira de miniaturas */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(76px, 1fr))',
                gap: '10px',
                marginTop: '14px',
              }}
            >
              {FOTOS.map((foto, idx) => (
                <button
                  key={foto.src}
                  type="button"
                  onClick={() => setIndiceCarrusel(idx)}
                  style={{
                    padding: 0,
                    height: '68px',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    border: idx === indiceCarrusel ? '3px solid #9C2756' : '2px solid #F3C8D7',
                    opacity: idx === indiceCarrusel ? 1 : 0.72,
                    cursor: 'pointer',
                    backgroundColor: '#FFF',
                  }}
                >
                  <img
                    src={foto.src}
                    alt={foto.caption}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </button>
              ))}
            </div>
          </section>

          {/* Confirmación RSVP */}
          <section
            style={{
              marginTop: '36px',
              backgroundColor: 'rgba(255, 250, 252, 0.95)',
              borderRadius: '24px',
              padding: 'clamp(22px, 4vw, 40px)',
              border: '1px solid rgba(181, 137, 76, 0.45)',
              boxShadow: '0 16px 36px rgba(92, 52, 70, 0.1)',
            }}
          >
            <h2
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(34px, 5vw, 50px)',
                color: '#9C2756',
                textAlign: 'center',
                marginBottom: '6px',
              }}
            >
              Confirmar Asistencia
            </h2>
            <p style={{ textAlign: 'center', fontSize: '14px', color: '#5E7356', marginBottom: '22px' }}>
              Lista para el club: indica nombre completo y cuántas personas vendrán.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px', maxWidth: '640px', margin: '0 auto' }}>
              <input
                type="text"
                required
                placeholder="Nombre completo"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid #D9B7C5' }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <select
                  value={form.asistencia}
                  onChange={(e) => setForm({ ...form, asistencia: e.target.value })}
                  style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid #D9B7C5', backgroundColor: '#fff' }}
                >
                  <option value="Sí">Sí, asistiremos</option>
                  <option value="No">No podremos asistir</option>
                </select>

                <input
                  type="number"
                  min="0"
                  max="12"
                  required
                  placeholder="¿Cuántos vendrán?"
                  value={form.cantidad}
                  onChange={(e) => setForm({ ...form, cantidad: Number(e.target.value) })}
                  style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid #D9B7C5' }}
                />
              </div>

              <textarea
                rows="2"
                placeholder="Nombres COMPLETOS de acompañantes (Obligatorio)"
                value={form.acompanantes}
                onChange={(e) => setForm({ ...form, acompanantes: e.target.value })}
                style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid #D9B7C5' }}
              />

              <button
                type="submit"
                style={{
                  padding: '13px 18px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'linear-gradient(90deg, #9C2756 0%, #5E7356 100%)',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Enviar confirmación
              </button>

              {estadoEnvio && (
                <p style={{ textAlign: 'center', fontSize: '13px', color: '#4E6347', fontWeight: 600 }}>
                  {estadoEnvio}
                </p>
              )}
            </form>

            <p
              style={{
                fontFamily: "'Dancing Script', cursive",
                fontSize: 'clamp(28px, 4vw, 40px)',
                color: '#9C2756',
                textAlign: 'center',
                marginTop: '28px',
              }}
            >
              ¡Será un honor contar con tu presencia!
            </p>
          </section>
        </main>
      )}

      {fotoActiva && (
        <div
          onClick={() => setFotoActiva(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            backgroundColor: 'rgba(28, 16, 22, 0.84)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <button
            type="button"
            onClick={() => setFotoActiva(null)}
            aria-label="Cerrar imagen"
            style={{
              position: 'fixed',
              top: '18px',
              right: '18px',
              backgroundColor: '#fff',
              border: 'none',
              borderRadius: '999px',
              padding: '10px',
              cursor: 'pointer',
            }}
          >
            <X size={20} color="#4A3640" />
          </button>
          <img
            src={fotoActiva.src}
            alt={fotoActiva.caption}
            style={{ maxWidth: '90vw', maxHeight: '80vh', borderRadius: '18px', objectFit: 'contain' }}
          />
          <p style={{ color: '#F9E6ED', marginTop: '12px', fontSize: '14px' }}>{fotoActiva.caption}</p>
        </div>
      )}
    </div>
  );
}
