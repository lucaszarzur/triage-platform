package dev.lucaszarzur.whatsapptriage.repository;

import dev.lucaszarzur.whatsapptriage.model.Conversa;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ConversaRepository extends MongoRepository<Conversa, String> {
    Optional<Conversa> findByPhone(String phone);
}
