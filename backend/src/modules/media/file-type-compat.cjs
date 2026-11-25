let detector;

async function fromBuffer(buffer) {
  detector ??= import('file-type').then(({ fileTypeFromBuffer }) => fileTypeFromBuffer);
  return detector.then((detect) => detect(buffer));
}

module.exports = { fromBuffer };
