# SONORA

Aplicación React + Vite para crear regalos musicales con dedicatorias.

## Requisitos
- Node.js 18 o superior.
- Una aplicación de Spotify Developer configurada por la persona adulta responsable de administrar la cuenta de desarrollador.
- La cuenta que administra la app debe cumplir los requisitos actuales de Spotify Developer Mode. Las cuentas de prueba deben estar autorizadas en el Dashboard.

## Configuración
1. Copia `.env.example` como `.env` si aún no existe.
2. En `.env`, configura:

```env
VITE_SPOTIFY_CLIENT_ID=TU_CLIENT_ID
VITE_SPOTIFY_REDIRECT_URI=http://127.0.0.1:5173/callback
```

3. En Spotify Developer Dashboard registra exactamente `http://127.0.0.1:5173/callback` como Redirect URI.
4. Instala dependencias e inicia Vite:

```bash
npm install
npm run dev -- --host 127.0.0.1
```

5. Abre `http://127.0.0.1:5173`, entra en **Mi perfil** y conecta Spotify antes de crear el regalo.

## Funciones Spotify
- OAuth Authorization Code con PKCE; no se usa Client Secret en el navegador.
- Búsqueda de álbumes y canciones con Spotify Web API.
- Selección de álbum completo y carga de sus pistas.
- Reproductor oficial Spotify Embed dentro de la página del regalo.

La reproducción se sirve desde Spotify Embed. El acceso y la experiencia de reproducción dependen de Spotify, el contenido, el mercado, la cuenta y el navegador. El usuario puede necesitar iniciar sesión en Spotify. SONORA no descarga ni aloja audio.

## Seguridad
- No añadas un Client Secret, contraseñas ni tokens al frontend.
- El Client ID es público; los tokens se guardan en `sessionStorage` para la sesión actual.
- No publiques el archivo `.env` en repositorios públicos.


## Escuchar mientras eliges el fragmento

En el paso 3 de creación, cada canción vinculada a Spotify muestra su reproductor oficial incrustado. Puedes reproducirla mientras ajustas los controles de inicio y final. También puedes elegir **Canción entera** para no aplicar un recorte, o **Elegir fragmento** para guardar un tramo de hasta 120 segundos.

**Límite del reproductor incrustado:** el embed estándar de Spotify reproduce la pista completa; SONORA guarda y muestra el tramo seleccionado, pero no puede cortar automáticamente la reproducción en el segundo final usando únicamente ese embed. La reproducción completa o parcial depende de las funciones y permisos que Spotify habilite para la cuenta y el reproductor.
