# Bosquejos iniciales

Mobile-first, con navegación inferior de cuatro tabs: Hoy, Súper, Casa y Plantas.

## Hoy (inicio)

Muestra solo lo que hay para hacer en el día.

```
+------------------------------+
| darwincasa            (2) !  |
+------------------------------+
| Para hoy                     |
|                              |
| Regar                        |
|  Potus   (2d tarde) [ Regué ]|
|  Albahaca           [ Regué ]|
|                              |
| Súper: 5 pendientes      >   |
+------------------------------+
| Hoy | Súper | Casa | Plantas |
+------------------------------+
```

## Súper

```
+------------------------------+
| Súper                        |
+------------------------------+
| [ Agregar item...    ] [ + ] |
|                              |
| [ ] Leche           x2    x  |
| [ ] Yerba           x1    x  |
| [ ] Detergente      x1    x  |
|                              |
| Comprados (2)            v   |
| [x] Pan                      |
+------------------------------+
| Hoy | Súper | Casa | Plantas |
+------------------------------+
```

## Casa

Cosas más caras o que nos gustaría comprar. Lista separada del súper.

```
+------------------------------+
| Para la casa          [ + ]  |
+------------------------------+
| Sillón                       |
| $ estimado · link    [ ya! ] |
|------------------------------|
| Aspiradora                   |
| $ estimado · link    [ ya! ] |
|------------------------------|
| Comprados (1)            v   |
+------------------------------+
| Hoy | Súper | Casa | Plantas |
+------------------------------+
```

## Plantas

```
+------------------------------+
| Plantas              [ + ]   |
+------------------------------+
| Potus          ATRASADA 2d   |
| Cada 5 días      [ Regué ]   |
|------------------------------|
| Albahaca             HOY     |
| Cada 2 días      [ Regué ]   |
|------------------------------|
| Cactus            en 12 d    |
| Cada 20 días     [ Regué ]   |
+------------------------------+
| Hoy | Súper | Casa | Plantas |
+------------------------------+
```

## Detalle de planta

```
+------------------------------+
| <  Potus                     |
+------------------------------+
| Responsable: usuario A       |
| Frecuencia: cada 5 días      |
| Próximo riego: 30/12         |
|              [ Regué hoy ]   |
|                              |
| Historial                    |
|  25/12   usuario A           |
|  20/12   usuario B           |
+------------------------------+
```

## Notificaciones (drawer)

```
+------------------------------+
| Notificaciones           x   |
+------------------------------+
| ! Potus: riego atrasado 2d   |
| - Albahaca: regar hoy        |
+------------------------------+
```

## Datos

| Entidad | Campos principales |
|---|---|
| `shopping_items` | nombre, cantidad, categoría, comprado, agregado por |
| `wishlist_items` | nombre, precio estimado, link, foto, comprado, agregado por |
| `plants` | nombre, responsable, frecuencia en días, consejos |
| `waterings` | planta, fecha, regada por |

Las notificaciones se calculan a partir del último riego y la frecuencia, sin tabla propia.
