# Lindero

Landing y marca de Lindero, una ONG **ficticia** que cuida el borde de la selva amazónica con los pueblos que viven ahí. La página busca que la persona elija cuántos kilómetros de borde quiere cuidar por mes.

Publicada en https://nahuelmosse.github.io/lindero/.

Es HTML, CSS y JavaScript sin build, en `site/`. Todas las rutas son relativas, así que funciona bajo el subpath de GitHub Pages.

## Qué es real y qué no

- La ONG, el aporte y sus precios son inventados. El formulario no cobra ni manda nada, y lo dice.
- El lugar es real: la tierra indígena Uru-Eu-Wau-Wau, en Rondônia, Brasil. El pie de la página lleva a tres organizaciones que trabajan ahí de verdad.
- Los porcentajes de selva son una estimación propia sobre las imágenes satelitales. No reemplazan a los datos oficiales del INPE.
- Las fotos son reales, no están generadas con IA. Los brigadistas no trabajan para Lindero.

## Fotos, video y tipografías

Los animales están recortados y con el color ajustado. Cada observación de iNaturalist tiene la foto original.

| Archivo en `site/assets/` | Autor | Licencia |
|---|---|---|
| `potoo`, `face-potoo` | [Diogo Luiz](https://www.inaturalist.org/observations/410806161) | CC BY 4.0 |
| `frog`, `face-frog` | [Inacio Oliveira](https://www.inaturalist.org/observations/311235455) | CC BY 4.0 |
| `sloth`, `face-sloth` | [Charlotte Kirchner](https://www.inaturalist.org/observations/336925506) | CC BY 4.0 |
| `hoatzin`, `face-hoatzin` | [Philipp Hoenle](https://www.inaturalist.org/observations/191380473) | CC0 |
| `otter`, `face-otter` | [Manuel Roncal](https://www.inaturalist.org/observations/341719496) | CC0 |
| `macaw` | [Jackie Riley](https://www.inaturalist.org/observations/196800047) | CC BY 4.0 |
| `capuchin` | [Adrien Jailloux](https://www.inaturalist.org/observations/335276460) | CC BY 4.0 |
| `squirrel` | [Bill Levine](https://www.inaturalist.org/observations/204075874) | CC BY 4.0 |
| `capybara` | [Slunky](https://www.inaturalist.org/observations/246735900) | CC BY 4.0 |
| `harpy` | [Sidnei Dantas](https://www.inaturalist.org/observations/93205945) | CC BY-SA 4.0 |
| `howler` | [Sidnei Dantas](https://www.inaturalist.org/observations/36822337) | CC BY-SA 4.0 |
| `brigade`, `brigade-small` | [Mayangdi Inzaulgarat/Ibama](https://commons.wikimedia.org/wiki/File:Flona_Jacund%C3%A1,_RO_(54006747879).jpg) | CC BY-SA 2.0 |
| `mist`, `mist-small` | João Carlos Oliveira da Silva, en Pexels | Licencia de Pexels |
| `satellite-*` | Landsat 5, 8 y 9, USGS/NASA | Dominio público |

`harpy`, `howler`, `brigade` y `brigade-small` se ofrecen bajo la misma licencia que la foto original.

Las tipografías son Bowlby One y Bricolage Grotesque, con licencia SIL Open Font License (`site/assets/*-OFL.txt`).

## Tests

```sh
npm install
npx playwright install chromium
npx playwright test
```

Levantan la página con `apps/e2e/serve.mjs`, en la raíz y bajo `/lindero/`. Con `APP_URL` corren contra otra dirección.
