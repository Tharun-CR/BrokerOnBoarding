package com.broker.onboard.Module_7.Service;

import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.Module_7.Entity.Consent;
import com.broker.onboard.Module_7.Enums.ConsentEnums;
import com.broker.onboard.Module_7.Enums.ConsentEnums.ConsentType;
import com.broker.onboard.Module_7.Exception.ApplicationNotFoundException;
import com.broker.onboard.Module_7.Exception.ConsentDeleteNotAllowedException;
import com.broker.onboard.Module_7.Exception.ConsentFieldRequiredException;
import com.broker.onboard.Module_7.Exception.ConsentNotFoundException;
import com.broker.onboard.Module_7.Exception.DuplicateConsentException;
import com.broker.onboard.Module_7.Exception.InvalidGrantedDateException;
import com.broker.onboard.Module_7.Repository.ConsentRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ConsentService {

    private final ConsentRepository consentRepository;
    private final WorkflowNotifier workflowNotifier;

    @Transactional
    public Consent create(String applicationId, Consent consent) {
        if (consent.getConsentType() == null) {
            throw new ConsentFieldRequiredException("consentType");
        }
        if (consent.getGranted() == null) {
            throw new ConsentFieldRequiredException("granted");
        }

        Application app = consentRepository.findApplicationById(applicationId)
                .orElseThrow(() -> new ApplicationNotFoundException(applicationId));

        if (consentRepository.existsByApplication_ApplicationIdAndConsentType(applicationId, consent.getConsentType())) {
            throw new DuplicateConsentException(applicationId, consent.getConsentType());
        }

        consent.setApplication(app);

        if (consent.getGranted() == ConsentEnums.YesNo.Yes && consent.getGrantedDate() == null) {
            consent.setGrantedDate(LocalDate.now());
        }
        if (consent.getGranted() == ConsentEnums.YesNo.No) {
            consent.setGrantedDate(null);
        }

        Consent saved = consentRepository.save(consent);
        workflowNotifier.notifyByApplicationId(
                applicationId,
                "Consent recorded: " + saved.getConsentType() + " = " + saved.getGranted() + ".",
                NotificationCategory.ESIGN);
        return saved;
    }

    @Transactional(readOnly = true)
    public Consent getById(String id) {
        return consentRepository.findById(id)
                .orElseThrow(() -> new ConsentNotFoundException(id)); // GET: ID not found
    }

    @Transactional(readOnly = true)
    public List<Consent> getAll() {
        return consentRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Consent> getByApplicationId(String applicationId) {
        return consentRepository.findByApplication_ApplicationId(applicationId);
    }

    @Transactional
    public Consent update(String id, String applicationId, Consent updated) {
        Consent existing = consentRepository.findById(id)
                .orElseThrow(() -> ConsentNotFoundException.forUpdate(id)); // PUT: ID not found

        if (applicationId != null && !applicationId.isBlank()
                && !applicationId.equals(existing.getApplication().getApplicationId())) {

            Application newApp = consentRepository.findApplicationById(applicationId)
                    .orElseThrow(() -> new ApplicationNotFoundException(applicationId));

            ConsentType targetType = updated.getConsentType() != null ? updated.getConsentType() : existing.getConsentType();
            consentRepository.findByApplication_ApplicationIdAndConsentType(applicationId, targetType)
                    .filter(other -> !other.getConsentId().equals(existing.getConsentId()))
                    .ifPresent(other -> { throw new DuplicateConsentException(applicationId, targetType); });

            existing.setApplication(newApp);
        }

        if (updated.getConsentType() != null && updated.getConsentType() != existing.getConsentType()) {
            String appId = existing.getApplication().getApplicationId();
            consentRepository.findByApplication_ApplicationIdAndConsentType(appId, updated.getConsentType())
                    .filter(other -> !other.getConsentId().equals(existing.getConsentId()))
                    .ifPresent(other -> { throw new DuplicateConsentException(appId, updated.getConsentType()); });
            existing.setConsentType(updated.getConsentType());
        }

        if (updated.getGranted() != null) {
            existing.setGranted(updated.getGranted());
            if (existing.getGranted() == ConsentEnums.YesNo.Yes) {
                existing.setGrantedDate(updated.getGrantedDate() != null ? updated.getGrantedDate() : LocalDate.now());
            } else {
                existing.setGrantedDate(null);
            }
        } else if (updated.getGrantedDate() != null) {
            if (existing.getGranted() == ConsentEnums.YesNo.Yes) {
                existing.setGrantedDate(updated.getGrantedDate());
            } else {
                throw new InvalidGrantedDateException();
            }
        }

        return consentRepository.save(existing);
    }

    @Transactional
    public void delete(String id) {
        Consent existing = consentRepository.findById(id)
                .orElseThrow(() -> ConsentNotFoundException.forDelete(id)); // DELETE: ID not found

        // Cannot delete the only granted Communication consent — required for submission
        if (existing.getConsentType() == ConsentEnums.ConsentType.Communication
                && existing.getGranted() == ConsentEnums.YesNo.Yes) {
            long grantedCommunicationCount = consentRepository.countByApplication_ApplicationIdAndGranted(
                    existing.getApplication().getApplicationId(), ConsentEnums.YesNo.Yes);
            if (grantedCommunicationCount <= 1) {
                throw new ConsentDeleteNotAllowedException(id, existing.getConsentType());
            }
        }

        consentRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Set<ConsentType> getGrantedTypes(String applicationId) {
        return consentRepository.findGrantedTypesByApplicationId(applicationId);
    }

    @Transactional(readOnly = true)
    public MissingConsents summarizeMissingForSubmit(String applicationId) {
        consentRepository.findApplicationById(applicationId)
                .orElseThrow(() -> new ApplicationNotFoundException(applicationId));

        EnumSet<ConsentType> required = EnumSet.of(ConsentType.Communication);
        Set<ConsentType> granted = getGrantedTypes(applicationId);
        EnumSet<ConsentType> missing = EnumSet.copyOf(required);
        missing.removeAll(granted);
        return new MissingConsents(required, granted, missing);
    }

    @Transactional(readOnly = true)
    public MissingConsents summarizeMissingForApprove(String applicationId) {
        consentRepository.findApplicationById(applicationId)
                .orElseThrow(() -> new ApplicationNotFoundException(applicationId));

        EnumSet<ConsentType> required = EnumSet.of(ConsentType.Communication, ConsentType.Sharing);
        Set<ConsentType> granted = getGrantedTypes(applicationId);
        EnumSet<ConsentType> missing = EnumSet.copyOf(required);
        missing.removeAll(granted);
        return new MissingConsents(required, granted, missing);
    }

    public record MissingConsents(Set<ConsentType> required, Set<ConsentType> granted, Set<ConsentType> missing) {}
}
