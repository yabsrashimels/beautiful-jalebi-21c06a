// scripts/convertPdf.js
// Converts a PDF file into the book.json format used by the reader app.
// Usage: node scripts/convertPdf.js <path-to-pdf>

const fs = require('fs');
const path = require('path');

async function convertPdf(pdfPath) {
  let pdfParse;
  try {
    pdfParse = require('pdf-parse');
  } catch (e) {
    console.error('pdf-parse not found. Run: npm install --save-dev pdf-parse');
    process.exit(1);
  }

  const pdfBuffer = fs.readFileSync(pdfPath);
  console.log(`📖 Reading PDF: ${pdfPath} (${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB)`);

  let data;
  try {
    data = await pdfParse(pdfBuffer);
  } catch (err) {
    console.error('❌ Failed to parse PDF:', err.message);
    console.log('💡 Try removing password protection first using qpdf or similar.');
    process.exit(1);
  }

  const rawText = data.text;
  const totalPdfPages = data.numpages;
  console.log(`✅ Extracted text from ${totalPdfPages} PDF pages.`);

  // --- Detect title and author from first 1000 chars ---
  const firstChunk = rawText.substring(0, 1000);
  const titleMatch = firstChunk.match(/Machine Learning/i);
  const bookTitle = titleMatch ? 'Machine Learning With Python For Everyone' : path.basename(pdfPath, '.pdf').replace(/-/g, ' ');
  const bookAuthor = 'Mark E. Fenner';

  // --- Split text into reader pages (~400 words each) ---
  const WORDS_PER_PAGE = 400;
  const words = rawText.split(/\s+/).filter(w => w.length > 0);
  const totalReaderPages = Math.ceil(words.length / WORDS_PER_PAGE);
  console.log(`📝 Total words: ${words.length} → ${totalReaderPages} reader pages`);

  // --- Detect chapters with regex patterns ---
  const chapterRegex = /^(Chapter\s+\d+[\s\S]{0,80}|CHAPTER\s+\d+[\s\S]{0,80}|\d+\.\s+[A-Z][^\n]{5,60})/m;
  const chapters = [];
  const chapterPositions = [];

  // Scan raw text for chapter headings
  const lines = rawText.split('\n');
  let wordCount = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const chMatch = line.match(/^(Chapter\s+\d+[:\s—\-]+.{0,60}|CHAPTER\s+\d+[:\s—\-]+.{0,60})/i);
    if (chMatch && line.length < 100) {
      const approxPage = Math.floor(wordCount / WORDS_PER_PAGE) + 1;
      chapters.push({ title: line, startPage: approxPage });
      chapterPositions.push(approxPage);
    }
    wordCount += line.split(/\s+/).filter(w => w.length > 0).length;
  }

  // Fallback: create chapters every ~50 reader pages
  if (chapters.length === 0) {
    const chapterSize = Math.max(30, Math.floor(totalReaderPages / 16));
    for (let i = 0; i < totalReaderPages; i += chapterSize) {
      const chNum = Math.floor(i / chapterSize) + 1;
      chapters.push({ title: `Chapter ${chNum}`, startPage: i + 1 });
    }
  }

  console.log(`📚 Detected ${chapters.length} chapters.`);

  // --- Build pages array ---
  const pages = [];
  for (let p = 0; p < totalReaderPages; p++) {
    const start = p * WORDS_PER_PAGE;
    const end = Math.min(start + WORDS_PER_PAGE, words.length);
    const content = words.slice(start, end).join(' ');

    // Find which chapter this page belongs to
    let chapterIdx = 0;
    for (let c = 0; c < chapters.length; c++) {
      if (chapters[c].startPage <= p + 1) chapterIdx = c + 1;
    }

    pages.push({
      page: p + 1,
      chapter: chapterIdx,
      content: content,
    });
  }

  // --- Build book.json ---
  const book = {
    metadata: {
      title: bookTitle,
      author: bookAuthor,
      description: 'A comprehensive guide to machine learning using Python, covering everything from fundamentals to advanced algorithms. Perfect for beginners and practitioners alike.',
      category: 'Technology / Machine Learning / Python',
      totalPages: totalReaderPages,
      pdfPages: totalPdfPages,
      coverImage: '/cover.jpg',
      averageReadingSpeed: 200,
      language: 'English',
      publisher: 'Pearson',
      year: 2020,
    },
    chapters: chapters,
    pages: pages,
  };

  const outputPath = path.join(__dirname, '..', 'src', 'data', 'book.json');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(book, null, 2));

  const fileSizeKB = (fs.statSync(outputPath).size / 1024).toFixed(1);
  console.log(`\n✅ book.json created: ${outputPath}`);
  console.log(`   📦 Size: ${fileSizeKB} KB`);
  console.log(`   📖 Pages: ${totalReaderPages}`);
  console.log(`   📚 Chapters: ${chapters.length}`);
  console.log('\n🎉 Conversion complete! Drop book.json into src/data/ and start the dev server.');
}

const pdfArg = process.argv[2] || path.join(__dirname, '..', 'public', 'Machine-Learning-With-Python-For-Everyone-Pearson-2020.pdf');
convertPdf(pdfArg).catch(console.error);
