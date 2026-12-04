import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const rootDir = process.cwd();
  const targetDir = path.join(rootDir, 'bai-giang'); // Đổi thành rootDir nếu để file .html ngay thư mục gốc
  const scanDir = fs.existsSync(targetDir) ? targetDir : rootDir;
  const prefix = fs.existsSync(targetDir) ? '/bai-giang/' : '/';

  const htmlFiles = fs
    .readdirSync(scanDir)
    .filter((f) => f.endsWith('.html') && f.toLowerCase() !== 'index.html')
    .sort()
    .reverse();

  const items = htmlFiles.map((file) => {
    const fullPath = path.join(scanDir, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    const titleMatch = content.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : file.replace(/\.html$/i, '');
    return {
      file,
      url: `${prefix}${file}`,
      title,
    };
  });

  res.status(200).json(items);
}
