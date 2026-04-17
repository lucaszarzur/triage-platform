package dev.lucaszarzur.whatsapptriage.repository;

import dev.lucaszarzur.whatsapptriage.model.Template;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface TemplateRepository extends MongoRepository<Template, String> {
    Optional<Template> findBySegmento(String segmento);
}
