import React, { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  AudioLines, House, Plus, Gift, UserRound, Search, ArrowUpRight,
  Music2, MessageCircle, Headphones, ChevronRight, Send, Trash2,
  CirclePlay, Clock3, Sparkles, Link as LinkIcon, Check, Menu, X, Disc3, LoaderCircle, ExternalLink
} from "lucide-react";
import { demoTracks, starterGifts } from "./data";
import { connectSpotify, completeSpotifyCallback, disconnectSpotify, getSpotifyAlbumTracks, hasSpotifySession, isSpotifyConfigured, searchSpotifyAlbums, searchSpotifyTracks } from "./spotify";

const STORAGE_KEY = "sonora-gifts-v1";

function readGifts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : starterGifts;
  } catch {
    return starterGifts;
  }
}

function App() {
  const [gifts, setGifts] = useState(readGifts);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(gifts)), [gifts]);

  const addGift = (gift) => setGifts((current) => [gift, ...current]);
  const deleteGift = (id) => setGifts((current) => current.filter((gift) => gift.id !== id));

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><span className="brand-mark"><AudioLines size={21}/></span><span>SONORA</span></div>
        <div className="side-caption">TU ESPACIO MUSICAL</div>
        <nav className="nav-list">
          <NavItem to="/" icon={<House size={18}/>} label="Inicio" onClick={() => setMobileOpen(false)} />
          <NavItem to="/crear" icon={<Plus size={18}/>} label="Crear un regalo" onClick={() => setMobileOpen(false)} />
          <NavItem to="/regalos" icon={<Gift size={18}/>} label="Mis regalos" onClick={() => setMobileOpen(false)} />
          <NavItem to="/perfil" icon={<UserRound size={18}/>} label="Mi perfil" onClick={() => setMobileOpen(false)} />
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><Sparkles size={16}/><span>La música también puede ser una forma de decirlo.</span></div>
          <div className="profile-mini"><div className="avatar">C</div><div><strong>Camila</strong><small>Cuenta de prueba</small></div></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Abrir menú">{mobileOpen ? <X/> : <Menu/>}</button>
          <div className="breadcrumb">SONORA <span>/</span> <span className="muted">Un regalo en cada canción</span></div>
          <div className="topbar-right"><span className="online-dot"/> Vista previa</div>
        </header>
        <div className="page-wrap">
          <Routes>
            <Route path="/" element={<Home gifts={gifts}/>} />
            <Route path="/crear" element={<CreateGift onCreate={addGift}/>} />
            <Route path="/regalos" element={<Gifts gifts={gifts} onDelete={deleteGift}/>} />
            <Route path="/perfil" element={<Profile gifts={gifts}/>} />
            <Route path="/callback" element={<SpotifyCallback />} />
            <Route path="/regalo/:id" element={<GiftDetail gifts={gifts}/>} />
            <Route path="*" element={<Home gifts={gifts}/>} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function NavItem({ to, icon, label, onClick }) {
  return <NavLink to={to} end={to === "/"} onClick={onClick} className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>{icon}<span>{label}</span>{label === "Crear un regalo" && <span className="nav-plus">+</span>}</NavLink>;
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Home({ gifts }) {
  const navigate = useNavigate();
  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow green">TU ESPACIO MUSICAL</div>
        <h1>Hay cosas que<br/><em>se escuchan</em><br/>mejor que se dicen.</h1>
        <p>Regala canciones acompañadas de palabras, recuerdos y momentos que quieres compartir.</p>
        <button className="button button-primary" onClick={() => navigate("/crear")}><Plus size={17}/> Crear un regalo</button>
      </div>
      <div className="hero-art">
        <div className="art-glow"/>
        <div className="vinyl"><div className="vinyl-center"><AudioLines size={24}/></div></div>
        <div className="floating-note"><span className="note-line"/> <span>para ti, con cariño</span></div>
        <div className="art-caption">MÚSICA · MENSAJES · RECUERDOS</div>
      </div>
    </section>

    <section className="section-block">
      <div className="section-title-row"><div><div className="eyebrow">TU COLECCIÓN</div><h2>Regalos recientes</h2></div><button className="text-button" onClick={() => navigate("/regalos")}>Ver todos <ArrowUpRight size={15}/></button></div>
      {gifts.length ? <div className="gift-grid">{gifts.slice(0,3).map(gift => <GiftCard key={gift.id} gift={gift}/>)}</div> : <EmptyState title="Todavía no hay regalos" text="Tu primera dedicatoria puede empezar aquí." action={() => navigate("/crear")}/>}
    </section>

    <section className="quote-strip"><MessageCircle size={19}/><p>Una canción puede guardar un momento. Una dedicatoria puede hacer que alguien lo recuerde.</p></section>
  </>;
}

function GiftCard({ gift }) {
  const navigate = useNavigate();
  const cover = gift.tracks?.[0]?.cover;
  return <button className="gift-card" onClick={() => navigate(`/regalo/${gift.id}`)}>
    <div className="gift-card-cover">{cover ? <img src={cover} alt="Portada musical"/> : <div className="cover-placeholder"><Music2/></div>}<span className="cover-overlay"><CirclePlay size={30}/></span></div>
    <div className="gift-card-info"><div className="card-kicker">PARA {gift.recipient || "ALGUIEN ESPECIAL"}</div><strong>{gift.title}</strong><small>{gift.tracks?.length || 0} canciones · {gift.tracks?.filter(t => t.message || t.voiceName).length || 0} dedicatorias</small></div>
  </button>;
}

function EmptyState({ title, text, action }) {
  return <div className="empty-state"><div className="empty-icon"><Gift size={22}/></div><h3>{title}</h3><p>{text}</p>{action && <button className="button button-secondary" onClick={action}>Crear regalo</button>}</div>;
}

function CreateGift({ onCreate }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [recipient, setRecipient] = useState("");
  const [intro, setIntro] = useState("");
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [search, setSearch] = useState("");
  const [searchKind, setSearchKind] = useState("album");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [catalogError, setCatalogError] = useState("");
  const [addingAlbum, setAddingAlbum] = useState("");
  const [previewAlbumId, setPreviewAlbumId] = useState("");
  const [connected, setConnected] = useState(hasSpotifySession());
  const [shareMode, setShareMode] = useState("link");
  const [created, setCreated] = useState(false);

  useEffect(() => {
    setConnected(hasSpotifySession());
  }, []);

  useEffect(() => {
    if (step !== 2 || !connected || search.trim().length < 2) {
      setResults([]);
      setCatalogError("");
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setCatalogError("");
      try {
        const found = searchKind === "album" ? await searchSpotifyAlbums(search.trim()) : await searchSpotifyTracks(search.trim());
        if (!cancelled) setResults(found);
      } catch (error) {
        if (!cancelled) setCatalogError(error.message || "No se pudo consultar el catálogo de Spotify.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [search, searchKind, connected, step]);

  const toggleTrack = (track) => setTracks(current => current.some(t => t.id === track.id) ? current.filter(t => t.id !== track.id) : [...current, {
    ...track, message: "", selectionMode: "clip", startSec: 0,
    endSec: Math.min(120, Math.max(1, Math.floor((track.duration_ms || 120000) / 1000))),
    voiceName: ""
  }]);
  const updateTrack = (id, key, value) => setTracks(current => current.map(t => t.id === id ? {...t, [key]:value} : t));

  const toggleAlbum = async (album) => {
    const alreadySelected = albums.some(item => item.id === album.id);
    if (alreadySelected) {
      setAlbums(current => current.filter(item => item.id !== album.id));
      setTracks(current => current.filter(track => track.albumId !== album.id));
      setPreviewAlbumId(current => current === album.id ? (albums.find(item => item.id !== album.id)?.id || "") : current);
      return;
    }
    setAddingAlbum(album.id);
    setCatalogError("");
    try {
      const albumTracks = await getSpotifyAlbumTracks(album.id);
      const albumInfo = {
        id: album.id,
        name: album.name,
        artist: (album.artists || []).map(artist => artist.name).join(", "),
        cover: album.images?.[0]?.url || "",
        spotifyUrl: album.external_urls?.spotify || `https://open.spotify.com/album/${album.id}`,
        totalTracks: album.total_tracks || albumTracks.length,
      };
      const mappedTracks = albumTracks.map(track => ({
        id: track.id,
        spotifyId: track.id,
        spotifyUri: track.uri,
        spotifyUrl: track.external_urls?.spotify || `https://open.spotify.com/track/${track.id}`,
        albumId: album.id,
        title: track.name,
        artist: (track.artists || []).map(artist => artist.name).join(", "),
        album: album.name,
        cover: albumInfo.cover,
        duration: formatDuration(track.duration_ms),
        durationMs: track.duration_ms,
        message: "", selectionMode: "clip", startSec: 0, endSec: Math.min(120, Math.max(1, Math.floor(track.duration_ms / 1000))), voiceName: "",
      }));
      setAlbums(current => [...current, albumInfo]);
      setPreviewAlbumId(album.id);
      setTracks(current => [...current.filter(track => !mappedTracks.some(item => item.id === track.id)), ...mappedTracks]);
    } catch (error) {
      setCatalogError(error.message || "No se pudieron cargar las canciones del álbum.");
    } finally {
      setAddingAlbum("");
    }
  };

  const addSingleTrack = (track) => {
    const mapped = {
      id: track.id,
      spotifyId: track.id,
      spotifyUri: track.uri,
      spotifyUrl: track.external_urls?.spotify || `https://open.spotify.com/track/${track.id}`,
      title: track.name,
      artist: (track.artists || []).map(artist => artist.name).join(", "),
      album: track.album?.name || "",
      cover: track.album?.images?.[0]?.url || "",
      duration: formatDuration(track.duration_ms),
      duration_ms: track.duration_ms,
      selectionMode: "clip",
    };
    toggleTrack(mapped);
  };

  const finish = () => {
    const gift = { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), title: title.trim(), recipient: recipient.trim(), note: intro.trim(), shareMode, createdAt: new Date().toISOString(), albums, tracks };
    onCreate(gift);
    setCreated(true);
    setTimeout(() => navigate(`/regalo/${gift.id}`), 650);
  };

  return <div className="content-narrow">
    <PageHeading eyebrow="DISEÑA UNA EXPERIENCIA" title="Crear un regalo" description="Elige la música y añade las palabras que quieres que acompañen cada canción."/>
    <div className="stepper"><div className={`step ${step >= 1 ? "current" : ""}`}><span>1</span><small>Presentación</small></div><i/><div className={`step ${step >= 2 ? "current" : ""}`}><span>2</span><small>Música</small></div><i/><div className={`step ${step >= 3 ? "current" : ""}`}><span>3</span><small>Dedicatorias</small></div><i/><div className={`step ${step >= 4 ? "current" : ""}`}><span>4</span><small>Compartir</small></div></div>

    {step === 1 && <div className="panel form-panel"><div className="panel-heading"><span className="panel-number">01</span><div><h2>Primero, el contexto.</h2><p>Cuéntale a quién va dirigido y qué quieres transmitir.</p></div></div>
      <label>Título del regalo<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ej. Hay cosas que no sé decirte"/></label>
      <label>¿Para quién es?<input value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder="Nombre o apodo"/></label>
      <label>Mensaje de bienvenida<textarea value={intro} onChange={e=>setIntro(e.target.value)} placeholder="Quería compartir estas canciones contigo porque..." rows="4"/></label>
      <div className="form-actions"><span className="hint">Puedes editarlo después.</span><button className="button button-primary" disabled={!title.trim()} onClick={()=>setStep(2)}>Continuar <ChevronRight size={17}/></button></div>
    </div>}

    {step === 2 && <div className="panel form-panel"><div className="panel-heading"><span className="panel-number">02</span><div><h2>Elige la música.</h2><p>Busca álbumes completos o canciones individuales en el catálogo de Spotify.</p></div></div>
      {!connected ? <div className="spotify-connect-prompt"><Disc3 size={30}/><h3>Conecta Spotify para explorar el catálogo</h3><p>Autoriza SONORA para buscar álbumes y canciones. Después podrás añadir álbumes completos a tu regalo.</p><button className="button button-primary" onClick={() => { try { connectSpotify(); } catch(error) { setCatalogError(error.message); } }}>Conectar con Spotify <ExternalLink size={15}/></button>{!isSpotifyConfigured() && <small>Falta configurar el Client ID en el archivo .env.</small>}</div> : <>
        <div className="spotify-connected-line"><span><span className="online-dot"/> Spotify conectado</span><button className="text-button" onClick={() => { disconnectSpotify(); setConnected(false); setResults([]); }}>Desconectar</button></div>
        <div className="catalog-tabs"><button className={searchKind === "album" ? "catalog-tab active" : "catalog-tab"} onClick={() => setSearchKind("album")}><Disc3 size={15}/> Álbumes</button><button className={searchKind === "track" ? "catalog-tab active" : "catalog-tab"} onClick={() => setSearchKind("track")}><Music2 size={15}/> Canciones</button></div>
        <div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={searchKind === "album" ? "Buscar álbum o artista..." : "Buscar canción o artista..."}/></div>
        {catalogError && <div className="catalog-error">{catalogError}</div>}
        {loading && <div className="catalog-loading"><LoaderCircle size={17}/> Buscando en Spotify...</div>}
        {!loading && search.trim().length >= 2 && results.length === 0 && !catalogError && <div className="catalog-empty">No encontramos resultados. Prueba con otro nombre.</div>}
        {searchKind === "album" ? <div className="album-results">{results.map(album => {
          const selected = albums.some(item => item.id === album.id);
          return <div className="album-result" key={album.id}><img src={album.images?.[0]?.url || ""} alt={`Portada de ${album.name}`}/><div className="track-meta"><strong>{album.name}</strong><small>{(album.artists || []).map(a => a.name).join(", ")} · {album.release_date?.slice(0,4) || "Álbum"} · {album.total_tracks} canciones</small><a href={album.external_urls?.spotify} target="_blank" rel="noreferrer">Ver en Spotify <ExternalLink size={11}/></a></div><button className={`add-track ${selected ? "selected" : ""}`} disabled={addingAlbum === album.id} onClick={() => toggleAlbum(album)}>{addingAlbum === album.id ? <LoaderCircle size={16} className="spin"/> : selected ? <Check size={17}/> : <Plus size={17}/>}</button></div>;
        })}</div> : <div className="track-picker">{results.map(track => {
          const selected = tracks.some(item => item.id === track.id);
          return <div className="track-result" key={track.id}><img src={track.album?.images?.[0]?.url || ""} alt=""/><div className="track-meta"><strong>{track.name}</strong><small>{(track.artists || []).map(a => a.name).join(", ")} · {track.album?.name}</small><a href={track.external_urls?.spotify} target="_blank" rel="noreferrer">Ver en Spotify <ExternalLink size={11}/></a></div><span className="track-duration">{formatDuration(track.duration_ms)}</span><button className={`add-track ${selected ? "selected" : ""}`} onClick={() => addSingleTrack(track)}>{selected ? <Check size={17}/> : <Plus size={17}/>}</button></div>;
        })}</div>}
        <div className="selection-summary"><strong>{albums.length} álbumes</strong><span>·</span><strong>{tracks.length} canciones seleccionadas</strong></div>
        {previewAlbumId && <section className="catalog-preview-player"><div className="eyebrow">ESCUCHA MIENTRAS CREAS TU REGALO</div><iframe title="Vista previa del álbum en Spotify" src={`https://open.spotify.com/embed/album/${previewAlbumId}?utm_source=generator&theme=0`} width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/><p>Reproducción integrada de Spotify. Puede ser necesario iniciar sesión para escuchar el álbum completo.</p></section>}
      </>}
      <div className="form-actions"><span className="hint">Puedes combinar álbumes y canciones individuales.</span><div className="button-group"><button className="button button-ghost" onClick={()=>setStep(1)}>Atrás</button><button className="button button-primary" disabled={!tracks.length} onClick={()=>setStep(3)}>Continuar <ChevronRight size={17}/></button></div></div>
    </div>}

    {step === 3 && <div className="panel form-panel"><div className="panel-heading"><span className="panel-number">03</span><div><h2>Ahora, ponle palabras.</h2><p>Escribe un mensaje o añade una nota de voz a las canciones que quieras.</p></div></div>
      <div className="dedication-list">{tracks.map((track,index)=><div className="dedication-editor" key={track.id}><div className="track-result compact"><img src={track.cover} alt=""/><div className="track-meta"><strong>{String(index+1).padStart(2,"0")} · {track.title}</strong><small>{track.artist}{track.album ? ` · ${track.album}` : ""}</small></div></div>
        <label>Tu mensaje<textarea rows="2" value={track.message} onChange={e=>updateTrack(track.id,"message",e.target.value)} placeholder="Esta parte me recuerda a..."/></label>
        <SegmentSelector track={track} onChange={(key,value)=>updateTrack(track.id,key,value)}/>
        <label className="voice-upload"><span><Headphones size={16}/> Nota de voz (próximamente)</span><input disabled type="text" placeholder="La grabación de audio se habilitará en una próxima versión."/></label>
      </div>)}</div>
      <div className="form-actions"><span className="hint">No todas las canciones necesitan mensaje.</span><div className="button-group"><button className="button button-ghost" onClick={()=>setStep(2)}>Atrás</button><button className="button button-primary" onClick={()=>setStep(4)}>Continuar <ChevronRight size={17}/></button></div></div>
    </div>}

    {step === 4 && <div className="panel form-panel"><div className="panel-heading"><span className="panel-number">04</span><div><h2>Ya casi está listo.</h2><p>Decide cómo compartir este regalo.</p></div></div>
      <div className="share-options"><button className={shareMode==="link"?"share-option selected":"share-option"} onClick={()=>setShareMode("link")}><LinkIcon/><span><strong>Enlace privado</strong><small>Comparte una URL con quien quieras.</small></span>{shareMode==="link"&&<Check/>}</button><button className={shareMode==="account"?"share-option selected":"share-option"} onClick={()=>setShareMode("account")}><UserRound/><span><strong>Dentro de SONORA</strong><small>Enviar a una cuenta de la plataforma (próximamente).</small></span>{shareMode==="account"&&<Check/>}</button></div>
      <div className="preview-summary"><div><span>REGALO</span><strong>{title}</strong></div><div><span>DESTINATARIO</span><strong>{recipient || "Sin especificar"}</strong></div><div><span>MÚSICA</span><strong>{tracks.length} canciones · {albums.length} álbumes</strong></div></div>
      <div className="form-actions"><button className="button button-ghost" onClick={()=>setStep(3)}>Atrás</button><button className="button button-primary" onClick={finish} disabled={created}>{created ? <><Check size={17}/> Creado</> : <>Crear mi regalo <Gift size={17}/></>}</button></div>
    </div>}
  </div>;
}

function formatSeconds(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

function SegmentSelector({ track, onChange }) {
  const duration = Math.max(1, Math.floor((track.durationMs || track.duration_ms || parseDuration(track.duration) * 1000 || 120000) / 1000));
  const start = Math.max(0, Math.min(Number(track.startSec ?? 0), duration - 1));
  const end = Math.max(start + 1, Math.min(Number(track.endSec ?? Math.min(120, duration)), duration, start + 120));
  const maxEnd = Math.min(duration, start + 120);
  const fullTrack = track.selectionMode === "full";
  const setStart = (value) => {
    const nextStart = Math.max(0, Math.min(Number(value), duration - 1));
    const nextEnd = Math.max(nextStart + 1, Math.min(end, duration, nextStart + 120));
    onChange("startSec", nextStart);
    onChange("endSec", nextEnd);
  };
  const setEnd = (value) => onChange("endSec", Math.max(start + 1, Math.min(Number(value), duration, start + 120)));
  const spotifyTrackId = track.spotifyId || (track.spotifyUri || "").split(":").pop();
  return <section className="segment-selector">
    <div className="segment-heading"><span><Clock3 size={14}/> ESCUCHA Y ELIGE</span><strong>{fullTrack ? "Canción completa" : `${formatSeconds(end-start)} / 2:00 máx.`}</strong></div>
    {spotifyTrackId ? <div className="segment-listen"><iframe title={`Escuchar ${track.title} mientras eliges`} src={`https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=sonora&theme=0`} width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/></div> : <div className="segment-no-player">El reproductor aparecerá cuando la canción esté vinculada a Spotify.</div>}
    <div className="segment-mode-switch" role="group" aria-label="Tipo de selección">
      <button type="button" className={fullTrack ? "active" : ""} onClick={() => onChange("selectionMode", "full")}>Canción entera</button>
      <button type="button" className={!fullTrack ? "active" : ""} onClick={() => onChange("selectionMode", "clip")}>Elegir fragmento</button>
    </div>
    {!fullTrack && <>
      <div className="segment-range-labels"><span>Inicio <b>{formatSeconds(start)}</b></span><span>Final <b>{formatSeconds(end)}</b></span></div>
      <label className="range-control"><span className="sr-only">Inicio del fragmento</span><input aria-label={`Inicio del fragmento de ${track.title}`} type="range" min="0" max={Math.max(0,duration-1)} step="1" value={start} onChange={e=>setStart(e.target.value)}/></label>
      <label className="range-control"><span className="sr-only">Final del fragmento</span><input aria-label={`Final del fragmento de ${track.title}`} type="range" min={start+1} max={maxEnd} step="1" value={end} onChange={e=>setEnd(e.target.value)}/></label>
      <div className="segment-footer"><span>0:00</span><span>{formatSeconds(duration)}</span></div>
      <p>Reproduce la canción en el reproductor de arriba mientras ajustas el inicio y el final. Puedes elegir cualquier duración hasta 120 segundos.</p>
    </>}
    {fullTrack && <p>Se incluirá la canción completa, sin recortar.</p>}
  </section>;
}

function parseDuration(value) {
  if (!value || typeof value !== "string") return 0;
  const parts = value.split(":").map(Number);
  return parts.length === 2 ? parts[0] * 60 + parts[1] : 0;
}

function formatDuration(milliseconds) {
  if (!milliseconds) return "";
  const totalSeconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

function SpotifyCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Conectando con Spotify...");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    completeSpotifyCallback(window.location.search)
      .then(() => { if (active) { setMessage("Spotify quedó conectado. Ya puedes buscar álbumes y canciones en SONORA."); setTimeout(() => navigate("/perfil?spotify=connected", { replace: true }), 1400); } })
      .catch((reason) => { if (active) { setError(reason.message || "No se pudo conectar Spotify."); setMessage("No se pudo completar la conexión."); } });
    return () => { active = false; };
  }, [navigate]);
  return <div className="callback-panel panel"><Disc3 size={34}/><h2>{message}</h2>{error && <p>{error}</p>}{error && <button className="button button-secondary" onClick={() => navigate("/perfil")}>Volver al perfil</button>}</div>;
}

function Gifts({ gifts, onDelete }) {
  const navigate = useNavigate();
  return <><PageHeading eyebrow="TU COLECCIÓN" title="Mis regalos" description="Todos los regalos musicales que has creado o guardado." action={<button className="button button-primary" onClick={()=>navigate("/crear")}><Plus size={16}/> Nuevo regalo</button>}/>
    {gifts.length ? <div className="gift-grid large">{gifts.map(gift=><div className="gift-wrap" key={gift.id}><GiftCard gift={gift}/><button className="delete-gift" title="Eliminar regalo" onClick={()=>onDelete(gift.id)}><Trash2 size={15}/></button></div>)}</div> : <EmptyState title="Tu colección está esperando" text="Crea tu primer regalo musical." action={()=>navigate("/crear")}/>}
  </>;
}

function GiftDetail({ gifts }) {
  const { id } = useParams();
  const gift = gifts.find(g => g.id === id);
  const [copied, setCopied] = useState(false);
  const firstAlbum = gift?.albums?.[0];
  const firstTrack = gift?.tracks?.find(track => track.spotifyId);
  const [activeEmbed, setActiveEmbed] = useState(() => firstAlbum ? { type: "album", id: firstAlbum.id } : firstTrack ? { type: "track", id: firstTrack.spotifyId } : null);
  useEffect(() => {
    if (firstAlbum) setActiveEmbed({ type: "album", id: firstAlbum.id });
    else if (firstTrack) setActiveEmbed({ type: "track", id: firstTrack.spotifyId });
  }, [id]);
  if (!gift) return <EmptyState title="No encontramos este regalo" text="Puede que haya sido eliminado o que el enlace no sea correcto." action={()=>location.assign("/regalos")}/>;
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(()=>setCopied(false),1800); }
    catch { setCopied(false); }
  };
  const embedUrl = activeEmbed ? `https://open.spotify.com/embed/${activeEmbed.type}/${activeEmbed.id}?utm_source=generator&theme=0` : "";
  return <div className="gift-detail">
    <div className="detail-topline"><span className="eyebrow">UN REGALO MUSICAL</span><button className="text-button" onClick={copyLink}><LinkIcon size={15}/>{copied ? "Copiado" : "Copiar enlace"}</button></div>
    <div className="detail-hero"><div className="detail-cover"><img src={gift.albums?.[0]?.cover || gift.tracks?.[0]?.cover} alt="Portada musical"/></div><div className="detail-copy"><div className="eyebrow green">PARA {gift.recipient || "TI"}</div><h1>{gift.title}</h1><p>{gift.note || "Una selección musical preparada especialmente para ti."}</p><div className="detail-byline"><span>Preparado con cariño</span><span>·</span><span>{gift.tracks?.length || 0} canciones</span><span>·</span><span>{gift.albums?.length || 0} álbumes</span></div></div></div>
    <div className="detail-message"><Sparkles size={18}/><p>Las dedicatorias aparecerán junto a cada canción, para que puedas descubrirlas mientras escuchas.</p></div>
    {activeEmbed && <section className="spotify-player-section"><div className="tracklist-heading"><div><div className="eyebrow">REPRODUCTOR INTEGRADO</div><h2>Escucha tu regalo aquí</h2></div><span>Con tecnología Spotify</span></div>
      {gift.albums?.length > 0 && <div className="player-album-tabs">{gift.albums.map(album => <button key={album.id} className={activeEmbed.type === "album" && activeEmbed.id === album.id ? "player-album active" : "player-album"} onClick={() => setActiveEmbed({ type: "album", id: album.id })}>{album.name}</button>)}</div>}
      <iframe className="spotify-embed" title="Reproductor de Spotify" src={embedUrl} width="100%" height={activeEmbed.type === "album" ? "352" : "152"} frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/>
      <p className="spotify-player-note">La reproducción se realiza en el reproductor oficial de Spotify. SONORA muestra si elegiste la canción completa o un fragmento y guarda los tiempos elegidos; el reproductor incrustado estándar reproduce la pista completa y no la recorta automáticamente. Según la cuenta, el contenido y el navegador, puede ser necesario iniciar sesión en Spotify o abrirlo en su aplicación. <a href={activeEmbed.type === "album" ? `https://open.spotify.com/album/${activeEmbed.id}` : `https://open.spotify.com/track/${activeEmbed.id}`} target="_blank" rel="noreferrer">Abrir en Spotify <ExternalLink size={11}/></a></p>
    </section>}
    <div className="tracklist-heading"><div><div className="eyebrow">LA SELECCIÓN</div><h2>Canciones para ti</h2></div><span>{gift.tracks?.length || 0} pistas</span></div>
    <div className="detail-tracklist">{gift.tracks?.map((track,index)=><div className="detail-track" key={track.id}><span className="track-index">{String(index+1).padStart(2,"0")}</span><img src={track.cover} alt=""/><div className="track-meta"><strong>{track.title}</strong><small>{track.artist}</small></div><span className="track-duration">{track.duration}</span><div className="track-dedication">{track.message ? <><MessageCircle size={15}/><span>{track.message}</span></> : <span className="no-note">Sin dedicatoria</span>}{track.selectionMode === "full" ? <small>Canción completa</small> : track.startSec !== undefined && track.endSec !== undefined && <small>Fragmento: {formatSeconds(track.startSec)} – {formatSeconds(track.endSec)}</small>}</div><button className="listen-button" title="Reproducir en SONORA" onClick={() => track.spotifyId && setActiveEmbed({ type: "track", id: track.spotifyId })}><CirclePlay size={19}/></button></div>)}</div>
    <div className="detail-footer">Hecho para escucharse con calma. <AudioLines size={16}/></div>
  </div>;
}

function Profile({ gifts }) {
  const [connected, setConnected] = useState(hasSpotifySession());
  const [connectError, setConnectError] = useState("");
  useEffect(() => { setConnected(hasSpotifySession()); }, []);
  return <><PageHeading eyebrow="TU CUENTA" title="Tu perfil" description="Un pequeño espacio para tu identidad musical."/>
    <div className="profile-panel panel"><div className="profile-avatar">C</div><div><h2>Camila</h2><p>@camila · Cuenta de prueba</p><span className="spotify-status"><span className="online-dot"/> {connected ? "Spotify está conectado" : "Spotify todavía no está conectado"}</span></div>{connected ? <button className="button button-secondary" onClick={() => { disconnectSpotify(); setConnected(false); setConnectError(""); }}>Desconectar Spotify</button> : <button className="button button-primary" onClick={() => { setConnectError(""); try { connectSpotify(); } catch(error) { setConnectError(error.message); } }}>Conectar Spotify <ExternalLink size={14}/></button>}</div>
    {connectError && <div className="catalog-error profile-error">{connectError}</div>}
    <div className="stats-grid"><div className="stat-card"><strong>{gifts.length}</strong><span>Regalos creados</span></div><div className="stat-card"><strong>{gifts.reduce((n,g)=>n+(g.tracks?.length||0),0)}</strong><span>Canciones compartidas</span></div><div className="stat-card"><strong>{gifts.reduce((n,g)=>n+(g.tracks?.filter(t=>t.message).length||0),0)}</strong><span>Dedicatorias escritas</span></div></div>
  </>;
}

export default App;
