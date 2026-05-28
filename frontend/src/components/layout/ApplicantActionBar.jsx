export default function ApplicantActionBar({
  onSaveDraft,
  onNext,
  nextLabel = 'Next Step',
  nextDisabled = false,
  saveDisabled = false,
}) {
  return (
    <footer className="bo-action-bar">
      <button
        type="button"
        className="bo-btn-outline"
        onClick={onSaveDraft}
        disabled={saveDisabled}
      >
        <i className="bi bi-save" />
        Save as Draft
      </button>
      <button
        type="button"
        className="bo-btn-dark"
        onClick={onNext}
        disabled={nextDisabled}
      >
        {nextLabel}
        <i className="bi bi-chevron-right" />
      </button>
    </footer>
  );
}
