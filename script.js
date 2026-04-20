// Global State
let images = [];
let isDarkMode = false;
let cropper = null;
let activeCropId = null;

// Crop State
let cropPreset = 'a4'; // a4, a3, oficio, 1x1, livre
let cropOrientation = 'portrait'; 

// Elements - General
const htmlDoc = document.documentElement;
const fileInput = document.getElementById('fileInput');
const btnDarkMode = document.getElementById('btnDarkMode');
const iconMoon = document.getElementById('iconMoon');
const iconSun = document.getElementById('iconSun');

// Elements - Grid
const emptyState = document.getElementById('emptyState');
const dropZone = document.getElementById('dropZone');
const gridState = document.getElementById('gridState');
const imageGrid = document.getElementById('imageGrid');
const btnAddMore = document.getElementById('btnAddMore');
const txtImageCount = document.getElementById('txtImageCount');

// Elements - Header PDF Settings
const pdfFormat = document.getElementById('pdfFormat');
const customDimensions = document.getElementById('customDimensions');
const customWidth = document.getElementById('customWidth');
const customHeight = document.getElementById('customHeight');
const pdfOrientationEl = document.getElementById('pdfOrientation');
const pdfMargin = document.getElementById('pdfMargin');
const btnGeneratePdf = document.getElementById('btnGeneratePdf');

// Elements - Crop Modal
const cropModal = document.getElementById('cropModal');
const btnCloseCropModal = document.getElementById('btnCloseCropModal');
const cropImageTarget = document.getElementById('cropImageTarget');
const presetButtons = document.querySelectorAll('.preset-btn');
const orientationControls = document.getElementById('orientationControls');
const btnPortrait = document.getElementById('btnPortrait');
const btnLandscape = document.getElementById('btnLandscape');
const chkApplyAll = document.getElementById('chkApplyAll');
const btnConfirmCrop = document.getElementById('btnConfirmCrop');
const btnResetCrop = document.getElementById('btnResetCrop');

// Init Lucide icons
lucide.createIcons();

// Init SortableJS
new Sortable(imageGrid, {
  animation: 150,
  ghostClass: 'opacity-50',
  onEnd: function (evt) {
    const movedItem = images.splice(evt.oldIndex, 1)[0];
    images.splice(evt.newIndex, 0, movedItem);
    renderGrid();
  }
});

// Event Listeners - Dark Mode
btnDarkMode.addEventListener('click', () => {
  isDarkMode = !isDarkMode;
  if (isDarkMode) {
    htmlDoc.classList.add('dark');
    iconMoon.classList.add('hidden');
    iconSun.classList.remove('hidden');
  } else {
    htmlDoc.classList.remove('dark');
    iconSun.classList.add('hidden');
    iconMoon.classList.remove('hidden');
  }
});

// Event Listeners - PDF Format Select
pdfFormat.addEventListener('change', (e) => {
  const format = e.target.value;
  if (format === 'livre') {
    customDimensions.classList.remove('hidden');
    customDimensions.classList.add('flex');
    pdfOrientationEl.classList.add('hidden');
  } else if (format === '1x1') {
    customDimensions.classList.add('hidden');
    customDimensions.classList.remove('flex');
    pdfOrientationEl.classList.add('hidden');
  } else {
    customDimensions.classList.add('hidden');
    customDimensions.classList.remove('flex');
    pdfOrientationEl.classList.remove('hidden');
  }
});

// Event Listeners - File Upload
dropZone.addEventListener('click', () => fileInput.click());
btnAddMore.addEventListener('click', () => fileInput.click());

['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evt => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
});

dropZone.addEventListener('dragover', () => {
  dropZone.classList.add('border-blue-500', 'bg-blue-50');
  if(isDarkMode) dropZone.classList.add('dark:bg-slate-800');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('border-blue-500', 'bg-blue-50', 'dark:bg-slate-800');
});

dropZone.addEventListener('drop', (e) => {
  dropZone.classList.remove('border-blue-500', 'bg-blue-50', 'dark:bg-slate-800');
  handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', (e) => {
  handleFiles(e.target.files);
  fileInput.value = ''; // reset so same files can be selected again
});

async function handleFiles(files) {
  if (!files || files.length === 0) return;
  const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
  
  for (const file of imageFiles) {
    const dataUrl = await readFileAsDataURL(file);
    images.push({
      id: Math.random().toString(36).substring(2, 9),
      originalData: dataUrl,
      croppedData: null
    });
  }
  renderGrid();
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Render Grid
function renderGrid() {
  imageGrid.innerHTML = '';
  txtImageCount.textContent = `${images.length} imagem(ns) selecionada(s)`;
  
  if (images.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
    gridState.classList.add('hidden');
    btnGeneratePdf.disabled = true;
    return;
  }
  
  emptyState.classList.add('hidden');
  emptyState.classList.remove('flex');
  gridState.classList.remove('hidden');
  btnGeneratePdf.disabled = false;

  images.forEach((img, index) => {
    const itemEl = document.createElement('div');
    itemEl.className = `relative group bg-white dark:bg-slate-900 border-2 rounded-lg p-2 transition-all cursor-grab active:cursor-grabbing border-transparent shadow-[0_1px_3px_rgba(0,0,0,0.1)] dark:shadow-none hover:border-slate-200 dark:hover:border-slate-700`;
    
    // Index
    const indexBadge = document.createElement('div');
    indexBadge.className = 'absolute top-4 left-4 bg-slate-900/80 dark:bg-black/80 text-white px-2 py-0.5 rounded text-[10px] font-semibold z-10 pointer-events-none';
    indexBadge.textContent = (index + 1).toString().padStart(2, '0');
    
    // Image box
    const frame = document.createElement('div');
    frame.className = 'aspect-[1/1.414] bg-slate-200 dark:bg-slate-800 rounded flex items-center justify-center overflow-hidden';
    const imgTag = document.createElement('img');
    imgTag.src = img.croppedData || img.originalData;
    imgTag.className = 'w-full h-full object-contain pointer-events-none';
    frame.appendChild(imgTag);
    
    // Hover Overlay
    const overlay = document.createElement('div');
    overlay.className = 'absolute inset-2 bg-slate-900/40 dark:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 rounded';
    
    const topActions = document.createElement('div');
    topActions.className = 'flex justify-end gap-2';
    
    const btnCrop = document.createElement('button');
    btnCrop.className = 'p-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer';
    btnCrop.innerHTML = `<i data-lucide="crop" class="w-4 h-4"></i>`;
    btnCrop.title = 'Cortar imagem';
    btnCrop.onclick = () => openCropModal(img.id);
    
    const btnDelete = document.createElement('button');
    btnDelete.className = 'p-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-500 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer';
    btnDelete.innerHTML = `<i data-lucide="trash-2" class="w-4 h-4"></i>`;
    btnDelete.title = 'Excluir imagem';
    btnDelete.onclick = () => {
      images = images.filter(i => i.id !== img.id);
      renderGrid();
    };
    
    topActions.appendChild(btnCrop);
    topActions.appendChild(btnDelete);
    
    const bottomHandle = document.createElement('div');
    bottomHandle.className = 'flex justify-center pb-2';
    const handle = document.createElement('div');
    handle.className = 'p-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-400 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing hover:text-blue-600 dark:hover:text-blue-400';
    handle.innerHTML = `<i data-lucide="grip" class="w-[18px] h-[18px]"></i>`;
    handle.title = 'Arraste para reordenar';
    bottomHandle.appendChild(handle);
    
    overlay.appendChild(topActions);
    overlay.appendChild(bottomHandle);
    
    itemEl.appendChild(indexBadge);
    itemEl.appendChild(frame);
    itemEl.appendChild(overlay);
    
    imageGrid.appendChild(itemEl);
  });
  
  lucide.createIcons();
}

// Cropping Logic
function getCropAspectValue() {
  if (cropPreset === 'livre') return NaN;
  if (cropPreset === '1x1') return 1;
  
  let baseAspect = 1;
  if (cropPreset === 'a4' || cropPreset === 'a3') baseAspect = 210 / 297;
  if (cropPreset === 'oficio') baseAspect = 215.9 / 355.6; // legal
  
  return cropOrientation === 'portrait' ? baseAspect : 1 / baseAspect;
}

function updateCropUIStates() {
  // Update proportion buttons
  presetButtons.forEach(btn => {
    const p = btn.dataset.preset;
    if (p === cropPreset) {
      btn.className = btn.className.replace('bg-transparent border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800', '');
      btn.className += ' bg-blue-50 dark:bg-blue-900/30 border border-blue-500 text-blue-800 dark:text-blue-300';
    } else {
      btn.className = btn.className.replace('bg-blue-50 dark:bg-blue-900/30 border border-blue-500 text-blue-800 dark:text-blue-300', '');
      if(!btn.className.includes('border-slate-300')) {
          btn.className += ' bg-transparent border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800';
      }
    }
  });
  
  // Orientation controls visibility
  if (cropPreset === 'livre' || cropPreset === '1x1') {
     orientationControls.classList.add('hidden');
  } else {
     orientationControls.classList.remove('hidden');
     
     if (cropOrientation === 'portrait') {
       btnPortrait.className = btnPortrait.className.replace('bg-transparent border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800', '');
       btnPortrait.className += ' bg-blue-50 dark:bg-blue-900/30 border border-blue-500 text-blue-800 dark:text-blue-300';
       
       btnLandscape.className = btnLandscape.className.replace('bg-blue-50 dark:bg-blue-900/30 border border-blue-500 text-blue-800 dark:text-blue-300', '');
       if(!btnLandscape.className.includes('border-slate-300')) {
           btnLandscape.className += ' bg-transparent border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800';
       }
     } else {
       btnLandscape.className = btnLandscape.className.replace('bg-transparent border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800', '');
       btnLandscape.className += ' bg-blue-50 dark:bg-blue-900/30 border border-blue-500 text-blue-800 dark:text-blue-300';
       
       btnPortrait.className = btnPortrait.className.replace('bg-blue-50 dark:bg-blue-900/30 border border-blue-500 text-blue-800 dark:text-blue-300', '');
       if(!btnPortrait.className.includes('border-slate-300')) {
           btnPortrait.className += ' bg-transparent border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800';
       }
     }
  }
}

presetButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    cropPreset = btn.dataset.preset;
    updateCropUIStates();
    if(cropper) {
       cropper.setAspectRatio(getCropAspectValue());
       cropper.reset(); // Snap to 100% max fit naturally
    }
  });
});

btnPortrait.addEventListener('click', () => {
  cropOrientation = 'portrait';
  updateCropUIStates();
  if(cropper) {
     cropper.setAspectRatio(getCropAspectValue());
     cropper.reset();
  }
});
btnLandscape.addEventListener('click', () => {
  cropOrientation = 'landscape';
  updateCropUIStates();
  if(cropper) {
     cropper.setAspectRatio(getCropAspectValue());
     cropper.reset();
  }
});

btnResetCrop.addEventListener('click', () => {
  cropPreset = 'livre';
  updateCropUIStates();
  if (cropper) {
    cropper.setAspectRatio(NaN);
    cropper.reset();
  }
});

function openCropModal(id) {
  activeCropId = id;
  const imgInfo = images.find(i => i.id === id);
  if (!imgInfo) return;
  
  // Set defaults initially
  cropPreset = 'a4';
  cropOrientation = 'portrait';
  chkApplyAll.checked = false;
  
  updateCropUIStates();
  
  cropImageTarget.src = imgInfo.originalData;
  cropModal.classList.remove('hidden');
  
  // Initialize Cropper when image loads/displays
  if (cropper) {
    cropper.destroy();
  }
  
  cropImageTarget.onload = () => {
    cropper = new Cropper(cropImageTarget, {
      aspectRatio: getCropAspectValue(),
      viewMode: 1, // Restrict crop box to not exceed the size of the canvas
      background: false,
      autoCropArea: 1, // 100% coverage
      crop(event) {
        // Line Guides overlays logic
        const cropBoxData = cropper.getCropBoxData();
        const canvasData = cropper.getCanvasData();
        
        // Calculate centers
        const centerX = canvasData.left + (canvasData.width / 2);
        const centerY = canvasData.top + (canvasData.height / 2);
        
        const cropCenterX = cropBoxData.left + (cropBoxData.width / 2);
        const cropCenterY = cropBoxData.top + (cropBoxData.height / 2);
        
        // Tolerance threshold (px on screen)
        const diffX = Math.abs(centerX - cropCenterX);
        const diffY = Math.abs(centerY - cropCenterY);
        const tol = Math.max(2, canvasData.width * 0.005);
        
        const cropBoxEl = cropper.cropBox;
        if (diffX < tol) {
          cropBoxEl.classList.add('cropper-center-guide-x');
        } else {
          cropBoxEl.classList.remove('cropper-center-guide-x');
        }
        
        if (diffY < tol) {
          cropBoxEl.classList.add('cropper-center-guide-y');
        } else {
          cropBoxEl.classList.remove('cropper-center-guide-y');
        }
      }
    });
    // Remove onload to prevent multiple re-binds if replaced
    cropImageTarget.onload = null;
  }
}

btnCloseCropModal.addEventListener('click', closeCropModal);
function closeCropModal() {
  cropModal.classList.add('hidden');
  if (cropper) {
    cropper.destroy();
    cropper = null;
  }
  activeCropId = null;
}

btnConfirmCrop.addEventListener('click', async () => {
    if (!cropper || !activeCropId) return;
    
    btnConfirmCrop.disabled = true;
    btnConfirmCrop.textContent = 'Processando...';
    
    // Get crop data format to apply to others if needed
    const cropData = cropper.getData(true); // rounded properties
    const imageData = cropper.getImageData();
    const applyToAll = chkApplyAll.checked;
    
    const croppedUrl = cropper.getCroppedCanvas().toDataURL('image/jpeg', 0.95);
    
    if (applyToAll) {
      // Apply proportionally to all images based on percentages
      const pctX = cropData.x / imageData.naturalWidth;
      const pctY = cropData.y / imageData.naturalHeight;
      const pctW = cropData.width / imageData.naturalWidth;
      const pctH = cropData.height / imageData.naturalHeight;
      
      for (let img of images) {
        if (img.id === activeCropId) {
          img.croppedData = croppedUrl;
        } else {
          // Process other images in background
          img.croppedData = await generateCroppedImage(img.originalData, {
            pctX, pctY, pctW, pctH
          });
        }
      }
    } else {
      // Apply only to single
      const img = images.find(i => i.id === activeCropId);
      if (img) img.croppedData = croppedUrl;
    }
    
    btnConfirmCrop.disabled = false;
    btnConfirmCrop.textContent = 'Confirmar Corte';
    closeCropModal();
    renderGrid();
});

function generateCroppedImage(src, pCrops) {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const cvs = document.createElement('canvas');
      const ctx = cvs.getContext('2d');
      
      const targetW = img.naturalWidth * pCrops.pctW;
      const targetH = img.naturalHeight * pCrops.pctH;
      const targetX = img.naturalWidth * pCrops.pctX;
      const targetY = img.naturalHeight * pCrops.pctY;
      
      cvs.width = targetW;
      cvs.height = targetH;
      
      ctx.drawImage(
        img,
        targetX, targetY, targetW, targetH, // Source
        0, 0, targetW, targetH              // Dest
      );
      
      resolve(cvs.toDataURL('image/jpeg', 0.95));
    }
  });
}

// PDF Generation
btnGeneratePdf.addEventListener('click', () => {
  if (images.length === 0) return;
  
  btnGeneratePdf.disabled = true;
  btnGeneratePdf.textContent = 'Gerando...';
  
  setTimeout(() => {
    try {
      const format = pdfFormat.value;
      const orientation = pdfOrientationEl.value;
      const margin = Number(pdfMargin.value) || 0;
      
      let docFormat = 'a4';
      if (format === 'livre') {
        docFormat = [Number(customWidth.value), Number(customHeight.value)];
      } else if (format === '1x1') {
        docFormat = [210, 210]; // Square based on typical A4 width
      } else {
        const formatMap = {
          a4: 'a4',
          a3: 'a3',
          oficio: 'legal'
        };
        docFormat = formatMap[format];
      }
      
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({
        orientation: format === '1x1' ? 'portrait' : orientation,
        unit: 'mm',
        format: docFormat
      });
      
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      const safeMargin = Math.max(0, Math.min(margin, (pageWidth / 2) - 1, (pageHeight / 2) - 1));
      
      const contentWidth = pageWidth - 2 * safeMargin;
      const contentHeight = pageHeight - 2 * safeMargin;
      const contentAspectRatio = contentWidth / contentHeight;
      
      images.forEach((imgInfo, i) => {
        if (i > 0) doc.addPage();
        
        const imgData = imgInfo.croppedData || imgInfo.originalData;
        const imgProps = doc.getImageProperties(imgData);
        const imgAspectRatio = imgProps.width / imgProps.height;
        
        let renderWidth = contentWidth;
        let renderHeight = contentHeight;
        
        if (imgAspectRatio > contentAspectRatio) {
          renderWidth = contentWidth;
          renderHeight = contentWidth / imgAspectRatio;
        } else {
          renderHeight = contentHeight;
          renderWidth = contentHeight * imgAspectRatio;
        }
        
        const x = safeMargin + (contentWidth - renderWidth) / 2;
        const y = safeMargin + (contentHeight - renderHeight) / 2;
        
        doc.addImage(imgData, 'JPEG', x, y, renderWidth, renderHeight);
      });
      
      doc.save('conversao-imagens.pdf');
    } catch(err) {
      console.error(err);
      alert('Erro ao gerar PDF: ' + err.message);
    } finally {
      btnGeneratePdf.disabled = false;
      btnGeneratePdf.textContent = 'Exportar PDF';
    }
  }, 100);
});
