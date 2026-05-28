import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';

const MAX_SECONDS = 30;

const generateOtp = () =>
  String(Math.floor(100000 + Math.random() * 900000));

export default function VideoIPVCapture({ onSubmit, isSubmitting, otp: otpProp }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const tickerRef = useRef(null);

  const [permState, setPermState] = useState('idle'); // idle | requesting | granted | denied
  const [recording, setRecording] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(MAX_SECONDS);
  const [recordedBlob, setRecordedBlob] = useState(null);

  const otp = useMemo(() => otpProp ?? generateOtp(), [otpProp]);

  const cleanupStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const clearTicker = () => {
    if (tickerRef.current) {
      clearInterval(tickerRef.current);
      tickerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTicker();
      cleanupStream();
    };
  }, []);

  const requestPermission = async () => {
    setPermState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setPermState('granted');
    } catch (err) {
      setPermState('denied');
      // eslint-disable-next-line no-console
      console.warn('Camera permission denied:', err);
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    try {
      chunksRef.current = [];
      const recorder = new MediaRecorder(streamRef.current);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'video/webm',
        });
        setRecordedBlob(blob);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSecondsLeft(MAX_SECONDS);
      tickerRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            stopRecording();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } catch (err) {
      toast.error(`Could not start recording: ${err.message ?? err}`);
    }
  };

  const stopRecording = () => {
    clearTicker();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
    cleanupStream();
  };

  const handleSubmit = () => {
    onSubmit?.({ blob: recordedBlob, otp, durationSeconds: MAX_SECONDS - secondsLeft });
  };

  const handleRetake = () => {
    setRecordedBlob(null);
    setSecondsLeft(MAX_SECONDS);
    setPermState('idle');
  };

  return (
    <div className="card">
      <div className="card-body">
        <h5 className="card-title">
          <i className="bi bi-camera-video me-2" />
          Video In-Person Verification
        </h5>
        <p className="text-muted small mb-3">
          Read the OTP shown below aloud while looking at the camera. Recording
          stops automatically after {MAX_SECONDS} seconds.
        </p>

        <div
          className="rounded mb-3 d-flex align-items-center justify-content-center position-relative"
          style={{
            aspectRatio: '16 / 9',
            background: 'var(--bo-bg-surface-3)',
            overflow: 'hidden',
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-100 h-100"
            style={{
              objectFit: 'cover',
              display: permState === 'granted' ? 'block' : 'none',
            }}
          />

          {permState !== 'granted' && (
            <div className="text-center" style={{ color: 'var(--bo-text-tertiary)' }}>
              <i className="bi bi-camera-video-off" style={{ fontSize: '2.5rem' }} />
              <div className="mt-2 small">
                {permState === 'denied'
                  ? 'Camera and microphone access is required'
                  : 'Camera preview will appear here'}
              </div>
            </div>
          )}

          {permState === 'granted' && (
            <>
              <div
                className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded"
                style={{
                  background: 'rgba(0,0,0,0.55)',
                  color: '#fff',
                  fontFamily: 'var(--bo-font-mono)',
                  letterSpacing: '0.25em',
                  fontSize: '1.25rem',
                }}
              >
                {otp}
              </div>
              {recording && (
                <div
                  className="position-absolute top-0 end-0 m-3 px-2 py-1 rounded d-flex align-items-center gap-2"
                  style={{
                    background: 'rgba(220,38,38,0.9)',
                    color: '#fff',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#fff',
                      display: 'inline-block',
                    }}
                  />
                  REC · {secondsLeft.toString().padStart(2, '0')}s
                </div>
              )}
            </>
          )}
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {permState === 'idle' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={requestPermission}
              disabled={isSubmitting}
            >
              <i className="bi bi-camera-video me-1" />
              Start recording
            </button>
          )}

          {permState === 'requesting' && (
            <button type="button" className="btn btn-primary" disabled>
              <span className="spinner-border spinner-border-sm me-1" />
              Requesting access…
            </button>
          )}

          {permState === 'denied' && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={requestPermission}
            >
              <i className="bi bi-arrow-clockwise me-1" />
              Retry permission
            </button>
          )}

          {permState === 'granted' && !recording && !recordedBlob && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={startRecording}
            >
              <i className="bi bi-record-circle me-1" />
              Begin recording
            </button>
          )}

          {recording && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={stopRecording}
            >
              <i className="bi bi-stop-circle me-1" />
              Stop now
            </button>
          )}

          {recordedBlob && !recording && (
            <>
              <button
                type="button"
                className="btn btn-success"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <i className="bi bi-cloud-arrow-up me-1" />
                    Submit video
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleRetake}
                disabled={isSubmitting}
              >
                <i className="bi bi-arrow-counterclockwise me-1" />
                Retake
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
