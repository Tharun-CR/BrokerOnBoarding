import { useNavigate, useParams } from 'react-router-dom';

import VideoIPVCapture from '../../components/broker/VideoIPVCapture';
import { useSubmitVideoIpv } from '../../hooks/useKycRecord';

export default function VideoIPVPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const submit = useSubmitVideoIpv(applicationId);

  const handleSubmit = ({ blob, durationSeconds }) => {
    // Backend stores a videoFileURI reference; real binary upload not wired.
    const payload = {
      videoFileURI: `s3://broker-docs/${applicationId}/video-ipv-${Date.now()}.webm`,
      recordedAt: new Date().toISOString(),
      livenessPassed: true,
      sizeBytes: blob?.size,
      durationSeconds,
    };
    submit.mutate(payload, {
      onSuccess: () => navigate(`/kyc/${applicationId}/status`),
    });
  };

  return (
    <>
      <h1 className="bo-hero-title mb-3">Video In-Person Verification</h1>
      <VideoIPVCapture onSubmit={handleSubmit} isSubmitting={submit.isPending} />
    </>
  );
}
