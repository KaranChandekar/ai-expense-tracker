"use client";

import { useRef, useState, useCallback } from "react";
import { Camera, Upload, X, Loader2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

interface ReceiptScannerProps {
  onCapture: (file: File) => void;
  isProcessing: boolean;
  ocrProgress?: number;
}

export function ReceiptScanner({
  onCapture,
  isProcessing,
  ocrProgress,
}: ReceiptScannerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      streamRef.current = mediaStream;
      setCameraActive(true);
    } catch {
      alert("Camera access denied. Please use file upload instead.");
    }
  };

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d")!.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], "receipt-capture.jpg", {
            type: "image/jpeg",
          });
          setPreview(canvas.toDataURL("image/jpeg"));
          stopCamera();
          onCapture(file);
        }
      },
      "image/jpeg",
      0.9
    );
  }, [onCapture, stopCamera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
    onCapture(file);
  };

  const reset = () => {
    setPreview(null);
    stopCamera();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <AnimatePresence mode="wait">
          {cameraActive ? (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full aspect-[3/4] object-cover"
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={stopCamera}
                  className="rounded-full"
                >
                  <X className="h-5 w-5" />
                </Button>
                <Button
                  size="lg"
                  onClick={capturePhoto}
                  className="rounded-full h-16 w-16"
                >
                  <Camera className="h-6 w-6" />
                </Button>
              </div>
            </motion.div>
          ) : preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Receipt preview"
                className="w-full max-h-[400px] object-contain bg-muted"
              />
              {isProcessing && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                  <p className="text-white font-medium">
                    {ocrProgress !== undefined
                      ? "Running OCR..."
                      : "AI analyzing receipt..."}
                  </p>
                  {ocrProgress !== undefined && (
                    <div className="w-48">
                      <Progress value={ocrProgress} />
                    </div>
                  )}
                </div>
              )}
              {!isProcessing && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-2 right-2"
                  onClick={reset}
                >
                  <X className="h-4 w-4 mr-1" /> Clear
                </Button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-8 flex flex-col items-center gap-6"
            >
              <div className="rounded-full bg-primary/10 p-6">
                <Zap className="h-12 w-12 text-primary" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-lg font-semibold">Scan a Receipt</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Take a photo or upload an image. AI will extract merchant,
                  items, prices, tax, and date automatically.
                </p>
              </div>
              <div className="flex gap-3">
                <Button onClick={startCamera} variant="default">
                  <Camera className="h-4 w-4 mr-2" />
                  Camera
                </Button>
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
