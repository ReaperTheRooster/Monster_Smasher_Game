const sharp   = require('sharp');
const pngToIco = require('png-to-ico').default;
const fs       = require('fs');
const path     = require('path');
const os       = require('os');

const SVG   = path.join(__dirname, 'icon.svg');
const OUT   = path.join(__dirname, 'icon.ico');
const SIZES = [16, 32, 48, 64, 128, 256];

async function run() {
  const svgBuf   = fs.readFileSync(SVG);
  const tmpFiles = [];

  for (const s of SIZES) {
    const tmp = path.join(os.tmpdir(), `monster_icon_${s}.png`);
    await sharp(svgBuf).resize(s, s).png().toFile(tmp);
    tmpFiles.push(tmp);
  }

  const ico = await pngToIco(tmpFiles);
  fs.writeFileSync(OUT, ico);

  tmpFiles.forEach(f => fs.unlinkSync(f));
  console.log('icon.ico written ✓');
}

run().catch(err => { console.error(err); process.exit(1); });
