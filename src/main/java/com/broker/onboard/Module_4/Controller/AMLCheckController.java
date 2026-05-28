package com.broker.onboard.Module_4.Controller;

import com.broker.onboard.Module_4.DTO.AmlCheckDTO;
import com.broker.onboard.Module_4.Enums.AmlEnums;
import com.broker.onboard.Module_4.Service.AmlCheckService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/aml/checks")
@CrossOrigin(origins = "*")
public class AMLCheckController {

    @Autowired
    private AmlCheckService service;

    @PostMapping
    public ResponseEntity<AmlCheckDTO> create( @RequestBody AmlCheckDTO amlCheckDTO) {
        return ResponseEntity.ok(service.create(amlCheckDTO));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AmlCheckDTO> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/application/{appId}")
    public ResponseEntity<List<AmlCheckDTO>> getByApp(@PathVariable String appId) {
        return ResponseEntity.ok(service.getByApplication(appId));
    }

    @PutMapping("/{id}/result")
    public ResponseEntity<AmlCheckDTO> updateResult(
            @PathVariable Long id,
            @RequestParam AmlEnums.AmlResult result) {
        return ResponseEntity.ok(service.updateResult(id, result));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
