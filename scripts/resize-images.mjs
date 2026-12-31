// Makes the smaller copies of each picture in public/images that next/image asks
// for (see src/lib/image-loader.ts). Runs by itself before `npm run dev` and
// `npm run build`. The flipbook pages are skipped: they have their own sizes.
import { mkdir, readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const { imageSizes, deviceSizes } = JSON.parse(await readFile("src/lib/image-widths.json", "utf8"));
const widths = [...imageSizes, ...deviceSizes];

const pictures = (await readdir("public/images", { recursive: true })).filter(
  (file) => /\.(webp|jpe?g|png)$/.test(file) && !file.startsWith("playground"),
);

await rm("public/resized", { recursive: true, force: true });
for (const file of pictures) {
  const name = file.replace(/\.\w+$/, "");
  await mkdir(path.dirname(`public/resized/images/${name}`), { recursive: true });
  await Promise.all(
    widths.map((width) =>
      sharp(`public/images/${file}`)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(`public/resized/images/${name}-${width}.webp`),
    ),
  );
}
console.log(`Resized ${pictures.length} pictures to ${widths.length} widths.`);
