import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { Camera, FileText, Trash2, Upload, X } from 'lucide-react';
import { EvidenceType, PassportEvidence } from '../../data/skillPassportMock';

interface AddEvidenceModalProps {
  open: boolean;
  availableSkills: string[];
  defaultSkill?: string;
  onClose: () => void;
  onSave: (evidence: Omit<PassportEvidence, 'id' | 'dateAdded'>) => void;
}

const EVIDENCE_TYPES: EvidenceType[] = [
  'Certificate',
  'Project',
  'GitHub Repository',
  'Coursework',
  'Assessment Result',
  'Other',
];

export const AddEvidenceModal: React.FC<AddEvidenceModalProps> = ({
  open,
  availableSkills,
  defaultSkill,
  onClose,
  onSave,
}) => {
  const [type, setType] = useState<EvidenceType>('Certificate');
  const [name, setName] = useState('');
  const [issuerOrSource, setIssuerOrSource] = useState('');
  const [dateValue, setDateValue] = useState('');
  const [url, setUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [description, setDescription] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [score, setScore] = useState('');
  const [relatedSkill, setRelatedSkill] = useState(defaultSkill || availableSkills[0] || 'Python');

  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const openCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error('Camera access is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      toast.error('Unable to access camera. Please allow camera permission or browse files.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const captured = new File([blob], `camera-capture-${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          handleFile(captured);
          toast.success('Photo captured from camera!');
        }
      }, 'image/jpeg', 0.9);
    }
    stopCamera();
  };

  if (!open) return null;

  const handleFile = (file?: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File exceeds 10 MB limit.');
      return;
    }
    setFileName(file.name);
    const kb = file.size / 1024;
    setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(kb))} KB`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter a title or name for this evidence.');
      return;
    }

    const techList = technologies
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const status = type === 'Assessment Result' ? 'Assessment completed' : 'Evidence attached';

    onSave({
      name: name.trim(),
      type,
      relatedSkills: [relatedSkill],
      sourceOrIssuer:
        issuerOrSource.trim() ||
        (type === 'GitHub Repository' ? 'GitHub Repository' : 'Student Uploaded'),
      status,
      description: description.trim() || undefined,
      technologies: techList.length ? techList : undefined,
      url: url.trim() || liveUrl.trim() || undefined,
      score: score.trim() || undefined,
      fileName: fileName || undefined,
      fileSize: fileSize || undefined,
    });

    // Reset form
    setName('');
    setIssuerOrSource('');
    setDateValue('');
    setUrl('');
    setLiveUrl('');
    setDescription('');
    setTechnologies('');
    setScore('');
    setFileName('');
    setFileSize('');
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Add Evidence"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0A0A0A]"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <h3 className="font-display text-lg font-bold">Add Supporting Evidence</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attach proof to strengthen your Skill Passport
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Evidence Type & Related Skill */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Evidence Type *</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as EvidenceType)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                >
                  {EVIDENCE_TYPES.map((t) => (
                    <option key={t} value={t} className="dark:bg-[#111111]">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Related Skill *</label>
                <select
                  value={relatedSkill}
                  onChange={(e) => setRelatedSkill(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                >
                  {availableSkills.map((sk) => (
                    <option key={sk} value={sk} className="dark:bg-[#111111]">
                      {sk}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Primary Title */}
            <div>
              <label className="block text-xs font-semibold mb-1">
                {type === 'Certificate'
                  ? 'Certificate Title *'
                  : type === 'Project'
                  ? 'Project Name *'
                  : type === 'GitHub Repository'
                  ? 'Repository Name *'
                  : type === 'Coursework'
                  ? 'Course Name *'
                  : type === 'Assessment Result'
                  ? 'Assessment Name *'
                  : 'Evidence Title *'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  type === 'Certificate'
                    ? 'e.g., Python Programming Certificate'
                    : type === 'Project'
                    ? 'e.g., CampusFlow Event Portal'
                    : 'Enter title...'
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>

            {/* Conditional Type-Specific Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(type === 'Certificate' || type === 'Coursework' || type === 'Other') && (
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {type === 'Certificate'
                      ? 'Issuing Organization'
                      : type === 'Coursework'
                      ? 'Institution'
                      : 'Source / Organizer'}
                  </label>
                  <input
                    type="text"
                    value={issuerOrSource}
                    onChange={(e) => setIssuerOrSource(e.target.value)}
                    placeholder="e.g., Coursera / NIT"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
              )}

              {type === 'Assessment Result' && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Score / Result</label>
                  <input
                    type="text"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    placeholder="e.g., 92% or 18/20"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {type === 'Certificate' ? 'Issue Date' : 'Completion Date'}
                </label>
                <input
                  type="date"
                  value={dateValue}
                  onChange={(e) => setDateValue(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>
            </div>

            {(type === 'Project' || type === 'GitHub Repository' || type === 'Coursework') && (
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {type === 'Coursework' ? 'Relevant Topics' : 'Technologies Used (comma-separated)'}
                </label>
                <input
                  type="text"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  placeholder="e.g., React.js, TypeScript, FastAPI"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                />
              </div>
            )}

            {(type === 'Certificate' || type === 'Project' || type === 'GitHub Repository') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {type === 'Certificate' ? 'Certificate URL (optional)' : 'GitHub / Repository URL'}
                  </label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                  />
                </div>
                {type === 'Project' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Live Project URL (optional)
                    </label>
                    <input
                      type="url"
                      value={liveUrl}
                      onChange={(e) => setLiveUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
                    />
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what this evidence demonstrates..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-white/15 dark:bg-white/5"
              />
            </div>

            {/* Drag-and-Drop Upload Area */}
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Supporting Document {type === 'Certificate' || type === 'Coursework' ? '' : '(optional)'}
              </label>
              {cameraOpen ? (
                <div className="rounded-2xl border border-[#007BA7]/40 bg-black p-3 space-y-3">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-h-56 rounded-xl object-cover"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="btn-secondary-clean px-4 py-1.5 text-xs text-white border-white/25"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="btn-midnight-cerulean px-4 py-1.5 text-xs"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#FF4D8D]" />
                      Capture Photo
                    </button>
                  </div>
                </div>
              ) : !fileName ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    handleFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                    dragActive
                      ? 'border-[#007BA7] bg-[#007BA7]/10'
                      : 'border-slate-300 bg-slate-50/70 dark:border-white/15 dark:bg-white/[0.02]'
                  }`}
                >
                  <Upload className="h-6 w-6 text-[#007BA7] dark:text-[#00A8E8]" />
                  <p className="mt-2 text-xs font-medium">
                    Drag and drop your file here, or{' '}
                    <label className="cursor-pointer font-semibold text-[#007BA7] hover:underline dark:text-[#00A8E8]">
                      Browse Files
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.md,.txt"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={openCamera}
                      className="btn-secondary-clean px-3 py-1 text-[11px]"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#FF4D8D]" />
                      Use Camera
                    </button>
                    <label className="cursor-pointer btn-secondary-clean px-3 py-1 text-[11px] sm:hidden">
                      <Camera className="h-3.5 w-3.5 text-[#007BA7]" />
                      Mobile Camera
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Supported: PDF, PNG, JPG, MD · Max size 10 MB
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-[#007BA7]/30 bg-[#007BA7]/5 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-4 w-4 text-[#007BA7] shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{fileName}</p>
                      <p className="text-[11px] text-slate-500">{fileSize}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFileName('');
                      setFileSize('');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#FF4D8D] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary-clean px-5 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-midnight-cerulean px-6 py-2 text-xs">
                Save Evidence
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
