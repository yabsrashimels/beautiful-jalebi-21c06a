// scripts/convertPdf.cjs — CommonJS PDF → book.json converter
const fs   = require('fs');
const path = require('path');

async function convertPdf(pdfPath) {
  const { PDFParse } = require('pdf-parse');

  const pdfBuffer = fs.readFileSync(pdfPath);
  console.log(`📖 Reading: ${path.basename(pdfPath)} (${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB)`);

  let allText = '';
  let pageCount = 0;
  try {
    const parser = new PDFParse({ verbosity: 0, data: pdfBuffer });
    await parser.load();
    pageCount = parser.doc.numPages;
    console.log(`✅ Loaded. PDF pages: ${pageCount}`);

    const result = await parser.getText();
    // result.pages is an array of { text, num }
    allText = result.pages.map(p => p.text || '').join('\n');
    console.log(`   Text extracted: ${allText.length} chars`);
    await parser.destroy();
  } catch (err) {
    console.error('❌ Parse error:', err.message);
    process.exit(1);
  }

  if (!allText.trim()) {
    console.error('❌ No text extracted. The PDF may be image-based or password-protected.');
    process.exit(1);
  }

  const WORDS_PER_PAGE = 400;
  const words      = allText.split(/\s+/).filter(w => w.length > 0);
  const totalPages = Math.ceil(words.length / WORDS_PER_PAGE);
  console.log(`📝 ${words.length} words → ${totalPages} reader pages`);

  // Chapter detection
  const chapters = [];
  const lines    = allText.split('\n');
  let wc         = 0;
  for (const line of lines) {
    const t = line.trim();
    if (/^(Chapter\s+\d+[\s:—.\-]|CHAPTER\s+\d+[\s:—.\-])/i.test(t) && t.length < 120) {
      const approxPage = Math.floor(wc / WORDS_PER_PAGE) + 1;
      if (chapters.length === 0 || chapters[chapters.length - 1].startPage !== approxPage) {
        chapters.push({ title: t, startPage: approxPage });
      }
    }
    wc += t.split(/\s+/).filter(w => w.length > 0).length;
  }

  // Fallback: evenly distributed chapters
  if (chapters.length < 3) {
    chapters.length = 0;
    const sz = Math.max(20, Math.floor(totalPages / 16));
    for (let i = 0; i < totalPages; i += sz) {
      chapters.push({ title: `Chapter ${Math.floor(i / sz) + 1}`, startPage: i + 1 });
    }
  }
  console.log(`📚 ${chapters.length} chapters detected.`);

  // Build pages array
  const pages = [];
  for (let p = 0; p < totalPages; p++) {
    const slice = words.slice(p * WORDS_PER_PAGE, (p + 1) * WORDS_PER_PAGE).join(' ');
    let ch = 0;
    for (let c = 0; c < chapters.length; c++) if (chapters[c].startPage <= p + 1) ch = c + 1;
    pages.push({ page: p + 1, chapter: ch, content: slice });
  }

  const book = {
    metadata: {
      title:               'Machine Learning With Python For Everyone',
      author:              'Mark E. Fenner',
      description:         'A comprehensive guide to machine learning using Python — from fundamentals to advanced algorithms. Perfect for beginners and practitioners alike.',
      category:            'Technology / Machine Learning',
      totalPages,
      pdfPages:            pageCount,
      coverImage:          '/cover.jpg',
      averageReadingSpeed: 200,
      language:            'English',
      publisher:           'Pearson',
      year:                2020,
    },
    chapters,
    pages,
  };

  const out = path.join(__dirname, '..', 'src', 'data', 'book.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(book, null, 2));

  const kb = (fs.statSync(out).size / 1024).toFixed(1);
  console.log(`\n✅ book.json saved: ${out}`);
  console.log(`   📦 ${kb} KB | 📖 ${totalPages} pages | 📚 ${chapters.length} chapters`);
}

const pdf = process.argv[2] ||
  path.join(__dirname, '..', 'public', 'Machine-Learning-With-Python-For-Everyone-Pearson-2020.pdf');
convertPdf(pdf).catch(console.error);
