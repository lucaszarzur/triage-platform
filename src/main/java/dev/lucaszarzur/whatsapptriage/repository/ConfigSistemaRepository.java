package dev.lucaszarzur.whatsapptriage.repository;

import dev.lucaszarzur.whatsapptriage.model.ConfigSistema;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ConfigSistemaRepository extends MongoRepository<ConfigSistema, String> {
}
