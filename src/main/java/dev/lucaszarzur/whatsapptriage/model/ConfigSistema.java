package dev.lucaszarzur.whatsapptriage.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document("config_sistema")
public class ConfigSistema {

    @Id
    private String id = "system";

    private String templateAtivoId;
}
