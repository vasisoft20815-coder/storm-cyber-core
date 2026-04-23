import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';

export default function PrintButton() {
  const handlePrint = () => {
    const style = document.createElement('style');
    style.id = '__print_override__';
    style.innerHTML = `
      @media print {
        @page {
          size: A3 landscape;
          margin: 10mm;
        }
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          font-size: 11pt;
        }
        .print-hidden,
        [data-print="hidden"] {
          display: none !important;
        }
        table {
          border-collapse: collapse;
          width: 100%;
        }
        th, td {
          border: 1px solid #374151;
          padding: 6px 8px;
          font-size: 10pt;
        }
        thead th {
          background-color: #1e1b4b !important;
          color: #ffffff !important;
          font-weight: 700;
          font-size: 10pt;
        }
        tr:nth-child(even) td {
          background-color: #f1f5f9 !important;
        }
      }
    `;

    const existing = document.getElementById('__print_override__');
    if (existing) existing.remove();
    document.head.appendChild(style);

    window.print();

    setTimeout(() => {
      const injected = document.getElementById('__print_override__');
      if (injected) injected.remove();
    }, 1500);
  };

  const PrinterIcon = Icons.Printer;

  return (
    <motion.button
      type="button"
      onClick={handlePrint}
      aria-label="Print attendance register in A3 landscape format"
      className="print-hidden inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-inter font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 to-blue-500 shadow-lg shadow-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 select-none cursor-pointer"
      whileHover={{
        y: -2,
        boxShadow: '0 12px 32px 0 rgba(79,70,229,0.45)',
      }}
      whileTap={{ scale: 0.97, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
    >
      <PrinterIcon size={16} strokeWidth={2.2} aria-hidden="true" />
      <span>Print</span>
    </motion.button>
  );
}