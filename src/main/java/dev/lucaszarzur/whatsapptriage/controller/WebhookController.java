package dev.lucaszarzur.whatsapptriage.controller;

import dev.lucaszarzur.whatsapptriage.service.TriageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequiredArgsConstructor
public class WebhookController {

    private final TriageService triageService;

    @PostMapping("/webhook")
    public ResponseEntity<Void> receberMensagem(@RequestBody Map<String, Object> payload) {
        log.debug("Webhook recebido: {}", payload);

        if (Boolean.TRUE.equals(payload.get("fromMe"))) {
            return ResponseEntity.ok().build();
        }

        String type = (String) payload.get("type");
        if (type != null && !type.equals("ReceivedCallback")) {
            return ResponseEntity.ok().build();
        }

        String phone = extrairPhone(payload);
        String senderName = (String) payload.getOrDefault("senderName", "Cliente");
        String mensagem = extrairMensagem(payload);

        if (phone == null || mensagem == null || mensagem.isBlank()) {
            return ResponseEntity.ok().build();
        }

        log.info("Mensagem de {}: {}", phone, mensagem);
        triageService.processar(phone, senderName, mensagem);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

    private String extrairPhone(Map<String, Object> payload) {
        String phone = (String) payload.get("phone");
        if (phone == null) return null;
        return phone.replace("@c.us", "").replace("@s.whatsapp.net", "").trim();
    }

    @SuppressWarnings("unchecked")
    private String extrairMensagem(Map<String, Object> payload) {
        Map<String, Object> text = (Map<String, Object>) payload.get("text");
        if (text != null && text.get("message") != null) {
            return (String) text.get("message");
        }

        Map<String, Object> listResponse = (Map<String, Object>) payload.get("listResponseMessage");
        if (listResponse != null && listResponse.get("message") != null) {
            return (String) listResponse.get("message");
        }

        Map<String, Object> buttonResponse = (Map<String, Object>) payload.get("buttonsResponseMessage");
        if (buttonResponse != null && buttonResponse.get("selectedDisplayText") != null) {
            return (String) buttonResponse.get("selectedDisplayText");
        }

        return null;
    }
}
