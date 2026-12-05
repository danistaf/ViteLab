import type { Lesson } from '../../engine/types'
import { courseIndexHtml, LOGO, LOGO_PATH } from '../shared/projects'

const BROKEN = '/src/assets/image/logo.png'
const FIXED = '/src/assets/images/logo.png'

/**
 * Lección 5 · Imágenes y comprobación de rutas
 *
 * Hechos usados:
 * - Una ruta que empieza por / se resuelve desde la raíz del proyecto (y public/ en dev).
 * - Una ruta que no existe devuelve 404 en el servidor de desarrollo.
 * - En el build, los recursos de menos de 4 KiB (assetsInlineLimit = 4096) se incrustan;
 *   los demás van a dist/assets/ con hash.
 */
export const lesson05: Lesson = {
  id: 5,
  phase: 2,
  title: 'Imágenes y comprobación de rutas',
  track: 'core',
  objective:
    'Añadir una imagen al proyecto, entender cómo se resuelve una ruta y localizar y arreglar una ruta rota leyendo el error.',
  steps: [
    {
      text: 'Hemos guardado el logo en src/assets/images/logo.png y lo hemos enlazado en la cabecera de index.html. Pero mira la vista previa: la imagen no aparece y hay un aviso 404. Algo falla en la ruta.',
    },
    {
      text: 'Una ruta que empieza por / se busca desde la raíz del proyecto. Si empieza por ./ o ../, desde la carpeta del archivo que la escribe. Prueba rutas en el comprobador, que mira tu proyecto real.',
      visual: 'path-resolver',
    },
    {
      text: 'Cuando el navegador pide un archivo que no existe, el servidor responde 404. En tu navegador lo verás en DevTools (F12), en la consola y en la pestaña Network. El aviso dice qué ruta y desde qué archivo.',
      visual: 'path-resolver',
    },
    {
      text: 'Con la ruta bien escrita, Vite procesa la imagen. En el build, si pesa menos de 4 KiB la incrusta en el código; si no, la copia a dist/assets/ con hash. Las de public/ se copian sin cambios.',
    },
  ],
  startState: {
    from: 'lesson-end',
    lesson: 4,
    patch: {
      add: {
        [LOGO_PATH]: LOGO,
        'index.html': {
          kind: 'text',
          content: courseIndexHtml({ script: '/src/js/main.js', logo: BROKEN }),
        },
      },
    },
  },
  endState: {
    from: 'lesson-start',
    lesson: 5,
    patch: {
      add: {
        'index.html': {
          kind: 'text',
          content: courseIndexHtml({ script: '/src/js/main.js', logo: FIXED }),
        },
      },
    },
  },
  demo: {
    type: 'compare',
    left: {
      label: 'Ruta rota (404)',
      filename: 'index.html',
      content: `<img class="logo" src="${BROKEN}" />`,
    },
    right: {
      label: 'Ruta correcta (200)',
      filename: 'index.html',
      content: `<img class="logo" src="${FIXED}" />`,
    },
    control: 'toggle',
    highlight: ['lines'],
  },
  challenge: {
    type: 'edit-file',
    file: 'index.html',
    prompt:
      'Lee el aviso 404 de la vista previa, encuentra la ruta rota del logo en index.html y corrígela para que la imagen se vea.',
    validator: `reachable:${LOGO_PATH} && no-broken-refs`,
    hints: [
      'El aviso de la vista previa dice qué ruta pide el navegador. Búscala en index.html.',
      'Compara la ruta del <img> con la carpeta del logo en el árbol de archivos, letra a letra.',
      'La carpeta se llama images, en plural: src="/src/assets/images/logo.png".',
    ],
    solution: {
      explanation:
        'La ruta apuntaba a src/assets/image/, una carpeta que no existe; la real es images, en plural. Con /src/assets/images/logo.png el servidor encuentra el archivo y responde 200.',
      actions: [
        {
          type: 'write',
          path: 'index.html',
          content: courseIndexHtml({ script: '/src/js/main.js', logo: FIXED }),
        },
      ],
    },
  },
  verification: [
    {
      question: 'En index.html escribes src="/img/logo.png". ¿Dónde busca Vite el archivo?',
      options: [
        'En src/img/logo.png',
        'Desde la raíz del proyecto: img/logo.png (o public/img/logo.png)',
        'En la carpeta de descargas del navegador',
      ],
      answer: 1,
      explanation:
        'La barra inicial significa «desde la raíz». En desarrollo Vite busca en la raíz del proyecto y también en public/.',
      hints: [
        'Fíjate en el primer carácter de la ruta.',
        'Prueba esa ruta en el comprobador del paso 2.',
        'La / inicial no tiene nada que ver con src/.',
      ],
    },
    {
      question:
        'Desde src/css/style.css quieres usar src/assets/images/fondo.webp como fondo. ¿Qué ruta escribes en url()?',
      options: [
        'url(./assets/images/fondo.webp)',
        'url(images/fondo.webp)',
        'url(../assets/images/fondo.webp)',
      ],
      answer: 2,
      explanation:
        'Desde src/css/, ../ sube a src/ y assets/images/fondo.webp baja hasta la imagen.',
      hints: [
        'Empieza en la carpeta del archivo CSS: src/css/.',
        'Hay que salir de css/ antes de entrar en assets/.',
        'Salir de una carpeta se escribe ../',
      ],
    },
    {
      question:
        'Usas en tu código una imagen de 2 KB guardada en src/assets/images/. ¿Qué hace el build?',
      options: [
        'La incrusta dentro del código, porque pesa menos de 4 KiB',
        'La copia a dist/ con su nombre original',
        'La borra porque es demasiado pequeña',
      ],
      answer: 0,
      explanation:
        'Por debajo de 4 KiB Vite la convierte en datos dentro del CSS o del JS y se ahorra una petición. Las mayores van a dist/assets/ con hash.',
      hints: ['Vuelve al paso 4.', 'El límite es de 4 KiB.', 'Una petición menos al servidor.'],
    },
  ],
  presenter: {
    keyIdea:
      'Una ruta es un texto que hay que leer con cuidado: / es la raíz; ./ y ../ parten del archivo que la escribe. Un 404 te dice exactamente qué ruta falla.',
    liveDemo:
      'Enseña el aviso 404 y la imagen rota. Abre DevTools en un proyecto real para mostrar la fila roja en Network. Escribe rutas en el comprobador (/, ./, ../) y corrige la ruta en directo.',
    commonMistake:
      'Una letra de más o de menos (image/images), mayúsculas distintas o usar una ruta relativa al archivo equivocado.',
    minutes: 10,
  },
  unlocks: 6,
}
