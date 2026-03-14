import { useState, useEffect, useRef } from 'react';
import { Download, ArrowLeft, Check, FileText, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExportPageProps {
  contractId: string;
  onBack: () => void;
}

export default function ExportPage({ contractId, onBack }: ExportPageProps) {
  const [format, setFormat] = useState<'docx' | 'pdf'>('pdf');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeComments, setIncludeComments] = useState(false);
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchContract();
  }, [contractId]);

  const fetchContract = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('contracts')
      .select('*, companies(name)')
      .eq('id', contractId)
      .single();
    
    if (!error && data) {
      setContract(data);
    }
    setLoading(false);
  };

  const handleExport = async () => {
    if (format === 'pdf' && previewRef.current) {
      setExporting(true);
      try {
        const canvas = await html2canvas(previewRef.current, {
          scale: 2,
          useCORS: true,
          logging: false
        });
        
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${contract.title.replace(/\s+/g, '_')}_LegalAI.pdf`);
      } catch (err) {
        console.error('Export failed:', err);
        alert('PDF Generation failed. Please try again.');
      } finally {
        setExporting(false);
      }
    } else {
      alert('DOCX export is coming soon. Please use PDF for now.');
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-sloth-bg">
        <div className="w-10 h-10 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-sloth-bg">
      {/* Hidden Preview for PDF Generation */}
      <div className="fixed -left-[9999px] top-0">
        <div 
          ref={previewRef}
          className="bg-white px-20 py-24 w-[210mm] min-h-[297mm]"
          style={{ fontFamily: 'serif' }}
        >
          <div className="text-center mb-16 underline decoration-2 underline-offset-8 font-bold text-2xl uppercase tracking-widest">
            {contract?.title}
          </div>
          <div className="mb-12 text-sm leading-relaxed text-justify whitespace-pre-wrap font-medium text-slate-900 border-b border-slate-200 pb-12">
            This Agreement is entered into by {contract?.companies?.name || 'Party A'} and the Counterparty as specified in the document metadata.
          </div>
          <div className="space-y-10">
            <div className="text-justify whitespace-pre-wrap leading-loose text-slate-800">
               {contract?.content || 'No content drafted yet.'}
            </div>
          </div>
          <div className="mt-20 flex justify-between items-end border-t border-slate-100 pt-10">
             <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                Generated via LegalAI Bolt Enterprise
             </div>
             <div className="text-xs text-slate-400">
                Timestamp: {new Date().toLocaleString()}
             </div>
          </div>
        </div>
      </div>

      <div className="border-b border-sloth-border-subtle bg-sloth-surface px-8 py-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="text-sloth-text-secondary hover:text-sloth-text transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="sloth-heading-lg mb-1">Export Intelligence</h1>
            <p className="sloth-body-muted font-bold">{contract?.title} — {contract?.companies?.name}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-2xl py-12">
          <div className="sloth-card p-8 bg-sloth-surface border-none shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
               <div className="w-10 h-10 bg-sloth-primary/10 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-sloth-primary" />
               </div>
               <h3 className="sloth-heading-md mb-0">Delivery Options</h3>
            </div>

            {/* Format Selection */}
            <div className="mb-8">
              <label className="sloth-label block mb-4 font-black text-xs uppercase tracking-widest">Format Repository</label>
              <div className="grid grid-cols-2 gap-6">
                <div
                  onClick={() => setFormat('pdf')}
                  className={`
                    border-2 rounded-2xl p-6 cursor-pointer transition-all duration-300
                    ${format === 'pdf' ? 'border-sloth-primary bg-sloth-primary/5 shadow-lg shadow-sloth-primary/10' : 'border-sloth-border-subtle hover:border-sloth-primary/30'}
                  `}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-black text-sloth-text">PDF ARCHIVE</h4>
                    <div
                      className={`
                        w-5 h-5 rounded-full border-2 flex items-center justify-center
                        ${format === 'pdf' ? 'border-sloth-primary bg-sloth-primary' : 'border-sloth-border'}
                      `}
                    >
                      {format === 'pdf' && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  <p className="text-xs text-sloth-text-muted font-bold leading-relaxed">
                    Standard cryptographic PDF for final execution and signatures.
                  </p>
                </div>

                <div
                  onClick={() => setFormat('docx')}
                  className={`
                    border-2 rounded-2xl p-6 cursor-pointer transition-all duration-300
                    ${format === 'docx' ? 'border-sloth-primary bg-sloth-primary/5 shadow-lg shadow-sloth-primary/10' : 'border-sloth-border-subtle hover:border-sloth-primary/30'}
                  `}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-black text-sloth-text">WORD DOCX</h4>
                    <div
                      className={`
                        w-5 h-5 rounded-full border-2 flex items-center justify-center
                        ${format === 'docx' ? 'border-sloth-primary bg-sloth-primary' : 'border-sloth-border'}
                      `}
                    >
                      {format === 'docx' && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  <p className="text-xs text-sloth-text-muted font-bold leading-relaxed">
                    Editable Microsoft Word format for further offline redlining.
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Options */}
            <div className="mb-10">
              <label className="sloth-label block mb-4 font-black text-xs uppercase tracking-widest">Metadata Supplements</label>
              <div className="space-y-4">
                <div
                  onClick={() => setIncludeMetadata(!includeMetadata)}
                  className="flex items-center gap-4 p-5 border border-sloth-border-subtle rounded-2xl hover:bg-sloth-bg/50 cursor-pointer transition-all"
                >
                  <div
                    className={`
                      w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all
                      ${includeMetadata ? 'border-sloth-primary bg-sloth-primary shadow-lg shadow-sloth-primary/30' : 'border-sloth-border bg-white'}
                    `}
                  >
                    {includeMetadata && <Check className="w-4 h-4 text-white" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sloth-text text-sm">Include Intelligence Audit</p>
                    <p className="text-[10px] text-sloth-text-muted font-bold uppercase mt-0.5">Appends AI risk summary to end of document</p>
                  </div>
                </div>

                <div
                  onClick={() => setIncludeComments(!includeComments)}
                  className="flex items-center gap-4 p-5 border border-sloth-border-subtle rounded-2xl hover:bg-sloth-bg/50 cursor-pointer transition-all"
                >
                  <div
                    className={`
                      w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all
                      ${includeComments ? 'border-sloth-primary bg-sloth-primary shadow-lg shadow-sloth-primary/30' : 'border-sloth-border bg-white'}
                    `}
                  >
                    {includeComments && <Check className="w-4 h-4 text-white" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sloth-text text-sm">Include Redline Drafts</p>
                    <p className="text-[10px] text-sloth-text-muted font-bold uppercase mt-0.5">Exports all version history and AI revisions</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 pt-6">
              <button
                onClick={onBack}
                disabled={exporting}
                className="flex-1 sloth-btn sloth-btn-secondary h-14 font-black uppercase text-xs tracking-widest"
              >
                Return to Editor
              </button>
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex-1 sloth-btn sloth-btn-primary h-14 font-black uppercase text-xs tracking-widest shadow-2xl shadow-sloth-primary/30"
              >
                {exporting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    <span>Finalize & Export</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
