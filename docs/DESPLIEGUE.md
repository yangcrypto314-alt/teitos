# Despliegue: Vercel + Supabase + Google

```
Navegador ──► Vercel (la web de React)
    ├───────► Supabase (base de datos PostgreSQL, con permisos RLS)
    └───────► Google (inicio de sesión) ──► Supabase Auth ──► vuelve a /acceder
```

## 1. Supabase (base de datos)

1. Crea un proyecto en https://supabase.com/dashboard (región de la UE).
2. En **SQL Editor** ejecuta `supabase/1-esquema.sql` y después `supabase/2-datos.sql`.
3. Copia `.env.example` como `.env.production` y pon la URL y la clave **publishable**. Son públicas: lo que protege los datos es RLS. La clave `secret` no se usa ni se sube nunca.

## 2. Login con Google

1. En https://console.cloud.google.com crea un proyecto y configura la pantalla de consentimiento (tipo «Externo»).
2. Crea un **ID de cliente de OAuth** de tipo «Aplicación web» con este URI de redirección:
   `https://ID-DEL-PROYECTO.supabase.co/auth/v1/callback`
3. En Supabase → **Authentication → Sign In / Providers → Google**, actívalo y pega el ID y el secreto de cliente.
4. En Google → **Público**, pulsa **Publicar app**; si no, solo entran los usuarios de prueba. Pide la página de inicio y la de privacidad (`/privacidad`).
5. En Supabase → **Authentication → URL Configuration**:
   - Site URL: `https://teitos-nu.vercel.app`
   - Redirect URLs: `https://teitos-nu.vercel.app/acceder` y `https://yangcrypto314-alt.github.io/teitos/acceder`

## 3. Dominio

Vercel da gratis `teitos-nu.vercel.app`. Para un dominio propio hay que comprarlo, añadirlo en Vercel → **Settings → Domains** y sumar su `/acceder` a las Redirect URLs de Supabase.

## 4. Ramas

- `main`: lo que está publicado. Vercel y GitHub Pages se actualizan solos con cada cambio. No se trabaja directamente en ella.
- `dev`: donde se hacen y se prueban los cambios. Vercel crea una vista previa. Cuando funcionan, se fusiona en `main` y se publica.

## Sin Supabase configurado

`npm start` sigue usando json-server y cuentas simuladas, sin necesitar internet. Solo la versión publicada usa Supabase.
