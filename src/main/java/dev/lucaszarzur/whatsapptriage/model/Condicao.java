package dev.lucaszarzur.whatsapptriage.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Condicao {

    private String tipo;         // CONTEM | IGUAL
    private String valor;
    private String irParaCampo;  // campo da etapa de destino

    public boolean matches(String resposta) {
        if (resposta == null || valor == null) return false;
        String r = resposta.toLowerCase().trim();
        String v = valor.toLowerCase().trim();
        return switch (tipo != null ? tipo : "") {
            case "CONTEM" -> r.contains(v);
            case "IGUAL"  -> r.equals(v);
            default       -> false;
        };
    }
}
