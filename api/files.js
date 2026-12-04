import fs from 'fs';
import path from 'path';

const OWNER = 'votamlong';
const REPO = 'tinhocthayvotamlongnh2627';
const FOLDERS = ['bai-giang', 'bai-viet'];

function formatTitleFromName(filename) {
  return decodeURIComponent(filename)
    .replace(/\.html$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readLocalFolder(rootDir, folderName) {
  const fullFolder = path.join(rootDir, folderName);
  if (!fs.existsSync(fullFolder)) return null;

  const files = fs
    .readdirSync(fullFolder)
    .filter((f) => f.toLowerCase().endsWith('.html') && f.toLowerCase() !== 'index.html')
    .sort((a, b) => b.localeCompare(a));

  if (!files.length) return null;

  return files.map((file) => {
    let title = formatTitleFromName(file);
    try {
      const content = fs.readFileSync(path.join(fullFolder, file), 'utf8');
      const match = content.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      if (match && match[1].trim()) {
        title = match[1].trim();
      }
    } catch (_) {}

    return {
      file,
      url: `/${folderName}/${encodeURIComponent(file)}`,
      title,
    };
  });
}

async function readGithubFolder(folderName) {
  const apiUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${folderName}`;
  const res = await fetch(apiUrl, {
    headers: { 'User-Agent': 'vercel-lesson-portal' },
  });
  if (!res.ok) return null;

  const list = await res.json();
  if (!Array.isArray(list)) return null;

  const htmlFiles = list
    .filter(
      (f) =>
        f.type === 'file' &&
        f.name.toLowerCase().endsWith('.html') &&
        f.name.toLowerCase() !== 'index.html'
    )
    .sort((a, b) => b.name.localeCompare(a.name));

  if (!htmlFiles.length) return null;

  return htmlFiles.map((f) => ({
    file: f.name,
    url: `/${folderName}/${encodeURIComponent(f.name)}`,
    title: formatTitleFromName(f.name),
  }));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const rootDir = process.cwd();

  for (const folder of FOLDERS) {
    const localItems = readLocalFolder(rootDir, folder);
    if (localItems && localItems.length) {
      return res.status(200).json(localItems);
    }
  }

  for (const folder of FOLDERS) {
    try {
      const ghItems = await readGithubFolder(folder);
      if (ghItems && ghItems.length) {
        return res.status(200).json(ghItems);
      }
    } catch (_) {}
  }

  return res.status(200).json([]);
}
