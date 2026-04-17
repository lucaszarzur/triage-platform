package dev.lucaszarzur.whatsapptriage.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Data
@Document("conversas")
public class Conversa {

    @Id
    private String id;

    @Indexed(unique = true)
    private String phone;

    private String senderName;
    private String templateId;

    private int etapaAtual = 0;
    private boolean handoff = false;

    private Map<String, String> dados = new HashMap<>();

    private LocalDateTime criadoEm = LocalDateTime.now();
    private LocalDateTime atualizadoEm = LocalDateTime.now();
}
