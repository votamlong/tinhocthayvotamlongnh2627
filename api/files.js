import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  const folderPath = path.join(process.cwd(), 'bai-viet');
  if (!fs.existsSync(folderPath)) {
    return res.status(200).json([]);
  }
  const files = fs
    .readdirSync(folderPath)
    .filter((name) => name.endsWith('.html'))
    .sort()
    .reverse(); // Bài mới đặt tên theo ngày/tuần sẽ lên đầu
  res.status(200).json(files);
}
