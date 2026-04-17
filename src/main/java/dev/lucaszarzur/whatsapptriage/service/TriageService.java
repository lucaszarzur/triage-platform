package dev.lucaszarzur.whatsapptriage.service;

import dev.lucaszarzur.whatsapptriage.model.Condicao;
import dev.lucaszarzur.whatsapptriage.model.Conversa;
import dev.lucaszarzur.whatsapptriage.model.Etapa;
import dev.lucaszarzur.whatsapptriage.model.Template;
import dev.lucaszarzur.whatsapptriage.repository.ConversaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class TriageService {

    private final ConversaRepository conversaRepository;
    private final TemplateService templateService;
    private final ZApiService zApiService;
    private final AiService aiService;

    public void processar(String phone, String senderName, String mensagem) {
        Template template = templateService.getAtivo();
        var existing = conversaRepository.findByPhone(phone);

        if (existing.isEmpty()) {
            iniciarConversa(phone, senderName, template);
            return;
        }

        Conversa conversa = existing.get();

        if (conversa.isHandoff()) {
            zApiService.enviarTexto(phone,
                "Nosso consultor já foi notificado e entrará em contato em breve. Aguarde! 😊");
            return;
        }

        List<Etapa> etapas = template.getEtapas();
        int idx = conversa.getEtapaAtual();

        if (idx < etapas.size()) {
            Etapa atual = etapas.get(idx);
            conversa.getDados().put(atual.getCampo(), mensagem);

            int nextIdx = resolverProximaEtapa(atual, mensagem, etapas, idx);
            conversa.setEtapaAtual(nextIdx);
        }

        if (conversa.getEtapaAtual() >= etapas.size()) {
            finalizarTriagem(conversa, template);
        } else {
            Etapa proxima = etapas.get(conversa.getEtapaAtual());
            zApiService.enviarTexto(conversa.getPhone(), proxima.getPergunta());
            salvar(conversa);
        }
    }

    private int resolverProximaEtapa(Etapa atual, String resposta, List<Etapa> etapas, int idxAtual) {
        for (Condicao c : atual.getCondicoes()) {
            if (c.matches(resposta)) {
                int target = findEtapaIndex(etapas, c.getIrParaCampo());
                if (target >= 0 && target != idxAtual) {
                    log.info("Desvio condicional: {} → {} ({}:\"{}\")",
                        atual.getCampo(), c.getIrParaCampo(), c.getTipo(), c.getValor());
                    return target;
                }
            }
        }
        return idxAtual + 1;
    }

    private int findEtapaIndex(List<Etapa> etapas, String campo) {
        for (int i = 0; i < etapas.size(); i++) {
            if (etapas.get(i).getCampo().equals(campo)) return i;
        }
        return -1;
    }

    private void iniciarConversa(String phone, String senderName, Template template) {
        Conversa nova = new Conversa();
        nova.setPhone(phone);
        nova.setSenderName(senderName);
        nova.setTemplateId(template.getId());
        conversaRepository.save(nova);

        String saudacao = render(template.getSaudacao(), senderName, phone, template.getNomeParceiro(), nova.getDados());
        zApiService.enviarTexto(phone, saudacao);

        if (!template.getEtapas().isEmpty()) {
            zApiService.enviarTexto(phone, template.getEtapas().get(0).getPergunta());
        }

        log.info("Nova conversa iniciada com {} usando template '{}'", phone, template.getNome());
    }

    private void finalizarTriagem(Conversa conversa, Template template) {
        conversa.setHandoff(true);
        salvar(conversa);

        String prompt = render(template.getPromptResumo(),
            conversa.getSenderName(), conversa.getPhone(), template.getNomeParceiro(), conversa.getDados());

        String resumo = aiService.gerarResumo(prompt);
        if (resumo == null) resumo = buildResumoFallback(conversa.getSenderName(), conversa.getDados());

        zApiService.enviarTexto(conversa.getPhone(),
            resumo + "\n\n👨‍💼 *Transferindo para nosso consultor...*\n\nAguarde um momento!");

        notificarConsultor(conversa, template);
        log.info("Triagem concluída para {}. Handoff realizado.", conversa.getPhone());
    }

    private void notificarConsultor(Conversa conversa, Template template) {
        String consultorPhone = template.getConsultorPhone();
        if (consultorPhone == null || consultorPhone.isBlank()) {
            log.warn("Telefone do consultor não configurado para template '{}'.", template.getNome());
            return;
        }
        StringBuilder sb = new StringBuilder();
        sb.append(String.format("🔔 *Nova triagem — %s*\n\n", template.getNome()));
        sb.append(String.format("👤 *Cliente:* %s (%s)\n", conversa.getSenderName(), conversa.getPhone()));
        conversa.getDados().forEach((campo, valor) ->
            sb.append(String.format("• *%s:* %s\n", campo, valor)));
        sb.append("\nEntre em contato para confirmar o atendimento.");
        zApiService.enviarTexto(consultorPhone, sb.toString());
    }

    private String buildResumoFallback(String nome, Map<String, String> dados) {
        StringBuilder sb = new StringBuilder(String.format("Obrigado, *%s*! Recebemos suas informações:\n", nome));
        dados.forEach((campo, valor) -> sb.append(String.format("• *%s:* %s\n", campo, valor)));
        sb.append("\nNosso consultor entrará em contato em breve. ✅");
        return sb.toString();
    }

    private String render(String text, String nome, String phone, String nomeParceiro, Map<String, String> dados) {
        if (text == null) return "";
        String result = text
            .replace("{nome}", nome != null ? nome : "")
            .replace("{phone}", phone != null ? phone : "")
            .replace("{nomeParceiro}", nomeParceiro != null ? nomeParceiro : "");
        for (Map.Entry<String, String> e : dados.entrySet()) {
            result = result.replace("{" + e.getKey() + "}", e.getValue());
        }
        return result;
    }

    private void salvar(Conversa conversa) {
        conversa.setAtualizadoEm(LocalDateTime.now());
        conversaRepository.save(conversa);
    }
}
