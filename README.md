# 🎄 Calendario de adviento

Una sorpresa para abrir cada día de diciembre, del 1 al 31.

## Cómo agregar el contenido de un día

1. Entra a la carpeta del día, por ejemplo `dias/15/`.
2. Copia ahí las fotos, videos o audios.
3. Edita `contenido.js`:

```js
registrarDia(15, {
  titulo: "Día 15",
  contenido: [
    { tipo: "frase", texto: "Una frase bonita" },
    { tipo: "imagen", archivo: "foto.jpg", pie: "Nuestra foto" },
    { tipo: "carta", texto: `Mi amor:

Aquí va la carta.`, firma: "Con todo mi cariño" },
    { tipo: "video", archivo: "video.mp4" },
    { tipo: "audio", archivo: "cancion.mp3" }
  ]
});
```

Usa solo los bloques que quieras, separados por comas. Los nombres de archivo distinguen mayúsculas de minúsculas. Formatos recomendados: `.jpg`, `.png`, `.mp4` y `.mp3`.

## Verlo en tu computadora

Haz doble clic en `index.html`. Para abrir todas las puertas mientras pruebas, añade `?prueba` al final de la dirección.

## Publicarlo

En GitHub: **Settings → Pages → Deploy from a branch → main / (root)**.

> Ten en cuenta que si el repo o la página son públicos, cualquiera puede ver las fotos y cartas, incluso las de días que aún no se abren. El bloqueo por fecha es para la sorpresa, no es una protección.
