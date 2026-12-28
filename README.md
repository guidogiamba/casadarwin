# darwincasa

Webapp para organizar cosas de la casa, compartida entre dos personas.

## Alcance inicial

- Inicio con lo que hay para hacer hoy
- Lista del súper editable por ambos
- Lista aparte de compras para la casa (más caras o deseadas)
- Registro de riego de plantas
- Notificaciones de riego dentro de la app

## Stack

- UI: [Chakra UI](https://chakra-ui.com/) sobre React
- Vite + TypeScript
- Supabase: base de datos, login y sync en tiempo real

## Documentación

- [Bosquejos iniciales](docs/bosquejos.md)

## Desarrollo

```bash
npm install
cp .env.example .env.local   # completar con la URL y la publishable key de Supabase
npm run dev
```

`npm test` corre los tests y `npm run build` chequea tipos y genera `dist/`.

## Edge Functions

- `link-preview`: busca la foto del artículo a partir del link.
- `plant-care`: busca consejos de cuidado con la API de Claude y web search. Necesita el secret `ANTHROPIC_API_KEY` (Edge Functions → Secrets); tiene costo por uso.

## Configurar Supabase

El esquema está en `supabase/migrations/`.

1. En Authentication → Users, crear los dos usuarios (con auto-confirm).
2. En Authentication → Sign In / Providers, desactivar el registro de usuarios nuevos.
3. En el SQL Editor, habilitar cada usuario en la casa:

```sql
insert into public.members (user_id, display_name)
select id, 'Nombre' from auth.users where email = 'email@ejemplo.com';
```
