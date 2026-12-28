# Bosquejos iniciales

Mobile-first, con navegación inferior de tres secciones.

## Inicio

```
+------------------------------+
| casadarwin            (2) !  |
+------------------------------+
| Hoy hay que regar            |
| [ Potus      ]  [ Regué ]    |
| [ Albahaca   ]  [ Regué ]    |
|                              |
| Compras: 5 pendientes    >   |
+------------------------------+
|  Inicio | Compras | Plantas  |
+------------------------------+
```

## Lista de compras

```
+------------------------------+
| Compras                      |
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
|  Inicio | Compras | Plantas  |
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
|  Inicio | Compras | Plantas  |
+------------------------------+
```

## Detalle de planta

```
+------------------------------+
| <  Potus                     |
+------------------------------+
| Ubicación: living            |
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
| `shopping_items` | nombre, cantidad, comprado, agregado por |
| `plants` | nombre, ubicación, frecuencia en días |
| `waterings` | planta, fecha, regada por |

Las notificaciones se calculan a partir del último riego y la frecuencia, sin tabla propia.
