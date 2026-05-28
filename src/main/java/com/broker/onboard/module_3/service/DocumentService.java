package com.broker.onboard.module_3.service;

import com.broker.onboard.module_3.enums.DocType;
import com.broker.onboard.module_3.enums.VerificationStatus;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.model.Document;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import com.broker.onboard.module_3.repository.DocumentRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DocumentService {

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private ApplicationRepository applicationRepository; // Assumes this exists from Module 4.2

    @Autowired
    private WorkflowNotifier workflowNotifier;

    // 1. Save a newly uploaded document
    @Transactional
    public Document saveDocument(String applicationId, DocType docType, String fileUri) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Application not found with ID: " + applicationId));

        Document document = new Document();
        document.setApplication(app);
        document.setDocType(docType);
        document.setFileUri(fileUri);
        document.setVerificationStatus(VerificationStatus.PENDING); // Default status for Ops Maker review

        Document saved = documentRepository.save(document);
        workflowNotifier.notifyByApplicationId(
                applicationId,
                docType + " document uploaded and is pending Ops review.",
                NotificationCategory.PENDENCY);
        return saved;
    }

    // 2. Fetch all documents for an applicant
    public List<Document> getDocumentsByApplicationId(String applicationId) {
        return documentRepository.findByApplication_ApplicationId(applicationId);
    }

    // 3. Ops Maker updates the status (Verified/Rejected)
    @Transactional
    public Document updateDocumentStatus(String documentId, VerificationStatus newStatus, String notes) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new EntityNotFoundException("Document not found with ID: " + documentId));

        document.setVerificationStatus(newStatus);
        document.setNotes(notes);
        Document saved = documentRepository.save(document);
        workflowNotifier.notifyByApplicationId(
                saved.getApplication().getApplicationId(),
                document.getDocType() + " document " + newStatus + ".",
                newStatus == VerificationStatus.VERIFIED ? NotificationCategory.APPROVAL : NotificationCategory.PENDENCY);
        return saved;
    }

    public List<Document> getDocumentsByApplicationIdAndDocType(String applicationId, DocType docType) {
        return documentRepository.findByApplication_ApplicationIdAndDocType(applicationId, docType);
    }

    public List<Document> getDocumentsByVerificationStatus(VerificationStatus status) {
        return documentRepository.findByVerificationStatus(status);
    }

    public Document getDocumentById(String documentId) {
        return documentRepository.findById(documentId)
                .orElseThrow(() -> new EntityNotFoundException("Document not found with ID: " + documentId));
    }
}