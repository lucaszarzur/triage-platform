package dev.lucaszarzur.whatsapptriage.service;

import dev.lucaszarzur.whatsapptriage.model.ConfigSistema;
import dev.lucaszarzur.whatsapptriage.model.Etapa;
import dev.lucaszarzur.whatsapptriage.model.Template;
import dev.lucaszarzur.whatsapptriage.repository.ConfigSistemaRepository;
import dev.lucaszarzur.whatsapptriage.repository.TemplateRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TemplateService {

    private final TemplateRepository templateRepository;
    private final ConfigSistemaRepository configSistemaRepository;

    @PostConstruct
    public void seed() {
        seedTemplate(buildOficina());
        seedTemplate(buildRh());
        seedTemplate(buildAdvocacia());
        seedTemplate(buildLavanderia());
        seedTemplate(buildBarbearia());

        if (configSistemaRepository.findById("system").isEmpty()) {
            templateRepository.findBySegmento("oficina").ifPresent(t -> {
                ConfigSistema cfg = new ConfigSistema();
                cfg.setTemplateAtivoId(t.getId());
                configSistemaRepository.save(cfg);
                log.info("Config inicial: template ativo = oficina");
            });
        }
    }

    private void seedTemplate(Template t) {
        if (templateRepository.findBySegmento(t.getSegmento()).isEmpty()) {
            templateRepository.save(t);
            log.info("Template '{}' criado.", t.getNome());
        }
    }

    public Template getAtivo() {
        return configSistemaRepository.findById("system")
            .map(ConfigSistema::getTemplateAtivoId)
            .flatMap(templateRepository::findById)
            .orElseGet(() -> templateRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("Nenhum template cadastrado")));
    }

    public void ativar(String templateId) {
        templateRepository.findById(templateId)
            .orElseThrow(() -> new IllegalArgumentException("Template não encontrado: " + templateId));

        ConfigSistema cfg = configSistemaRepository.findById("system").orElse(new ConfigSistema());
        cfg.setTemplateAtivoId(templateId);
        configSistemaRepository.save(cfg);
        log.info("Template ativo alterado para: {}", templateId);
    }

    public Optional<Template> findById(String id) {
        return templateRepository.findById(id);
    }

    public List<Template> findAll() {
        return templateRepository.findAll();
    }

    public Template save(Template template) {
        return templateRepository.save(template);
    }

    public java.util.Optional<Template> findBySegmento(String segmento) {
        return templateRepository.findBySegmento(segmento);
    }

    public void delete(String id) {
        templateRepository.deleteById(id);
    }

    // ─── Templates pré-definidos ────────────────────────────────────────────

    private Template buildOficina() {
        Template t = new Template();
        t.setSegmento("oficina");
        t.setNome("Oficina Mecânica");
        t.setDescricao("Triagem de clientes para oficinas mecânicas. Coleta problema, veículo e disponibilidade.");
        t.setIcone("🔧");
        t.setNomeParceiro("Oficina");
        t.setConsultorPhone("");
        t.setSaudacao("Olá, {nome}! 👋 Bem-vindo à *{nomeParceiro}*!\n\nSou o assistente virtual e vou te ajudar a agilizar seu atendimento.");
        t.setPromptResumo("""
            Você é assistente de uma oficina mecânica. O cliente {nome} concluiu a triagem.
            Dados coletados: problema={problema}, veículo={veiculo}, disponibilidade={disponibilidade}.
            Gere uma mensagem amigável (máximo 3 frases) confirmando os dados e informando que o consultor entrará em contato.
            Responda APENAS com a mensagem, em português brasileiro, sem aspas.""");
        t.setEtapas(List.of(
            new Etapa("problema",       "Qual é o *problema* que você está enfrentando com seu veículo? 🔧", 0),
            new Etapa("veiculo",        "Qual é o *modelo e ano* do seu veículo?\n_(ex: Honda Civic 2020)_", 1),
            new Etapa("disponibilidade","Quando você consegue trazer o veículo à oficina? 📅\n_(ex: amanhã de manhã, terça à tarde...)_", 2)
        ));
        return t;
    }

    private Template buildRh() {
        Template t = new Template();
        t.setSegmento("rh");
        t.setNome("Recursos Humanos");
        t.setDescricao("Pré-triagem de candidatos para vagas. Coleta cargo, experiência, disponibilidade e pretensão.");
        t.setIcone("💼");
        t.setNomeParceiro("Empresa");
        t.setConsultorPhone("");
        t.setSaudacao("Olá, {nome}! 👋 Bem-vindo ao processo seletivo da *{nomeParceiro}*!\n\nVou coletar algumas informações para agilizar sua candidatura.");
        t.setPromptResumo("""
            Você é assistente de RH. O candidato {nome} concluiu a pré-triagem.
            Dados: cargo={cargo}, experiência={experiencia}, disponibilidade={disponibilidade}, pretensão={pretensao}.
            Gere uma mensagem (máximo 3 frases) confirmando o recebimento e informando que o RH entrará em contato.
            Responda APENAS com a mensagem, em português brasileiro, sem aspas.""");
        t.setEtapas(List.of(
            new Etapa("cargo",          "Qual *vaga* você tem interesse?\n_(ex: Analista de Marketing, Dev Backend...)_", 0),
            new Etapa("experiencia",    "Fale brevemente sobre sua *experiência* profissional relevante para essa vaga. 💼", 1),
            new Etapa("disponibilidade","Qual sua *disponibilidade* para início? 📅\n_(ex: imediato, 30 dias, após 01/06...)_", 2),
            new Etapa("pretensao",      "Qual sua *pretensão salarial*? 💰", 3)
        ));
        return t;
    }

    private Template buildAdvocacia() {
        Template t = new Template();
        t.setSegmento("advocacia");
        t.setNome("Escritório de Advocacia");
        t.setDescricao("Pré-atendimento jurídico. Coleta área do direito, descrição do caso, urgência e melhor horário.");
        t.setIcone("⚖️");
        t.setNomeParceiro("Escritório");
        t.setConsultorPhone("");
        t.setSaudacao("Olá, {nome}! 👋 Obrigado por entrar em contato com *{nomeParceiro}*.\n\nVou fazer algumas perguntas para entendermos melhor o seu caso.");
        t.setPromptResumo("""
            Você é assistente de um escritório de advocacia. O cliente {nome} concluiu o pré-atendimento.
            Dados: área={area}, caso={descricao}, urgência={urgencia}, horário preferido={contato}.
            Gere uma mensagem (máximo 3 frases) confirmando o recebimento e informando que um advogado entrará em contato.
            Responda APENAS com a mensagem, em português brasileiro, sem aspas.""");
        t.setEtapas(List.of(
            new Etapa("area",     "Qual área do direito descreve melhor o seu caso? ⚖️\n_(ex: trabalhista, família, previdenciário, cível...)_", 0),
            new Etapa("descricao","Descreva brevemente a situação que precisa de auxílio jurídico. 📝", 1),
            new Etapa("urgencia", "Existe alguma *urgência* ou prazo importante? ⏰\n_(ex: prazo de recurso, audiência marcada, ou 'sem urgência')_", 2),
            new Etapa("contato",  "Qual o melhor *horário* para nosso advogado entrar em contato? 📞", 3)
        ));
        return t;
    }

    private Template buildLavanderia() {
        Template t = new Template();
        t.setSegmento("lavanderia");
        t.setNome("Lavanderia");
        t.setDescricao("Registro de pedidos de lavanderia. Coleta serviço, quantidade, prazo e endereço.");
        t.setIcone("👕");
        t.setNomeParceiro("Lavanderia");
        t.setConsultorPhone("");
        t.setSaudacao("Olá, {nome}! 👋 Bem-vindo à *{nomeParceiro}*!\n\nVou te ajudar a registrar seu pedido.");
        t.setPromptResumo("""
            Você é assistente de uma lavanderia. O cliente {nome} registrou um pedido.
            Dados: serviço={servico}, quantidade={quantidade}, prazo={prazo}, endereço={endereco}.
            Gere uma mensagem (máximo 3 frases) confirmando o pedido e informando que a equipe entrará em contato.
            Responda APENAS com a mensagem, em português brasileiro, sem aspas.""");
        t.setEtapas(List.of(
            new Etapa("servico",    "Que tipo de *serviço* você precisa? 👕\n_(ex: lavagem simples, lavagem + passagem, edredom, cortina...)_", 0),
            new Etapa("quantidade", "Quantas *peças* aproximadamente? 📦", 1),
            new Etapa("prazo",      "Qual sua *urgência* para entrega? 📅\n_(ex: express 24h, padrão 3 dias...)_", 2),
            new Etapa("endereco",   "Qual o *endereço* para coleta? Ou você prefere entregar pessoalmente? 📍", 3)
        ));
        return t;
    }

    private Template buildBarbearia() {
        Template t = new Template();
        t.setSegmento("barbearia");
        t.setNome("Barbearia");
        t.setDescricao("Agendamento para barbearias. Coleta serviço, preferência de profissional e horário.");
        t.setIcone("💈");
        t.setNomeParceiro("Barbearia");
        t.setConsultorPhone("");
        t.setSaudacao("Olá, {nome}! 💈 Bem-vindo à *{nomeParceiro}*!\n\nVou te ajudar a agendar seu atendimento.");
        t.setPromptResumo("""
            Você é assistente de uma barbearia. O cliente {nome} quer agendar.
            Dados: serviço={servico}, profissional={barbeiro}, horário preferido={data_hora}.
            Gere uma mensagem (máximo 3 frases) confirmando o pedido de agendamento e informando que a barbearia confirmará em breve.
            Responda APENAS com a mensagem, em português brasileiro, sem aspas.""");
        t.setEtapas(List.of(
            new Etapa("servico",   "Qual *serviço* deseja? ✂️\n_(ex: corte, barba, corte + barba, coloração...)_", 0),
            new Etapa("barbeiro",  "Tem preferência de *profissional*? 👨‍🦱\n_(nome do barbeiro ou 'sem preferência')_", 1),
            new Etapa("data_hora", "Qual *data e horário* prefere? 📅\n_(ex: sexta 15h, sábado de manhã...)_", 2)
        ));
        return t;
    }
}
