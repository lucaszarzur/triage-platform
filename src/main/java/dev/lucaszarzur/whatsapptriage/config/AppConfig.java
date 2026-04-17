package dev.lucaszarzur.whatsapptriage.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class AppConfig {

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }

    @Bean
    @ConfigurationProperties(prefix = "zapi")
    public ZApiProperties zapiProperties() {
        return new ZApiProperties();
    }

    public static class ZApiProperties {
        private String instanceId;
        private String token;
        private String clientToken;

        public String getInstanceId() { return instanceId; }
        public void setInstanceId(String instanceId) { this.instanceId = instanceId; }
        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public String getClientToken() { return clientToken; }
        public void setClientToken(String clientToken) { this.clientToken = clientToken; }
    }
}
