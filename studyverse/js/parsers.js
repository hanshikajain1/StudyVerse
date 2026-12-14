// Extracts plain text from PDF / PPTX / DOCX / TXT / images in the browser. Scanned pages use OCR (Tesseract.js).
const OCR_LANG='eng'; // e.g. 'eng+hin' for Hindi too (downloads more language data)
const clean=x=>x.replace(/<\/(a:p|w:p)>/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'");
async function ocr(img){
  if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=res;s.onerror=()=>rej(Error('Could not load the OCR engine. Check your connection.'));document.head.appendChild(s)});
  return (await Tesseract.recognize(img,OCR_LANG)).data.text;
}
async function parseFile(f){
  const ext=f.name.split('.').pop().toLowerCase();let t='';
  if(ext==='txt'||ext==='md')t=await f.text();
  else if(['png','jpg','jpeg','webp'].includes(ext)){toast('Reading image with OCR…');t=await ocr(f)}
  else if(ext==='pdf'){
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;
    for(let i=1;i<=pdf.numPages;i++){const c=await(await pdf.getPage(i)).getTextContent();t+=c.items.map(x=>x.str).join(' ')+'\n'}
    if(t.replace(/\s/g,'').length<30*pdf.numPages){ // no text layer: scanned PDF, run OCR on up to 25 pages
      toast('Scanned PDF detected. Running OCR, this can take a minute…');t='';
      for(let i=1;i<=Math.min(pdf.numPages,25);i++){const pg=await pdf.getPage(i),vp=pg.getViewport({scale:2}),cv=document.createElement('canvas');
        cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;t+=await ocr(cv)+'\n'}}
  }else if(ext==='pptx'||ext==='docx'){
    const z=await JSZip.loadAsync(await f.arrayBuffer());
    const re=ext==='pptx'?/^ppt\/slides\/slide\d+\.xml$/:/^word\/document\.xml$/;
    const names=Object.keys(z.files).filter(n=>re.test(n)).sort((a,b)=>a.match(/\d+/)-b.match(/\d+/));
    for(const n of names)t+=clean(await z.files[n].async('string'))+'\n';
  }else throw Error('Unsupported type. Use PDF, PPTX, DOCX, TXT, MD or an image (save old .ppt/.doc as .pptx/.docx).');
  t=t.replace(/[ \t]+/g,' ').trim();
  if(t.length<20)throw Error('No readable text found.');
  return t;
}
