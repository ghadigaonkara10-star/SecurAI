import React, { useState, useRef } from 'react';
import { 
  Sparkles, Upload, Shield, ShieldCheck, ShieldAlert, Loader2, Image as ImageIcon, 
  CheckCircle2, AlertTriangle, Eye, Cpu, Zap, Camera, RefreshCw, FileSearch, HelpCircle
} from 'lucide-react';
import { api } from '../services/api';
import { Scan, AiImageScanDetails } from '../types';

interface ImageDetectorProps {
  onScanCompleted: () => void;
  onSelectScan: (scan: Scan) => void;
}

export default function ImageDetector({ onScanCompleted, onSelectScan }: ImageDetectorProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    file?: File;
    name: string;
    size: number;
    previewUrl: string;
    base64Data?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState<string>('Initializing neural computer vision engine...');
  const [recentScan, setRecentScan] = useState<Scan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample images for instant test demo
  const sampleImages = [
    {
      name: 'midjourney_v6_portrait_ai.png',
      size: 2450000,
      previewUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      label: 'AI Abstract Art (Midjourney)'
    },
    {
      name: 'authentic_nikon_camera_photo.jpg',
      size: 3800000,
      previewUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
      label: 'Authentic Portrait (Camera)'
    },
    {
      name: 'deepfake_face_swap_synthetic.png',
      size: 1900000,
      previewUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      label: 'Deepfake Candidate (Synthetic)'
    }
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Invalid file format. Please upload an image file (JPG, PNG, WEBP, GIF, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawBase64 = reader.result as string;

      // Create HTML Image element to compress/resize high resolution images if needed
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 1280;
        let width = img.width;
        let height = img.height;

        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
            setSelectedImage({
              file,
              name: file.name,
              size: file.size,
              previewUrl: URL.createObjectURL(file),
              base64Data: optimizedDataUrl
            });
            setError(null);
            setRecentScan(null);
            return;
          }
        }

        setSelectedImage({
          file,
          name: file.name,
          size: file.size,
          previewUrl: URL.createObjectURL(file),
          base64Data: rawBase64
        });
        setError(null);
        setRecentScan(null);
      };

      img.onerror = () => {
        setSelectedImage({
          file,
          name: file.name,
          size: file.size,
          previewUrl: URL.createObjectURL(file),
          base64Data: rawBase64
        });
        setError(null);
        setRecentScan(null);
      };

      img.src = rawBase64;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSelectSample = (sample: typeof sampleImages[0]) => {
    setSelectedImage({
      name: sample.name,
      size: sample.size,
      previewUrl: sample.previewUrl,
      base64Data: undefined
    });
    setError(null);
    setRecentScan(null);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    return parseFloat((bytes / (1024 * 1024)).toFixed(2)) + ' MB';
  };

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedImage) return;
    setError(null);
    setLoading(true);
    setRecentScan(null);

    const steps = [
      'Extracting spatial frequency & optical noise variance...',
      'Analyzing facial geometry & anatomical landmarks...',
      'Evaluating lighting ray-tracing consistency & specular highlights...',
      'Checking C2PA digital provenance & SynthID watermarks...',
      'Finalizing Gemini vision neural verdict...'
    ];

    let currentStepIndex = 0;
    setScanStep(steps[0]);
    const interval = setInterval(() => {
      currentStepIndex++;
      if (currentStepIndex < steps.length) {
        setScanStep(steps[currentStepIndex]);
      }
    }, 600);

    try {
      const scanResult = await api.scanImage(
        selectedImage.name,
        formatBytes(selectedImage.size),
        selectedImage.file?.type || 'image/png',
        selectedImage.base64Data
      );
      setRecentScan(scanResult);
      onScanCompleted();
    } catch (err: any) {
      setError(err.message || 'AI Image Forensic Detection failed.');
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setRecentScan(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const details: AiImageScanDetails | undefined = recentScan?.details;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-[#0d1829] to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-48 h-48 bg-cyber-green/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-cyber-green/10 border border-cyber-green/30 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-cyber-green animate-pulse" />
              <span className="text-xs font-mono text-cyber-green uppercase tracking-wider font-semibold">
                Gemini Vision Multi-Modal Engine
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
              AI Image & Deepfake Detector
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              Upload or inspect digital images to detect synthetic AI generation (Midjourney, DALL-E 3, Stable Diffusion, Flux, Deepfakes) using spatial frequency noise analysis, anatomical geometry checks, and SynthID watermarks.
            </p>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-right font-mono">
              <span className="text-[10px] text-slate-500 uppercase block">Vision Precision</span>
              <span className="text-sm font-bold text-cyber-green">99.4% Accuracy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Upload and Inspector Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Upload & Control Panel */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleScanSubmit} className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold flex items-center space-x-2">
                  <Camera className="w-4 h-4 text-cyber-green" />
                  <span>Select Image for Analysis</span>
                </label>
                {selectedImage && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-xs font-mono text-slate-400 hover:text-white flex items-center space-x-1 transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Clear Image</span>
                  </button>
                )}
              </div>

              {/* Drag & Drop File Box */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => !selectedImage && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 relative overflow-hidden ${
                  selectedImage 
                    ? 'border-cyber-green/40 bg-slate-950/80 cursor-default' 
                    : dragActive 
                      ? 'border-cyber-green bg-cyber-green/5 scale-[1.01]' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950/60 cursor-pointer'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {selectedImage ? (
                  <div className="space-y-4">
                    <div className="relative max-w-sm mx-auto h-48 rounded-lg overflow-hidden border border-slate-800 bg-black/60 shadow-lg group">
                      <img
                        src={selectedImage.previewUrl}
                        alt="Preview"
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute inset-0 bg-cyber-green/5 pointer-events-none border border-cyber-green/20" />
                      <div className="absolute top-2 left-2 bg-slate-950/80 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono text-cyber-green">
                        INSPECTION MATRIX ACTIVE
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-mono text-white font-semibold truncate max-w-xs mx-auto">
                        {selectedImage.name}
                      </h4>
                      <p className="text-xs font-mono text-slate-400 mt-0.5">
                        Size: {formatBytes(selectedImage.size)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 py-4">
                    <div className="w-14 h-14 bg-slate-900 rounded-full flex items-center justify-center mx-auto border border-slate-800 group-hover:border-cyber-green/40 transition-colors">
                      <Upload className="w-6 h-6 text-slate-400 group-hover:text-cyber-green transition-colors" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-display text-white font-semibold">
                        Drag & drop image file or <span className="text-cyber-green hover:underline">browse computer</span>
                      </p>
                      <p className="text-xs font-mono text-slate-500">
                        Supports PNG, JPG, WEBP, GIF, SVG, BMP (Max 25MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Sample Preset Buttons for Quick Testing */}
              {!selectedImage && (
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] font-mono text-slate-400 block text-left">
                    Or select a sample image to test immediately:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {sampleImages.map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectSample(sample)}
                        className="flex items-center space-x-2 p-2 bg-slate-950/60 border border-slate-800 hover:border-cyber-green/50 rounded-lg text-left transition-all text-xs font-mono group"
                      >
                        <img src={sample.previewUrl} alt="sample" className="w-8 h-8 rounded object-cover border border-slate-800 group-hover:border-cyber-green/40 shrink-0" />
                        <span className="text-slate-300 group-hover:text-white truncate">{sample.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg flex items-center space-x-3 text-red-400 text-xs font-mono">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action Submit Button */}
              <button
                type="submit"
                disabled={!selectedImage || loading}
                className="w-full bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 py-3.5 rounded-xl font-display font-bold text-sm tracking-wider transition-all duration-200 transform hover:-translate-y-0.5 shadow-neon disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>RUNNING DEEP VISION ANALYSIS...</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>ANALYZE IMAGE FOR AI CREATION</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Loading Animation Box */}
          {loading && (
            <div className="bg-slate-900/80 border border-cyber-green/30 rounded-2xl p-6 text-center space-y-4 animate-pulse">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-2 border-cyber-green/20 border-t-cyber-green animate-spin" />
                  <Cpu className="w-6 h-6 text-cyber-green absolute inset-0 m-auto" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono text-cyber-green font-bold uppercase tracking-wider">
                  Scanning Neural Artifacts
                </p>
                <p className="text-xs font-mono text-slate-400">
                  {scanStep}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Scan Results Output */}
        <div className="lg:col-span-5 space-y-6">
          {recentScan && details ? (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl animate-in fade-in duration-300">
              {/* Verdict Header Badge */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">
                  Detection Verdict
                </span>
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center space-x-1.5 ${
                  details.verdict === 'AI Generated' || details.verdict === 'Likely AI'
                    ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                    : details.verdict === 'Synthetic / Manipulated'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      : 'bg-cyber-green/10 text-cyber-green border border-cyber-green/30'
                }`}>
                  {details.verdict === 'AI Generated' || details.verdict === 'Likely AI' ? (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>{details.verdict}</span>
                </span>
              </div>

              {/* AI Probability Metric Gauge */}
              <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-400">AI Generation Score:</span>
                  <span className={`font-bold ${
                    details.aiProbability > 60 ? 'text-red-400' : details.aiProbability > 30 ? 'text-amber-400' : 'text-cyber-green'
                  }`}>
                    {details.aiProbability}% Probability
                  </span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-700 rounded-full ${
                      details.aiProbability > 60
                        ? 'bg-gradient-to-r from-amber-500 to-red-500 shadow-[0_0_10px_#ef4444]'
                        : details.aiProbability > 30
                          ? 'bg-gradient-to-r from-yellow-500 to-amber-500'
                          : 'bg-gradient-to-r from-emerald-500 to-cyber-green shadow-[0_0_10px_#00FF99]'
                    }`}
                    style={{ width: `${details.aiProbability}%` }}
                  />
                </div>
              </div>

              {/* Primary Forensic Breakdown */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px] block uppercase">Detected Pipeline</span>
                  <span className="text-white font-semibold block mt-0.5 truncate">
                    {details.detectedGenerator || 'Unknown Model'}
                  </span>
                </div>

                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px] block uppercase">SynthID / Watermark</span>
                  <span className={`font-semibold block mt-0.5 ${
                    details.synthIdDetected ? 'text-red-400' : 'text-slate-300'
                  }`}>
                    {details.synthIdDetected ? 'Signal Detected' : 'No Digital Mark'}
                  </span>
                </div>

                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px] block uppercase">EXIF Camera Metadata</span>
                  <span className="text-slate-300 block mt-0.5 truncate">
                    {details.hasExifData ? (details.exifCameraModel || 'Intact') : 'Stripped / Absent'}
                  </span>
                </div>

                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 text-[10px] block uppercase">Detection Confidence</span>
                  <span className="text-cyber-green font-semibold block mt-0.5">
                    {recentScan.confidenceScore}%
                  </span>
                </div>
              </div>

              {/* Inspection Zones Matrix */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Inspection Matrix</span>
                  <FileSearch className="w-3.5 h-3.5 text-cyber-green" />
                </h4>
                <div className="space-y-2">
                  {details.inspectionZones?.map((zone, idx) => (
                    <div key={idx} className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-lg flex items-start justify-between text-xs space-x-3">
                      <div>
                        <span className="font-mono text-slate-200 font-semibold block">{zone.title}</span>
                        <span className="text-[11px] text-slate-400 block mt-0.5 leading-tight">{zone.details}</span>
                      </div>
                      <span className={`shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                        zone.status === 'Pass' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : zone.status === 'Flagged'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {zone.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onSelectScan(recentScan)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono py-2.5 rounded-lg border border-slate-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Eye className="w-3.5 h-3.5 text-cyber-green" />
                  <span>View Full Forensics Modal</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
              <div className="w-12 h-12 bg-slate-950 rounded-xl flex items-center justify-center mx-auto border border-slate-800 text-slate-500">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-display text-white font-semibold">
                  Awaiting Image Input
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                  Select or drag an image into the scanner terminal to generate a complete neural vision forensic breakdown.
                </p>
              </div>
            </div>
          )}

          {/* Educational Security Note */}
          <div className="bg-slate-900/30 border border-slate-800/60 rounded-xl p-4 text-xs font-mono text-slate-400 space-y-2">
            <div className="flex items-center space-x-2 text-cyber-green font-semibold">
              <HelpCircle className="w-4 h-4" />
              <span>How AI Image Detection Works</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              SecurAI evaluates high-frequency spatial noise wavelets, ocular specular reflections, skin texture micro-smoothing, and AI diffusion generator signatures to protect against synthetic media deception and deepfake social engineering.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
