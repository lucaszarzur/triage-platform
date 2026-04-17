package dev.lucaszarzur.whatsapptriage.controller;

import dev.lucaszarzur.whatsapptriage.model.Condicao;
import dev.lucaszarzur.whatsapptriage.model.ConfigSistema;
import dev.lucaszarzur.whatsapptriage.model.Conversa;
import dev.lucaszarzur.whatsapptriage.model.Etapa;
import dev.lucaszarzur.whatsapptriage.model.Template;
import dev.lucaszarzur.whatsapptriage.repository.ConfigSistemaRepository;
import dev.lucaszarzur.whatsapptriage.repository.ConversaRepository;
import dev.lucaszarzur.whatsapptriage.service.TemplateService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin/api")
@RequiredArgsConstructor
public class AdminController {

    private final TemplateService templateService;
    private final ConfigSistemaRepository configSistemaRepository;
    private final ConversaRepository conversaRepository;

    // ─── Templates ──────────────────────────────────────────────────────────

    @GetMapping("/templates")
    public List<Template> listarTemplates() {
        return templateService.findAll();
    }

    @PostMapping("/templates")
    public ResponseEntity<?> criarTemplate(@RequestBody Template body) {
        if (body.getSegmento() == null || body.getSegmento().isBlank()) {
            return ResponseEntity.badRequest().body("Campo 'segmento' é obrigatório.");
        }
        if (templateService.findBySegmento(body.getSegmento()).isPresent()) {
            return ResponseEntity.badRequest().body("Já existe um template com esse segmento.");
        }
        if (body.getEtapas() == null) body.setEtapas(new java.util.ArrayList<>());
        return ResponseEntity.ok(templateService.save(body));
    }

    @DeleteMapping("/templates/{id}")
    public ResponseEntity<Void> deletarTemplate(@PathVariable String id) {
        templateService.findById(id).ifPresent(t -> templateService.delete(id));
        return ResponseEntity.ok().build();
    }

    @GetMapping("/templates/{id}")
    public ResponseEntity<Template> getTemplate(@PathVariable String id) {
        return templateService.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/templates/{id}/ativar")
    public ResponseEntity<Map<String, String>> ativarTemplate(@PathVariable String id) {
        templateService.ativar(id);
        return ResponseEntity.ok(Map.of("status", "ok", "templateId", id));
    }

    @SuppressWarnings("unchecked")
    @PatchMapping("/templates/{id}")
    public ResponseEntity<Template> atualizarTemplate(
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        return templateService.findById(id).map(t -> {
            if (body.containsKey("nomeParceiro"))  t.setNomeParceiro((String) body.get("nomeParceiro"));
            if (body.containsKey("consultorPhone")) t.setConsultorPhone((String) body.get("consultorPhone"));
            if (body.containsKey("saudacao"))      t.setSaudacao((String) body.get("saudacao"));
            if (body.containsKey("etapas")) {
                List<Map<String, Object>> raw = (List<Map<String, Object>>) body.get("etapas");
                List<Etapa> etapas = raw.stream().map(e -> {
                    Etapa etapa = new Etapa(
                        (String) e.get("campo"),
                        (String) e.get("pergunta"),
                        e.get("ordem") instanceof Number n ? n.intValue() : 0
                    );
                    if (e.get("condicoes") instanceof List<?> condsRaw) {
                        List<Condicao> condicoes = ((List<Map<String, Object>>) condsRaw).stream()
                            .map(c -> new Condicao(
                                (String) c.get("tipo"),
                                (String) c.get("valor"),
                                (String) c.get("irParaCampo")
                            ))
                            .collect(Collectors.toList());
                        etapa.setCondicoes(condicoes);
                    }
                    return etapa;
                }).collect(Collectors.toList());
                t.setEtapas(etapas);
            }
            return ResponseEntity.ok(templateService.save(t));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/config")
    public ConfigSistema getConfig() {
        return configSistemaRepository.findById("system").orElse(new ConfigSistema());
    }

    // ─── Conversas ──────────────────────────────────────────────────────────

    @GetMapping("/conversas")
    public List<Conversa> listarConversas() {
        return conversaRepository.findAll(Sort.by(Sort.Direction.DESC, "atualizadoEm"));
    }

    @DeleteMapping("/conversas/{phone}")
    public ResponseEntity<Void> resetarConversa(@PathVariable String phone) {
        conversaRepository.findByPhone(phone).ifPresent(conversaRepository::delete);
        return ResponseEntity.ok().build();
    }
}
