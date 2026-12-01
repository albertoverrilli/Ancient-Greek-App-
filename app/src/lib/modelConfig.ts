/** Which phoneme recognizer to use. Chosen by scripts/calibrate.ts. */
export const MODEL = {
  id: 'qnighy/wav2vec2-xlsr-53-espeak-cv-ft-ONNX',
  dtype: 'q4' as const,
  approxMB: 241,
}
