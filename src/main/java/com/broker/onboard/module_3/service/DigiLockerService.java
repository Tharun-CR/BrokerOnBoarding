package com.broker.onboard.module_3.service;

import com.broker.onboard.module_3.dto.DigiLockerDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Fully self-contained DigiLocker simulator — no external account or API key needed.
 * Simulates the real DigiLocker flow: create request → user "authenticates" → fetch verified docs.
 */
@Service
@Slf4j
public class DigiLockerService {

    // In-memory store: requestId → session data
    private final Map<String, SimSession> sessions = new ConcurrentHashMap<>();

    public DigiLockerDTO.CreateRequestResponse createRequest(String applicationId, String purpose) {
        String requestId  = "DL-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        String sessionKey = UUID.randomUUID().toString().substring(0, 8);

        SimSession session = new SimSession(applicationId, purpose, "PENDING");
        sessions.put(requestId, session);

        // Simulate redirect URL — points back to our own confirm endpoint (no real redirect needed)
        String simulatedUrl = "http://localhost:5001/api/kyc/digilocker/simulate-auth?requestId=" + requestId
                + "&key=" + sessionKey;

        DigiLockerDTO.CreateRequestResponse res = new DigiLockerDTO.CreateRequestResponse();
        res.setRequestId(requestId);
        res.setRedirectUrl(simulatedUrl);
        res.setStatus("PENDING");
        res.setApplicationId(applicationId);

        log.info("DigiLocker [MOCK] session created: {} for app {}", requestId, applicationId);
        return res;
    }

    // Called when the frontend hits "Simulate User Authorised" button
    public String simulateAuthorize(String requestId, String key) {
        SimSession session = sessions.get(requestId);
        if (session == null) return "Unknown request ID.";
        session.status = "AUTHORIZED";
        log.info("DigiLocker [MOCK] request {} authorised", requestId);
        return "DigiLocker verification successful. Request " + requestId + " is now AUTHORIZED. You may close this tab.";
    }

    public DigiLockerDTO.StatusResponse getRequestStatus(String requestId) {
        SimSession session = sessions.get(requestId);

        DigiLockerDTO.StatusResponse res = new DigiLockerDTO.StatusResponse();
        res.setRequestId(requestId);

        if (session == null) {
            res.setStatus("NOT_FOUND");
            return res;
        }

        res.setStatus(session.status);
        res.setApplicationId(session.applicationId);

        if ("AUTHORIZED".equals(session.status)) {
            res.setDocuments(mockDocuments(session.applicationId));
        }
        return res;
    }

    // Generates realistic mock documents for a verified session
    private List<DigiLockerDTO.FetchedDocument> mockDocuments(String applicationId) {
        String suffix = applicationId != null && applicationId.length() >= 6
                ? applicationId.substring(0, 6).toUpperCase() : "DEMO01";

        List<DigiLockerDTO.FetchedDocument> docs = new ArrayList<>();

        DigiLockerDTO.FetchedDocument aadhaar = new DigiLockerDTO.FetchedDocument();
        aadhaar.setDocType("AADHAAR");
        aadhaar.setName("Aadhaar Card");
        aadhaar.setIssuedTo("Applicant " + suffix);
        aadhaar.setIssuedBy("UIDAI");
        aadhaar.setIssueDate("2018-04-15");
        aadhaar.setMaskedId("XXXX XXXX " + (1000 + new Random(suffix.hashCode()).nextInt(8999)));
        docs.add(aadhaar);

        DigiLockerDTO.FetchedDocument pan = new DigiLockerDTO.FetchedDocument();
        pan.setDocType("PAN");
        pan.setName("PAN Card");
        pan.setIssuedTo("Applicant " + suffix);
        pan.setIssuedBy("Income Tax Department");
        pan.setIssueDate("2015-08-20");
        pan.setMaskedId(suffix.substring(0, Math.min(3, suffix.length())) + "XX1234X");
        docs.add(pan);

        DigiLockerDTO.FetchedDocument dl = new DigiLockerDTO.FetchedDocument();
        dl.setDocType("DRIVING_LICENSE");
        dl.setName("Driving Licence");
        dl.setIssuedTo("Applicant " + suffix);
        dl.setIssuedBy("Ministry of Road Transport");
        dl.setIssueDate("2020-01-10");
        dl.setMaskedId("MH-XX-" + (2010 + new Random(suffix.hashCode() + 1).nextInt(13)) + "-XXXXXXX");
        docs.add(dl);

        return docs;
    }

    private static class SimSession {
        String applicationId;
        String purpose;
        String status;
        SimSession(String applicationId, String purpose, String status) {
            this.applicationId = applicationId;
            this.purpose       = purpose;
            this.status        = status;
        }
    }
}
