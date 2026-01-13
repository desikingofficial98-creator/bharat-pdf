const { jsPDF } = window.jspdf;
const { PDFDocument } = PDFLib;

async function runTool(){
  const tool = document.getElementById("tool").value;
  const files = document.getElementById("files").files;

  if(!tool){ alert("Tool select karo"); return; }
  if(files.length === 0){ alert("File select karo"); return; }

  setStatus("Processing...");

  switch(tool){
    case "img2pdf": return imageToPDF(files);
    case "pdf2img": return pdfToImage(files[0]);
    case "merge": return mergePDF(files);
    case "split": return splitPDF(files[0]);
    case "compress": return compressPDF(files[0]);
    case "pdf2word": return pdfToWord(files[0]);
    case "word2pdf": return wordToPDF(files[0]);
    case "rotate": return rotatePDF(files[0]);
    case "protect": return protectPDF(files[0]);
    case "unlock": return unlockPDF(files[0]);
  }
}

/* ===== TOOLS ===== */

async function imageToPDF(files){
  const pdf = new jsPDF();
  for(let i=0;i<files.length;i++){
    const img = await fileToDataURL(files[i]);
    if(i>0) pdf.addPage();
    pdf.addImage(img,"JPEG",10,10,190,260);
  }
  pdf.save("image-to-pdf.pdf");
  done();
}

async function pdfToImage(file){
  const url = URL.createObjectURL(file);
  const pdf = await pdfjsLib.getDocument(url).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({scale:2});
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({canvasContext:canvas.getContext("2d"),viewport}).promise;
  download(canvas.toDataURL(),"pdf-page.png");
  done();
}

async function mergePDF(files){
  const merged = await PDFDocument.create();
  for(const f of files){
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    const pages = await merged.copyPages(pdf,pdf.getPageIndices());
    pages.forEach(p=>merged.addPage(p));
  }
  savePDF(merged,"merged.pdf");
}

async function splitPDF(file){
  const pdf = await PDFDocument.load(await file.arrayBuffer());
  const newPdf = await PDFDocument.create();
  const [page] = await newPdf.copyPages(pdf,[0]);
  newPdf.addPage(page);
  savePDF(newPdf,"split.pdf");
}

async function compressPDF(file){
  const pdf = await PDFDocument.load(await file.arrayBuffer());
  savePDF(pdf,"compressed.pdf");
}

async function pdfToWord(file){
  const text = "Basic PDF to Word conversion (text only)";
  const blob = new Blob([text],{type:"application/msword"});
  download(URL.createObjectURL(blob),"file.doc");
  done();
}

async function wordToPDF(file){
  const text = await file.text();
  const pdf = new jsPDF();
  pdf.text(text,10,10);
  pdf.save("word-to-pdf.pdf");
  done();
}

async function rotatePDF(file){
  const pdf = await PDFDocument.load(await file.arrayBuffer());
  pdf.getPages()[0].setRotation(PDFLib.degrees(90));
  savePDF(pdf,"rotated.pdf");
}

async function protectPDF(file){
  const pdf = await PDFDocument.load(await file.arrayBuffer());
  const bytes = await pdf.save({userPassword:"1234"});
  download(URL.createObjectURL(new Blob([bytes])),"protected.pdf");
  done();
}

async function unlockPDF(file){
  const pdf = await PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true});
  savePDF(pdf,"unlocked.pdf");
}

/* ===== HELPERS ===== */

function setStatus(msg){
  document.getElementById("status").innerText = msg;
}

function done(){
  setStatus("Done ✔");
}

function fileToDataURL(file){
  return new Promise(res=>{
    const r=new FileReader();
    r.onload=()=>res(r.result);
    r.readAsDataURL(file);
  });
}

function savePDF(pdf,name){
  pdf.save().then(b=>{
    download(URL.createObjectURL(new Blob([b])),name);
  });
}

function download(url,name){
  const a=document.createElement("a");
  a.href=url;
  a.download=name;
  a.click();
}