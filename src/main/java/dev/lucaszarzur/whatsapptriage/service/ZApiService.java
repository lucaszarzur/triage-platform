package dev.lucaszarzur.whatsapptriage.service;

import dev.lucaszarzur.whatsapptriage.config.AppConfig.ZApiProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ZApiService {

    private final RestTemplate restTemplate;
    private final ZApiProperties zapi;

    public void enviarTexto(String phone, String mensagem) {
        if (zapi.getInstanceId() == null || zapi.getInstanceId().isBlank()) {
            log.warn("[Z-API] instanceId não configurado. Simulando envio para {}: {}", phone, mensagem);
            return;
        }

        String url = String.format("https://api.z-api.io/instances/%s/token/%s/send-text",
                zapi.getInstanceId(), zapi.getToken());

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        if (zapi.getClientToken() != null && !zapi.getClientToken().isBlank()) {
            headers.set("Client-Token", zapi.getClientToken());
        }

        try {
            var response = restTemplate.postForEntity(url,
                    new HttpEntity<>(Map.of("phone", phone, "message", mensagem), headers),
                    Map.class);
            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("[Z-API] Mensagem enviada para {}", phone);
            } else {
                log.error("[Z-API] Falha ao enviar para {}. Status: {}", phone, response.getStatusCode());
            }
        } catch (Exception e) {
            log.error("[Z-API] Erro ao enviar para {}: {}", phone, e.getMessage());
        }
    }
}
