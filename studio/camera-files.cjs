'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const {createHash} = require('node:crypto');
const target = path.join(__dirname, 'vendor', 'face_landmarker.task');
const url = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const digest = '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff';
const valid = bytes => createHash('sha256').update(bytes).digest('hex') === digest;

async function prepareCamera() {
  try {
    if (valid(await fs.readFile(target))) return;
    throw Error('face_landmarker.task のハッシュが一致しません。既存のファイルは保持しました。');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  console.log('Google から顔トラッキング用モデルを取得します。 / 얼굴 추적 모델 다운로드');
  const response = await fetch(url, {signal: AbortSignal.timeout(30000), redirect:'error'});
  if (!response.ok) throw Error('HTTP ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!valid(bytes)) throw Error('ダウンロードしたファイルのハッシュが一致しません。');
  await fs.writeFile(target, bytes, {flag: 'wx'});
}
if (require.main === module) prepareCamera().catch(e => {console.error(e.message); process.exitCode=1});
module.exports = prepareCamera;
