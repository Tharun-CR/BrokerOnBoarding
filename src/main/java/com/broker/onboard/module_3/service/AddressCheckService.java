package com.broker.onboard.module_3.service;

import com.broker.onboard.module_3.dto.AddressCheckRequestDTO;
import com.broker.onboard.module_3.dto.AddressCheckResponseDTO;
import jakarta.persistence.EntityNotFoundException;
import com.broker.onboard.module_3.model.AddressCheck;
import com.broker.onboard.Module_2.model.Application;
import com.broker.onboard.module_3.repository.AddressCheckRepository;
import com.broker.onboard.Module_2.Repository.ApplicationRepository;
import com.broker.onboard.Module_11.Enums.NotificationEnums.NotificationCategory;
import com.broker.onboard.Module_11.Service.WorkflowNotifier;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AddressCheckService {

    @Autowired
    private AddressCheckRepository addressCheckRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private WorkflowNotifier workflowNotifier;

    // 1. Save the simulated address match result
    @Transactional
    public AddressCheckResponseDTO saveAddressCheck(AddressCheckRequestDTO requestDTO) {
        Application app = applicationRepository.findById(requestDTO.getApplicationId())
                .orElseThrow(() -> new EntityNotFoundException("Application not found with ID: " + requestDTO.getApplicationId()));

        // Check if an address check already exists to avoid duplicates
        Optional<AddressCheck> existingCheck = addressCheckRepository.findByApplication_ApplicationId(requestDTO.getApplicationId());

        AddressCheck addressCheck = existingCheck.orElse(new AddressCheck());
        addressCheck.generateId();
        addressCheck.setApplication(app);
        addressCheck.setAddressJson(requestDTO.getAddressJson());
        addressCheck.setMatchResult(requestDTO.getMatchResult());

        AddressCheck savedAddressCheck = addressCheckRepository.save(addressCheck);
        workflowNotifier.notifyByApplicationId(
                requestDTO.getApplicationId(),
                "Address verification recorded: " + requestDTO.getMatchResult() + ".",
                NotificationCategory.PENDENCY);
        return convertToResponseDTO(savedAddressCheck);
    }

    // 2. Fetch address verification results for the Ops Workbench
    public Optional<AddressCheckResponseDTO> getAddressCheckByApplicationId(String applicationId) {
        return addressCheckRepository.findByApplication_ApplicationId(applicationId)
                .map(this::convertToResponseDTO);
    }

    private AddressCheckResponseDTO convertToResponseDTO(AddressCheck addressCheck) {
        return new AddressCheckResponseDTO(
                addressCheck.getAddressCheckId(),
                addressCheck.getApplication().getApplicationId(),
                addressCheck.getAddressJson(),
                addressCheck.getMatchResult(),
                addressCheck.getCheckedDate()
        );
    }
}
