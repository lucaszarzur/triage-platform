package dev.lucaszarzur.whatsapptriage.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Data
@Document("templates")
public class Template {

    @Id
    private String id;

    @Indexed(unique = true)
    private String segmento;

    private String nome;
    private String descricao;
    private String icone;

    private String saudacao;
    private String promptResumo;

    private String nomeParceiro;
    private String consultorPhone;

    private List<Etapa> etapas = new ArrayList<>();
}
