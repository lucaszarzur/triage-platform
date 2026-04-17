package dev.lucaszarzur.whatsapptriage.model;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
public class Etapa {
    private String campo;
    private String pergunta;
    private int ordem;
    private List<Condicao> condicoes = new ArrayList<>();

    public Etapa(String campo, String pergunta, int ordem) {
        this.campo = campo;
        this.pergunta = pergunta;
        this.ordem = ordem;
    }
}
