import React, { useEffect, useRef, useState } from 'react';
import { Download, Mic, Square, Trash2 } from 'lucide-react';
import type { AudioClip } from '../types';
import { formatDuration, sanitizeFilenamePart, timestampCompact, triggerFileDownload } from '../utils/rubric';

interface AudioRecorderPanelProps {
  deptName: string;
  studentName: string;
  studentKey: string;
  clip: AudioClip | undefined;
  onSaveClip: (studentKey: string, clip: AudioClip) => void;
  onClearClip: (studentKey: string) => void;
  notes: string;
  onNotesChange: (next: string) => void;
}

function chooseMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export const AudioRecorderPanel: React.FC<AudioRecorderPanelProps> = ({
  deptName,
  studentName,
  studentKey,
  clip,
  onSaveClip,
  onClearClip,
  notes,
  onNotesChange,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const targetKeyRef = useRef<string>(studentKey);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const cleanupAudioGraph = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setLevel(0);
  };

  const stopTracks = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    cleanupAudioGraph();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  // Stop any active recording if student changes
  useEffect(() => {
    setError(null);
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      stopTracks();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentKey]);

  const startRecording = async () => {
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Audio recording is not supported in this browser. Open in Chrome or Edge on localhost or HTTPS.');
      return;
    }
    if (typeof MediaRecorder === 'undefined') {
      setError('MediaRecorder API is unavailable in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      targetKeyRef.current = studentKey;

      const mimeType = chooseMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        const finalType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalType });
        const url = URL.createObjectURL(blob);
        onSaveClip(targetKeyRef.current, {
          blob,
          url,
          durationSec,
          mimeType: finalType,
          recordedAt: new Date().toISOString(),
        });
        setIsRecording(false);
        setElapsed(0);
        stopTracks();
      };

      recorder.onerror = () => {
        setError('Recording stopped unexpectedly. Please check your microphone and try again.');
        setIsRecording(false);
        stopTracks();
      };

      // Optional local level meter via Web Audio AnalyserNode
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          audioCtxRef.current = ctx;
          const data = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i += 1) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / data.length);
            setLevel(Math.min(100, Math.round(rms * 280)));
            rafRef.current = requestAnimationFrame(tick);
          };
          tick();
        }
      } catch {
        // Level meter is optional enhancement
      }

      startedAtRef.current = Date.now();
      setElapsed(0);
      setIsRecording(true);
      recorder.start(250);

      timerRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }, 500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('denied') || msg.toLowerCase().includes('permission')) {
        setError('Microphone permission denied. Allow mic access in your browser address bar and retry.');
      } else {
        setError('Could not access a microphone. Connect a mic and try again.');
      }
      stopTracks();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDownloadAudio = () => {
    if (!clip) return;
    const deptPart = sanitizeFilenamePart(deptName);
    const stuPart = sanitizeFilenamePart(studentName);
    const ts = timestampCompact();
    const filename = `${deptPart}_${stuPart}_${ts}.webm`;
    triggerFileDownload(clip.blob, filename);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col gap-5 h-full">
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900">Audio Recording</h3>
        <p className="text-xs text-slate-500">
          Direct laptop microphone capture via MediaRecorder. No live speech APIs or internet required.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#102a43] hover:bg-[#1a3b5c] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Mic className="w-4 h-4" />
            <span>{clip ? 'Re-record Audio' : 'Record Audio'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Stop Recording</span>
          </button>
        )}

        <div className="flex items-center gap-2 text-sm font-mono tabular-nums text-slate-700 pl-1">
          {isRecording && (
            <span
              className="inline-block w-2 h-2 rounded-full bg-red-600 animate-pulse"
              aria-hidden="true"
            />
          )}
          <span>{isRecording ? `Recording ${formatDuration(elapsed)}` : clip ? `Recorded ${formatDuration(clip.durationSec)}` : '00:00'}</span>
        </div>
      </div>

      {/* Live level bar when recording */}
      {isRecording && (
        <div className="space-y-1">
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-500 transition-[width] duration-75"
              style={{ width: `${Math.max(4, level)}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">Live microphone level</p>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
          {error}
        </div>
      )}

      {/* Playback & Download */}
      {clip ? (
        <div className="space-y-3 pt-1 border-t border-slate-100">
          <audio
            key={clip.url}
            src={clip.url}
            controls
            className="w-full h-10"
            aria-label={`Audio playback for ${studentName}`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadAudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .webm</span>
            </button>
            <button
              type="button"
              onClick={() => onClearClip(studentKey)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Discard Clip</span>
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Audio clips stay in browser memory for this session only. Download .webm to archive permanently.
          </p>
        </div>
      ) : (
        !isRecording && (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            No recording saved for this student in the current session. Click Record Audio when the student begins speaking.
          </div>
        )
      )}

      {/* Manual / pasted Notes / Transcript */}
      <div className="flex-1 flex flex-col gap-1.5 pt-3 border-t border-slate-100 min-h-[160px]">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="student-notes-textarea"
            className="text-sm font-semibold text-slate-900"
          >
            Notes / Transcript
          </label>
          <span className="text-xs text-slate-400 tabular-nums">
            {notes.length} chars
          </span>
        </div>
        <textarea
          id="student-notes-textarea"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Type lecturer observations, pronunciation errors, strong expressions, or paste a transcript..."
          className="flex-1 w-full min-h-[130px] px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-sky-600 resize-y"
        />
      </div>
    </div>
  );
};
