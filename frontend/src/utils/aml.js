export const EscalationSeverity = Object.freeze({
  Low: 'Low',
  Medium: 'Medium',
  High: 'High',
});

export const EscalationSeverityBadgeClass = {
  [EscalationSeverity.Low]: 'bg-info-subtle text-info-emphasis',
  [EscalationSeverity.Medium]: 'bg-warning-subtle text-warning-emphasis',
  [EscalationSeverity.High]: 'bg-danger-subtle text-danger-emphasis',
};

export const EscalationDecision = Object.freeze({ 
  Clear: 'Clear',
  Reject: 'Reject',
  RequestInfo: 'RequestInfo',
});

export const EscalationDecisionLabel = {
  [EscalationDecision.Clear]: 'Clear',
  [EscalationDecision.Reject]: 'Reject',
  [EscalationDecision.RequestInfo]: 'Request info',
};

export const EscalationDecisionBadgeClass = {
  [EscalationDecision.Clear]: 'bg-success-subtle text-success-emphasis',
  [EscalationDecision.Reject]: 'bg-danger-subtle text-danger-emphasis',
  [EscalationDecision.RequestInfo]: 'bg-warning-subtle text-warning-emphasis',
};

export const isOpenEscalation = (esc) => esc && !esc.decision;

export const AmlResult = Object.freeze({
  Clear:  'Clear',
  Review: 'Review',
  Match:  'Match',
});

export const AmlResultLabel = {
  [AmlResult.Clear]:  'Clear',
  [AmlResult.Review]: 'Review',
  [AmlResult.Match]:  'Match',
};

export const AmlResultBadgeClass = {
  [AmlResult.Clear]:  'bg-success-subtle text-success-emphasis',
  [AmlResult.Review]: 'bg-warning-subtle text-warning-emphasis',
  [AmlResult.Match]:  'bg-danger-subtle text-danger-emphasis',
};

export const InvolvementCategory = Object.freeze({
  Sanctions:    'Sanctions',
  PEP:          'PEP',
  AdverseMedia: 'AdverseMedia',
});

export const InvolvementLabel = {
  [InvolvementCategory.Sanctions]:    'Sanction',
  [InvolvementCategory.PEP]:          'PEP (Politically Exposed Person)',
  [InvolvementCategory.AdverseMedia]: 'Adverse Media',
};
