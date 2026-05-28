package com.broker.onboard.Module_4.Service;

import com.broker.onboard.Module_4.Entity.AmlCheck;
import com.broker.onboard.Module_4.DTO.AmlCheckDTO;
import com.broker.onboard.Module_4.Enums.AmlEnums;
import com.broker.onboard.Module_4.Exception.BadRequestException;
import com.broker.onboard.Module_4.Exception.ResourceNotFoundException;
import com.broker.onboard.Module_4.Repository.AmlCheckRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AmlCheckService {

    @Autowired
    private AmlCheckRepository repo;

    private AmlCheckDTO convertToDTO(AmlCheck amlCheck) {
        return new AmlCheckDTO(
                amlCheck.getId(),
                amlCheck.getApplicationId(),
                amlCheck.getCheckType(),
                amlCheck.getResult(),
                amlCheck.getCheckedDate()
        );
    }

    private AmlCheck convertToEntity(AmlCheckDTO dto) {
        AmlCheck amlCheck = new AmlCheck();
        amlCheck.setId(dto.getId());
        amlCheck.setApplicationId(dto.getApplicationId());
        amlCheck.setCheckType(dto.getCheckType());
        amlCheck.setResult(dto.getResult());
        amlCheck.setCheckedDate(dto.getCheckedDate());
        return amlCheck;
    }

    public AmlCheckDTO create(AmlCheckDTO amlCheckDTO) {
        if (amlCheckDTO.getApplicationId() == null || amlCheckDTO.getApplicationId().isBlank()) {
            throw new BadRequestException("Application ID cannot be null or blank.");
        }
        AmlCheck amlCheck = convertToEntity(amlCheckDTO);
        amlCheck.setCheckedDate(LocalDateTime.now());
        return convertToDTO(repo.save(amlCheck));
    }

    public AmlCheckDTO getById(Long id) {
        AmlCheck amlCheck = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AML Check not found with ID: " + id));
        return convertToDTO(amlCheck);
    }

    public List<AmlCheckDTO> getByApplication(String appId) {
        return repo.findByApplicationId(appId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public AmlCheckDTO updateResult(Long id, AmlEnums.AmlResult result) {
        AmlCheck aml = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AML Check not found with ID: " + id));
        aml.setResult(result);
        return convertToDTO(repo.save(aml));
    }

    public void delete(Long id) {
        AmlCheck aml = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AML Check not found with ID: " + id));
        repo.delete(aml);
    }
}
