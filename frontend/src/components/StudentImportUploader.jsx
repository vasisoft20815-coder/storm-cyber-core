import { useState, useRef, useCallback } from 'react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --------------- header utilities ---------------
function normalizeHeader(h) {
  return String(h).toUpperCase().trim().replace(/\s+/g, ' ');
}

function matchHeaders(rawHeaders) {
  const normalized = rawHeaders.map(normalizeHeader);
  const snIndex = normalized.findIndex(h =>
    ['S.NO', 'SNO', 'S NO', 'SL.NO', 'SL NO', 'SERIAL NO', 'SERIAL NUMBER', 'SR NO', 'SR.NO'].includes(h)
  );
  const admIndex = normalized.findIndex(h =>
    ['ADM NO', 'ADMNO', 'ADM.NO', 'ADMISSION NO', 'ADMISSION NUMBER', 'ROLL NO', 'ROLLNO', 'ROLL NUMBER'].includes(h)
  );
  const nameIndex = normalized.findIndex(h =>
    ['NAME', 'STUDENT NAME', 'FULL NAME', 'STUDENT', 'PUPIL NAME'].includes(h)
  );
  return { snIndex, admIndex, nameIndex, normalized };
}

function rowsToStudents(rows, snIndex, admIndex, nameIndex) {
  const data = [];
  const rowErrors = [];
  rows.forEach((cols, i) => {
    const sno = String(cols[snIndex] ?? '').trim();
    const admNo = String(cols[admIndex] ?? '').trim();
    const name = String(cols[nameIndex] ?? '').trim();
    if (!admNo || !name) {
      rowErrors.push(`Row ${i + 2}: Missing ADM NO or NAME.`);
      return;
    }
    data.push({ sno: sno || String(i + 1), admNo, name });
  });
  return { data, rowErrors };
}

function buildResult(data, rowErrors) {
  if (data.length === 0) {
    return { data: [], error: rowErrors.length > 0 ? rowErrors.join(' | ') : 'No valid student rows found.' };
  }
  return {
    data,
    error: rowErrors.length > 0 ? `Imported ${data.length} students. Issues: ${rowErrors.join(' | ')}` : null,
    partial: rowErrors.length > 0,
  };
}

// --------------- CSV parser ---------------
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return { data: [], error: 'File is empty or has no data rows.' };

  const rawHeaders = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const { snIndex, admIndex, nameIndex, normalized } = matchHeaders(rawHeaders);

  const missing = [];
  if (snIndex === -1) missing.push('S.NO');
  if (admIndex === -1) missing.push('ADM NO');
  if (nameIndex === -1) missing.push('NAME');
  if (missing.length > 0) {
    return { data: [], error: `Missing columns: ${missing.join(', ')}. Found: ${normalized.join(', ')}` };
  }

  const allRows = lines.slice(1)
    .filter(l => l.trim())
    .map(line => line.split(',').map(c => c.trim().replace(/^"|"$/g, '')));

  const { data, rowErrors } = rowsToStudents(allRows, snIndex, admIndex, nameIndex);
  return buildResult(data, rowErrors);
}

// --------------- Excel parser (via SheetJS CDN loaded dynamically) ---------------
let xlsxLib = null;
let xlsxLoadPromise = null;

function loadXLSX() {
  if (xlsxLib) return Promise.resolve(xlsxLib);
  if (xlsxLoadPromise) return xlsxLoadPromise;
  xlsxLoadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('sheetjs-cdn');
    if (existing) {
      // already injected but xlsxLib not set yet
      const poll = setInterval(() => {
        if (window.XLSX) { clearInterval(poll); xlsxLib = window.XLSX; resolve(xlsxLib); }
      }, 80);
      return;
    }
    const script = document.createElement('script');
    script.id = 'sheetjs-cdn';
    script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    script.onload = () => { xlsxLib = window.XLSX; resolve(xlsxLib); };
    script.onerror = () => reject(new Error('Failed to load SheetJS from CDN.'));
    document.head.appendChild(script);
  });
  return xlsxLoadPromise;
}

async function parseExcel(arrayBuffer) {
  const XLSX = await loadXLSX();
  const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { data: [], error: 'Excel file has no sheets.' };
  const sheet = workbook.Sheets[sheetName];
  const jsonRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  if (jsonRows.length < 2) return { data: [], error: 'Sheet is empty or has no data rows.' };

  const rawHeaders = jsonRows[0].map(h => String(h));
  const { snIndex, admIndex, nameIndex, normalized } = matchHeaders(rawHeaders);

  const missing = [];
  if (snIndex === -1) missing.push('S.NO');
  if (admIndex === -1) missing.push('ADM NO');
  if (nameIndex === -1) missing.push('NAME');
  if (missing.length > 0) {
    return { data: [], error: `Missing columns: ${missing.join(', ')}. Found: ${normalized.join(', ')}` };
  }

  const dataRows = jsonRows.slice(1).filter(row => row.some(cell => String(cell).trim() !== ''));
  const { data, rowErrors } = rowsToStudents(dataRows, snIndex, admIndex, nameIndex);
  return buildResult(data, rowErrors);
}

function StudentImportUploader({ onUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState(null);
  const fileInputRef = useRef(null);

  const processFile = useCallback((file) => {
    if (!file) return;

    const ext = file.name.split('.').pop().toLowerCase();
    const ALLOWED_EXTS = ['csv', 'xls', 'xlsx'];
    if (!ALLOWED_EXTS.includes(ext)) {
      setError('Unsupported file type. Please upload a .csv, .xls, or .xlsx file.');
      setSuccess(null);
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);
    setFileName(file.name);

    const finish = ({ data, error: parseError, partial }) => {
      if (parseError && data.length === 0) {
        setError(parseError);
        setSuccess(null);
      } else {
        if (partial && parseError) setError(parseError);
        else setError(null);
        setSuccess(`Successfully imported ${data.length} student${data.length !== 1 ? 's' : ''}.`);
        if (typeof onUpload === 'function') onUpload(data);
      }
      setIsProcessing(false);
    };

    if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const result = await parseExcel(e.currentTarget.result);
          finish(result);
        } catch (err) {
          setError(`Excel parse error: ${err?.message || 'Unknown error. Check CDN access.'}`);
          setIsProcessing(false);
        }
      };
      reader.onerror = () => {
        setError('Failed to read Excel file. Please try again.');
        setIsProcessing(false);
      };
      reader.readAsArrayBuffer(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.currentTarget.result;
      setTimeout(() => {
        finish(parseCSV(text));
      }, 400);
    };
    reader.onerror = () => {
      setError('Failed to read CSV file. Please try again.');
      setIsProcessing(false);
    };
    reader.readAsText(file);
  }, [onUpload]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback((e) => {
    const file = e.currentTarget.files[0];
    processFile(file);
  }, [processFile]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setError(null);
    setSuccess(null);
    setFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const UploadIcon = Icons.Upload;
  const FileTextIcon = Icons.FileText;
  const AlertCircleIcon = Icons.AlertCircle;
  const CheckCircleIcon = Icons.CheckCircle2;
  const XIcon = Icons.X;
  const UsersIcon = Icons.Users;

  return (
    <div className="print:hidden w-full max-w-xl mx-auto">
      <div className="mb-3 flex items-center gap-2">
        <UsersIcon className="w-4 h-4 text-indigo-500" strokeWidth={2} />
        <span className="text-xs font-semibold tracking-widest uppercase text-indigo-600 font-inter">Import Students</span>
      </div>

      <motion.div
        animate={{
          borderColor: isDragging ? '#4f46e5' : error ? '#ef4444' : success ? '#22c55e' : '#a5b4fc',
          backgroundColor: isDragging ? 'rgba(238,242,255,0.85)' : 'rgba(238,242,255,0.5)',
          scale: isDragging ? 1.015 : 1,
        }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className="relative border-2 border-dashed border-indigo-300 rounded-2xl bg-indigo-50/50 cursor-pointer group"
        onClick={!isProcessing && !success ? handleClick : undefined}
        role="button"
        tabIndex={0}
        aria-label="Import students from CSV or Excel file"
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
      >
        <div className="flex flex-col items-center justify-center gap-4 px-8 py-10">
          <AnimatePresence mode="wait">
            {isProcessing ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="flex flex-col items-center gap-3"
              >
                <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-500 animate-spin" />
                <p className="text-sm font-medium text-indigo-600 font-inter">Parsing file…</p>
              </motion.div>
            ) : success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex flex-col items-center gap-3"
              >
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircleIcon className="w-6 h-6 text-green-600" strokeWidth={2} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-green-700 font-inter">{success}</p>
                  {fileName && (
                    <p className="text-xs text-slate-500 mt-1 font-inter flex items-center justify-center gap-1">
                      <FileTextIcon className="w-3.5 h-3.5" />
                      {fileName}
                    </p>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleReset(); }}
                  className="mt-1 text-xs text-indigo-500 hover:text-indigo-700 underline underline-offset-2 font-inter transition-colors duration-150"
                  aria-label="Import another file"
                >
                  Import another file
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="flex flex-col items-center gap-4"
              >
                <motion.div
                  animate={{ y: isDragging ? -4 : 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="w-12 h-12 rounded-xl bg-indigo-100 group-hover:bg-indigo-200 flex items-center justify-center transition-colors duration-200"
                >
                  <UploadIcon className="w-5 h-5 text-indigo-500" strokeWidth={2} />
                </motion.div>

                <div className="text-center space-y-1">
                  <p className="text-sm font-semibold text-slate-800 font-inter">
                    {isDragging ? 'Drop file here' : 'Import Students (Excel / CSV)'}
                  </p>
                  <p className="text-xs text-slate-500 font-inter">
                    Drag & drop or{' '}
                    <span className="text-indigo-600 font-medium underline underline-offset-2 cursor-pointer">browse</span>
                    {' '}to upload
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="mt-3 flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
            role="alert"
          >
            <AlertCircleIcon className="w-4 h-4 text-red-500 mt-0.5 shrink-0" strokeWidth={2} />
            <p className="text-xs text-red-600 font-inter leading-relaxed">{error}</p>
            <button
              onClick={handleReset}
              className="ml-auto text-red-400 hover:text-red-600 transition-colors duration-150 shrink-0"
              aria-label="Dismiss error"
            >
              <XIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-2.5 text-xs text-slate-400 font-inter text-center leading-relaxed">
        Required columns: <span className="font-medium text-slate-500">S.NO</span>,{' '}
        <span className="font-medium text-slate-500">ADM NO</span>,{' '}
        <span className="font-medium text-slate-500">NAME</span>
        {' '}— Supports <span className="font-medium text-indigo-400">.xlsx</span>,{' '}
        <span className="font-medium text-indigo-400">.xls</span>, and{' '}
        <span className="font-medium text-indigo-400">.csv</span>
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xls,.xlsx"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
}

export default StudentImportUploader;