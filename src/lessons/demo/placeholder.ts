import type { Lesson } from '../../engine/types'

/**
 * Lección FICTICIA para probar el layout del Hito 1.
 * No enseña nada real: las lecciones de verdad llegan en el Hito 3.
 */
export const placeholderLesson: Lesson = {
  id: 0,
  phase: 0,
  title: 'Lección de prueba',
  track: 'core',
  placeholder: true,
  objective: 'Comprobar que los paneles, el progreso y el modo presentador funcionan.',
  steps: [
    { text: 'Esta es una lección ficticia. Sirve solo para probar el esqueleto de la aplicación.' },
    {
      text: 'A la derecha verás los paneles de proyecto, terminal y vista previa. En una pantalla estrecha se convierten en pestañas.',
    },
    {
      text: 'Activa el modo presentador en la barra superior para ver las notas de la lección y los atajos de teclado.',
    },
    { text: 'Pulsa "Marcar como superada" para comprobar que la barra de progreso avanza.' },
  ],
  startState: { from: 'empty' },
  endState: { from: 'empty' },
  demo: { type: 'visual', visual: 'placeholder' },
  challenge: {
    type: 'predict',
    prompt: 'Reto de prueba',
    question: '¿Cuántos paneles tiene el layout en escritorio?',
    options: ['Dos', 'Cuatro', 'Seis'],
    answer: 1,
    hints: ['Cuéntalos.', 'Explicación, proyecto, terminal…', '…y vista previa.'],
    solution: { explanation: 'Explicación, proyecto, terminal y vista previa.', actions: [] },
  },
  verification: [],
  presenter: {
    keyIdea: 'Lección ficticia: solo comprueba el layout.',
    liveDemo: 'Estrecha la ventana para ver cómo los paneles pasan a pestañas.',
    commonMistake: 'Pensar que esta lección forma parte del curso.',
    minutes: 1,
  },
  unlocks: null,
}
