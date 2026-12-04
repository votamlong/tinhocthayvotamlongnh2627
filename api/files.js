import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const rootDir = process.cwd();
  const candidates = ['bai-giang', 'bai-viet'];
  const folderName = candidates.find((name) => fs.existsSync(path.join(rootDir, name)));

  if (!folderName) {
    return res.status(200).json([]);
  }

  const targetDir = path.join(rootDir, folderName);
  const htmlFiles = fs
    .readdirSync(targetDir)
    .filter((f) => f.toLowerCase().endsWith('.html') && f.toLowerCase() !== 'index.html')
    .sort()
    .reverse();

  const items = htmlFiles.map((file) => {
    const fullPath = path.join(targetDir, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    const titleMatch = content.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : file.replace(/\.html$/i, '');
    return {
      file,
      url: `/${folderName}/${encodeURIComponent(file)}`,
      title,
    };
  });

  res.status(200).json(items);
}
